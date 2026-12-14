//! Règles d'affectation automatique des fenêtres aux zones et calcul du plan
//! de déplacement.

use crate::geometry::Rect;
use crate::model::{Monitor, Profile};
use serde::{Deserialize, Serialize};

/// Fenêtre de premier niveau observée sur le bureau.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WindowInfo {
    /// Identifiant opaque (HWND sous Windows).
    pub handle: u64,
    pub title: String,
    /// Nom de l'exécutable, ex. `chrome.exe`.
    pub exe: String,
    pub rect: Rect,
    pub monitor_key: String,
}

/// Règle : « les fenêtres qui correspondent vont dans la zone N ».
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WindowRule {
    pub id: Option<i64>,
    pub name: String,
    /// Motif sur l'exécutable (`*` joker, insensible à la casse). None = tout.
    pub exe_pattern: Option<String>,
    /// Texte contenu dans le titre (insensible à la casse). None = tout.
    pub title_contains: Option<String>,
    /// Écran visé ; None = l'écran où se trouve déjà la fenêtre.
    pub monitor_key: Option<String>,
    /// Index de la zone dans la disposition de l'écran.
    pub zone_index: usize,
    /// Plus petit = évalué en premier.
    pub priority: i32,
    pub enabled: bool,
}

/// Correspondance de motif simple avec `*` (insensible à la casse).
pub fn glob_match(pattern: &str, text: &str) -> bool {
    let p: Vec<char> = pattern.to_lowercase().chars().collect();
    let t: Vec<char> = text.to_lowercase().chars().collect();
    let (mut pi, mut ti) = (0usize, 0usize);
    let (mut star, mut mark) = (None, 0usize);
    while ti < t.len() {
        if pi < p.len() && (p[pi] == t[ti] || p[pi] == '?') {
            pi += 1;
            ti += 1;
        } else if pi < p.len() && p[pi] == '*' {
            star = Some(pi);
            mark = ti;
            pi += 1;
        } else if let Some(s) = star {
            pi = s + 1;
            mark += 1;
            ti = mark;
        } else {
            return false;
        }
    }
    while pi < p.len() && p[pi] == '*' {
        pi += 1;
    }
    pi == p.len()
}

impl WindowRule {
    pub fn matches(&self, w: &WindowInfo) -> bool {
        if !self.enabled {
            return false;
        }
        if self.exe_pattern.is_none() && self.title_contains.is_none() {
            return false; // une règle vide ne capture rien, par sécurité
        }
        let exe_ok = self.exe_pattern.as_deref().map_or(true, |p| glob_match(p, &w.exe));
        let title_ok =
            self.title_contains.as_deref().map_or(true, |t| w.title.to_lowercase().contains(&t.to_lowercase()));
        exe_ok && title_ok
    }
}

/// Déplacement à effectuer.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WindowMove {
    pub handle: u64,
    pub target: Rect,
    pub monitor_key: String,
    pub zone_index: usize,
}

/// Calcule les déplacements à appliquer (aucun appel système ici).
///
/// - `snap_unmatched` : si vrai, les fenêtres sans règle sont rangées dans la zone
///   qui les recouvre le plus ; sinon elles ne bougent pas.
pub fn plan_windows(
    profile: &Profile,
    monitors: &[Monitor],
    windows: &[WindowInfo],
    rules: &[WindowRule],
    snap_unmatched: bool,
) -> Vec<WindowMove> {
    let mut sorted: Vec<&WindowRule> = rules.iter().collect();
    sorted.sort_by_key(|r| r.priority);
    let mut moves = Vec::new();
    for w in windows {
        let rule = sorted.iter().find(|r| r.matches(w));
        let monitor_key = rule.and_then(|r| r.monitor_key.clone()).unwrap_or_else(|| w.monitor_key.clone());
        let Some(mon) = monitors.iter().find(|m| m.key == monitor_key) else { continue };
        let Some(layout) = profile.layout_for(&mon.key) else { continue };
        let idx = match rule {
            Some(r) => Some(r.zone_index),
            None if snap_unmatched => layout.best_window_zone(&mon.work_area, &w.rect),
            None => None,
        };
        let Some(idx) = idx else { continue };
        let Some(zone) = layout.zones.get(idx) else { continue };
        if !zone.kind.accepts_windows() {
            continue;
        }
        let target = layout.zone_rects(&mon.work_area)[idx];
        if target != w.rect {
            moves.push(WindowMove { handle: w.handle, target, monitor_key: mon.key.clone(), zone_index: idx });
        }
    }
    moves
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::presets;

    fn mon(key: &str, x: i32) -> Monitor {
        Monitor {
            key: key.into(),
            name: key.into(),
            bounds: Rect::new(x, 0, 1000, 1000),
            work_area: Rect::new(x, 0, 1000, 960),
            scale: 1.0,
            primary: x == 0,
        }
    }

    fn win(h: u64, exe: &str, title: &str, x: i32) -> WindowInfo {
        WindowInfo {
            handle: h,
            title: title.into(),
            exe: exe.into(),
            rect: Rect::new(x + 10, 10, 300, 300),
            monitor_key: if x >= 1000 { "B".into() } else { "A".into() },
        }
    }

    fn rule(exe: Option<&str>, title: Option<&str>, mon: Option<&str>, zone: usize, prio: i32) -> WindowRule {
        WindowRule {
            id: None,
            name: "r".into(),
            exe_pattern: exe.map(Into::into),
            title_contains: title.map(Into::into),
            monitor_key: mon.map(Into::into),
            zone_index: zone,
            priority: prio,
            enabled: true,
        }
    }

    #[test]
    fn glob() {
        assert!(glob_match("chrome.exe", "Chrome.EXE"));
        assert!(glob_match("*code*", "Code.exe"));
        assert!(glob_match("w?rd.exe", "WORD.exe"));
        assert!(!glob_match("*.txt", "a.exe"));
        assert!(glob_match("*", ""));
    }

    #[test]
    fn rules_by_priority_and_monitor() {
        let mut p = Profile::new("p");
        p.layouts.push(presets::columns("c2", "*", 2));
        let mons = [mon("A", 0), mon("B", 1000)];
        let wins = [win(1, "chrome.exe", "Docs", 0), win(2, "code.exe", "main.rs", 0), win(3, "x.exe", "y", 1000)];
        let rules = [
            rule(Some("chrome.exe"), None, None, 1, 10),
            rule(None, Some("docs"), Some("B"), 0, 1), // plus prioritaire
            rule(Some("code*"), None, None, 0, 5),
        ];
        let m = plan_windows(&p, &mons, &wins, &rules, false);
        assert_eq!(m.len(), 2);
        assert_eq!(m[0].handle, 1);
        assert_eq!(m[0].monitor_key, "B");
        assert_eq!(m[0].target, Rect::new(1004, 4, 492, 952));
        assert_eq!(m[1].handle, 2);
        assert_eq!(m[1].zone_index, 0);
    }

    #[test]
    fn snap_unmatched_and_disabled() {
        let mut p = Profile::new("p");
        p.layouts.push(presets::columns("c2", "*", 2));
        let mons = [mon("A", 0)];
        let wins = [win(7, "a.exe", "t", 0)];
        let mut r = rule(Some("a.exe"), None, None, 1, 0);
        r.enabled = false;
        assert!(plan_windows(&p, &mons, &wins, &[r.clone()], false).is_empty());
        let m = plan_windows(&p, &mons, &wins, &[r], true);
        assert_eq!(m[0].zone_index, 0);
    }

    #[test]
    fn empty_rule_and_bad_zone_ignored() {
        let mut p = Profile::new("p");
        p.layouts.push(presets::columns("c2", "*", 2));
        let mons = [mon("A", 0)];
        let wins = [win(1, "a.exe", "t", 0)];
        assert!(plan_windows(&p, &mons, &wins, &[rule(None, None, None, 0, 0)], false).is_empty());
        assert!(plan_windows(&p, &mons, &wins, &[rule(Some("a.exe"), None, None, 9, 0)], false).is_empty());
    }
}
