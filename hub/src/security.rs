//! Briques de sécurité du Hub : mots de passe (Argon2id), jetons d'accès signés
//! (JWT HS256), empreintes (SHA-256) et hachage des adresses IP (HMAC-SHA256).
//!
//! Pourquoi un JWT écrit à la main plutôt qu'une bibliothèque ? Les bibliothèques JWT
//! courantes embarquent aussi RSA, qui fait l'objet d'un avis de sécurité non corrigé
//! (RUSTSEC-2023-0071) et ferait échouer `cargo audit`. Le Hub n'utilise que HS256 :
//! ce module en implémente le strict nécessaire (≈ 60 lignes), avec une comparaison de
//! signature en temps constant, un algorithme imposé (`alg` = HS256, jamais `none`),
//! un émetteur et une expiration vérifiés. Les tests ci-dessous couvrent chaque refus.

use argon2::password_hash::phc::PasswordHash;
use argon2::password_hash::{PasswordHasher, PasswordVerifier};
use argon2::Argon2;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use hmac::{Hmac, KeyInit, Mac};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

type HmacSha256 = Hmac<Sha256>;

/// Durée de vie d'un jeton d'accès : 15 minutes (cf. 08-architecture §7).
pub const ACCESS_TTL_SECS: u64 = 15 * 60;
pub const ISSUER: &str = "dsdo-hub";

// ---------------------------------------------------------------- mots de passe

/// Hache un mot de passe avec Argon2id (paramètres par défaut = recommandation OWASP :
/// m = 19 Mio, t = 2, p = 1) et un sel aléatoire. Résultat au format PHC `$argon2id$…`.
pub fn hash_password(password: &str) -> Result<String, String> {
    Argon2::default().hash_password(password.as_bytes()).map(|h| h.to_string()).map_err(|e| e.to_string())
}

/// Vérifie un mot de passe. Toute erreur (hachage illisible…) vaut refus.
pub fn verify_password(password: &str, phc: &str) -> bool {
    match PasswordHash::new(phc) {
        Ok(parsed) => Argon2::default().verify_password(password.as_bytes(), &parsed).is_ok(),
        Err(_) => false,
    }
}

/// Hachage factice vérifié quand le compte n'existe pas : le temps de réponse est le même
/// que pour un mauvais mot de passe, ce qui empêche de deviner les adresses inscrites.
pub fn dummy_hash() -> &'static str {
    use std::sync::OnceLock;
    static DUMMY: OnceLock<String> = OnceLock::new();
    DUMMY.get_or_init(|| hash_password("compte-inexistant-valeur-factice").unwrap_or_default())
}

// ---------------------------------------------------------------- empreintes

/// SHA-256 en hexadécimal (clés de licence, empreintes de poste) : on ne stocke jamais la valeur.
pub fn sha256_hex(value: &str) -> String {
    hex::encode(Sha256::digest(value.as_bytes()))
}

/// HMAC-SHA256(sel, ip) : permet de compter les échecs par adresse sans conserver l'adresse.
pub fn ip_hash(salt: &[u8], ip: &str) -> String {
    let mut mac = HmacSha256::new_from_slice(salt).expect("HMAC accepte toute longueur de clé");
    mac.update(ip.as_bytes());
    hex::encode(mac.finalize().into_bytes())
}

// ---------------------------------------------------------------- jetons

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Claims {
    /// Identifiant de l'utilisateur.
    pub sub: i64,
    /// Rôle (`client` ou `admin`).
    pub role: String,
    pub iss: String,
    pub iat: u64,
    pub exp: u64,
}

#[derive(Debug, PartialEq)]
pub enum TokenError {
    Malformed,
    BadAlgorithm,
    BadSignature,
    BadIssuer,
    Expired,
}

const HEADER_JSON: &str = r#"{"alg":"HS256","typ":"JWT"}"#;

fn sign(secret: &[u8], data: &str) -> Vec<u8> {
    let mut mac = HmacSha256::new_from_slice(secret).expect("HMAC accepte toute longueur de clé");
    mac.update(data.as_bytes());
    mac.finalize().into_bytes().to_vec()
}

/// Émet un jeton d'accès signé valable `ACCESS_TTL_SECS` à partir de `now`.
pub fn issue_token(secret: &[u8], user_id: i64, role: &str, now: u64) -> String {
    let claims = Claims { sub: user_id, role: role.into(), iss: ISSUER.into(), iat: now, exp: now + ACCESS_TTL_SECS };
    let payload = serde_json::to_vec(&claims).expect("sérialisation des revendications");
    let data = format!("{}.{}", URL_SAFE_NO_PAD.encode(HEADER_JSON), URL_SAFE_NO_PAD.encode(payload));
    let sig = URL_SAFE_NO_PAD.encode(sign(secret, &data));
    format!("{data}.{sig}")
}

/// Vérifie signature, algorithme, émetteur et expiration ; renvoie les revendications.
pub fn verify_token(secret: &[u8], token: &str, now: u64) -> Result<Claims, TokenError> {
    let mut parts = token.split('.');
    let (Some(h), Some(p), Some(s), None) = (parts.next(), parts.next(), parts.next(), parts.next()) else {
        return Err(TokenError::Malformed);
    };
    let header: serde_json::Value =
        URL_SAFE_NO_PAD.decode(h).ok().and_then(|b| serde_json::from_slice(&b).ok()).ok_or(TokenError::Malformed)?;
    if header.get("alg").and_then(|a| a.as_str()) != Some("HS256") {
        return Err(TokenError::BadAlgorithm);
    }
    let sig = URL_SAFE_NO_PAD.decode(s).map_err(|_| TokenError::Malformed)?;
    let mut mac = HmacSha256::new_from_slice(secret).expect("HMAC accepte toute longueur de clé");
    mac.update(format!("{h}.{p}").as_bytes());
    // verify_slice compare en temps constant (pas de fuite par le temps de réponse).
    mac.verify_slice(&sig).map_err(|_| TokenError::BadSignature)?;
    let claims: Claims =
        URL_SAFE_NO_PAD.decode(p).ok().and_then(|b| serde_json::from_slice(&b).ok()).ok_or(TokenError::Malformed)?;
    if claims.iss != ISSUER {
        return Err(TokenError::BadIssuer);
    }
    if now >= claims.exp {
        return Err(TokenError::Expired);
    }
    Ok(claims)
}

/// Heure courante en secondes depuis l'époque Unix.
pub fn now_secs() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    const SECRET: &[u8] = b"secret-de-test-de-32-octets-mini";

    #[test]
    fn password_hash_is_argon2id_salted_and_verifiable() {
        let a = hash_password("correct horse battery").unwrap();
        let b = hash_password("correct horse battery").unwrap();
        assert!(a.starts_with("$argon2id$v=19$m=19456,t=2,p=1$"));
        assert_ne!(a, b, "deux hachages du même mot de passe diffèrent (sel aléatoire)");
        assert!(verify_password("correct horse battery", &a));
        assert!(!verify_password("Correct horse battery", &a));
        assert!(!verify_password("x", "pas-un-hachage"));
        assert!(!verify_password("x", dummy_hash()));
    }

    #[test]
    fn token_roundtrip() {
        let t = issue_token(SECRET, 42, "client", 1_000);
        let c = verify_token(SECRET, &t, 1_001).unwrap();
        assert_eq!((c.sub, c.role.as_str(), c.exp), (42, "client", 1_000 + ACCESS_TTL_SECS));
    }

    #[test]
    fn token_refusals() {
        let t = issue_token(SECRET, 42, "client", 1_000);
        assert_eq!(verify_token(SECRET, &t, 1_000 + ACCESS_TTL_SECS), Err(TokenError::Expired));
        assert_eq!(verify_token(b"autre-secret-de-32-octets-minimum", &t, 1_001), Err(TokenError::BadSignature));
        assert_eq!(verify_token(SECRET, "a.b", 1_001), Err(TokenError::Malformed));

        // Charge modifiée (élévation de rôle) : la signature ne correspond plus.
        let parts: Vec<&str> = t.split('.').collect();
        let forged_payload = URL_SAFE_NO_PAD.encode(
            serde_json::to_vec(&Claims { sub: 42, role: "admin".into(), iss: ISSUER.into(), iat: 1_000, exp: 9_999 })
                .unwrap(),
        );
        let forged = format!("{}.{}.{}", parts[0], forged_payload, parts[2]);
        assert_eq!(verify_token(SECRET, &forged, 1_001), Err(TokenError::BadSignature));

        // Attaque « alg: none » : refusée avant même de regarder la signature.
        let none_header = URL_SAFE_NO_PAD.encode(r#"{"alg":"none","typ":"JWT"}"#);
        let unsigned = format!("{}.{}.", none_header, parts[1]);
        assert_eq!(verify_token(SECRET, &unsigned, 1_001), Err(TokenError::BadAlgorithm));
    }

    #[test]
    fn hashes_are_deterministic_and_salted() {
        assert_eq!(sha256_hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        assert_eq!(ip_hash(b"sel", "203.0.113.7"), ip_hash(b"sel", "203.0.113.7"));
        assert_ne!(ip_hash(b"sel", "203.0.113.7"), ip_hash(b"autre", "203.0.113.7"));
        assert_eq!(ip_hash(b"sel", "203.0.113.7").len(), 64);
    }
}
