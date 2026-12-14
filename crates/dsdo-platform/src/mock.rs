//! Bureau simulé : deux écrans, quelques fenêtres et icônes.
//! Sert aux tests automatisés et au mode démonstration de l'application
//! (macOS/Linux tant que le portage n'est pas fait).

use crate::{Desktop, PlatformError, Result};
use dsdo_core::geometry::Rect;
use dsdo_core::icons::DesktopIcon;
use dsdo_core::model::Monitor;
use dsdo_core::rules::WindowInfo;
use std::sync::Mutex;

pub struct MockDesktop {
    pub monitors: Vec<Monitor>,
    windows: Mutex<Vec<WindowInfo>>,
    icons: Mutex<Vec<DesktopIcon>>,
    pub foreground: Option<u64>,
}

impl Default for MockDesktop {
    fn default() -> Self {
        Self::demo()
    }
}

impl MockDesktop {
    pub fn demo() -> Self {
        let monitors = vec![
            Monitor {
                key: r"\\.\DISPLAY1".into(),
                name: "Écran principal".into(),
                bounds: Rect::new(0, 0, 1920, 1080),
                work_area: Rect::new(0, 0, 1920, 1040),
                scale: 1.0,
                primary: true,
            },
            Monitor {
                key: r"\\.\DISPLAY2".into(),
                name: "Écran secondaire".into(),
                bounds: Rect::new(1920, 0, 2560, 1440),
                work_area: Rect::new(1920, 0, 2560, 1400),
                scale: 1.25,
                primary: false,
            },
        ];
        let w = |h: u64, exe: &str, title: &str, x: i32, mon: &str| WindowInfo {
            handle: h,
            title: title.into(),
            exe: exe.into(),
            rect: Rect::new(x + 100, 100, 800, 600),
            monitor_key: mon.into(),
        };
        let windows = vec![
            w(0x101, "chrome.exe", "Documentation - Google Chrome", 0, r"\\.\DISPLAY1"),
            w(0x102, "Code.exe", "main.rs - Visual Studio Code", 200, r"\\.\DISPLAY1"),
            w(0x103, "OUTLOOK.EXE", "Boîte de réception - Outlook", 1920, r"\\.\DISPLAY2"),
            w(0x104, "Spotify.exe", "Spotify", 2400, r"\\.\DISPLAY2"),
        ];
        let names = [
            ("Corbeille", false),
            ("Projets", true),
            ("Factures", true),
            ("Rapport annuel.pdf", false),
            ("Devis client.docx", false),
            ("vacances.jpg", false),
            ("capture.png", false),
            ("Chrome.lnk", false),
            ("Visual Studio Code.lnk", false),
            ("archives-2025.zip", false),
            ("démo.mp4", false),
        ];
        let icons = names
            .iter()
            .enumerate()
            .map(|(i, (n, d))| DesktopIcon { index: i, name: (*n).into(), is_dir: *d, x: 20, y: 20 + 90 * i as i32 })
            .collect();
        Self { monitors, windows: Mutex::new(windows), icons: Mutex::new(icons), foreground: Some(0x101) }
    }

    pub fn icon(&self, index: usize) -> Option<DesktopIcon> {
        self.icons.lock().unwrap().get(index).cloned()
    }
}

impl Desktop for MockDesktop {
    fn monitors(&self) -> Result<Vec<Monitor>> {
        Ok(self.monitors.clone())
    }

    fn windows(&self) -> Result<Vec<WindowInfo>> {
        Ok(self.windows.lock().unwrap().clone())
    }

    fn foreground_window(&self) -> Result<Option<WindowInfo>> {
        Ok(self.foreground.and_then(|h| self.windows.lock().unwrap().iter().find(|w| w.handle == h).cloned()))
    }

    fn move_window(&self, handle: u64, rect: Rect) -> Result<()> {
        let mut ws = self.windows.lock().unwrap();
        let w = ws
            .iter_mut()
            .find(|w| w.handle == handle)
            .ok_or_else(|| PlatformError::NotFound(format!("{handle:#x}")))?;
        w.rect = rect;
        let (cx, cy) = rect.center();
        if let Some(m) = self.monitors.iter().find(|m| m.bounds.contains(cx, cy)) {
            w.monitor_key = m.key.clone();
        }
        Ok(())
    }

    fn desktop_icons(&self) -> Result<Vec<DesktopIcon>> {
        Ok(self.icons.lock().unwrap().clone())
    }

    fn set_icon_position(&self, index: usize, x: i32, y: i32) -> Result<()> {
        let mut ic = self.icons.lock().unwrap();
        let i = ic.get_mut(index).ok_or_else(|| PlatformError::NotFound(format!("icône {index}")))?;
        i.x = x;
        i.y = y;
        Ok(())
    }

    fn icon_cell(&self) -> Result<(i32, i32)> {
        Ok((76, 86))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{apply_icon_placements, apply_window_moves};
    use dsdo_core::icons::{plan_icons, IconCategory, IconRule};
    use dsdo_core::model::Profile;
    use dsdo_core::presets;
    use dsdo_core::rules::{plan_windows, WindowMove, WindowRule};

    #[test]
    fn end_to_end_windows_and_icons() {
        let d = MockDesktop::demo();
        let mut p = Profile::new("Démo");
        p.layouts.push(presets::priority("Prioritaire", r"\\.\DISPLAY1"));
        p.layouts.push(presets::columns("2 colonnes", "*", 2));
        let rules = vec![
            WindowRule {
                id: None,
                name: "Navigateur au centre".into(),
                exe_pattern: Some("chrome.exe".into()),
                title_contains: None,
                monitor_key: None,
                zone_index: 2,
                priority: 1,
                enabled: true,
            },
            WindowRule {
                id: None,
                name: "Musique à droite, écran 2".into(),
                exe_pattern: Some("spotify*".into()),
                title_contains: None,
                monitor_key: Some(r"\\.\DISPLAY2".into()),
                zone_index: 1,
                priority: 2,
                enabled: true,
            },
        ];
        let mons = d.monitors().unwrap();
        let moves = plan_windows(&p, &mons, &d.windows().unwrap(), &rules, true);
        let rep = apply_window_moves(&d, &moves);
        assert_eq!(rep.applied, moves.len());
        assert!(rep.failed.is_empty());
        let ws = d.windows().unwrap();
        let chrome = ws.iter().find(|w| w.handle == 0x101).unwrap();
        assert_eq!(chrome.rect, presets::priority("", "").zone_rects(&mons[0].work_area)[2].inset(0));
        let spotify = ws.iter().find(|w| w.handle == 0x104).unwrap();
        assert!(spotify.rect.x >= 1920 + 1280);
        // Une seconde passe ne déplace plus rien (idempotence).
        assert!(plan_windows(&p, &mons, &ws, &rules, true).is_empty());

        // Icônes : documents à gauche, images à droite, le reste au centre.
        let irules = vec![
            IconRule { id: None, category: Some(IconCategory::Document), name_equals: None, zone_index: 0 },
            IconRule { id: None, category: Some(IconCategory::Image), name_equals: None, zone_index: 3 },
            IconRule { id: None, category: Some(IconCategory::Other), name_equals: None, zone_index: 1 },
        ];
        let layout = p.layout_for(&mons[0].key).unwrap();
        let (cw, ch) = d.icon_cell().unwrap();
        let plan = plan_icons(layout, &mons[0].work_area, &d.desktop_icons().unwrap(), &irules, cw, ch);
        let rep = apply_icon_placements(&d, &plan);
        assert_eq!(rep.applied, plan.len());
        let photo = d.icon(5).unwrap();
        assert!(photo.x >= (1920.0 * 0.8) as i32);
        let pdf = d.icon(3).unwrap();
        assert!(pdf.x < (1920.0 * 0.2) as i32 && pdf.y < 520);
    }

    #[test]
    fn failures_are_reported_not_fatal() {
        let d = MockDesktop::demo();
        let moves = vec![
            WindowMove { handle: 0xdead, target: Rect::new(0, 0, 10, 10), monitor_key: "x".into(), zone_index: 0 },
            WindowMove { handle: 0x101, target: Rect::new(0, 0, 10, 10), monitor_key: "x".into(), zone_index: 0 },
        ];
        let rep = apply_window_moves(&d, &moves);
        assert_eq!(rep.applied, 1);
        assert_eq!(rep.failed.len(), 1);
    }
}
