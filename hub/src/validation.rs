//! Validation des entrées côté serveur. Le navigateur valide aussi (confort), mais seul
//! le serveur fait foi : toute donnée reçue est considérée comme hostile.

use dsdo_core::model::Layout;
use serde::Deserialize;
use serde_json::Value;

pub const PASSWORD_MIN: usize = 12;
pub const PASSWORD_MAX: usize = 128;
pub const NAME_MAX: usize = 64;
pub const MAX_LAYOUTS: usize = 16;
pub const MAX_RULES: usize = 200;

/// Normalise et valide une adresse e-mail (minuscules, sans espaces, forme `a@b.c`).
pub fn email(raw: &str) -> Result<String, String> {
    let e = raw.trim().to_lowercase();
    let ok = e.len() <= 254
        && !e.chars().any(|c| c.is_whitespace() || c.is_control())
        && match e.split_once('@') {
            Some((local, domain)) => {
                !local.is_empty()
                    && !domain.contains('@')
                    && domain.contains('.')
                    && !domain.starts_with('.')
                    && !domain.ends_with('.')
            }
            None => false,
        };
    if ok {
        Ok(e)
    } else {
        Err("Adresse e-mail invalide.".into())
    }
}

/// Politique de mot de passe (recommandation ANSSI / CNIL 2022 : longueur avant complexité).
pub fn password(p: &str) -> Result<(), String> {
    let n = p.chars().count();
    if n < PASSWORD_MIN {
        return Err(format!("Le mot de passe doit contenir au moins {PASSWORD_MIN} caractères."));
    }
    if n > PASSWORD_MAX {
        return Err(format!("Le mot de passe doit contenir au plus {PASSWORD_MAX} caractères."));
    }
    Ok(())
}

/// Nom court affichable (profil, poste) : 1 à 64 caractères, sans caractère de contrôle.
pub fn short_name(raw: &str, what: &str) -> Result<String, String> {
    let n = raw.trim();
    if n.is_empty() || n.chars().count() > NAME_MAX || n.chars().any(char::is_control) {
        return Err(format!("{what} : 1 à {NAME_MAX} caractères, sans caractère de contrôle."));
    }
    Ok(n.to_string())
}

pub fn systeme(raw: &str) -> Result<&'static str, String> {
    match raw {
        "windows" => Ok("windows"),
        "macos" => Ok("macos"),
        "linux" => Ok("linux"),
        _ => Err("Système attendu : windows, macos ou linux.".into()),
    }
}

/// Empreinte de poste envoyée par l'application : 16 à 128 caractères hexadécimaux.
pub fn empreinte(raw: &str) -> Result<(), String> {
    if (16..=128).contains(&raw.len()) && raw.chars().all(|c| c.is_ascii_hexdigit()) {
        Ok(())
    } else {
        Err("Empreinte de poste invalide (16 à 128 caractères hexadécimaux).".into())
    }
}

#[derive(Deserialize)]
struct SyncDocument {
    layouts: Vec<Layout>,
    #[serde(default)]
    window_rules: Vec<Value>,
    #[serde(default)]
    icon_rules: Vec<Value>,
}

/// Document de profil synchronisé. Les dispositions sont validées avec **le même code**
/// que l'application de bureau (`dsdo_core::model::Layout::validate`) : une disposition
/// refusée sur le PC l'est aussi par le serveur.
pub fn sync_document(doc: &Value) -> Result<(), String> {
    if !doc.is_object() {
        return Err("Le document doit être un objet JSON.".into());
    }
    let parsed: SyncDocument =
        serde_json::from_value(doc.clone()).map_err(|e| format!("Document de profil invalide : {e}"))?;
    if parsed.layouts.is_empty() || parsed.layouts.len() > MAX_LAYOUTS {
        return Err(format!("Il faut entre 1 et {MAX_LAYOUTS} dispositions."));
    }
    for (i, l) in parsed.layouts.iter().enumerate() {
        l.validate().map_err(|e| format!("Disposition {} : {e}", i + 1))?;
    }
    if parsed.window_rules.len() > MAX_RULES || parsed.icon_rules.len() > MAX_RULES {
        return Err(format!("Au plus {MAX_RULES} règles de chaque type."));
    }
    if !parsed.window_rules.iter().chain(parsed.icon_rules.iter()).all(Value::is_object) {
        return Err("Chaque règle doit être un objet JSON.".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn emails() {
        assert_eq!(email("  Ines@Example.ORG ").unwrap(), "ines@example.org");
        for bad in ["", "ines", "ines@", "@example.org", "a@b", "a b@c.d", "a@b@c.d", "a@.b", "a@b."] {
            assert!(email(bad).is_err(), "{bad} devrait être refusée");
        }
    }

    #[test]
    fn passwords() {
        assert!(password("onze-caract").is_err());
        assert!(password("douze-caract").is_ok());
        assert!(password("é".repeat(12).as_str()).is_ok(), "compte en caractères, pas en octets");
        assert!(password(&"x".repeat(129)).is_err());
    }

    #[test]
    fn names_systems_fingerprints() {
        assert_eq!(short_name("  Travail ", "Nom").unwrap(), "Travail");
        assert!(short_name("", "Nom").is_err());
        assert!(short_name("a\u{0007}b", "Nom").is_err());
        assert!(short_name(&"x".repeat(65), "Nom").is_err());
        assert!(systeme("windows").is_ok() && systeme("Windows").is_err());
        assert!(empreinte("0123456789abcdef").is_ok());
        assert!(empreinte("0123456789abcdeg").is_err() && empreinte("abc").is_err());
    }

    fn zone(x: f64, w: f64) -> Value {
        json!({"name":"Z","rect":{"x":x,"y":0.0,"w":w,"h":1.0},"kind":"windows","color":"#F2A93B"})
    }

    #[test]
    fn documents_are_validated_with_the_desktop_model() {
        let ok = json!({"layouts":[{"name":"P","monitor_key":"*","gap":8,"zones":[zone(0.2, 0.6)]}],
                        "window_rules":[{"exe_pattern":"code.exe","zone_index":0}]});
        assert!(sync_document(&ok).is_ok());
        // Zone qui déborde de l'écran : refusée par Layout::validate (dsdo-core).
        let overflow = json!({"layouts":[{"name":"P","monitor_key":"*","gap":8,"zones":[zone(0.6, 0.6)]}]});
        assert!(sync_document(&overflow).unwrap_err().contains("Disposition 1"));
        assert!(sync_document(&json!({"layouts":[]})).is_err());
        assert!(sync_document(&json!({"autre":1})).is_err());
        assert!(sync_document(&json!([1, 2])).is_err());
        let bad_rule = json!({"layouts":[{"name":"P","monitor_key":"*","gap":8,"zones":[zone(0.0, 1.0)]}],
                              "icon_rules":[3]});
        assert!(sync_document(&bad_rule).is_err());
    }
}
