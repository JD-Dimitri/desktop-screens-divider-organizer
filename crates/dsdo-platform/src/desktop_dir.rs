//! Résolution du vrai fichier derrière une icône du bureau.
//!
//! L'explorateur peut masquer les extensions connues : l'icône « Rapport » peut être
//! `Rapport.pdf`. On retrouve le fichier dans les dossiers Bureau pour connaître
//! son extension et savoir si c'est un dossier.

use std::path::{Path, PathBuf};

/// Dossiers Bureau candidats (utilisateur, public, OneDrive) existants.
pub fn desktop_dirs() -> Vec<PathBuf> {
    let mut v = Vec::new();
    for (var, sub) in [("USERPROFILE", "Desktop"), ("PUBLIC", "Desktop"), ("OneDrive", "Desktop"), ("HOME", "Desktop")]
    {
        if let Some(base) = std::env::var_os(var) {
            let p = Path::new(&base).join(sub);
            if p.is_dir() && !v.contains(&p) {
                v.push(p);
            }
        }
    }
    v
}

/// Renvoie (nom de fichier complet, est_un_dossier) pour une icône affichée `shown`.
pub fn resolve(shown: &str, dirs: &[PathBuf]) -> Option<(String, bool)> {
    for d in dirs {
        let exact = d.join(shown);
        if exact.exists() {
            return Some((shown.to_string(), exact.is_dir()));
        }
    }
    for d in dirs {
        let Ok(rd) = std::fs::read_dir(d) else { continue };
        for e in rd.flatten() {
            let p = e.path();
            if p.file_stem().is_some_and(|s| s.to_string_lossy() == shown) {
                return Some((e.file_name().to_string_lossy().into_owned(), p.is_dir()));
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_hidden_extension_and_dirs() {
        let t = tempfile::tempdir().unwrap();
        std::fs::write(t.path().join("Rapport.pdf"), b"x").unwrap();
        std::fs::create_dir(t.path().join("Projets")).unwrap();
        let dirs = vec![t.path().to_path_buf()];
        assert_eq!(resolve("Rapport", &dirs), Some(("Rapport.pdf".into(), false)));
        assert_eq!(resolve("Rapport.pdf", &dirs), Some(("Rapport.pdf".into(), false)));
        assert_eq!(resolve("Projets", &dirs), Some(("Projets".into(), true)));
        assert_eq!(resolve("Corbeille", &dirs), None);
    }
}
