//! Tests d'intégration de l'API sur une **vraie** base PostgreSQL 16.
//!
//! Ils sont marqués `#[ignore]` car ils ont besoin d'un serveur PostgreSQL : la CI les
//! lance explicitement (job « Hub web ») avec `cargo test -p dsdo-hub -- --include-ignored`.
//! En local :
//!   HUB_TEST_ADMIN_URL=postgres://postgres:postgres@localhost:5432/postgres \
//!   cargo test -p dsdo-hub -- --include-ignored
//!
//! Le test recrée une base `dsdo_hub_test`, y applique le schéma de
//! `documents/07-donnees/hub-schema-postgresql.sql` (la même source que la production),
//! puis fait tourner l'API avec le compte **à privilèges réduits** `hub_app`.

use std::net::SocketAddr;

use axum::body::Body;
use axum::extract::ConnectInfo;
use axum::http::{header, Method, Request, StatusCode};
use axum::Router;
use dsdo_hub::{make_pool, router, AppState};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use tower::ServiceExt;

const DB: &str = "dsdo_hub_test";
const APP_PASSWORD: &str = "mot-de-passe-de-test-uniquement";
const PW: &str = "un mot de passe long";

fn admin_url() -> String {
    std::env::var("HUB_TEST_ADMIN_URL")
        .unwrap_or_else(|_| "postgres://postgres:postgres@localhost:5432/postgres".into())
}

async fn connect(url: &str) -> tokio_postgres::Client {
    let (client, conn) = tokio_postgres::connect(url, tokio_postgres::NoTls).await.expect("connexion PostgreSQL");
    tokio::spawn(conn);
    client
}

/// Base neuve + schéma + mot de passe du compte applicatif. Renvoie (client admin, URL hub_app).
async fn fresh_database() -> (tokio_postgres::Client, String) {
    let admin = connect(&admin_url()).await;
    // Deux appels séparés : DROP/CREATE DATABASE ne peuvent pas être dans une même transaction.
    admin.batch_execute(&format!("DROP DATABASE IF EXISTS {DB} WITH (FORCE)")).await.unwrap();
    admin.batch_execute(&format!("CREATE DATABASE {DB}")).await.unwrap();
    let base: tokio_postgres::Config = admin_url().parse().unwrap();
    let host = match &base.get_hosts()[0] {
        tokio_postgres::config::Host::Tcp(h) => h.clone(),
        #[allow(unreachable_patterns)]
        _ => "localhost".into(),
    };
    let port = base.get_ports().first().copied().unwrap_or(5432);
    let user = base.get_user().unwrap_or("postgres");
    let pass = base.get_password().map(|p| String::from_utf8_lossy(p).into_owned()).unwrap_or_default();
    let admin_db = connect(&format!("postgres://{user}:{pass}@{host}:{port}/{DB}")).await;
    let schema = std::fs::read_to_string(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../documents/07-donnees/hub-schema-postgresql.sql"
    ))
    .unwrap();
    admin_db.batch_execute(&schema).await.expect("schéma Hub");
    admin_db.batch_execute(&format!("ALTER ROLE hub_app PASSWORD '{APP_PASSWORD}'")).await.unwrap();
    (admin_db, format!("postgres://hub_app:{APP_PASSWORD}@{host}:{port}/{DB}"))
}

struct Api {
    app: Router,
}

struct Res {
    status: StatusCode,
    headers: axum::http::HeaderMap,
    body: Value,
}

impl Api {
    async fn call(
        &self,
        method: Method,
        uri: &str,
        token: Option<&str>,
        extra: &[(&str, &str)],
        body: Option<Value>,
    ) -> Res {
        self.call_from("198.51.100.1", method, uri, token, extra, body).await
    }

    async fn call_from(
        &self,
        ip: &str,
        method: Method,
        uri: &str,
        token: Option<&str>,
        extra: &[(&str, &str)],
        body: Option<Value>,
    ) -> Res {
        let mut req = Request::builder().method(method).uri(uri);
        if let Some(t) = token {
            req = req.header(header::AUTHORIZATION, format!("Bearer {t}"));
        }
        for (k, v) in extra {
            req = req.header(*k, *v);
        }
        let body = match body {
            Some(v) => {
                req = req.header(header::CONTENT_TYPE, "application/json");
                Body::from(v.to_string())
            }
            None => Body::empty(),
        };
        let mut req = req.body(body).unwrap();
        let addr: SocketAddr = format!("{ip}:40000").parse().unwrap();
        req.extensions_mut().insert(ConnectInfo(addr));
        let res = self.app.clone().oneshot(req).await.unwrap();
        let status = res.status();
        let headers = res.headers().clone();
        let bytes = res.into_body().collect().await.unwrap().to_bytes();
        let body = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        Res { status, headers, body }
    }

    async fn login(&self, email: &str, pw: &str) -> Res {
        self.call(Method::POST, "/api/v1/auth/connexion", None, &[], Some(json!({"email": email, "mot_de_passe": pw})))
            .await
    }
}

fn doc(x: f64, w: f64) -> Value {
    json!({"layouts":[{"name":"Prioritaire","monitor_key":"*","gap":8,
        "zones":[{"name":"Principale","rect":{"x":x,"y":0.0,"w":w,"h":1.0},"kind":"windows","color":"#F2A93B"}]}],
        "window_rules":[{"exe_pattern":"code.exe","zone_index":0}]})
}

#[tokio::test]
#[ignore = "nécessite PostgreSQL : lancé par la CI avec --include-ignored"]
async fn parcours_complet_du_hub() {
    let (admin, app_url) = fresh_database().await;
    let state =
        AppState::new(make_pool(&app_url).unwrap(), b"cle-de-signature-de-test-32-octets".to_vec(), b"sel".to_vec());
    let api = Api { app: router(state, None) };

    // --- Santé et en-têtes de sécurité
    let r = api.call(Method::GET, "/api/v1/sante", None, &[], None).await;
    assert_eq!(r.status, StatusCode::OK);
    assert_eq!(r.body["base"], "ok");
    assert!(r.headers[header::CONTENT_SECURITY_POLICY].to_str().unwrap().contains("frame-ancestors 'none'"));
    assert_eq!(r.headers[header::X_CONTENT_TYPE_OPTIONS], "nosniff");
    assert_eq!(r.headers[header::CACHE_CONTROL], "no-store");

    // --- Inscription : validations serveur
    let inscr = |email: &str, pw: &str, ok: bool| json!({"email": email, "mot_de_passe": pw, "consentement": ok});
    for (body, why) in [
        (inscr("ines@example.org", PW, false), "consentement"),
        (inscr("pas-une-adresse", PW, true), "e-mail"),
        (inscr("ines@example.org", "court", true), "mot de passe"),
    ] {
        let r = api.call(Method::POST, "/api/v1/auth/inscription", None, &[], Some(body)).await;
        assert_eq!(r.status, StatusCode::BAD_REQUEST, "{why}");
        assert_eq!(r.headers[header::CONTENT_TYPE], "application/problem+json");
    }
    let r1 =
        api.call(Method::POST, "/api/v1/auth/inscription", None, &[], Some(inscr("Ines@Example.org", PW, true))).await;
    let r2 =
        api.call(Method::POST, "/api/v1/auth/inscription", None, &[], Some(inscr("ines@example.org", PW, true))).await;
    assert_eq!((r1.status, r2.status), (StatusCode::ACCEPTED, StatusCode::ACCEPTED));
    assert_eq!(r1.body, r2.body, "réponse identique : pas d'énumération des comptes");
    let n: i64 = admin.query_one("SELECT count(*) FROM hub.utilisateur", &[]).await.unwrap().get(0);
    assert_eq!(n, 1);
    let hash: String = admin.query_one("SELECT mot_de_passe_hash FROM hub.utilisateur", &[]).await.unwrap().get(0);
    assert!(hash.starts_with("$argon2id$") && !hash.contains(PW));
    api.call(Method::POST, "/api/v1/auth/inscription", None, &[], Some(inscr("marc@example.org", PW, true))).await;

    // --- Connexion
    assert_eq!(api.login("ines@example.org", "mauvais mot de passe").await.status, StatusCode::UNAUTHORIZED);
    assert_eq!(api.login("inconnu@example.org", PW).await.status, StatusCode::UNAUTHORIZED);
    let r = api.login("INES@example.org", PW).await;
    assert_eq!(r.status, StatusCode::OK);
    let token = r.body["jeton"].as_str().unwrap().to_string();
    let marc = api.login("marc@example.org", PW).await.body["jeton"].as_str().unwrap().to_string();
    let logged: i64 = admin
        .query_one("SELECT count(*) FROM hub.journal_connexion WHERE ip_hash LIKE '%.%'", &[])
        .await
        .unwrap()
        .get(0);
    assert_eq!(logged, 0, "aucune adresse IP en clair dans le journal");

    // --- Authentification exigée, jeton falsifié refusé
    assert_eq!(api.call(Method::GET, "/api/v1/moi", None, &[], None).await.status, StatusCode::UNAUTHORIZED);
    let forged = format!("{}x", token);
    assert_eq!(api.call(Method::GET, "/api/v1/moi", Some(&forged), &[], None).await.status, StatusCode::UNAUTHORIZED);
    let r = api.call(Method::GET, "/api/v1/moi", Some(&token), &[], None).await;
    assert_eq!((r.status, r.body["email"].as_str()), (StatusCode::OK, Some("ines@example.org")));

    // --- Licences (une commande payée = une licence, 1 poste maximum)
    admin
        .batch_execute(
            "SET search_path = hub;
             INSERT INTO commande (utilisateur_id, montant_centimes, statut, reference_psp) 
               SELECT id, 1900, 'payee', 'pi_' || id FROM utilisateur ORDER BY id;
             -- (l'identifiant 2 a été consommé par l'inscription en double : on passe par les e-mails)
             INSERT INTO licence (commande_id, utilisateur_id, cle_hash, postes_max)
               SELECT c.id, c.utilisateur_id,
                      encode(sha256(CASE WHEN u.email = 'ines@example.org' THEN 'DSDO-AAAA-BBBB-CCCC'
                                         ELSE 'DSDO-DDDD-EEEE-FFFF' END::bytea), 'hex'), 1
                 FROM commande c JOIN utilisateur u ON u.id = c.utilisateur_id ORDER BY c.id;",
        )
        .await
        .unwrap();
    let r = api.call(Method::GET, "/api/v1/licences", Some(&token), &[], None).await;
    assert_eq!(r.body["licences"].as_array().unwrap().len(), 1, "on ne voit que ses propres licences");
    let poste = |emp: &str, sys: &str| json!({"empreinte": emp, "nom": "PC bureau", "systeme": sys});
    let url = "/api/v1/licences/1/postes";
    let r = api.call(Method::POST, url, Some(&token), &[], Some(poste("00112233445566778899aabb", "windows"))).await;
    assert_eq!(r.status, StatusCode::CREATED);
    let poste_id = r.body["id"].as_i64().unwrap();
    let r = api.call(Method::POST, url, Some(&token), &[], Some(poste("00112233445566778899aabb", "windows"))).await;
    assert_eq!((r.status, r.body["deja_active"].as_bool()), (StatusCode::OK, Some(true)));
    let r = api.call(Method::POST, url, Some(&token), &[], Some(poste("ffeeddccbbaa998877665544", "windows"))).await;
    assert_eq!(r.status, StatusCode::CONFLICT, "maximum de postes garanti par le déclencheur");
    let r = api.call(Method::POST, url, Some(&token), &[], Some(poste("00112233445566778899aabb", "amiga"))).await;
    assert_eq!(r.status, StatusCode::BAD_REQUEST);
    let r = api
        .call(Method::POST, "/api/v1/licences/2/postes", Some(&token), &[], Some(poste("aa00aa00aa00aa00", "linux")))
        .await;
    assert_eq!(r.status, StatusCode::NOT_FOUND, "licence d'un autre client : invisible");
    let stored: String = admin.query_one("SELECT empreinte FROM hub.poste", &[]).await.unwrap().get(0);
    assert_ne!(stored, "00112233445566778899aabb", "empreinte stockée hachée");

    let verif = |cle: &str| json!({"cle": cle, "empreinte": "00112233445566778899aabb"});
    let r = api.call(Method::POST, "/api/v1/licences/verifier", None, &[], Some(verif("DSDO-AAAA-BBBB-CCCC"))).await;
    assert_eq!(r.body["valide"], true);
    let r = api.call(Method::POST, "/api/v1/licences/verifier", None, &[], Some(verif("DSDO-XXXX-XXXX-XXXX"))).await;
    assert_eq!(r.body["valide"], false);

    let del = format!("/api/v1/licences/1/postes/{poste_id}");
    assert_eq!(api.call(Method::DELETE, &del, Some(&marc), &[], None).await.status, StatusCode::NOT_FOUND);
    assert_eq!(api.call(Method::DELETE, &del, Some(&token), &[], None).await.status, StatusCode::NO_CONTENT);
    assert_eq!(api.call(Method::DELETE, &del, Some(&token), &[], None).await.status, StatusCode::NOT_FOUND);

    // --- Profils synchronisés et verrou optimiste
    let p = "/api/v1/profils/Travail";
    let r = api.call(Method::PUT, p, Some(&token), &[], Some(doc(0.2, 0.6))).await;
    assert_eq!(r.status, StatusCode::PRECONDITION_REQUIRED);
    let r = api.call(Method::PUT, p, Some(&token), &[("if-none-match", "*")], Some(doc(0.2, 0.6))).await;
    assert_eq!((r.status, r.headers[header::ETAG].to_str().unwrap()), (StatusCode::CREATED, "\"1\""));
    let r = api.call(Method::PUT, p, Some(&token), &[("if-none-match", "*")], Some(doc(0.2, 0.6))).await;
    assert_eq!(r.status, StatusCode::PRECONDITION_FAILED);
    let r = api.call(Method::PUT, p, Some(&token), &[("if-match", "\"1\"")], Some(doc(0.1, 0.8))).await;
    assert_eq!((r.status, r.body["version"].as_i64()), (StatusCode::OK, Some(2)));
    let r = api.call(Method::PUT, p, Some(&token), &[("if-match", "\"1\"")], Some(doc(0.3, 0.4))).await;
    assert_eq!(r.status, StatusCode::PRECONDITION_FAILED, "un autre PC a modifié le profil entre-temps");
    let r = api.call(Method::PUT, p, Some(&token), &[("if-match", "\"2\"")], Some(doc(0.6, 0.6))).await;
    assert_eq!(r.status, StatusCode::BAD_REQUEST, "zone hors écran refusée par le modèle partagé");
    let r = api.call(Method::GET, "/api/v1/profils", Some(&token), &[], None).await;
    assert_eq!(r.body["profils"][0]["dispositions"], 1);
    assert_eq!(api.call(Method::GET, "/api/v1/profils", Some(&marc), &[], None).await.body["profils"], json!([]));
    let r = api.call(Method::GET, p, Some(&token), &[], None).await;
    assert_eq!(
        (r.headers[header::ETAG].to_str().unwrap(), r.body["document"]["layouts"][0]["zones"][0]["rect"]["x"].as_f64()),
        ("\"2\"", Some(0.1))
    );
    let jsonb: i64 = admin
        .query_one("SELECT count(*) FROM hub.profil_synchro WHERE document @> '{\"window_rules\":[{\"exe_pattern\":\"code.exe\"}]}'", &[])
        .await
        .unwrap()
        .get(0);
    assert_eq!(jsonb, 1, "requête documentaire JSONB sur les données écrites par l'API");

    // --- Corps trop volumineux
    let big = json!({"layouts": [], "x": "a".repeat(70_000)});
    let r = api.call(Method::PUT, p, Some(&token), &[("if-match", "\"2\"")], Some(big)).await;
    assert_eq!(r.status, StatusCode::PAYLOAD_TOO_LARGE);

    // --- Limitation des tentatives : 5 échecs depuis une IP, la 6e tentative est bloquée
    for _ in 0..5 {
        let r = api
            .call_from(
                "203.0.113.9",
                Method::POST,
                "/api/v1/auth/connexion",
                None,
                &[],
                Some(json!({"email": "marc@example.org", "mot_de_passe": "devine"})),
            )
            .await;
        assert_eq!(r.status, StatusCode::UNAUTHORIZED);
    }
    let r = api
        .call_from(
            "203.0.113.9",
            Method::POST,
            "/api/v1/auth/connexion",
            None,
            &[],
            Some(json!({"email": "marc@example.org", "mot_de_passe": PW})),
        )
        .await;
    assert_eq!(r.status, StatusCode::TOO_MANY_REQUESTS, "bloqué même avec le bon mot de passe");
    assert_eq!(r.headers[header::RETRY_AFTER], "900");

    // --- RGPD : export puis suppression
    let r = api.call(Method::GET, "/api/v1/moi/export", Some(&token), &[], None).await;
    assert_eq!(r.body["compte"]["email"], "ines@example.org");
    assert_eq!(r.body["profils"].as_array().unwrap().len(), 1);
    assert_eq!(r.body["licences"].as_array().unwrap().len(), 1);
    let confirm = |pw: &str| Some(json!({"mot_de_passe": pw}));
    assert_eq!(
        api.call(Method::DELETE, "/api/v1/moi", Some(&token), &[], confirm("faux")).await.status,
        StatusCode::FORBIDDEN
    );
    assert_eq!(
        api.call(Method::DELETE, "/api/v1/moi", Some(&token), &[], confirm(PW)).await.status,
        StatusCode::NO_CONTENT
    );
    assert_eq!(
        api.call(Method::GET, "/api/v1/moi", Some(&token), &[], None).await.status,
        StatusCode::UNAUTHORIZED,
        "jeton encore valide mais compte supprimé"
    );
    assert_eq!(api.login("ines@example.org", PW).await.status, StatusCode::UNAUTHORIZED);
    let r =
        admin.query_one("SELECT email, supprime_le IS NOT NULL FROM hub.utilisateur WHERE id = 1", &[]).await.unwrap();
    assert_eq!((r.get::<_, String>(0), r.get::<_, bool>(1)), ("supprime-1@anonyme.invalid".to_string(), true));
    let restes: i64 = admin
        .query_one("SELECT (SELECT count(*) FROM hub.profil_synchro WHERE utilisateur_id = 1) + (SELECT count(*) FROM hub.journal_connexion WHERE utilisateur_id = 1)", &[])
        .await
        .unwrap()
        .get(0);
    assert_eq!(restes, 0);
    let licences: i64 =
        admin.query_one("SELECT count(*) FROM hub.licence WHERE utilisateur_id = 1", &[]).await.unwrap().get(0);
    assert_eq!(licences, 1, "pièce comptable conservée");
    // La même adresse peut se réinscrire (unicité limitée aux comptes non supprimés).
    let r =
        api.call(Method::POST, "/api/v1/auth/inscription", None, &[], Some(inscr("ines@example.org", PW, true))).await;
    assert_eq!(r.status, StatusCode::ACCEPTED);
    assert_eq!(api.login("ines@example.org", PW).await.status, StatusCode::OK);

    // --- Moindre privilège : le compte de l'API ne peut ni supprimer un utilisateur ni modifier le schéma
    let app_db = connect(&app_url).await;
    let e = app_db.execute("DELETE FROM hub.utilisateur", &[]).await.unwrap_err();
    assert_eq!(e.code().unwrap().code(), "42501");
    let e = app_db.batch_execute("DROP TABLE hub.journal_connexion").await.unwrap_err();
    assert_eq!(e.code().unwrap().code(), "42501");
}
