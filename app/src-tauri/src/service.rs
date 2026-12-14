//! Service applicatif : orchestre le cœur (`dsdo-core`), la base SQLite et la couche
//! système (`dsdo-platform`). Indépendant de Tauri, donc testable directement.

use dsdo_core::icons::{plan_icons, IconCategory, IconPlacement, IconRule};
use dsdo_core::model::{Monitor, Profile};
use dsdo_core::presets;
use dsdo_core::rules::{plan_windows, WindowRule};
use dsdo_core::store::{Snapshot, Store};
use dsdo_platform::{apply_icon_placements, apply_window_moves, Desktop};
use serde::Serialize;

/// Nombre d'instantanés d'icônes conservés.
pub const KEEP_SNAPSHOTS: usize = 20;

#[derive(Debug, Serialize, Clone, PartialEq)]
pub struct Report {
    pub applied: usize,
    pub failed: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct Overview {
    pub demo: bool,
    pub monitors: Vec<Monitor>,
    pub profiles: Vec<Profile>,
    pub active_id: Option<i64>,
    pub presets: Vec<(String, String)>,
}

pub struct Service {
    pub store: Store,
    pub desktop: Box<dyn Desktop + Send + Sync>,
    pub demo: bool,
}

type R<T> = Result<T, String>;

fn e<E: std::fmt::Display>(err: E) -> String {
    err.to_string()
}

impl Service {
    pub fn new(store: Store, desktop: Box<dyn Desktop + Send + Sync>, demo: bool) -> Self {
        Self { store, desktop, demo }
    }

    /// Premier lancement : crée un profil « Par défaut » et des règles d'icônes usuelles.
    pub fn ensure_default_profile(&mut self) -> R<()> {
        if !self.store.list_profiles().map_err(e)?.is_empty() {
            return Ok(());
        }
        let mut p = Profile::new("Par défaut");
        p.layouts.push(presets::priority("Prioritaire", "*"));
        p.active = true;
        let id = self.store.save_profile(&p).map_err(e)?;
        let rule =
            |c: IconCategory, z: usize| IconRule { id: None, category: Some(c), name_equals: None, zone_index: z };
        self.store
            .replace_icon_rules(
                id,
                &[
                    rule(IconCategory::Shortcut, 0),
                    rule(IconCategory::Folder, 1),
                    rule(IconCategory::Document, 3),
                    rule(IconCategory::Image, 4),
                    rule(IconCategory::Video, 4),
                    rule(IconCategory::Other, 1),
                ],
            )
            .map_err(e)?;
        Ok(())
    }

    pub fn overview(&self) -> R<Overview> {
        let profiles = self.store.list_profiles().map_err(e)?;
        let active_id = profiles.iter().find(|p| p.active).and_then(|p| p.id);
        Ok(Overview {
            demo: self.demo,
            monitors: self.desktop.monitors().map_err(e)?,
            profiles,
            active_id,
            presets: presets::catalog().into_iter().map(|(a, b)| (a.to_string(), b.to_string())).collect(),
        })
    }

    pub fn preset(&self, id: &str, monitor_key: &str) -> R<dsdo_core::model::Layout> {
        presets::build(id, monitor_key).ok_or_else(|| format!("préréglage inconnu : {id}"))
    }

    pub fn save_profile(&mut self, p: &Profile) -> R<i64> {
        self.store.save_profile(p).map_err(e)
    }

    pub fn delete_profile(&mut self, id: i64) -> R<()> {
        self.store.delete_profile(id).map_err(e)
    }

    pub fn activate(&mut self, id: i64) -> R<()> {
        self.store.set_active(id).map_err(e)
    }

    fn active(&self) -> R<Profile> {
        self.store.active_profile().map_err(e)?.ok_or_else(|| "aucun profil actif".to_string())
    }

    fn active_id(&self) -> R<i64> {
        self.active()?.id.ok_or_else(|| "profil sans identifiant".to_string())
    }

    pub fn window_rules(&self) -> R<Vec<WindowRule>> {
        self.store.window_rules(self.active_id()?).map_err(e)
    }

    pub fn save_window_rules(&mut self, rules: &[WindowRule]) -> R<()> {
        let id = self.active_id()?;
        self.store.replace_window_rules(id, rules).map_err(e)
    }

    pub fn icon_rules(&self) -> R<Vec<IconRule>> {
        self.store.icon_rules(self.active_id()?).map_err(e)
    }

    pub fn save_icon_rules(&mut self, rules: &[IconRule]) -> R<()> {
        let id = self.active_id()?;
        self.store.replace_icon_rules(id, rules).map_err(e)
    }

    /// Range toutes les fenêtres selon les règles du profil actif.
    pub fn arrange_windows(&self, snap_unmatched: bool) -> R<Report> {
        let p = self.active()?;
        let rules = self.store.window_rules(p.id.unwrap_or_default()).map_err(e)?;
        let mons = self.desktop.monitors().map_err(e)?;
        let wins = self.desktop.windows().map_err(e)?;
        let moves = plan_windows(&p, &mons, &wins, &rules, snap_unmatched);
        let r = apply_window_moves(self.desktop.as_ref(), &moves);
        Ok(Report { applied: r.applied, failed: r.failed })
    }

    /// Place la fenêtre active dans la zone `zone_index` de son écran (raccourci Ctrl+Alt+N).
    pub fn snap_foreground(&self, zone_index: usize) -> R<()> {
        let p = self.active()?;
        let w = self.desktop.foreground_window().map_err(e)?.ok_or("aucune fenêtre active")?;
        let mons = self.desktop.monitors().map_err(e)?;
        let mon = mons.iter().find(|m| m.key == w.monitor_key).or_else(|| mons.first()).ok_or("aucun écran")?;
        let layout = p.layout_for(&mon.key).ok_or("aucune disposition pour cet écran")?;
        let zone = layout.zones.get(zone_index).ok_or("zone inexistante")?;
        if !zone.kind.accepts_windows() {
            return Err("cette zone est réservée aux icônes".into());
        }
        let rect = layout.zone_rects(&mon.work_area)[zone_index];
        self.desktop.move_window(w.handle, rect).map_err(e)
    }

    fn primary(&self) -> R<Monitor> {
        let mons = self.desktop.monitors().map_err(e)?;
        mons.iter().find(|m| m.primary).or_else(|| mons.first()).cloned().ok_or_else(|| "aucun écran".into())
    }

    /// Aperçu du rangement des icônes (écran principal), sans rien déplacer.
    pub fn preview_icons(&self) -> R<Vec<IconPlacement>> {
        let p = self.active()?;
        let mon = self.primary()?;
        let layout = p.layout_for(&mon.key).ok_or("aucune disposition pour l'écran principal")?;
        let rules = self.icon_rules()?;
        let icons = self.desktop.desktop_icons().map_err(e)?;
        let (cw, ch) = self.desktop.icon_cell().map_err(e)?;
        Ok(plan_icons(layout, &mon.work_area, &icons, &rules, cw, ch))
    }

    /// Sauvegarde les positions actuelles puis range les icônes.
    pub fn arrange_icons(&mut self, label: &str) -> R<Report> {
        let plan = self.preview_icons()?;
        let current: Vec<(String, i32, i32)> =
            self.desktop.desktop_icons().map_err(e)?.into_iter().map(|i| (i.name, i.x, i.y)).collect();
        self.store.save_snapshot(label, &current).map_err(e)?;
        self.store.prune_snapshots(KEEP_SNAPSHOTS).map_err(e)?;
        let r = apply_icon_placements(self.desktop.as_ref(), &plan);
        Ok(Report { applied: r.applied, failed: r.failed })
    }

    pub fn snapshots(&self) -> R<Vec<Snapshot>> {
        self.store.snapshots().map_err(e)
    }

    /// Remet les icônes comme dans l'instantané (par nom ; les icônes inconnues sont ignorées).
    pub fn restore_snapshot(&self, id: i64) -> R<Report> {
        let snap = self.snapshots()?.into_iter().find(|s| s.id == id).ok_or("instantané introuvable")?;
        let icons = self.desktop.desktop_icons().map_err(e)?;
        let mut rep = Report { applied: 0, failed: vec![] };
        for (name, x, y) in snap.positions {
            match icons.iter().find(|i| i.name == name) {
                Some(i) => match self.desktop.set_icon_position(i.index, x, y) {
                    Ok(()) => rep.applied += 1,
                    Err(err) => rep.failed.push(format!("{name} : {err}")),
                },
                None => rep.failed.push(format!("{name} : absente du bureau")),
            }
        }
        Ok(rep)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use dsdo_platform::mock::MockDesktop;

    fn svc() -> Service {
        let mut s = Service::new(Store::open_in_memory().unwrap(), Box::new(MockDesktop::demo()), true);
        s.ensure_default_profile().unwrap();
        s
    }

    #[test]
    fn first_launch_creates_default_profile_once() {
        let mut s = svc();
        s.ensure_default_profile().unwrap();
        let o = s.overview().unwrap();
        assert_eq!(o.profiles.len(), 1);
        assert!(o.active_id.is_some());
        assert_eq!(o.monitors.len(), 2);
        assert_eq!(s.icon_rules().unwrap().len(), 6);
    }

    #[test]
    fn arrange_icons_then_restore() {
        let mut s = svc();
        let before = s.desktop.desktop_icons().unwrap();
        let rep = s.arrange_icons("test").unwrap();
        assert!(rep.applied > 0 && rep.failed.is_empty());
        let after = s.desktop.desktop_icons().unwrap();
        assert_ne!(before, after);
        let snap = &s.snapshots().unwrap()[0];
        let rep = s.restore_snapshot(snap.id).unwrap();
        assert_eq!(rep.applied, before.len());
        assert_eq!(s.desktop.desktop_icons().unwrap(), before);
    }

    #[test]
    fn rules_and_snapping() {
        let mut s = svc();
        s.save_window_rules(&[WindowRule {
            id: None,
            name: "Code au centre".into(),
            exe_pattern: Some("code.exe".into()),
            title_contains: None,
            monitor_key: None,
            zone_index: 2,
            priority: 1,
            enabled: true,
        }])
        .unwrap();
        let rep = s.arrange_windows(false).unwrap();
        assert_eq!(rep.applied, 1);
        s.snap_foreground(0).unwrap();
        assert!(s.snap_foreground(99).is_err());
        assert!(s.preset("cols3", "*").unwrap().zones.len() == 3);
        assert!(s.preset("x", "*").is_err());
    }
}
