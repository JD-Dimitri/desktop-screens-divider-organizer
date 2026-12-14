//! Application de bureau DSDO (Tauri 2) : expose le service au front-end HTML/CSS/JS
//! par des commandes, et enregistre les raccourcis globaux.

pub mod service;

use dsdo_core::icons::{IconPlacement, IconRule};
use dsdo_core::model::{Layout, Profile};
use dsdo_core::rules::WindowRule;
use dsdo_core::store::{Snapshot, Store};
use service::{Overview, Report, Service};
use std::sync::Mutex;
use tauri::{Manager, State};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

type Svc<'a> = State<'a, Mutex<Service>>;
type R<T> = Result<T, String>;

fn lock<'a>(s: &'a Svc) -> std::sync::MutexGuard<'a, Service> {
    // Un verrou empoisonné (panique antérieure) reste exploitable : la base SQLite est
    // transactionnelle, l'état en mémoire est relu à chaque appel.
    s.lock().unwrap_or_else(|p| p.into_inner())
}

#[tauri::command]
fn overview(s: Svc) -> R<Overview> {
    lock(&s).overview()
}
#[tauri::command]
fn preset(s: Svc, id: String, monitor_key: String) -> R<Layout> {
    lock(&s).preset(&id, &monitor_key)
}
#[tauri::command]
fn save_profile(s: Svc, profile: Profile) -> R<i64> {
    lock(&s).save_profile(&profile)
}
#[tauri::command]
fn delete_profile(s: Svc, id: i64) -> R<()> {
    lock(&s).delete_profile(id)
}
#[tauri::command]
fn activate_profile(s: Svc, id: i64) -> R<()> {
    lock(&s).activate(id)
}
#[tauri::command]
fn window_rules(s: Svc) -> R<Vec<WindowRule>> {
    lock(&s).window_rules()
}
#[tauri::command]
fn save_window_rules(s: Svc, rules: Vec<WindowRule>) -> R<()> {
    lock(&s).save_window_rules(&rules)
}
#[tauri::command]
fn icon_rules(s: Svc) -> R<Vec<IconRule>> {
    lock(&s).icon_rules()
}
#[tauri::command]
fn save_icon_rules(s: Svc, rules: Vec<IconRule>) -> R<()> {
    lock(&s).save_icon_rules(&rules)
}
#[tauri::command]
fn arrange_windows(s: Svc, snap_unmatched: bool) -> R<Report> {
    lock(&s).arrange_windows(snap_unmatched)
}
#[tauri::command]
fn snap_foreground(s: Svc, zone_index: usize) -> R<()> {
    lock(&s).snap_foreground(zone_index)
}
#[tauri::command]
fn preview_icons(s: Svc) -> R<Vec<IconPlacement>> {
    lock(&s).preview_icons()
}
#[tauri::command]
fn arrange_icons(s: Svc, label: String) -> R<Report> {
    lock(&s).arrange_icons(&label)
}
#[tauri::command]
fn snapshots(s: Svc) -> R<Vec<Snapshot>> {
    lock(&s).snapshots()
}
#[tauri::command]
fn restore_snapshot(s: Svc, id: i64) -> R<Report> {
    lock(&s).restore_snapshot(id)
}

const DIGITS: [Code; 9] = [
    Code::Digit1,
    Code::Digit2,
    Code::Digit3,
    Code::Digit4,
    Code::Digit5,
    Code::Digit6,
    Code::Digit7,
    Code::Digit8,
    Code::Digit9,
];

fn build_desktop() -> (Box<dyn dsdo_platform::Desktop + Send + Sync>, bool) {
    let forced_demo = std::env::var("DSDO_DEMO").is_ok_and(|v| v == "1");
    if cfg!(windows) && !forced_demo {
        (dsdo_platform::native(), false)
    } else {
        (Box::new(dsdo_platform::mock::MockDesktop::demo()), true)
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mods = Modifiers::CONTROL | Modifiers::ALT;
    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    let state = app.state::<Mutex<Service>>();
                    let svc = state.lock().unwrap_or_else(|p| p.into_inner());
                    if shortcut.matches(mods, Code::Digit0) {
                        let _ = svc.arrange_windows(false);
                    } else if let Some(i) = DIGITS.iter().position(|c| shortcut.matches(mods, *c)) {
                        let _ = svc.snap_foreground(i);
                    }
                })
                .build(),
        )
        .setup(move |app| {
            let dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            let store = Store::open(dir.join("dsdo.sqlite"))?;
            let (desktop, demo) = build_desktop();
            let mut svc = Service::new(store, desktop, demo);
            svc.ensure_default_profile()?;
            app.manage(Mutex::new(svc));
            for code in DIGITS.iter().copied().chain(std::iter::once(Code::Digit0)) {
                // Un raccourci déjà pris par une autre application n'empêche pas le démarrage.
                let _ = app.global_shortcut().register(Shortcut::new(Some(mods), code));
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            overview,
            preset,
            save_profile,
            delete_profile,
            activate_profile,
            window_rules,
            save_window_rules,
            icon_rules,
            save_icon_rules,
            arrange_windows,
            snap_foreground,
            preview_icons,
            arrange_icons,
            snapshots,
            restore_snapshot
        ])
        .run(tauri::generate_context!())
        .expect("erreur au démarrage de DSDO");
}
