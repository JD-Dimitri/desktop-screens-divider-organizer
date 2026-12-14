//! Configuration lue dans les variables d'environnement (jamais dans le dépôt).
//!
//! | Variable | Rôle | Défaut |
//! |---|---|---|
//! | `DATABASE_URL` | Connexion PostgreSQL du compte applicatif `hub_app` | obligatoire |
//! | `HUB_JWT_SECRET` | Clé de signature des jetons (32 octets minimum) | obligatoire |
//! | `HUB_IP_SALT` | Sel du hachage des adresses IP du journal de connexion | obligatoire |
//! | `HUB_ADDR` | Adresse d'écoute | `127.0.0.1:8080` |
//! | `HUB_WEB_DIR` | Dossier du site statique | `hub/web` |

use std::path::PathBuf;

use thiserror::Error;

#[derive(Debug, Error, PartialEq)]
pub enum ConfigError {
    #[error("variable d'environnement manquante : {0}")]
    Missing(&'static str),
    #[error("{0} doit contenir au moins {1} caractères")]
    TooShort(&'static str, usize),
}

/// Taille minimale des secrets : 32 octets = 256 bits pour HMAC-SHA256.
pub const MIN_SECRET_LEN: usize = 32;

#[derive(Debug, Clone)]
pub struct Config {
    pub database_url: String,
    pub jwt_secret: Vec<u8>,
    pub ip_salt: Vec<u8>,
    pub addr: String,
    pub web_dir: PathBuf,
}

impl Config {
    /// Construit la configuration à partir d'une fonction de lecture (testable sans toucher à l'environnement).
    pub fn from_lookup(get: impl Fn(&str) -> Option<String>) -> Result<Self, ConfigError> {
        let required = |key: &'static str| get(key).filter(|v| !v.is_empty()).ok_or(ConfigError::Missing(key));
        let secret = |key: &'static str| {
            let value = required(key)?;
            if value.len() < MIN_SECRET_LEN {
                return Err(ConfigError::TooShort(key, MIN_SECRET_LEN));
            }
            Ok(value.into_bytes())
        };
        Ok(Self {
            database_url: required("DATABASE_URL")?,
            jwt_secret: secret("HUB_JWT_SECRET")?,
            ip_salt: secret("HUB_IP_SALT")?,
            addr: get("HUB_ADDR").unwrap_or_else(|| "127.0.0.1:8080".into()),
            web_dir: get("HUB_WEB_DIR").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("hub/web")),
        })
    }

    pub fn from_env() -> Result<Self, ConfigError> {
        Self::from_lookup(|k| std::env::var(k).ok())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    fn lookup(pairs: &[(&str, &str)]) -> impl Fn(&str) -> Option<String> {
        let map: HashMap<String, String> = pairs.iter().map(|(k, v)| (k.to_string(), v.to_string())).collect();
        move |k| map.get(k).cloned()
    }

    const LONG: &str = "0123456789abcdef0123456789abcdef";

    #[test]
    fn missing_or_weak_secrets_are_refused() {
        let err = Config::from_lookup(lookup(&[("HUB_JWT_SECRET", LONG), ("HUB_IP_SALT", LONG)])).unwrap_err();
        assert_eq!(err, ConfigError::Missing("DATABASE_URL"));
        let err = Config::from_lookup(lookup(&[
            ("DATABASE_URL", "postgres://x"),
            ("HUB_JWT_SECRET", "court"),
            ("HUB_IP_SALT", LONG),
        ]))
        .unwrap_err();
        assert_eq!(err, ConfigError::TooShort("HUB_JWT_SECRET", 32));
    }

    #[test]
    fn defaults_are_applied() {
        let c = Config::from_lookup(lookup(&[
            ("DATABASE_URL", "postgres://x"),
            ("HUB_JWT_SECRET", LONG),
            ("HUB_IP_SALT", LONG),
        ]))
        .unwrap();
        assert_eq!(c.addr, "127.0.0.1:8080");
        assert_eq!(c.web_dir, PathBuf::from("hub/web"));
    }
}
