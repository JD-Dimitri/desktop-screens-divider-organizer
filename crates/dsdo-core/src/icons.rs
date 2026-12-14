//! Rangement des icônes du bureau par zones.

use crate::geometry::Rect;
use crate::model::Layout;
use serde::{Deserialize, Serialize};

/// Catégorie d'icône déduite du nom de fichier.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum IconCategory {
    Folder,
    Document,
    Image,
    Video,
    Audio,
    Archive,
    Shortcut,
    Other,
}

impl IconCategory {
    pub const ALL: [IconCategory; 8] = [
        IconCategory::Folder,
        IconCategory::Document,
        IconCategory::Image,
        IconCategory::Video,
        IconCategory::Audio,
        IconCategory::Archive,
        IconCategory::Shortcut,
        IconCategory::Other,
    ];

    pub fn as_str(self) -> &'static str {
        match self {
            IconCategory::Folder => "folder",
            IconCategory::Document => "document",
            IconCategory::Image => "image",
            IconCategory::Video => "video",
            IconCategory::Audio => "audio",
            IconCategory::Archive => "archive",
            IconCategory::Shortcut => "shortcut",
            IconCategory::Other => "other",
        }
    }

    pub fn parse(s: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|c| c.as_str() == s)
    }
}

/// Catégorise un élément du bureau. `is_dir` vient du système quand il est connu.
pub fn categorize(name: &str, is_dir: bool) -> IconCategory {
    if is_dir {
        return IconCategory::Folder;
    }
    let ext = match name.rsplit_once('.') {
        Some((stem, e)) if !stem.is_empty() => e.to_ascii_lowercase(),
        _ => return IconCategory::Other,
    };
    match ext.as_str() {
        "lnk" | "url" | "desktop" | "app" | "exe" | "appref-ms" => IconCategory::Shortcut,
        "pdf" | "doc" | "docx" | "odt" | "rtf" | "txt" | "md" | "xls" | "xlsx" | "ods" | "csv" | "ppt" | "pptx"
        | "odp" => IconCategory::Document,
        "png" | "jpg" | "jpeg" | "gif" | "bmp" | "webp" | "svg" | "heic" | "tif" | "tiff" => IconCategory::Image,
        "mp4" | "mkv" | "avi" | "mov" | "wmv" | "webm" => IconCategory::Video,
        "mp3" | "wav" | "flac" | "ogg" | "m4a" | "aac" => IconCategory::Audio,
        "zip" | "rar" | "7z" | "tar" | "gz" | "bz2" | "xz" | "iso" => IconCategory::Archive,
        _ => IconCategory::Other,
    }
}

/// Icône présente sur le bureau.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DesktopIcon {
    /// Position dans la liste du bureau (index système).
    pub index: usize,
    pub name: String,
    pub is_dir: bool,
    /// Position actuelle (coin haut-gauche), coordonnées du bureau.
    pub x: i32,
    pub y: i32,
}

/// Règle « catégorie → zone » (ou nom précis → zone, prioritaire).
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct IconRule {
    pub id: Option<i64>,
    pub category: Option<IconCategory>,
    /// Nom exact (insensible à la casse) ; prioritaire sur la catégorie.
    pub name_equals: Option<String>,
    pub zone_index: usize,
}

/// Position cible calculée pour une icône.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct IconPlacement {
    pub index: usize,
    pub x: i32,
    pub y: i32,
    pub zone_index: usize,
    /// Vrai si la zone est pleine et que l'icône a été empilée en débordement.
    pub overflow: bool,
}

/// Cases disponibles dans une zone, remplies colonne par colonne comme le bureau Windows.
pub fn grid_slots(zone: &Rect, cell_w: i32, cell_h: i32) -> Vec<(i32, i32)> {
    let cell_w = cell_w.max(1);
    let cell_h = cell_h.max(1);
    let cols = (zone.w / cell_w).max(0);
    let rows = (zone.h / cell_h).max(0);
    let mut v = Vec::with_capacity((cols * rows) as usize);
    for c in 0..cols {
        for r in 0..rows {
            v.push((zone.x + c * cell_w, zone.y + r * cell_h));
        }
    }
    v
}

fn zone_for(icon: &DesktopIcon, rules: &[IconRule]) -> Option<usize> {
    let lname = icon.name.to_lowercase();
    if let Some(r) = rules.iter().find(|r| r.name_equals.as_ref().is_some_and(|n| n.to_lowercase() == lname)) {
        return Some(r.zone_index);
    }
    let cat = categorize(&icon.name, icon.is_dir);
    rules
        .iter()
        .find(|r| r.name_equals.is_none() && r.category == Some(cat))
        .or_else(|| rules.iter().find(|r| r.name_equals.is_none() && r.category == Some(IconCategory::Other)))
        .map(|r| r.zone_index)
}

/// Calcule la position de chaque icône. Les icônes sans règle ou visant une zone
/// qui n'accepte pas d'icônes ne bougent pas. Tri alphabétique dans chaque zone.
pub fn plan_icons(
    layout: &Layout,
    work_area: &Rect,
    icons: &[DesktopIcon],
    rules: &[IconRule],
    cell_w: i32,
    cell_h: i32,
) -> Vec<IconPlacement> {
    let rects = layout.zone_rects(work_area);
    let mut per_zone: Vec<Vec<&DesktopIcon>> = vec![Vec::new(); layout.zones.len()];
    for icon in icons {
        if let Some(z) = zone_for(icon, rules) {
            if layout.zones.get(z).is_some_and(|zone| zone.kind.accepts_icons()) {
                per_zone[z].push(icon);
            }
        }
    }
    let mut out = Vec::new();
    for (z, list) in per_zone.iter_mut().enumerate() {
        list.sort_by_key(|i| (!i.is_dir, i.name.to_lowercase()));
        let slots = grid_slots(&rects[z], cell_w, cell_h);
        for (k, icon) in list.iter().enumerate() {
            let (x, y, overflow) = match slots.get(k) {
                Some(&(x, y)) => (x, y, false),
                // Débordement : on empile en décalé dans la dernière case de la zone.
                None => {
                    let (lx, ly) = slots.last().copied().unwrap_or((rects[z].x, rects[z].y));
                    let d = ((k - slots.len()) as i32 + 1) * 6;
                    (lx + d, ly + d, true)
                }
            };
            out.push(IconPlacement { index: icon.index, x, y, zone_index: z, overflow });
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::ZoneKind;
    use crate::presets;

    fn icon(i: usize, n: &str, dir: bool) -> DesktopIcon {
        DesktopIcon { index: i, name: n.into(), is_dir: dir, x: 0, y: 0 }
    }

    fn rule(cat: Option<IconCategory>, name: Option<&str>, z: usize) -> IconRule {
        IconRule { id: None, category: cat, name_equals: name.map(Into::into), zone_index: z }
    }

    #[test]
    fn categories() {
        assert_eq!(categorize("Rapport.PDF", false), IconCategory::Document);
        assert_eq!(categorize("photo.jpeg", false), IconCategory::Image);
        assert_eq!(categorize("Chrome.lnk", false), IconCategory::Shortcut);
        assert_eq!(categorize(".bashrc", false), IconCategory::Other);
        assert_eq!(categorize("Projets", true), IconCategory::Folder);
        assert_eq!(categorize("sans_extension", false), IconCategory::Other);
        for c in IconCategory::ALL {
            assert_eq!(IconCategory::parse(c.as_str()), Some(c));
        }
    }

    #[test]
    fn slots_column_major() {
        let s = grid_slots(&Rect::new(0, 0, 200, 300), 100, 100);
        assert_eq!(s, vec![(0, 0), (0, 100), (0, 200), (100, 0), (100, 100), (100, 200)]);
    }

    #[test]
    fn plan_sorted_with_overflow_and_name_priority() {
        let mut l = presets::columns("c", "*", 2);
        l.gap = 0;
        let area = Rect::new(0, 0, 200, 200);
        let icons = [
            icon(0, "b.pdf", false),
            icon(1, "a.pdf", false),
            icon(2, "Dossier", true),
            icon(3, "special.pdf", false),
            icon(4, "z.pdf", false),
        ];
        let rules = [rule(Some(IconCategory::Document), None, 0), rule(None, Some("SPECIAL.pdf"), 1)];
        let p = plan_icons(&l, &area, &icons, &rules, 100, 100);
        // Zone 0 : 1 colonne × 2 lignes = 2 cases ; a, b, z → z déborde ; dossier sans règle.
        let z0: Vec<_> = p.iter().filter(|x| x.zone_index == 0).collect();
        assert_eq!(z0.iter().map(|x| x.index).collect::<Vec<_>>(), vec![1, 0, 4]);
        assert_eq!((z0[0].x, z0[0].y), (0, 0));
        assert_eq!((z0[1].x, z0[1].y), (0, 100));
        assert!(z0[2].overflow);
        let z1: Vec<_> = p.iter().filter(|x| x.zone_index == 1).collect();
        assert_eq!(z1.len(), 1);
        assert_eq!((z1[0].index, z1[0].x), (3, 100));
        assert!(!p.iter().any(|x| x.index == 2));
    }

    #[test]
    fn fallback_other_and_windows_only_zone() {
        let mut l = presets::columns("c", "*", 2);
        l.zones[1].kind = ZoneKind::Windows;
        let area = Rect::new(0, 0, 400, 400);
        let icons = [icon(0, "x.bin", false), icon(1, "y.mp3", false)];
        let rules = [rule(Some(IconCategory::Other), None, 0), rule(Some(IconCategory::Audio), None, 1)];
        let p = plan_icons(&l, &area, &icons, &rules, 80, 80);
        assert_eq!(p.len(), 1);
        assert_eq!(p[0].index, 0);
    }
}
