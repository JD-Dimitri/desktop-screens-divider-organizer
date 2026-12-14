//! # dsdo-platform
//!
//! Couche système de DSDO. Expose le trait [`Desktop`] et ses implémentations :
//! - [`windows::Win32Desktop`] (Windows, API Win32) ;
//! - [`mock::MockDesktop`] (bureau simulé, utilisé pour les tests et le mode démo) ;
//! - macOS / Linux : prévus (sprint 6), renvoient [`PlatformError::Unsupported`].

use dsdo_core::geometry::Rect;
use dsdo_core::icons::{DesktopIcon, IconPlacement};
use dsdo_core::model::Monitor;
use dsdo_core::rules::{WindowInfo, WindowMove};
use thiserror::Error;

pub mod desktop_dir;
pub mod mock;
#[cfg(windows)]
pub mod windows;

#[derive(Debug, Error)]
pub enum PlatformError {
    #[error("fonction non disponible sur ce système : {0}")]
    Unsupported(&'static str),
    #[error("appel système en échec : {0}")]
    Os(String),
    #[error("fenêtre ou icône introuvable : {0}")]
    NotFound(String),
}

pub type Result<T> = std::result::Result<T, PlatformError>;

/// Accès au bureau du système d'exploitation.
pub trait Desktop {
    fn monitors(&self) -> Result<Vec<Monitor>>;
    /// Fenêtres de premier niveau visibles, utiles à ranger (hors fenêtres outils).
    fn windows(&self) -> Result<Vec<WindowInfo>>;
    fn foreground_window(&self) -> Result<Option<WindowInfo>>;
    /// Déplace et redimensionne ; `rect` est le cadre visible voulu.
    fn move_window(&self, handle: u64, rect: Rect) -> Result<()>;
    fn desktop_icons(&self) -> Result<Vec<DesktopIcon>>;
    /// Place une icône (coin haut-gauche, coordonnées du bureau virtuel).
    fn set_icon_position(&self, index: usize, x: i32, y: i32) -> Result<()>;
    /// Taille d'une case de la grille d'icônes (largeur, hauteur).
    fn icon_cell(&self) -> Result<(i32, i32)>;
}

/// Bilan d'une application de plan.
#[derive(Debug, Default, Clone, PartialEq)]
pub struct ApplyReport {
    pub applied: usize,
    pub failed: Vec<String>,
}

/// Applique un plan de fenêtres ; continue en cas d'échec unitaire.
pub fn apply_window_moves(d: &dyn Desktop, moves: &[WindowMove]) -> ApplyReport {
    let mut rep = ApplyReport::default();
    for m in moves {
        match d.move_window(m.handle, m.target) {
            Ok(()) => rep.applied += 1,
            Err(e) => rep.failed.push(format!("fenêtre {:#x} : {e}", m.handle)),
        }
    }
    rep
}

/// Applique un plan d'icônes ; continue en cas d'échec unitaire.
pub fn apply_icon_placements(d: &dyn Desktop, placements: &[IconPlacement]) -> ApplyReport {
    let mut rep = ApplyReport::default();
    for p in placements {
        match d.set_icon_position(p.index, p.x, p.y) {
            Ok(()) => rep.applied += 1,
            Err(e) => rep.failed.push(format!("icône {} : {e}", p.index)),
        }
    }
    rep
}

/// Implémentation adaptée au système courant.
pub fn native() -> Box<dyn Desktop + Send + Sync> {
    #[cfg(windows)]
    {
        Box::new(windows::Win32Desktop::new())
    }
    #[cfg(not(windows))]
    {
        Box::new(Unsupported)
    }
}

/// Système non encore pris en charge (macOS, Linux : sprint 6).
pub struct Unsupported;

impl Desktop for Unsupported {
    fn monitors(&self) -> Result<Vec<Monitor>> {
        Err(PlatformError::Unsupported("écrans"))
    }
    fn windows(&self) -> Result<Vec<WindowInfo>> {
        Err(PlatformError::Unsupported("fenêtres"))
    }
    fn foreground_window(&self) -> Result<Option<WindowInfo>> {
        Err(PlatformError::Unsupported("fenêtre active"))
    }
    fn move_window(&self, _: u64, _: Rect) -> Result<()> {
        Err(PlatformError::Unsupported("déplacement de fenêtre"))
    }
    fn desktop_icons(&self) -> Result<Vec<DesktopIcon>> {
        Err(PlatformError::Unsupported("icônes du bureau"))
    }
    fn set_icon_position(&self, _: usize, _: i32, _: i32) -> Result<()> {
        Err(PlatformError::Unsupported("placement d'icône"))
    }
    fn icon_cell(&self) -> Result<(i32, i32)> {
        Err(PlatformError::Unsupported("grille d'icônes"))
    }
}
