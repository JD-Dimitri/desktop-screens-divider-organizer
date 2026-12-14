//! Modèle métier : écrans, zones, dispositions et profils.

use crate::geometry::{FracRect, Rect};
use serde::{Deserialize, Serialize};
use thiserror::Error;

/// Nombre maximal de zones par disposition (raccourcis Ctrl+Alt+1..9 + confort d'édition).
pub const MAX_ZONES: usize = 32;

#[derive(Debug, Error, PartialEq)]
pub enum ModelError {
    #[error("le nom ne peut pas être vide")]
    EmptyName,
    #[error("la zone {0} sort de l'écran ou est vide")]
    InvalidZoneRect(usize),
    #[error("trop de zones ({0}, maximum {MAX_ZONES})")]
    TooManyZones(usize),
    #[error("couleur invalide : {0} (attendu #RRGGBB)")]
    InvalidColor(String),
}

/// Écran physique tel que vu par le système.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Monitor {
    /// Identifiant stable fourni par le système (ex. `\\.\DISPLAY1`).
    pub key: String,
    pub name: String,
    /// Surface totale de l'écran.
    pub bounds: Rect,
    /// Surface utile (sans la barre des tâches).
    pub work_area: Rect,
    /// Facteur d'échelle (1.0 = 96 dpi).
    pub scale: f64,
    pub primary: bool,
}

/// Usage d'une zone.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum ZoneKind {
    /// Reçoit des fenêtres et des icônes.
    #[default]
    Mixed,
    /// Reçoit uniquement des fenêtres.
    Windows,
    /// Reçoit uniquement des icônes du bureau.
    Icons,
}

impl ZoneKind {
    pub fn accepts_windows(self) -> bool {
        matches!(self, ZoneKind::Mixed | ZoneKind::Windows)
    }
    pub fn accepts_icons(self) -> bool {
        matches!(self, ZoneKind::Mixed | ZoneKind::Icons)
    }
    pub fn as_str(self) -> &'static str {
        match self {
            ZoneKind::Mixed => "mixed",
            ZoneKind::Windows => "windows",
            ZoneKind::Icons => "icons",
        }
    }
    pub fn parse(s: &str) -> Option<Self> {
        match s {
            "mixed" => Some(ZoneKind::Mixed),
            "windows" => Some(ZoneKind::Windows),
            "icons" => Some(ZoneKind::Icons),
            _ => None,
        }
    }
}

/// Zone d'un écran.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Zone {
    pub id: Option<i64>,
    pub name: String,
    pub rect: FracRect,
    pub kind: ZoneKind,
    /// Couleur d'affichage `#RRGGBB`.
    pub color: String,
}

impl Zone {
    pub fn new(name: impl Into<String>, rect: FracRect) -> Self {
        Self { id: None, name: name.into(), rect, kind: ZoneKind::Mixed, color: "#4F7CFF".into() }
    }

    pub fn with_kind(mut self, kind: ZoneKind) -> Self {
        self.kind = kind;
        self
    }
}

fn is_hex_color(c: &str) -> bool {
    c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|ch| ch.is_ascii_hexdigit())
}

/// Disposition : découpage d'un écran en zones.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Layout {
    pub id: Option<i64>,
    pub name: String,
    /// Clé de l'écran visé ; `*` = n'importe quel écran.
    pub monitor_key: String,
    /// Espacement en pixels entre fenêtres et bords de zone.
    pub gap: i32,
    pub zones: Vec<Zone>,
}

impl Layout {
    pub fn new(name: impl Into<String>, monitor_key: impl Into<String>, zones: Vec<Zone>) -> Self {
        Self { id: None, name: name.into(), monitor_key: monitor_key.into(), gap: 8, zones }
    }

    pub fn validate(&self) -> Result<(), ModelError> {
        if self.name.trim().is_empty() {
            return Err(ModelError::EmptyName);
        }
        if self.zones.len() > MAX_ZONES {
            return Err(ModelError::TooManyZones(self.zones.len()));
        }
        for (i, z) in self.zones.iter().enumerate() {
            if !z.rect.is_valid() {
                return Err(ModelError::InvalidZoneRect(i));
            }
            if z.name.trim().is_empty() {
                return Err(ModelError::EmptyName);
            }
            if !is_hex_color(&z.color) {
                return Err(ModelError::InvalidColor(z.color.clone()));
            }
        }
        Ok(())
    }

    /// Rectangles en pixels de chaque zone, marge (gap) appliquée.
    pub fn zone_rects(&self, work_area: &Rect) -> Vec<Rect> {
        self.zones.iter().map(|z| z.rect.to_pixels(work_area).inset(self.gap / 2)).collect()
    }

    /// Zone de fenêtres sous le point (la plus petite si plusieurs se chevauchent).
    pub fn window_zone_at(&self, work_area: &Rect, px: i32, py: i32) -> Option<usize> {
        self.zones
            .iter()
            .enumerate()
            .filter(|(_, z)| z.kind.accepts_windows())
            .map(|(i, z)| (i, z.rect.to_pixels(work_area)))
            .filter(|(_, r)| r.contains(px, py))
            .min_by_key(|(_, r)| r.area())
            .map(|(i, _)| i)
    }

    /// Zone de fenêtres qui recouvre le plus la fenêtre donnée.
    pub fn best_window_zone(&self, work_area: &Rect, window: &Rect) -> Option<usize> {
        self.zones
            .iter()
            .enumerate()
            .filter(|(_, z)| z.kind.accepts_windows())
            .filter_map(|(i, z)| z.rect.to_pixels(work_area).intersect(window).map(|r| (i, r.area())))
            .max_by_key(|(_, a)| *a)
            .map(|(i, _)| i)
    }
}

/// Profil : ensemble de dispositions (une par écran) activable d'un coup.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Profile {
    pub id: Option<i64>,
    pub name: String,
    pub active: bool,
    pub layouts: Vec<Layout>,
}

impl Profile {
    pub fn new(name: impl Into<String>) -> Self {
        Self { id: None, name: name.into(), active: false, layouts: vec![] }
    }

    /// Disposition à utiliser pour un écran : correspondance exacte, sinon générique `*`.
    pub fn layout_for(&self, monitor_key: &str) -> Option<&Layout> {
        self.layouts
            .iter()
            .find(|l| l.monitor_key == monitor_key)
            .or_else(|| self.layouts.iter().find(|l| l.monitor_key == "*"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::presets;

    fn area() -> Rect {
        Rect::new(0, 0, 2000, 1000)
    }

    #[test]
    fn zone_at_point_prefers_smallest() {
        let mut l = presets::columns("cols", "*", 2);
        l.zones.push(Zone::new("petite", FracRect::new(0.0, 0.0, 0.2, 0.2)));
        assert_eq!(l.window_zone_at(&area(), 100, 100), Some(2));
        assert_eq!(l.window_zone_at(&area(), 100, 900), Some(0));
        assert_eq!(l.window_zone_at(&area(), 1500, 900), Some(1));
        assert_eq!(l.window_zone_at(&area(), 3000, 900), None);
    }

    #[test]
    fn icon_only_zone_ignored_for_windows() {
        let mut l = presets::columns("cols", "*", 2);
        l.zones[0].kind = ZoneKind::Icons;
        assert_eq!(l.window_zone_at(&area(), 100, 100), None);
        assert_eq!(l.best_window_zone(&area(), &Rect::new(0, 0, 1200, 500)), Some(1));
    }

    #[test]
    fn best_zone_by_overlap() {
        let l = presets::columns("cols", "*", 2);
        assert_eq!(l.best_window_zone(&area(), &Rect::new(800, 0, 600, 500)), Some(1));
        assert_eq!(l.best_window_zone(&area(), &Rect::new(5000, 0, 10, 10)), None);
    }

    #[test]
    fn validation() {
        let mut l = presets::grid("g", "*", 2, 2);
        assert!(l.validate().is_ok());
        l.zones[0].color = "bleu".into();
        assert_eq!(l.validate(), Err(ModelError::InvalidColor("bleu".into())));
        l.zones[0].color = "#00ff00".into();
        l.zones[1].rect = FracRect::new(0.9, 0.0, 0.5, 1.0);
        assert_eq!(l.validate(), Err(ModelError::InvalidZoneRect(1)));
        l.name = " ".into();
        assert_eq!(l.validate(), Err(ModelError::EmptyName));
    }

    #[test]
    fn gap_applied() {
        let mut l = presets::columns("c", "*", 2);
        l.gap = 10;
        let r = l.zone_rects(&area());
        assert_eq!(r[0], Rect::new(5, 5, 990, 990));
    }

    #[test]
    fn profile_layout_fallback() {
        let mut p = Profile::new("Travail");
        p.layouts.push(presets::columns("générique", "*", 3));
        p.layouts.push(presets::columns("écran 2", "DISPLAY2", 2));
        assert_eq!(p.layout_for("DISPLAY2").unwrap().zones.len(), 2);
        assert_eq!(p.layout_for("DISPLAY9").unwrap().zones.len(), 3);
        assert_eq!(ZoneKind::parse(ZoneKind::Icons.as_str()), Some(ZoneKind::Icons));
    }
}
