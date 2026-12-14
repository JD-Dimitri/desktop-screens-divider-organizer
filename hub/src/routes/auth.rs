//! Inscription et connexion (US-50).

use axum::extract::State;
use axum::http::StatusCode;
use axum::Json;
use serde::Deserialize;
use serde_json::{json, Value};

use crate::error::{sqlstate, ApiError, ApiResult};
use crate::{security, validation, AppState, ClientIp};

/// Au-delà de 5 échecs en 15 minutes pour une même adresse IP (ou un même compte), refus 429.
pub const MAX_ECHECS: i64 = 5;
pub const FENETRE_MINUTES: i32 = 15;

#[derive(Deserialize)]
pub struct Inscription {
    pub email: String,
    pub mot_de_passe: String,
    /// Case « J'accepte la politique de confidentialité » (RGPD : consentement explicite).
    pub consentement: bool,
}

#[derive(Deserialize)]
pub struct Connexion {
    pub email: String,
    pub mot_de_passe: String,
}

/// Réponse identique que l'adresse soit libre ou déjà inscrite : impossible de savoir,
/// depuis l'extérieur, qui possède un compte (protection contre l'énumération).
const MESSAGE_INSCRIPTION: &str =
    "Demande enregistrée. Si cette adresse n'était pas déjà inscrite, le compte est créé.";

pub async fn inscription(
    State(state): State<AppState>,
    Json(body): Json<Inscription>,
) -> ApiResult<(StatusCode, Json<Value>)> {
    if !body.consentement {
        return Err(ApiError::bad_request("Le consentement à la politique de confidentialité est requis."));
    }
    let email = validation::email(&body.email).map_err(ApiError::bad_request)?;
    validation::password(&body.mot_de_passe).map_err(ApiError::bad_request)?;
    // Argon2id coûte ~20 Mio et quelques dizaines de ms : hors du fil asynchrone.
    let pw = body.mot_de_passe;
    let hash = tokio::task::spawn_blocking(move || security::hash_password(&pw))
        .await
        .map_err(ApiError::internal)?
        .map_err(ApiError::internal)?;
    let db = state.pool.get().await?;
    match db.execute("INSERT INTO hub.utilisateur (email, mot_de_passe_hash) VALUES ($1, $2)", &[&email, &hash]).await {
        Ok(_) => {}
        Err(e) if sqlstate(&e) == Some("23505") => {} // déjà inscrite : même réponse
        Err(e) => return Err(e.into()),
    }
    Ok((StatusCode::ACCEPTED, Json(json!({ "message": MESSAGE_INSCRIPTION }))))
}

pub async fn connexion(
    State(state): State<AppState>,
    ClientIp(ip): ClientIp,
    Json(body): Json<Connexion>,
) -> ApiResult<Json<Value>> {
    let ip_hash = security::ip_hash(&state.ip_salt, &ip);
    let email = validation::email(&body.email).unwrap_or_default();
    let db = state.pool.get().await?;

    // 1. Limitation des tentatives AVANT de vérifier le mot de passe.
    let row = db
        .query_one(
            "SELECT
               (SELECT count(*) FROM hub.journal_connexion
                 WHERE ip_hash = $1 AND NOT succes AND le > now() - make_interval(mins => $3)),
               (SELECT count(*) FROM hub.journal_connexion j JOIN hub.utilisateur u ON u.id = j.utilisateur_id
                 WHERE lower(u.email) = $2 AND NOT j.succes AND j.le > now() - make_interval(mins => $3))",
            &[&ip_hash, &email, &FENETRE_MINUTES],
        )
        .await?;
    let (par_ip, par_compte): (i64, i64) = (row.get(0), row.get(1));
    if par_ip >= MAX_ECHECS || par_compte >= MAX_ECHECS {
        return Err(ApiError::too_many(FENETRE_MINUTES as u64 * 60));
    }

    // 2. Recherche du compte (actif uniquement) puis vérification Argon2id.
    let user = db
        .query_opt(
            "SELECT id, mot_de_passe_hash, role::text FROM hub.utilisateur
             WHERE lower(email) = $1 AND supprime_le IS NULL",
            &[&email],
        )
        .await?;
    let (user_id, hash, role): (Option<i64>, String, String) = match &user {
        Some(r) => (Some(r.get(0)), r.get(1), r.get(2)),
        None => (None, security::dummy_hash().to_string(), String::new()),
    };
    let pw = body.mot_de_passe;
    let ok =
        tokio::task::spawn_blocking(move || security::verify_password(&pw, &hash)).await.map_err(ApiError::internal)?
            && user_id.is_some();

    // 3. Journal (IP hachée, jamais en clair) puis réponse volontairement vague en cas d'échec.
    db.execute(
        "INSERT INTO hub.journal_connexion (utilisateur_id, ip_hash, succes) VALUES ($1, $2, $3)",
        &[&user_id, &ip_hash, &ok],
    )
    .await?;
    if !ok {
        return Err(ApiError::new(
            StatusCode::UNAUTHORIZED,
            "Identifiants incorrects",
            "Adresse e-mail ou mot de passe incorrect.",
        ));
    }
    let uid = user_id.unwrap_or_default();
    let token = security::issue_token(&state.jwt_secret, uid, &role, security::now_secs());
    Ok(Json(json!({
        "jeton": token,
        "type": "Bearer",
        "expire_dans": security::ACCESS_TTL_SECS,
        "role": role,
    })))
}
