//! Licences et postes activés (US-51).

use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::Json;
use deadpool_postgres::Object;
use serde::Deserialize;
use serde_json::{json, Value};

use super::iso;
use crate::error::{sqlstate, ApiError, ApiResult};
use crate::{security, validation, AppState, AuthUser};

/// Licences d'un utilisateur avec leurs postes (deux requêtes, pas une par licence : pas de « N+1 »).
pub async fn licences_de(db: &Object, user_id: i64) -> ApiResult<Vec<Value>> {
    let licences = db
        .query(
            &format!(
                "SELECT id, statut::text, postes_max, expire_le::text, {} FROM hub.licence
                 WHERE utilisateur_id = $1 ORDER BY id",
                iso("cree_le")
            ),
            &[&user_id],
        )
        .await?;
    let postes = db
        .query(
            &format!(
                "SELECT p.licence_id, p.id, p.nom, p.systeme, {}, {} FROM hub.poste p
                 JOIN hub.licence l ON l.id = p.licence_id WHERE l.utilisateur_id = $1 ORDER BY p.id",
                iso("p.active_le"),
                iso("p.vu_le")
            ),
            &[&user_id],
        )
        .await?;
    Ok(licences
        .iter()
        .map(|l| {
            let id: i64 = l.get(0);
            let ses_postes: Vec<Value> = postes
                .iter()
                .filter(|p| p.get::<_, i64>(0) == id)
                .map(|p| {
                    json!({ "id": p.get::<_, i64>(1), "nom": p.get::<_, String>(2), "systeme": p.get::<_, String>(3),
                            "active_le": p.get::<_, String>(4), "vu_le": p.get::<_, String>(5) })
                })
                .collect();
            json!({
                "id": id,
                "statut": l.get::<_, String>(1),
                "postes_max": l.get::<_, i16>(2),
                "expire_le": l.get::<_, Option<String>>(3),
                "cree_le": l.get::<_, String>(4),
                "postes": ses_postes,
            })
        })
        .collect())
}

pub async fn lister(State(state): State<AppState>, user: AuthUser) -> ApiResult<Json<Value>> {
    let db = state.pool.get().await?;
    Ok(Json(json!({ "licences": licences_de(&db, user.id).await? })))
}

#[derive(Deserialize)]
pub struct NouveauPoste {
    /// Empreinte calculée par l'application (déjà hachée côté poste) ; re-hachée ici.
    pub empreinte: String,
    pub nom: String,
    pub systeme: String,
}

/// Active un poste. Déjà connu : simple mise à jour de `vu_le` (200). Nouveau : 201.
/// Maximum atteint : 409 - la règle est garantie **par la base** (déclencheur
/// `trg_postes_max`, verrou sur la licence), donc vraie même en cas d'accès concurrents.
pub async fn activer_poste(
    State(state): State<AppState>,
    user: AuthUser,
    Path(licence_id): Path<i64>,
    Json(body): Json<NouveauPoste>,
) -> ApiResult<(StatusCode, Json<Value>)> {
    validation::empreinte(&body.empreinte).map_err(ApiError::bad_request)?;
    let nom = validation::short_name(&body.nom, "Nom du poste").map_err(ApiError::bad_request)?;
    let systeme = validation::systeme(&body.systeme).map_err(ApiError::bad_request)?;
    let empreinte = security::sha256_hex(&body.empreinte);
    let db = state.pool.get().await?;

    // La licence doit appartenir à l'utilisateur (sinon 404 : on ne révèle pas son existence).
    let lic = db
        .query_opt(
            "SELECT statut::text, expire_le IS NOT NULL AND expire_le < current_date
               FROM hub.licence WHERE id = $1 AND utilisateur_id = $2",
            &[&licence_id, &user.id],
        )
        .await?
        .ok_or_else(ApiError::not_found)?;
    let (statut, expiree): (String, bool) = (lic.get(0), lic.get(1));
    if statut != "active" || expiree {
        return Err(ApiError::conflict(format!("Licence non utilisable (statut : {statut}).")));
    }
    if let Some(r) = db
        .query_opt(
            "UPDATE hub.poste SET vu_le = now(), nom = $3 WHERE licence_id = $1 AND empreinte = $2 RETURNING id",
            &[&licence_id, &empreinte, &nom],
        )
        .await?
    {
        return Ok((StatusCode::OK, Json(json!({ "id": r.get::<_, i64>(0), "deja_active": true }))));
    }
    match db
        .query_one(
            "INSERT INTO hub.poste (licence_id, empreinte, nom, systeme) VALUES ($1, $2, $3, $4) RETURNING id",
            &[&licence_id, &empreinte, &nom, &systeme],
        )
        .await
    {
        Ok(r) => Ok((StatusCode::CREATED, Json(json!({ "id": r.get::<_, i64>(0), "deja_active": false })))),
        Err(e) if sqlstate(&e) == Some("23514") => {
            Err(ApiError::conflict("Nombre maximal de postes atteint : libérez un poste avant d'en activer un autre."))
        }
        Err(e) => Err(e.into()),
    }
}

pub async fn liberer_poste(
    State(state): State<AppState>,
    user: AuthUser,
    Path((licence_id, poste_id)): Path<(i64, i64)>,
) -> ApiResult<StatusCode> {
    let db = state.pool.get().await?;
    let n = db
        .execute(
            "DELETE FROM hub.poste p USING hub.licence l
              WHERE p.id = $1 AND p.licence_id = $2 AND l.id = p.licence_id AND l.utilisateur_id = $3",
            &[&poste_id, &licence_id, &user.id],
        )
        .await?;
    if n == 0 {
        return Err(ApiError::not_found());
    }
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Deserialize)]
pub struct Verification {
    pub cle: String,
    pub empreinte: String,
}

/// Vérification hors compte, appelée par l'application de bureau au démarrage :
/// « cette clé est-elle valide pour ce poste ? ». Ne renvoie aucune donnée personnelle.
pub async fn verifier(State(state): State<AppState>, Json(body): Json<Verification>) -> ApiResult<Json<Value>> {
    validation::empreinte(&body.empreinte).map_err(ApiError::bad_request)?;
    let db = state.pool.get().await?;
    let r = db
        .query_opt(
            "UPDATE hub.poste p SET vu_le = now()
               FROM hub.licence l
              WHERE l.id = p.licence_id AND l.cle_hash = $1 AND p.empreinte = $2
                AND l.statut = 'active' AND (l.expire_le IS NULL OR l.expire_le >= current_date)
             RETURNING l.expire_le::text",
            &[&security::sha256_hex(body.cle.trim()), &security::sha256_hex(&body.empreinte)],
        )
        .await?;
    Ok(Json(match r {
        Some(row) => json!({ "valide": true, "expire_le": row.get::<_, Option<String>>(0) }),
        None => json!({ "valide": false }),
    }))
}
