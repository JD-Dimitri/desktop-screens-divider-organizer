//! Point d'entrée du serveur DSDO Hub.
//! Lancement : voir `hub/README.md` (variables d'environnement dans `config.rs`).

use std::net::SocketAddr;

use dsdo_hub::config::Config;
use dsdo_hub::{make_pool, router, AppState};

#[tokio::main]
async fn main() {
    if let Err(e) = run().await {
        eprintln!("[dsdo-hub] arrêt : {e}");
        std::process::exit(1);
    }
}

async fn run() -> Result<(), String> {
    let config = Config::from_env().map_err(|e| e.to_string())?;
    let pool = make_pool(&config.database_url)?;
    // Vérification immédiate : mieux vaut refuser de démarrer que démarrer sans base.
    drop(pool.get().await.map_err(|e| format!("base de données injoignable : {e}"))?);
    let state = AppState::new(pool, config.jwt_secret, config.ip_salt);
    let app = router(state, Some(&config.web_dir));
    let listener = tokio::net::TcpListener::bind(&config.addr).await.map_err(|e| e.to_string())?;
    println!("[dsdo-hub] à l'écoute sur http://{}", config.addr);
    axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>())
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .map_err(|e| e.to_string())
}
