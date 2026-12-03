#![forbid(unsafe_code)]

mod docs_data;
mod handlers;
mod models;
mod upstream_sync;

use actix_web::{middleware::Logger, web, App, HttpServer};
use handlers::AppState;
use std::sync::Arc;
use std::time::Instant;
use tracing_subscriber::EnvFilter;
use upstream_sync::UpstreamSyncCache;

fn init_tracing() {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,actix_web=info"));
    let _ = tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_target(false)
        .compact()
        .try_init();
}

fn read_env_u16(key: &str, default_val: u16) -> u16 {
    std::env::var(key)
        .ok()
        .and_then(|v| v.trim().parse::<u16>().ok())
        .filter(|&p| p > 0)
        .unwrap_or(default_val)
}

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    init_tracing();

    let host = std::env::var("HOST")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "127.0.0.1".to_string());
    let port = read_env_u16("PORT", 8080);

    let sync_cache = Arc::new(UpstreamSyncCache::new());
    let state = web::Data::new(AppState {
        started_at: Instant::now(),
        sync_cache: sync_cache.clone(),
    });

    // Warm upstream GitHub cache asynchronously on startup without delaying HTTP bind
    let bg_cache = sync_cache.clone();
    tokio::spawn(async move {
        let _ = bg_cache.get_snapshot(true).await;
    });

    tracing::info!(
        bind = %format!("{host}:{port}"),
        version = env!("CARGO_PKG_VERSION"),
        "starting FerrousPanel & FerrousX bilingual showcase + docs server (Actix-Web)"
    );

    HttpServer::new(move || {
        App::new()
            .app_data(state.clone())
            .wrap(Logger::default())
            .route("/api/health", web::get().to(handlers::health))
            .service(
                web::scope("/api/v1")
                    .route("/health", web::get().to(handlers::health))
                    .route("/upstream-sync", web::get().to(handlers::get_upstream_sync))
                    .route(
                        "/upstream-sync",
                        web::post().to(handlers::get_upstream_sync),
                    )
                    .route("/projects", web::get().to(handlers::get_projects))
                    .route("/docs", web::get().to(handlers::list_docs))
                    .route("/search", web::get().to(handlers::search_docs))
                    .route(
                        "/tools/install-command",
                        web::post().to(handlers::build_install_command),
                    )
                    .route(
                        "/tools/vhost-preview",
                        web::post().to(handlers::preview_vhost),
                    ),
            )
            .default_service(web::route().to(handlers::serve_spa))
    })
    .bind((host.as_str(), port))?
    .run()
    .await
}
