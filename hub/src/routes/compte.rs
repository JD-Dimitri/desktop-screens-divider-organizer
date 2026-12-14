//! Mon compte : consultation, export (droit à la portabilité) et suppression (droit à
//! l'effacement) - RGPD articles 15, 17 et 20.

use axum::extract::State;
use axum::http::StatusCode;
use axum::Json;
use serde::Deserialize;
use serde_json::{json, Value};

use super::iso;
use crate::error::{ApiError, ApiResult};
use crate::{security, AppState, AuthUser};

pub async fn moi(State(state): State<AppState>, user: AuthUser) -> ApiResult<Json<Value>> {
    let db = state.pool.get().await?;
    let r = db
        .query_one(
            &format!(
                "SELECT email, role::text, {}, email_verifie_le IS NOT NULL FROM hub.utilisateur WHERE id = $1",
                iso("cree_le")
            ),
            &[&user.id],
        )
        .await?;
    Ok(Json(json!({
        "email": r.get::<_, String>(0),
        "role": r.get::<_, String>(1),
        "cree_le": r.get::<_, String>(2),
        "email_verifie": r.get::<_, bool>(3),
    })))
}

/// Toutes les données personnelles du compte, dans un format lisible par une machine.
pub async fn export(State(state): State<AppState>, user: AuthUser) -> ApiResult<Json<Value>> {
    let db = state.pool.get().await?;
    let compte = db
        .query_one(
            &format!("SELECT email, role::text, {} FROM hub.utilisateur WHERE id = $1", iso("cree_le")),
            &[&user.id],
        )
        .await?;
    let licences = super::licences::licences_de(&db, user.id).await?;
    let profils: Vec<Value> = db
        .query(
            &format!(
                "SELECT nom, version, document, {} FROM hub.profil_synchro WHERE utilisateur_id = $1 ORDER BY nom",
                iso("modifie_le")
            ),
            &[&user.id],
        )
        .await?
        .iter()
        .map(|r| {
            json!({ "nom": r.get::<_, String>(0), "version": r.get::<_, i32>(1),
                    "document": r.get::<_, Value>(2), "modifie_le": r.get::<_, String>(3) })
        })
        .collect();
    let connexions: Vec<Value> = db
        .query(
            &format!(
                "SELECT {}, succes FROM hub.journal_connexion WHERE utilisateur_id = $1 ORDER BY le DESC LIMIT 100",
                iso("le")
            ),
            &[&user.id],
        )
        .await?
        .iter()
        .map(|r| json!({ "le": r.get::<_, String>(0), "succes": r.get::<_, bool>(1) }))
        .collect();
    Ok(Json(json!({
        "format": "dsdo-hub-export/1",
        "compte": { "email": compte.get::<_, String>(0), "role": compte.get::<_, String>(1),
                    "cree_le": compte.get::<_, String>(2) },
        "licences": licences,
        "profils": profils,
        "connexions": connexions,
    })))
}

#[derive(Deserialize)]
pub struct Confirmation {
    pub mot_de_passe: String,
}

/// Suppression du compte, confirmée par le mot de passe (une action irréversible ne doit
/// pas pouvoir être déclenchée avec un simple jeton volé).
///
/// Les données personnelles sont effacées ou anonymisées dans **une seule transaction** ;
/// les commandes et licences sont conservées sans lien nominatif identifiable, car les
/// pièces comptables doivent être gardées 10 ans (Code de commerce, art. L123-22).
pub async fn supprimer(
    State(state): State<AppState>,
    user: AuthUser,
    Json(body): Json<Confirmation>,
) -> ApiResult<StatusCode> {
    let mut db = state.pool.get().await?;
    let hash: String =
        db.query_one("SELECT mot_de_passe_hash FROM hub.utilisateur WHERE id = $1", &[&user.id]).await?.get(0);
    let pw = body.mot_de_passe;
    let ok =
        tokio::task::spawn_blocking(move || security::verify_password(&pw, &hash)).await.map_err(ApiError::internal)?;
    if !ok {
        return Err(ApiError::new(StatusCode::FORBIDDEN, "Confirmation refusée", "Mot de passe incorrect."));
    }
    let tx = db.transaction().await?;
    tx.execute("DELETE FROM hub.profil_synchro WHERE utilisateur_id = $1", &[&user.id]).await?;
    tx.execute(
        "DELETE FROM hub.poste WHERE licence_id IN (SELECT id FROM hub.licence WHERE utilisateur_id = $1)",
        &[&user.id],
    )
    .await?;
    tx.execute("UPDATE hub.journal_connexion SET utilisateur_id = NULL WHERE utilisateur_id = $1", &[&user.id]).await?;
    tx.execute(
        "UPDATE hub.utilisateur
            SET email = 'supprime-' || id || '@anonyme.invalid',
                mot_de_passe_hash = '$argon2id$compte-supprime',
                email_verifie_le = NULL,
                supprime_le = now()
          WHERE id = $1",
        &[&user.id],
    )
    .await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}
