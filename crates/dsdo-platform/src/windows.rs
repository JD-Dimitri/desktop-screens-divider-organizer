//! Implémentation Windows (API Win32 via `windows-sys`).
//!
//! Points clés :
//! - écrans : `EnumDisplayMonitors` + `GetMonitorInfoW` + `GetDpiForMonitor` ;
//! - fenêtres : `EnumWindows`, filtrage des fenêtres outils/masquées (« cloaked »),
//!   compensation des bordures invisibles de Windows 10/11 (DWM) avant `SetWindowPos` ;
//! - icônes : le bureau est un contrôle ListView (`SysListView32`) d'un autre processus
//!   (explorer.exe). Lire un nom ou une position impose d'allouer de la mémoire dans ce
//!   processus (`VirtualAllocEx`), d'y faire écrire le contrôle puis de relire
//!   (`ReadProcessMemory`). Mémoire libérée systématiquement (garde RAII).
//!
//! Limites connues : « Réorganiser automatiquement » et « Aligner sur la grille »
//! doivent être désactivés dans le menu Affichage du bureau, sinon Windows replace
//! les icônes. L'application et explorer.exe doivent avoir la même architecture (64 bits).

use crate::desktop_dir;
use crate::{Desktop, PlatformError, Result};
use dsdo_core::geometry::Rect;
use dsdo_core::icons::DesktopIcon;
use dsdo_core::model::Monitor;
use dsdo_core::rules::WindowInfo;
use std::ffi::c_void;
use std::mem::{size_of, zeroed};
use std::ptr::{null, null_mut};
use windows_sys::Win32::Foundation::{CloseHandle, BOOL, HANDLE, HWND, LPARAM, MAX_PATH, POINT, RECT, TRUE};
use windows_sys::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED, DWMWA_EXTENDED_FRAME_BOUNDS};
use windows_sys::Win32::Graphics::Gdi::{
    EnumDisplayMonitors, GetMonitorInfoW, MonitorFromWindow, HDC, HMONITOR, MONITORINFO, MONITORINFOEXW,
    MONITOR_DEFAULTTONEAREST,
};
use windows_sys::Win32::System::Diagnostics::Debug::{ReadProcessMemory, WriteProcessMemory};
use windows_sys::Win32::System::Memory::{
    VirtualAllocEx, VirtualFreeEx, MEM_COMMIT, MEM_RELEASE, MEM_RESERVE, PAGE_READWRITE,
};
use windows_sys::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_INFORMATION,
    PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_VM_OPERATION, PROCESS_VM_READ, PROCESS_VM_WRITE,
};
use windows_sys::Win32::UI::Controls::{
    LVIF_TEXT, LVITEMW, LVM_GETITEMCOUNT, LVM_GETITEMPOSITION, LVM_GETITEMSPACING, LVM_GETITEMTEXTW,
    LVM_SETITEMPOSITION32,
};
use windows_sys::Win32::UI::HiDpi::{GetDpiForMonitor, MDT_EFFECTIVE_DPI};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    EnumWindows, FindWindowExW, FindWindowW, GetForegroundWindow, GetSystemMetrics, GetWindow, GetWindowLongPtrW,
    GetWindowRect, GetWindowTextLengthW, GetWindowTextW, GetWindowThreadProcessId, IsIconic, IsWindow, IsWindowVisible,
    IsZoomed, SendMessageW, SetWindowPos, ShowWindow, GWL_EXSTYLE, GW_OWNER, MONITORINFOF_PRIMARY, SM_XVIRTUALSCREEN,
    SM_YVIRTUALSCREEN, SWP_NOACTIVATE, SWP_NOZORDER, SW_RESTORE, WS_EX_TOOLWINDOW,
};

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

fn from_wide(buf: &[u16]) -> String {
    let end = buf.iter().position(|&c| c == 0).unwrap_or(buf.len());
    String::from_utf16_lossy(&buf[..end])
}

fn rect_from(r: &RECT) -> Rect {
    Rect::new(r.left, r.top, r.right - r.left, r.bottom - r.top)
}

fn os_err(what: &str) -> PlatformError {
    PlatformError::Os(format!("{what} : {}", std::io::Error::last_os_error()))
}

/// Handle de processus fermé automatiquement.
struct Proc(HANDLE);
impl Drop for Proc {
    fn drop(&mut self) {
        unsafe { CloseHandle(self.0) };
    }
}

/// Mémoire allouée dans un autre processus, libérée automatiquement.
struct RemoteBuf {
    proc: HANDLE,
    ptr: *mut c_void,
    size: usize,
}
impl RemoteBuf {
    fn new(proc: HANDLE, size: usize) -> Result<Self> {
        let ptr = unsafe { VirtualAllocEx(proc, null(), size, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE) };
        if ptr.is_null() {
            return Err(os_err("VirtualAllocEx"));
        }
        Ok(Self { proc, ptr, size })
    }
    fn write<T>(&self, offset: usize, v: &T) -> Result<()> {
        assert!(offset + size_of::<T>() <= self.size, "dépassement du tampon distant");
        let ok = unsafe {
            WriteProcessMemory(
                self.proc,
                self.ptr.add(offset),
                v as *const T as *const c_void,
                size_of::<T>(),
                null_mut(),
            )
        };
        if ok == 0 {
            Err(os_err("WriteProcessMemory"))
        } else {
            Ok(())
        }
    }
    fn read_into(&self, offset: usize, out: *mut c_void, len: usize) -> Result<()> {
        assert!(offset + len <= self.size, "dépassement du tampon distant");
        let ok = unsafe { ReadProcessMemory(self.proc, self.ptr.add(offset), out, len, null_mut()) };
        if ok == 0 {
            Err(os_err("ReadProcessMemory"))
        } else {
            Ok(())
        }
    }
}
impl Drop for RemoteBuf {
    fn drop(&mut self) {
        unsafe { VirtualFreeEx(self.proc, self.ptr, 0, MEM_RELEASE) };
    }
}

pub struct Win32Desktop;

impl Default for Win32Desktop {
    fn default() -> Self {
        Self::new()
    }
}

impl Win32Desktop {
    pub fn new() -> Self {
        Win32Desktop
    }

    fn monitor_of(hwnd: HWND) -> String {
        unsafe {
            let hm = MonitorFromWindow(hwnd, MONITOR_DEFAULTTONEAREST);
            let mut mi: MONITORINFOEXW = zeroed();
            mi.monitorInfo.cbSize = size_of::<MONITORINFOEXW>() as u32;
            if GetMonitorInfoW(hm, &mut mi as *mut MONITORINFOEXW as *mut MONITORINFO) != 0 {
                from_wide(&mi.szDevice)
            } else {
                String::new()
            }
        }
    }

    fn exe_of(hwnd: HWND) -> String {
        unsafe {
            let mut pid = 0u32;
            GetWindowThreadProcessId(hwnd, &mut pid);
            let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
            if h.is_null() {
                return String::new();
            }
            let _p = Proc(h);
            let mut buf = [0u16; MAX_PATH as usize];
            let mut len = buf.len() as u32;
            if QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, buf.as_mut_ptr(), &mut len) == 0 {
                return String::new();
            }
            let full = String::from_utf16_lossy(&buf[..len as usize]);
            full.rsplit('\\').next().unwrap_or_default().to_string()
        }
    }

    fn visible_frame(hwnd: HWND) -> Option<RECT> {
        unsafe {
            let mut r: RECT = zeroed();
            let hr = DwmGetWindowAttribute(
                hwnd,
                DWMWA_EXTENDED_FRAME_BOUNDS as u32,
                &mut r as *mut RECT as *mut c_void,
                size_of::<RECT>() as u32,
            );
            (hr == 0).then_some(r)
        }
    }

    fn info(hwnd: HWND) -> Option<WindowInfo> {
        unsafe {
            if IsWindowVisible(hwnd) == 0 || !GetWindow(hwnd, GW_OWNER).is_null() {
                return None;
            }
            let ex = GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32;
            if ex & WS_EX_TOOLWINDOW != 0 {
                return None;
            }
            let mut cloaked: u32 = 0;
            DwmGetWindowAttribute(hwnd, DWMWA_CLOAKED as u32, &mut cloaked as *mut u32 as *mut c_void, 4);
            if cloaked != 0 {
                return None;
            }
            let len = GetWindowTextLengthW(hwnd);
            if len <= 0 {
                return None;
            }
            let mut buf = vec![0u16; len as usize + 1];
            GetWindowTextW(hwnd, buf.as_mut_ptr(), buf.len() as i32);
            let mut r: RECT = zeroed();
            GetWindowRect(hwnd, &mut r);
            let frame = Self::visible_frame(hwnd).unwrap_or(r);
            Some(WindowInfo {
                handle: hwnd as usize as u64,
                title: from_wide(&buf),
                exe: Self::exe_of(hwnd),
                rect: rect_from(&frame),
                monitor_key: Self::monitor_of(hwnd),
            })
        }
    }

    /// Trouve le ListView du bureau (sous Progman ou sous un WorkerW).
    fn desktop_listview() -> Result<HWND> {
        unsafe {
            let cls_defview = wide("SHELLDLL_DefView");
            let cls_lv = wide("SysListView32");
            let progman = FindWindowW(wide("Progman").as_ptr(), null());
            let mut defview = FindWindowExW(progman, null_mut(), cls_defview.as_ptr(), null());
            if defview.is_null() {
                let cls_worker = wide("WorkerW");
                let mut worker: HWND = null_mut();
                loop {
                    worker = FindWindowExW(null_mut(), worker, cls_worker.as_ptr(), null());
                    if worker.is_null() {
                        break;
                    }
                    defview = FindWindowExW(worker, null_mut(), cls_defview.as_ptr(), null());
                    if !defview.is_null() {
                        break;
                    }
                }
            }
            if defview.is_null() {
                return Err(PlatformError::NotFound("bureau (SHELLDLL_DefView)".into()));
            }
            let lv = FindWindowExW(defview, null_mut(), cls_lv.as_ptr(), null());
            if lv.is_null() {
                return Err(PlatformError::NotFound("bureau (SysListView32)".into()));
            }
            Ok(lv)
        }
    }

    fn open_explorer(lv: HWND) -> Result<Proc> {
        unsafe {
            let mut pid = 0u32;
            GetWindowThreadProcessId(lv, &mut pid);
            let h = OpenProcess(
                PROCESS_VM_OPERATION | PROCESS_VM_READ | PROCESS_VM_WRITE | PROCESS_QUERY_INFORMATION,
                0,
                pid,
            );
            if h.is_null() {
                return Err(os_err("OpenProcess(explorer)"));
            }
            Ok(Proc(h))
        }
    }

    fn virtual_origin() -> (i32, i32) {
        unsafe { (GetSystemMetrics(SM_XVIRTUALSCREEN), GetSystemMetrics(SM_YVIRTUALSCREEN)) }
    }
}

unsafe extern "system" fn enum_monitor(hm: HMONITOR, _: HDC, _: *mut RECT, data: LPARAM) -> BOOL {
    let out = &mut *(data as *mut Vec<Monitor>);
    let mut mi: MONITORINFOEXW = zeroed();
    mi.monitorInfo.cbSize = size_of::<MONITORINFOEXW>() as u32;
    if GetMonitorInfoW(hm, &mut mi as *mut MONITORINFOEXW as *mut MONITORINFO) != 0 {
        let (mut dx, mut dy) = (96u32, 96u32);
        let scale =
            if GetDpiForMonitor(hm, MDT_EFFECTIVE_DPI, &mut dx, &mut dy) == 0 { f64::from(dx) / 96.0 } else { 1.0 };
        let key = from_wide(&mi.szDevice);
        let n = out.len() + 1;
        out.push(Monitor {
            name: format!("Écran {n}"),
            key,
            bounds: rect_from(&mi.monitorInfo.rcMonitor),
            work_area: rect_from(&mi.monitorInfo.rcWork),
            scale,
            primary: mi.monitorInfo.dwFlags & MONITORINFOF_PRIMARY != 0,
        });
    }
    TRUE
}

unsafe extern "system" fn enum_window(hwnd: HWND, data: LPARAM) -> BOOL {
    let out = &mut *(data as *mut Vec<WindowInfo>);
    if let Some(w) = Win32Desktop::info(hwnd) {
        out.push(w);
    }
    TRUE
}

impl Desktop for Win32Desktop {
    fn monitors(&self) -> Result<Vec<Monitor>> {
        let mut v: Vec<Monitor> = Vec::new();
        let ok = unsafe { EnumDisplayMonitors(null_mut(), null(), Some(enum_monitor), &mut v as *mut _ as LPARAM) };
        if ok == 0 {
            return Err(os_err("EnumDisplayMonitors"));
        }
        Ok(v)
    }

    fn windows(&self) -> Result<Vec<WindowInfo>> {
        let mut v: Vec<WindowInfo> = Vec::new();
        let ok = unsafe { EnumWindows(Some(enum_window), &mut v as *mut _ as LPARAM) };
        if ok == 0 {
            return Err(os_err("EnumWindows"));
        }
        Ok(v)
    }

    fn foreground_window(&self) -> Result<Option<WindowInfo>> {
        let h = unsafe { GetForegroundWindow() };
        Ok(if h.is_null() { None } else { Self::info(h) })
    }

    fn move_window(&self, handle: u64, target: Rect) -> Result<()> {
        let hwnd = handle as usize as HWND;
        unsafe {
            if IsWindow(hwnd) == 0 {
                return Err(PlatformError::NotFound(format!("{handle:#x}")));
            }
            if IsZoomed(hwnd) != 0 || IsIconic(hwnd) != 0 {
                ShowWindow(hwnd, SW_RESTORE);
            }
            // Bordures invisibles : écart entre GetWindowRect et le cadre visible DWM.
            let mut outer: RECT = zeroed();
            GetWindowRect(hwnd, &mut outer);
            let vis = Self::visible_frame(hwnd).unwrap_or(outer);
            let (l, t) = (vis.left - outer.left, vis.top - outer.top);
            let (r, b) = (outer.right - vis.right, outer.bottom - vis.bottom);
            let ok = SetWindowPos(
                hwnd,
                null_mut(),
                target.x - l,
                target.y - t,
                target.w + l + r,
                target.h + t + b,
                SWP_NOZORDER | SWP_NOACTIVATE,
            );
            if ok == 0 {
                return Err(os_err("SetWindowPos"));
            }
        }
        Ok(())
    }

    fn desktop_icons(&self) -> Result<Vec<DesktopIcon>> {
        let lv = Self::desktop_listview()?;
        let proc = Self::open_explorer(lv)?;
        let count = unsafe { SendMessageW(lv, LVM_GETITEMCOUNT, 0, 0) } as usize;
        const TEXT_CHARS: usize = 520;
        let item_sz = size_of::<LVITEMW>();
        let text_off = item_sz;
        let pt_off = text_off + TEXT_CHARS * 2;
        let buf = RemoteBuf::new(proc.0, pt_off + size_of::<POINT>())?;
        let (vx, vy) = Self::virtual_origin();
        let dirs = desktop_dir::desktop_dirs();
        let mut out = Vec::with_capacity(count);
        for i in 0..count {
            let mut item: LVITEMW = unsafe { zeroed() };
            item.mask = LVIF_TEXT;
            item.iItem = i as i32;
            item.pszText = unsafe { buf.ptr.add(text_off) } as *mut u16;
            item.cchTextMax = TEXT_CHARS as i32;
            buf.write(0, &item)?;
            unsafe { SendMessageW(lv, LVM_GETITEMTEXTW, i, buf.ptr as LPARAM) };
            let mut text = vec![0u16; TEXT_CHARS];
            buf.read_into(text_off, text.as_mut_ptr() as *mut c_void, TEXT_CHARS * 2)?;
            unsafe { SendMessageW(lv, LVM_GETITEMPOSITION, i, buf.ptr.add(pt_off) as LPARAM) };
            let mut pt: POINT = unsafe { zeroed() };
            buf.read_into(pt_off, &mut pt as *mut POINT as *mut c_void, size_of::<POINT>())?;
            let shown = from_wide(&text);
            let (name, is_dir) = desktop_dir::resolve(&shown, &dirs).unwrap_or((shown, false));
            out.push(DesktopIcon { index: i, name, is_dir, x: pt.x + vx, y: pt.y + vy });
        }
        Ok(out)
    }

    fn set_icon_position(&self, index: usize, x: i32, y: i32) -> Result<()> {
        let lv = Self::desktop_listview()?;
        let proc = Self::open_explorer(lv)?;
        let buf = RemoteBuf::new(proc.0, size_of::<POINT>())?;
        let (vx, vy) = Self::virtual_origin();
        buf.write(0, &POINT { x: x - vx, y: y - vy })?;
        unsafe { SendMessageW(lv, LVM_SETITEMPOSITION32, index, buf.ptr as LPARAM) };
        Ok(())
    }

    fn icon_cell(&self) -> Result<(i32, i32)> {
        let lv = Self::desktop_listview()?;
        let s = unsafe { SendMessageW(lv, LVM_GETITEMSPACING, 0, 0) } as u32;
        Ok(((s & 0xFFFF) as i32, (s >> 16) as i32))
    }
}
