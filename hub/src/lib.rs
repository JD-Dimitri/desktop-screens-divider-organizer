//! DSDO Hub : API REST (comptes, licences, synchronisation des profils) et site web.
//!
//! Chemin d'une requête : navigateur ou application → `router()` (en-têtes de sécurité,
//! taille maximale du corps) → gestionnaire de `routes::*` → extracteur `AuthUser`
//! (vérifie le jeton) → requêtes SQL **paramétrées** sur PostgreSQL (schéma `hub`) →
//! réponse JSON, ou erreur `application/problem+json`.

pub mod config;
pub mod error;
pub mod routes;
pub mod security;
pub mod validation;

use std::net::SocketAddr;
use std::path::Path;
use std::sync::Arc;

use axum::extract::{ConnectInfo, FromRef, FromRequestParts};
use axum::http::request::Parts;
use axum::http::{header, HeaderName, HeaderValue};
use axum::Router;
use deadpool_postgres::Pool;
use tower_http::limit::RequestBodyLimitLayer;
use tower_http::services::ServeDir;
use tower_http::set_header::SetResponseHeaderLayer;

use crate::error::ApiError;

/// Corps de requête limité à 64 Kio : un profil fait quelques Kio ; au-delà, refus (413).
pub const MAX_BODY_BYTES: usize = 64 * 1024;

/// État partagé par tous les gestionnaires.
#[derive(Clone)]
pub struct AppState {
    pub pool: Pool,
    pub jwt_secret: Arc<Vec<u8>>,
    pub ip_salt: Arc<Vec<u8>>,
}

impl AppState {
    pub fn new(pool: Pool, jwt_secret: Vec<u8>, ip_salt: Vec<u8>) -> Self {
        Self { pool, jwt_secret: Arc::new(jwt_secret), ip_salt: Arc::new(ip_salt) }
    }
}

/// Crée le groupe de connexions PostgreSQL à partir d'une URL `postgres://…`.
pub fn make_pool(database_url: &str) -> Result<Pool, String> {
    let pg: tokio_postgres::Config = database_url.parse().map_err(|e| format!("DATABASE_URL invalide : {e}"))?;
    let mgr = deadpool_postgres::Manager::from_config(
        pg,
        tokio_postgres::NoTls,
        deadpool_postgres::ManagerConfig { recycling_method: deadpool_postgres::RecyclingMethod::Fast },
    );
    Pool::builder(mgr).max_size(16).build().map_err(|e| e.to_string())
}

/// Utilisateur authentifié, extrait de l'en-tête `Authorization: Bearer <jeton>`.
/// Le compte est relu en base à chaque requête : un compte supprimé perd l'accès
/// immédiatement, même si son jeton n'a pas encore expiré.
#[derive(Debug, Clone)]
pub struct AuthUser {
    pub id: i64,
    pub role: String,
}

impl<S> FromRequestParts<S> for AuthUser
where
    AppState: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let state = AppState::from_ref(state);
        let token = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or_else(ApiError::unauthorized)?;
        let claims = security::verify_token(&state.jwt_secret, token, security::now_secs())
            .map_err(|_| ApiError::unauthorized())?;
        let db = state.pool.get().await?;
        let row = db
            .query_opt("SELECT role::text FROM hub.utilisateur WHERE id = $1 AND supprime_le IS NULL", &[&claims.sub])
            .await?
            .ok_or_else(ApiError::unauthorized)?;
        Ok(AuthUser { id: claims.sub, role: row.get(0) })
    }
}

/// Adresse IP du client (connexion TCP). Derrière un proxy inverse, il faudra lire
/// `X-Forwarded-For` **uniquement** si le proxy est de confiance (cf. 09-securite).
#[derive(Debug, Clone)]
pub struct ClientIp(pub String);

impl<S: Send + Sync> FromRequestParts<S> for ClientIp {
    type Rejection = std::convert::Infallible;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        Ok(ClientIp(
            parts
                .extensions
                .get::<ConnectInfo<SocketAddr>>()
                .map(|c| c.0.ip().to_string())
                .unwrap_or_else(|| "inconnue".into()),
        ))
    }
}

/// Politique de sécurité du contenu du site : aucun script en ligne, aucune ressource externe.
pub const CSP: &str = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; \
connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'";

/// Routeur complet : API sous `/api/v1`, site statique pour le reste (si `web_dir` est fourni).
pub fn router(state: AppState, web_dir: Option<&Path>) -> Router {
    let mut app = Router::new().nest("/api/v1", routes::api().with_state(state));
    if let Some(dir) = web_dir {
        app = app.fallback_service(ServeDir::new(dir));
    }
    let headers: [(HeaderName, &str); 6] = [
        (header::CONTENT_SECURITY_POLICY, CSP),
        (header::X_CONTENT_TYPE_OPTIONS, "nosniff"),
        (header::REFERRER_POLICY, "no-referrer"),
        (header::X_FRAME_OPTIONS, "DENY"),
        (header::STRICT_TRANSPORT_SECURITY, "max-age=31536000; includeSubDomains"),
        (HeaderName::from_static("permissions-policy"), "camera=(), microphone=(), geolocation=()"),
    ];
    for (name, value) in headers {
        app = app.layer(SetResponseHeaderLayer::overriding(name, HeaderValue::from_static(value)));
    }
    app.layer(RequestBodyLimitLayer::new(MAX_BODY_BYTES))
}
