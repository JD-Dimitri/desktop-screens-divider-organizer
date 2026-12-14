//! Erreurs de l'API au format `application/problem+json` (RFC 9457).
//!
//! Règle de sécurité : le détail technique (message SQL, pile d'appels) n'est jamais
//! renvoyé au client ; il est seulement écrit dans le journal du serveur.

use axum::http::{header, HeaderValue, StatusCode};
use axum::response::{IntoResponse, Response};
use serde_json::json;

#[derive(Debug)]
pub struct ApiError {
    pub status: StatusCode,
    pub title: &'static str,
    pub detail: String,
    /// Délai conseillé avant nouvel essai (en-tête `Retry-After`, en secondes).
    pub retry_after: Option<u64>,
}

impl ApiError {
    pub fn new(status: StatusCode, title: &'static str, detail: impl Into<String>) -> Self {
        Self { status, title, detail: detail.into(), retry_after: None }
    }
    pub fn bad_request(detail: impl Into<String>) -> Self {
        Self::new(StatusCode::BAD_REQUEST, "Requête invalide", detail)
    }
    pub fn unauthorized() -> Self {
        Self::new(StatusCode::UNAUTHORIZED, "Authentification requise", "Jeton absent, invalide ou expiré.")
    }
    pub fn not_found() -> Self {
        Self::new(StatusCode::NOT_FOUND, "Introuvable", "La ressource demandée n'existe pas.")
    }
    pub fn conflict(detail: impl Into<String>) -> Self {
        Self::new(StatusCode::CONFLICT, "Conflit", detail)
    }
    pub fn precondition_failed(detail: impl Into<String>) -> Self {
        Self::new(StatusCode::PRECONDITION_FAILED, "Version périmée", detail)
    }
    pub fn too_many(retry_after: u64) -> Self {
        Self {
            retry_after: Some(retry_after),
            ..Self::new(StatusCode::TOO_MANY_REQUESTS, "Trop de tentatives", "Réessayez plus tard.")
        }
    }
    pub fn internal(log: impl std::fmt::Display) -> Self {
        eprintln!("[dsdo-hub] erreur interne : {log}");
        Self::new(StatusCode::INTERNAL_SERVER_ERROR, "Erreur interne", "Une erreur est survenue.")
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let body = json!({
            "type": "about:blank",
            "title": self.title,
            "status": self.status.as_u16(),
            "detail": self.detail,
        });
        let mut res = (self.status, axum::Json(body)).into_response();
        res.headers_mut().insert(header::CONTENT_TYPE, HeaderValue::from_static("application/problem+json"));
        if let Some(s) = self.retry_after {
            res.headers_mut().insert(header::RETRY_AFTER, HeaderValue::from(s));
        }
        res
    }
}

impl From<tokio_postgres::Error> for ApiError {
    fn from(e: tokio_postgres::Error) -> Self {
        Self::internal(e)
    }
}

impl From<deadpool_postgres::PoolError> for ApiError {
    fn from(e: deadpool_postgres::PoolError) -> Self {
        Self::internal(e)
    }
}

/// Code SQLSTATE d'une erreur PostgreSQL (ex. `23514` = violation de contrainte CHECK).
pub fn sqlstate(e: &tokio_postgres::Error) -> Option<&str> {
    e.code().map(|c| c.code())
}

pub type ApiResult<T> = Result<T, ApiError>;
