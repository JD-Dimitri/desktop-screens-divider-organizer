//! Persistance SQLite (voir `crates/dsdo-core/sql/schema_v1.sql` et documents/06-donnees).

use crate::geometry::FracRect;
use crate::icons::{IconCategory, IconRule};
use crate::model::{Layout, ModelError, Profile, Zone, ZoneKind};
use crate::rules::WindowRule;
use rusqlite::{params, Connection, OptionalExtension};
use std::path::Path;
use thiserror::Error;

pub const SCHEMA_V1: &str = include_str!("../sql/schema_v1.sql");
pub const SCHEMA_VERSION: i32 = 1;

#[derive(Debug, Error)]
pub enum StoreError {
    #[error("base de données : {0}")]
    Sql(#[from] rusqlite::Error),
    #[error("données invalides : {0}")]
    Invalid(#[from] ModelError),
    #[error("profil introuvable : {0}")]
    NotFound(i64),
    #[error("version de base {0} plus récente que l'application ({SCHEMA_VERSION})")]
    TooNew(i32),
}

pub type Result<T> = std::result::Result<T, StoreError>;

/// Instantané des positions d'icônes (sauvegarde avant rangement).
#[derive(Debug, Clone, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Snapshot {
    pub id: i64,
    pub label: String,
    pub taken_at: String,
    pub positions: Vec<(String, i32, i32)>,
}

pub struct Store {
    conn: Connection,
}

impl Store {
    pub fn open(path: impl AsRef<Path>) -> Result<Self> {
        Self::init(Connection::open(path)?)
    }

    pub fn open_in_memory() -> Result<Self> {
        Self::init(Connection::open_in_memory()?)
    }

    fn init(conn: Connection) -> Result<Self> {
        conn.pragma_update(None, "foreign_keys", true)?;
        let v: i32 = conn.pragma_query_value(None, "user_version", |r| r.get(0))?;
        if v > SCHEMA_VERSION {
            return Err(StoreError::TooNew(v));
        }
        if v < 1 {
            conn.execute_batch(SCHEMA_V1)?;
            conn.pragma_update(None, "user_version", SCHEMA_VERSION)?;
        }
        Ok(Self { conn })
    }

    pub fn schema_version(&self) -> Result<i32> {
        Ok(self.conn.pragma_query_value(None, "user_version", |r| r.get(0))?)
    }

    // ---------- Profils / dispositions / zones ----------

    /// Crée ou remplace un profil complet (dispositions et zones) dans une transaction.
    /// Retourne l'identifiant du profil.
    pub fn save_profile(&mut self, p: &Profile) -> Result<i64> {
        for l in &p.layouts {
            l.validate()?;
        }
        if p.name.trim().is_empty() {
            return Err(ModelError::EmptyName.into());
        }
        let tx = self.conn.transaction()?;
        let id = match p.id {
            Some(id) => {
                let n = tx.execute("UPDATE profile SET name = ?1 WHERE id = ?2", params![p.name, id])?;
                if n == 0 {
                    return Err(StoreError::NotFound(id));
                }
                tx.execute("DELETE FROM layout WHERE profile_id = ?1", [id])?;
                id
            }
            None => {
                tx.execute("INSERT INTO profile(name) VALUES (?1)", [&p.name])?;
                tx.last_insert_rowid()
            }
        };
        for l in &p.layouts {
            tx.execute(
                "INSERT INTO layout(profile_id, name, monitor_key, gap) VALUES (?1, ?2, ?3, ?4)",
                params![id, l.name, l.monitor_key, l.gap],
            )?;
            let lid = tx.last_insert_rowid();
            for (pos, z) in l.zones.iter().enumerate() {
                tx.execute(
                    "INSERT INTO zone(layout_id, position, name, x, y, w, h, kind, color)
                     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
                    params![lid, pos as i64, z.name, z.rect.x, z.rect.y, z.rect.w, z.rect.h, z.kind.as_str(), z.color],
                )?;
            }
        }
        tx.commit()?;
        if p.active {
            self.set_active(id)?;
        }
        Ok(id)
    }

    pub fn list_profiles(&self) -> Result<Vec<Profile>> {
        let mut st = self.conn.prepare("SELECT id FROM profile ORDER BY name")?;
        let ids: Vec<i64> = st.query_map([], |r| r.get(0))?.collect::<std::result::Result<_, _>>()?;
        ids.into_iter().map(|id| self.load_profile(id)).collect()
    }

    pub fn load_profile(&self, id: i64) -> Result<Profile> {
        let (name, active): (String, bool) = self
            .conn
            .query_row("SELECT name, is_active FROM profile WHERE id = ?1", [id], |r| Ok((r.get(0)?, r.get(1)?)))
            .optional()?
            .ok_or(StoreError::NotFound(id))?;
        let mut st =
            self.conn.prepare("SELECT id, name, monitor_key, gap FROM layout WHERE profile_id = ?1 ORDER BY id")?;
        let mut layouts: Vec<Layout> = st
            .query_map([id], |r| {
                Ok(Layout {
                    id: Some(r.get(0)?),
                    name: r.get(1)?,
                    monitor_key: r.get(2)?,
                    gap: r.get(3)?,
                    zones: vec![],
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        let mut zst = self
            .conn
            .prepare("SELECT id, name, x, y, w, h, kind, color FROM zone WHERE layout_id = ?1 ORDER BY position")?;
        for l in &mut layouts {
            l.zones = zst
                .query_map([l.id], |r| {
                    let kind: String = r.get(6)?;
                    Ok(Zone {
                        id: Some(r.get(0)?),
                        name: r.get(1)?,
                        rect: FracRect::new(r.get(2)?, r.get(3)?, r.get(4)?, r.get(5)?),
                        kind: ZoneKind::parse(&kind).unwrap_or_default(),
                        color: r.get(7)?,
                    })
                })?
                .collect::<std::result::Result<_, _>>()?;
        }
        Ok(Profile { id: Some(id), name, active, layouts })
    }

    pub fn set_active(&mut self, id: i64) -> Result<()> {
        let tx = self.conn.transaction()?;
        tx.execute("UPDATE profile SET is_active = 0 WHERE is_active = 1", [])?;
        if tx.execute("UPDATE profile SET is_active = 1 WHERE id = ?1", [id])? == 0 {
            return Err(StoreError::NotFound(id));
        }
        tx.commit()?;
        Ok(())
    }

    pub fn active_profile(&self) -> Result<Option<Profile>> {
        let id: Option<i64> =
            self.conn.query_row("SELECT id FROM profile WHERE is_active = 1", [], |r| r.get(0)).optional()?;
        id.map(|id| self.load_profile(id)).transpose()
    }

    pub fn delete_profile(&mut self, id: i64) -> Result<()> {
        if self.conn.execute("DELETE FROM profile WHERE id = ?1", [id])? == 0 {
            return Err(StoreError::NotFound(id));
        }
        Ok(())
    }

    // ---------- Règles ----------

    pub fn replace_window_rules(&mut self, profile_id: i64, rules: &[WindowRule]) -> Result<()> {
        let tx = self.conn.transaction()?;
        tx.execute("DELETE FROM window_rule WHERE profile_id = ?1", [profile_id])?;
        for r in rules {
            tx.execute(
                "INSERT INTO window_rule(profile_id, name, exe_pattern, title_contains, monitor_key, zone_index, priority, enabled)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                params![profile_id, r.name, r.exe_pattern, r.title_contains, r.monitor_key, r.zone_index as i64, r.priority, r.enabled],
            )?;
        }
        tx.commit()?;
        Ok(())
    }

    pub fn window_rules(&self, profile_id: i64) -> Result<Vec<WindowRule>> {
        let mut st = self.conn.prepare(
            "SELECT id, name, exe_pattern, title_contains, monitor_key, zone_index, priority, enabled
             FROM window_rule WHERE profile_id = ?1 ORDER BY priority, id",
        )?;
        let v = st
            .query_map([profile_id], |r| {
                Ok(WindowRule {
                    id: Some(r.get(0)?),
                    name: r.get(1)?,
                    exe_pattern: r.get(2)?,
                    title_contains: r.get(3)?,
                    monitor_key: r.get(4)?,
                    zone_index: r.get::<_, i64>(5)? as usize,
                    priority: r.get(6)?,
                    enabled: r.get(7)?,
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        Ok(v)
    }

    pub fn replace_icon_rules(&mut self, profile_id: i64, rules: &[IconRule]) -> Result<()> {
        let tx = self.conn.transaction()?;
        tx.execute("DELETE FROM icon_rule WHERE profile_id = ?1", [profile_id])?;
        for r in rules {
            tx.execute(
                "INSERT INTO icon_rule(profile_id, category, name_equals, zone_index) VALUES (?1, ?2, ?3, ?4)",
                params![profile_id, r.category.map(|c| c.as_str()), r.name_equals, r.zone_index as i64],
            )?;
        }
        tx.commit()?;
        Ok(())
    }

    pub fn icon_rules(&self, profile_id: i64) -> Result<Vec<IconRule>> {
        let mut st = self
            .conn
            .prepare("SELECT id, category, name_equals, zone_index FROM icon_rule WHERE profile_id = ?1 ORDER BY id")?;
        let v = st
            .query_map([profile_id], |r| {
                let cat: Option<String> = r.get(1)?;
                Ok(IconRule {
                    id: Some(r.get(0)?),
                    category: cat.as_deref().and_then(IconCategory::parse),
                    name_equals: r.get(2)?,
                    zone_index: r.get::<_, i64>(3)? as usize,
                })
            })?
            .collect::<std::result::Result<_, _>>()?;
        Ok(v)
    }

    // ---------- Instantanés d'icônes ----------

    pub fn save_snapshot(&mut self, label: &str, positions: &[(String, i32, i32)]) -> Result<i64> {
        let tx = self.conn.transaction()?;
        tx.execute("INSERT INTO icon_snapshot(label) VALUES (?1)", [label])?;
        let id = tx.last_insert_rowid();
        for (n, x, y) in positions {
            tx.execute(
                "INSERT OR REPLACE INTO icon_position(snapshot_id, icon_name, x, y) VALUES (?1, ?2, ?3, ?4)",
                params![id, n, x, y],
            )?;
        }
        tx.commit()?;
        Ok(id)
    }

    pub fn snapshots(&self) -> Result<Vec<Snapshot>> {
        let mut st = self.conn.prepare("SELECT id, label, taken_at FROM icon_snapshot ORDER BY id DESC")?;
        let heads: Vec<(i64, String, String)> =
            st.query_map([], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))?.collect::<std::result::Result<_, _>>()?;
        let mut pst =
            self.conn.prepare("SELECT icon_name, x, y FROM icon_position WHERE snapshot_id = ?1 ORDER BY icon_name")?;
        let mut out = Vec::new();
        for (id, label, taken_at) in heads {
            let positions = pst
                .query_map([id], |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)))?
                .collect::<std::result::Result<_, _>>()?;
            out.push(Snapshot { id, label, taken_at, positions });
        }
        Ok(out)
    }

    /// Garde uniquement les `keep` instantanés les plus récents.
    pub fn prune_snapshots(&mut self, keep: usize) -> Result<usize> {
        Ok(self.conn.execute(
            "DELETE FROM icon_snapshot WHERE id NOT IN (SELECT id FROM icon_snapshot ORDER BY id DESC LIMIT ?1)",
            [keep as i64],
        )?)
    }

    // ---------- Réglages ----------

    pub fn set_setting(&self, key: &str, value: &str) -> Result<()> {
        self.conn.execute(
            "INSERT INTO setting(key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            [key, value],
        )?;
        Ok(())
    }

    pub fn setting(&self, key: &str) -> Result<Option<String>> {
        Ok(self.conn.query_row("SELECT value FROM setting WHERE key = ?1", [key], |r| r.get(0)).optional()?)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::presets;

    fn sample() -> Profile {
        let mut p = Profile::new("Bureau");
        p.layouts.push(presets::priority("Principal", "DISPLAY1"));
        let mut l2 = presets::rows("Secondaire", "*", 2);
        l2.zones[1].kind = ZoneKind::Icons;
        p.layouts.push(l2);
        p.active = true;
        p
    }

    #[test]
    fn roundtrip_profile() {
        let mut s = Store::open_in_memory().unwrap();
        assert_eq!(s.schema_version().unwrap(), 1);
        let id = s.save_profile(&sample()).unwrap();
        let p = s.load_profile(id).unwrap();
        assert!(p.active);
        assert_eq!(p.layouts.len(), 2);
        assert_eq!(p.layouts[0].zones.len(), 5);
        assert_eq!(p.layouts[1].zones[1].kind, ZoneKind::Icons);
        assert_eq!(p.layouts[0].zones[2].name, "Principale");
        // Mise à jour : remplace les dispositions
        let mut p2 = p.clone();
        p2.layouts.truncate(1);
        p2.name = "Bureau 2".into();
        s.save_profile(&p2).unwrap();
        let p3 = s.load_profile(id).unwrap();
        assert_eq!(p3.layouts.len(), 1);
        assert_eq!(p3.name, "Bureau 2");
    }

    #[test]
    fn single_active_and_delete_cascade() {
        let mut s = Store::open_in_memory().unwrap();
        let a = s.save_profile(&sample()).unwrap();
        let mut b = Profile::new("Jeu");
        b.layouts.push(presets::columns("c", "*", 2));
        let b = s.save_profile(&b).unwrap();
        s.set_active(b).unwrap();
        assert_eq!(s.active_profile().unwrap().unwrap().id, Some(b));
        assert!(!s.load_profile(a).unwrap().active);
        s.replace_window_rules(
            b,
            &[WindowRule {
                id: None,
                name: "chrome".into(),
                exe_pattern: Some("chrome.exe".into()),
                title_contains: None,
                monitor_key: None,
                zone_index: 1,
                priority: 1,
                enabled: true,
            }],
        )
        .unwrap();
        assert_eq!(s.window_rules(b).unwrap().len(), 1);
        s.delete_profile(b).unwrap();
        assert!(s.active_profile().unwrap().is_none());
        assert!(s.window_rules(b).unwrap().is_empty());
        assert!(matches!(s.delete_profile(b), Err(StoreError::NotFound(_))));
        assert!(matches!(s.set_active(999), Err(StoreError::NotFound(999))));
    }

    #[test]
    fn invalid_layout_rejected_and_nothing_written() {
        let mut s = Store::open_in_memory().unwrap();
        let mut p = sample();
        p.layouts[0].zones[0].rect = FracRect::new(0.5, 0.0, 0.8, 1.0);
        assert!(matches!(s.save_profile(&p), Err(StoreError::Invalid(_))));
        assert!(s.list_profiles().unwrap().is_empty());
    }

    #[test]
    fn duplicate_monitor_layout_rolls_back() {
        let mut s = Store::open_in_memory().unwrap();
        let mut p = Profile::new("Doublon");
        p.layouts.push(presets::columns("a", "*", 2));
        p.layouts.push(presets::columns("b", "*", 3));
        assert!(matches!(s.save_profile(&p), Err(StoreError::Sql(_))));
        assert!(s.list_profiles().unwrap().is_empty());
    }

    #[test]
    fn icon_rules_snapshots_settings() {
        let mut s = Store::open_in_memory().unwrap();
        let id = s.save_profile(&sample()).unwrap();
        s.replace_icon_rules(
            id,
            &[
                IconRule { id: None, category: Some(IconCategory::Image), name_equals: None, zone_index: 1 },
                IconRule { id: None, category: None, name_equals: Some("Corbeille".into()), zone_index: 0 },
            ],
        )
        .unwrap();
        let r = s.icon_rules(id).unwrap();
        assert_eq!(r[0].category, Some(IconCategory::Image));
        assert_eq!(r[1].name_equals.as_deref(), Some("Corbeille"));

        for i in 0..5 {
            s.save_snapshot(&format!("avant rangement {i}"), &[("a.txt".into(), i, 2), ("b".into(), 3, 4)]).unwrap();
        }
        assert_eq!(s.prune_snapshots(2).unwrap(), 3);
        let snaps = s.snapshots().unwrap();
        assert_eq!(snaps.len(), 2);
        assert_eq!(snaps[0].label, "avant rangement 4");
        assert_eq!(snaps[0].positions[0], ("a.txt".into(), 4, 2));

        assert_eq!(s.setting("theme").unwrap(), None);
        s.set_setting("theme", "sombre").unwrap();
        s.set_setting("theme", "clair").unwrap();
        assert_eq!(s.setting("theme").unwrap().as_deref(), Some("clair"));
    }

    #[test]
    fn database_constraints_are_a_second_safety_net() {
        // Même si la validation Rust était contournée, la base refuse les données incohérentes.
        let mut s = Store::open_in_memory().unwrap();
        let id = s.save_profile(&sample()).unwrap();
        let lid: i64 =
            s.conn.query_row("SELECT id FROM layout WHERE profile_id = ?1 LIMIT 1", [id], |r| r.get(0)).unwrap();
        let bad = [
            "INSERT INTO zone(layout_id, position, name, x, y, w, h) VALUES (?1, 50, 'hors écran', 0.9, 0, 0.5, 1)",
            "INSERT INTO zone(layout_id, position, name, x, y, w, h, kind) VALUES (?1, 51, 'k', 0, 0, 1, 1, 'tout')",
            "INSERT INTO zone(layout_id, position, name, x, y, w, h, color) VALUES (?1, 52, 'c', 0, 0, 1, 1, 'bleu')",
            "INSERT INTO window_rule(profile_id, name, zone_index) VALUES (?1, 'vide', 0)",
            "INSERT INTO layout(profile_id, name) VALUES (?1 + 1000, 'orpheline')",
        ];
        for sql in bad {
            assert!(s.conn.execute(sql, [lid.max(id)]).is_err(), "aurait dû échouer : {sql}");
        }
    }

    #[test]
    fn reopen_file_keeps_data() {
        let dir = std::env::temp_dir().join(format!("dsdo-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("dsdo.sqlite");
        let _ = std::fs::remove_file(&path);
        {
            let mut s = Store::open(&path).unwrap();
            s.save_profile(&sample()).unwrap();
        }
        let s = Store::open(&path).unwrap();
        assert_eq!(s.list_profiles().unwrap().len(), 1);
        drop(s);
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
