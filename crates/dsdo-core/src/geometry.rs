//! Géométrie : rectangles en pixels et rectangles fractionnaires (0..1)
//! relatifs à la zone de travail d'un écran.

use serde::{Deserialize, Serialize};

/// Rectangle en pixels physiques (coordonnées du bureau virtuel, peuvent être négatives).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct Rect {
    pub x: i32,
    pub y: i32,
    pub w: i32,
    pub h: i32,
}

impl Rect {
    pub const fn new(x: i32, y: i32, w: i32, h: i32) -> Self {
        Self { x, y, w, h }
    }

    pub fn right(&self) -> i32 {
        self.x + self.w
    }

    pub fn bottom(&self) -> i32 {
        self.y + self.h
    }

    pub fn area(&self) -> i64 {
        i64::from(self.w.max(0)) * i64::from(self.h.max(0))
    }

    pub fn contains(&self, px: i32, py: i32) -> bool {
        px >= self.x && px < self.right() && py >= self.y && py < self.bottom()
    }

    pub fn center(&self) -> (i32, i32) {
        (self.x + self.w / 2, self.y + self.h / 2)
    }

    /// Intersection de deux rectangles (None si vide).
    pub fn intersect(&self, o: &Rect) -> Option<Rect> {
        let x = self.x.max(o.x);
        let y = self.y.max(o.y);
        let r = self.right().min(o.right());
        let b = self.bottom().min(o.bottom());
        (r > x && b > y).then(|| Rect::new(x, y, r - x, b - y))
    }

    /// Réduit le rectangle d'une marge (espacement entre zones), sans passer sous 1 px.
    pub fn inset(&self, gap: i32) -> Rect {
        let gap = gap.max(0);
        Rect::new(self.x + gap, self.y + gap, (self.w - 2 * gap).max(1), (self.h - 2 * gap).max(1))
    }
}

/// Rectangle fractionnaire, chaque valeur dans [0, 1], relatif à la zone de travail.
/// Permet qu'une disposition reste valable quelle que soit la résolution.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct FracRect {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

impl FracRect {
    pub const FULL: FracRect = FracRect { x: 0.0, y: 0.0, w: 1.0, h: 1.0 };

    pub fn new(x: f64, y: f64, w: f64, h: f64) -> Self {
        Self { x, y, w, h }
    }

    /// Vrai si le rectangle est entièrement dans [0,1]² et non vide.
    pub fn is_valid(&self) -> bool {
        let eps = 1e-9;
        self.w > 0.0
            && self.h > 0.0
            && self.x >= -eps
            && self.y >= -eps
            && self.x + self.w <= 1.0 + eps
            && self.y + self.h <= 1.0 + eps
    }

    /// Projette en pixels dans `area`. Les bords sont arrondis de façon à ce que
    /// deux zones adjacentes partagent exactement le même bord (pas de trou d'1 px).
    pub fn to_pixels(&self, area: &Rect) -> Rect {
        let fx = |f: f64| area.x + (f * f64::from(area.w)).round() as i32;
        let fy = |f: f64| area.y + (f * f64::from(area.h)).round() as i32;
        let x0 = fx(self.x);
        let y0 = fy(self.y);
        let x1 = fx(self.x + self.w);
        let y1 = fy(self.y + self.h);
        Rect::new(x0, y0, (x1 - x0).max(1), (y1 - y0).max(1))
    }

    /// Inverse de `to_pixels` (utile pour l'éditeur de zones).
    pub fn from_pixels(r: &Rect, area: &Rect) -> Self {
        let aw = f64::from(area.w.max(1));
        let ah = f64::from(area.h.max(1));
        Self {
            x: f64::from(r.x - area.x) / aw,
            y: f64::from(r.y - area.y) / ah,
            w: f64::from(r.w) / aw,
            h: f64::from(r.h) / ah,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn halves_share_edge_without_gap() {
        let area = Rect::new(0, 0, 1921, 1080);
        let left = FracRect::new(0.0, 0.0, 0.5, 1.0).to_pixels(&area);
        let right = FracRect::new(0.5, 0.0, 0.5, 1.0).to_pixels(&area);
        assert_eq!(left.right(), right.x);
        assert_eq!(right.right(), 1921);
    }

    #[test]
    fn negative_origin_monitor() {
        let area = Rect::new(-1920, 0, 1920, 1040);
        let r = FracRect::FULL.to_pixels(&area);
        assert_eq!(r, area);
        assert!(r.contains(-1, 10));
        assert!(!r.contains(0, 10));
    }

    #[test]
    fn roundtrip_pixels() {
        let area = Rect::new(100, 50, 1000, 500);
        let f = FracRect::new(0.25, 0.5, 0.5, 0.5);
        let p = f.to_pixels(&area);
        assert_eq!(p, Rect::new(350, 300, 500, 250));
        assert_eq!(FracRect::from_pixels(&p, &area), f);
    }

    #[test]
    fn intersect_and_inset() {
        let a = Rect::new(0, 0, 100, 100);
        let b = Rect::new(50, 50, 100, 100);
        assert_eq!(a.intersect(&b), Some(Rect::new(50, 50, 50, 50)));
        assert_eq!(a.intersect(&Rect::new(200, 0, 10, 10)), None);
        assert_eq!(a.inset(5), Rect::new(5, 5, 90, 90));
        assert_eq!(Rect::new(0, 0, 4, 4).inset(10).w, 1);
    }

    #[test]
    fn validity() {
        assert!(FracRect::FULL.is_valid());
        assert!(!FracRect::new(0.6, 0.0, 0.5, 1.0).is_valid());
        assert!(!FracRect::new(0.0, 0.0, 0.0, 1.0).is_valid());
    }
}
