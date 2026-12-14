//! # dsdo-core
//!
//! Cœur indépendant de la plateforme de DSDO (Desktop Screen Divider Organiser) :
//! géométrie des zones, dispositions (layouts), préréglages, règles d'affectation
//! des fenêtres, rangement des icônes par zone et persistance SQLite.
//!
//! Aucune dépendance au système d'exploitation : tout est testable sous Linux, macOS
//! et Windows. Les appels système sont dans `dsdo-platform`.

pub mod geometry;
pub mod icons;
pub mod model;
pub mod presets;
pub mod rules;
#[cfg(feature = "store")]
pub mod store;

pub use geometry::{FracRect, Rect};
pub use model::{Layout, Monitor, Profile, Zone, ZoneKind};
