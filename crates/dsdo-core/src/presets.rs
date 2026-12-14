//! Dispositions prédéfinies proposées dans l'éditeur.

use crate::geometry::FracRect;
use crate::model::{Layout, Zone};

const PALETTE: [&str; 8] = ["#4F7CFF", "#22B07D", "#F2A93B", "#E5546C", "#8E6CF0", "#1FB5C9", "#C97B2A", "#6B7A90"];

fn color(i: usize) -> String {
    PALETTE[i % PALETTE.len()].to_string()
}

/// `n` colonnes de même largeur.
pub fn columns(name: &str, monitor_key: &str, n: usize) -> Layout {
    grid(name, monitor_key, 1, n)
}

/// `n` lignes de même hauteur.
pub fn rows(name: &str, monitor_key: &str, n: usize) -> Layout {
    grid(name, monitor_key, n, 1)
}

/// Grille `rows` × `cols`.
pub fn grid(name: &str, monitor_key: &str, rows: usize, cols: usize) -> Layout {
    let rows = rows.max(1);
    let cols = cols.max(1);
    let mut zones = Vec::with_capacity(rows * cols);
    for r in 0..rows {
        for c in 0..cols {
            let i = r * cols + c;
            let mut z = Zone::new(
                format!("Zone {}", i + 1),
                FracRect::new(c as f64 / cols as f64, r as f64 / rows as f64, 1.0 / cols as f64, 1.0 / rows as f64),
            );
            z.color = color(i);
            zones.push(z);
        }
    }
    Layout::new(name, monitor_key, zones)
}

/// Zone principale au centre (60 %) et deux colonnes latérales empilées.
pub fn priority(name: &str, monitor_key: &str) -> Layout {
    let spec = [
        ("Gauche haut", FracRect::new(0.0, 0.0, 0.2, 0.5)),
        ("Gauche bas", FracRect::new(0.0, 0.5, 0.2, 0.5)),
        ("Principale", FracRect::new(0.2, 0.0, 0.6, 1.0)),
        ("Droite haut", FracRect::new(0.8, 0.0, 0.2, 0.5)),
        ("Droite bas", FracRect::new(0.8, 0.5, 0.2, 0.5)),
    ];
    let zones = spec
        .iter()
        .enumerate()
        .map(|(i, (n, r))| {
            let mut z = Zone::new(*n, *r);
            z.color = color(i);
            z
        })
        .collect();
    Layout::new(name, monitor_key, zones)
}

/// Liste des préréglages (identifiant, libellé) pour l'interface.
pub fn catalog() -> Vec<(&'static str, &'static str)> {
    vec![
        ("cols2", "2 colonnes"),
        ("cols3", "3 colonnes"),
        ("rows2", "2 lignes"),
        ("grid4", "Grille 2 × 2"),
        ("grid6", "Grille 2 × 3"),
        ("priority", "Prioritaire (centre + côtés)"),
    ]
}

/// Construit un préréglage par identifiant.
pub fn build(id: &str, monitor_key: &str) -> Option<Layout> {
    let label = catalog().into_iter().find(|(k, _)| *k == id)?.1;
    Some(match id {
        "cols2" => columns(label, monitor_key, 2),
        "cols3" => columns(label, monitor_key, 3),
        "rows2" => rows(label, monitor_key, 2),
        "grid4" => grid(label, monitor_key, 2, 2),
        "grid6" => grid(label, monitor_key, 2, 3),
        "priority" => priority(label, monitor_key),
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::geometry::Rect;

    #[test]
    fn every_preset_is_valid_and_covers_screen() {
        let area = Rect::new(0, 0, 2560, 1400);
        for (id, _) in catalog() {
            let l = build(id, "*").unwrap();
            l.validate().unwrap();
            let total: i64 = l.zones.iter().map(|z| z.rect.to_pixels(&area).area()).sum();
            assert_eq!(total, area.area(), "préréglage {id}");
        }
        assert!(build("inconnu", "*").is_none());
    }
}
