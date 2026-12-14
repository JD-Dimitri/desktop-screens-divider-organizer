//! Synchronisation des profils entre plusieurs PC (US-52).
//!
//! Gestion des conflits par **verrou optimiste** : chaque profil porte un numéro de
//! version, renvoyé dans l'en-tête `ETag`. Pour modifier, le client renvoie la version
//! qu'il connaît dans `If-Match`. Si un autre PC a modifié le profil entre-temps, la
//! version ne correspond plus : 412, et le client doit relire avant de réécrire.
//! Pour créer : `If-None-Match: *` (412 si le profil existe déjà). Sans l'un des deux : 428.

use axum::extract::{Path, State};
use axum::http::{header, HeaderMap, HeaderValue, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde_json::{json, Value};

use super::iso;
use crate::error::{sqlstate, ApiError, ApiResult};
use crate::{validation, AppState, AuthUser};

fn etag(version: i32) -> HeaderValue {
    HeaderValue::from_str(&format!("\"{version}\"")).expect("en-tête ASCII")
}

fn with_etag(status: StatusCode, version: i32, body: Value) -> Response {
    let mut res = (status, Json(body)).into_response();
    res.headers_mut().insert(header::ETAG, etag(version));
    res
}

/// Lit `If-Match: "3"` (ou `3`) ; `None` si absent, erreur si illisible.
fn if_match(headers: &HeaderMap) -> ApiResult<Option<i32>> {
    match headers.get(header::IF_MATCH) {
        None => Ok(None),
        Some(v) => v
            .to_str()
            .ok()
            .map(|s| s.trim().trim_matches('"'))
            .and_then(|s| s.parse().ok())
            .map(Some)
            .ok_or_else(|| ApiError::bad_request("En-tête If-Match invalide : version attendue, ex. \"3\".")),
    }
}

pub async fn lister(State(state): State<AppState>, user: AuthUser) -> ApiResult<Json<Value>> {
    let db = state.pool.get().await?;
    let rows = db
        .query(
            &format!(
                "SELECT nom, version, {}, jsonb_array_length(document->'layouts')
                   FROM hub.profil_synchro WHERE utilisateur_id = $1 ORDER BY nom",
                iso("modifie_le")
            ),
            &[&user.id],
        )
        .await?;
    let profils: Vec<Value> = rows
        .iter()
        .map(|r| {
            json!({ "nom": r.get::<_, String>(0), "version": r.get::<_, i32>(1),
                    "modifie_le": r.get::<_, String>(2), "dispositions": r.get::<_, i32>(3) })
        })
        .collect();
    Ok(Json(json!({ "profils": profils })))
}

pub async fn lire(State(state): State<AppState>, user: AuthUser, Path(nom): Path<String>) -> ApiResult<Response> {
    let db = state.pool.get().await?;
    let r = db
        .query_opt(
            "SELECT version, document FROM hub.profil_synchro WHERE utilisateur_id = $1 AND nom = $2",
            &[&user.id, &nom],
        )
        .await?
        .ok_or_else(ApiError::not_found)?;
    let version: i32 = r.get(0);
    Ok(with_etag(StatusCode::OK, version, json!({ "nom": nom, "version": version, "document": r.get::<_, Value>(1) })))
}

pub async fn enregistrer(
    State(state): State<AppState>,
    user: AuthUser,
    Path(nom): Path<String>,
    headers: HeaderMap,
    Json(document): Json<Value>,
) -> ApiResult<Response> {
    let nom = validation::short_name(&nom, "Nom du profil").map_err(ApiError::bad_request)?;
    validation::sync_document(&document).map_err(ApiError::bad_request)?;
    let creation = headers.get(header::IF_NONE_MATCH).and_then(|v| v.to_str().ok()).map(str::trim) == Some("*");
    let attendue = if_match(&headers)?;
    let db = state.pool.get().await?;

    if creation {
        return match db
            .query_one(
                "INSERT INTO hub.profil_synchro (utilisateur_id, nom, document) VALUES ($1, $2, $3) RETURNING version",
                &[&user.id, &nom, &document],
            )
            .await
        {
            Ok(r) => {
                let v: i32 = r.get(0);
                Ok(with_etag(StatusCode::CREATED, v, json!({ "nom": nom, "version": v })))
            }
            Err(e) if sqlstate(&e) == Some("23505") => {
                Err(ApiError::precondition_failed("Ce profil existe déjà : relisez-le puis utilisez If-Match."))
            }
            Err(e) => Err(e.into()),
        };
    }
    let Some(attendue) = attendue else {
        return Err(ApiError::new(
            StatusCode::PRECONDITION_REQUIRED,
            "Précondition requise",
            "Indiquez If-Match: \"<version>\" pour modifier, ou If-None-Match: * pour créer.",
        ));
    };
    // Une seule requête atomique : la mise à jour n'a lieu que si la version est encore la bonne.
    let r = db
        .query_opt(
            "UPDATE hub.profil_synchro SET document = $4, version = version + 1, modifie_le = now()
              WHERE utilisateur_id = $1 AND nom = $2 AND version = $3 RETURNING version",
            &[&user.id, &nom, &attendue, &document],
        )
        .await?;
    match r {
        Some(r) => {
            let v: i32 = r.get(0);
            Ok(with_etag(StatusCode::OK, v, json!({ "nom": nom, "version": v })))
        }
        None => {
            let actuelle = db
                .query_opt(
                    "SELECT version FROM hub.profil_synchro WHERE utilisateur_id = $1 AND nom = $2",
                    &[&user.id, &nom],
                )
                .await?
                .ok_or_else(ApiError::not_found)?;
            Err(ApiError::precondition_failed(format!(
                "Le profil a été modifié ailleurs (version actuelle : {}). Relisez-le avant d'enregistrer.",
                actuelle.get::<_, i32>(0)
            )))
        }
    }
}

pub async fn supprimer(
    State(state): State<AppState>,
    user: AuthUser,
    Path(nom): Path<String>,
) -> ApiResult<StatusCode> {
    let db = state.pool.get().await?;
    let n =
        db.execute("DELETE FROM hub.profil_synchro WHERE utilisateur_id = $1 AND nom = $2", &[&user.id, &nom]).await?;
    if n == 0 {
        return Err(ApiError::not_found());
    }
    Ok(StatusCode::NO_CONTENT)
}
