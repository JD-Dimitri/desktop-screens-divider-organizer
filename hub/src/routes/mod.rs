//! Routes de l'API `/api/v1` (contrat complet : `hub/openapi.yaml`).

pub mod auth;
pub mod compte;
pub mod licences;
pub mod profils;

use axum::extract::State;
use axum::http::{header, HeaderValue};
use axum::routing::{delete, get, post, put};
use axum::{Json, Router};
use serde_json::{json, Value};
use tower_http::set_header::SetResponseHeaderLayer;

use crate::error::ApiResult;
use crate::AppState;

/// Expression SQL : horodatage en ISO 8601 UTC (`2026-12-14T16:20:00Z`).
pub(crate) fn iso(column: &str) -> String {
    format!("to_char({column} AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"')")
}

pub fn api() -> Router<AppState> {
    Router::new()
        .route("/sante", get(sante))
        .route("/auth/inscription", post(auth::inscription))
        .route("/auth/connexion", post(auth::connexion))
        .route("/moi", get(compte::moi).delete(compte::supprimer))
        .route("/moi/export", get(compte::export))
        .route("/licences", get(licences::lister))
        .route("/licences/verifier", post(licences::verifier))
        .route("/licences/{id}/postes", post(licences::activer_poste))
        .route("/licences/{id}/postes/{poste}", delete(licences::liberer_poste))
        .route("/profils", get(profils::lister))
        .route("/profils/{nom}", put(profils::enregistrer).get(profils::lire).delete(profils::supprimer))
        // Les réponses de l'API contiennent des données personnelles : jamais en cache.
        .layer(SetResponseHeaderLayer::overriding(header::CACHE_CONTROL, HeaderValue::from_static("no-store")))
}

/// État du service et de la base (sonde de supervision).
async fn sante(State(state): State<AppState>) -> ApiResult<Json<Value>> {
    let db = state.pool.get().await?;
    db.query_one("SELECT 1", &[]).await?;
    Ok(Json(json!({ "statut": "ok", "base": "ok", "version": env!("CARGO_PKG_VERSION") })))
}
