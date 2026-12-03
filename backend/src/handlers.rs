use crate::docs_data::doc_summaries;
use crate::models::{
    HealthResponse, InstallCommandRequest, InstallCommandResponse, LangQuery, SearchHit,
    SearchQuery, SyncQuery, VhostPreviewRequest, VhostPreviewResponse,
};
use crate::upstream_sync::UpstreamSyncCache;
use actix_web::{web, HttpRequest, HttpResponse};
use chrono::Utc;
use rust_embed::RustEmbed;
use std::path::Path;
use std::sync::Arc;
use std::time::Instant;

#[derive(RustEmbed)]
#[folder = "dist/"]
struct EmbeddedFrontend;

#[derive(Clone)]
pub struct AppState {
    pub started_at: Instant,
    pub sync_cache: Arc<UpstreamSyncCache>,
}

pub async fn health(state: web::Data<AppState>) -> HttpResponse {
    let resp = HealthResponse {
        status: "ok",
        service: "ferrous-ecosystem-docs",
        version: env!("CARGO_PKG_VERSION"),
        rust_backend: "Actix-Web 4.9 (#![forbid(unsafe_code)])",
        frontend_stack: "Vite 6 + React 19 + Tailwind CSS v4 (Bilingual VI/EN + Auto-Sync)",
        i18n_languages: ["vi", "en"],
        auto_sync_enabled: true,
        git_deploy_ready: true,
        uptime_seconds: state.started_at.elapsed().as_secs(),
        timestamp: Utc::now().to_rfc3339(),
    };
    HttpResponse::Ok().json(resp)
}

pub async fn get_upstream_sync(
    state: web::Data<AppState>,
    query: web::Query<SyncQuery>,
) -> HttpResponse {
    let payload = state.sync_cache.get_snapshot(query.force).await;
    HttpResponse::Ok().json(payload)
}

pub async fn get_projects(state: web::Data<AppState>) -> HttpResponse {
    let payload = state.sync_cache.get_snapshot(false).await;
    HttpResponse::Ok().json(payload)
}

pub async fn list_docs(query: web::Query<LangQuery>) -> HttpResponse {
    HttpResponse::Ok().json(doc_summaries(&query.lang))
}

pub async fn search_docs(query: web::Query<SearchQuery>) -> HttpResponse {
    let is_en = query.lang.trim().eq_ignore_ascii_case("en");
    let docs = doc_summaries(&query.lang);
    let alt_docs = doc_summaries(if is_en { "vi" } else { "en" });

    let q = query.q.trim().to_lowercase();
    if q.is_empty() {
        let all: Vec<SearchHit> = docs
            .into_iter()
            .map(|d| SearchHit {
                slug: d.slug,
                chapter_number: d.chapter_number,
                category: d.category,
                title: d.title,
                summary: d.summary,
                score: 1,
            })
            .collect();
        return HttpResponse::Ok().json(all);
    }

    let terms: Vec<&str> = q.split_whitespace().collect();
    let mut hits: Vec<SearchHit> = Vec::new();
    for doc in docs {
        let title_lc = doc.title.to_lowercase();
        let summary_lc = doc.summary.to_lowercase();
        let cat_lc = doc.category.to_lowercase();
        let alt_text = alt_docs
            .iter()
            .find(|a| a.slug == doc.slug)
            .map(|a| format!("{} {} {}", a.title, a.summary, a.keywords.join(" ")).to_lowercase())
            .unwrap_or_default();

        let mut score = 0u32;
        for term in &terms {
            if doc.slug.contains(term) {
                score += 12;
            }
            if title_lc.contains(term) {
                score += 10;
            }
            if doc.keywords.iter().any(|k| k.to_lowercase().contains(term)) {
                score += 8;
            }
            if cat_lc.contains(term) {
                score += 4;
            }
            if summary_lc.contains(term) {
                score += 5;
            }
            if alt_text.contains(term) {
                score += 3;
            }
        }

        if score > 0 {
            hits.push(SearchHit {
                slug: doc.slug,
                chapter_number: doc.chapter_number,
                category: doc.category,
                title: doc.title,
                summary: doc.summary,
                score,
            });
        }
    }

    hits.sort_by_key(|a| std::cmp::Reverse(a.score));
    HttpResponse::Ok().json(hits)
}

pub async fn build_install_command(payload: web::Json<InstallCommandRequest>) -> HttpResponse {
    let req = payload.into_inner();
    let is_en = req.lang.trim().eq_ignore_ascii_case("en");
    let mut flags: Vec<String> = Vec::new();
    let mut warnings: Vec<String> = Vec::new();

    let engine = if req.engine.trim().eq_ignore_ascii_case("nginx") {
        "nginx"
    } else {
        "ferrousx"
    };
    if engine == "ferrousx" {
        flags.push("--engine ferrousx".to_string());
    }

    let bind = req.bind.trim();
    let clean_bind = if bind.is_empty() { "127.0.0.1" } else { bind };
    let port = if req.port == 0 || req.port == 80 || req.port == 443 {
        if req.port == 80 || req.port == 443 {
            warnings.push(if is_en {
                "Ports 80 and 443 are reserved for websites on FerrousX/Nginx; Panel port automatically reset to 8443.".to_string()
            } else {
                "Cổng 80 và 443 được dành riêng cho Website trên FerrousX/Nginx; tự động chuyển cổng Panel về 8443.".to_string()
            });
        }
        8443
    } else {
        req.port
    };

    if clean_bind != "127.0.0.1" && clean_bind != "::1" {
        flags.push(format!("--bind {clean_bind}"));
        if req.domain.trim().is_empty() {
            warnings.push(if is_en {
                "Security notice: Public bind (0.0.0.0) without an HTTPS domain transmits unencrypted HTTP until you run `sudo fp ssl`.".to_string()
            } else {
                "Cảnh báo bảo mật: Bind công khai (0.0.0.0) không kèm domain HTTPS sẽ truyền HTTP không mã hóa cho đến khi chạy `sudo fp ssl`.".to_string()
            });
        }
    }

    if port != 8443 {
        flags.push(format!("--port {port}"));
    }

    let entrance = req.entrance.trim();
    if !entrance.is_empty() && entrance != "/panel" {
        let normalized = if entrance.starts_with('/') {
            entrance.to_string()
        } else {
            format!("/{entrance}")
        };
        flags.push(format!("--entrance {normalized}"));
    }

    if !req.domain.trim().is_empty() {
        flags.push(format!("--domain {}", req.domain.trim()));
    }
    if req.prebuilt_binary {
        flags.push("--prebuilt-binary".to_string());
    }
    if req.no_js_toolchain {
        flags.push("--no-js-toolchain".to_string());
    }
    if req.no_swap {
        flags.push("--no-swap".to_string());
    }

    let base = "curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash";
    let install_cmd = if flags.is_empty() {
        base.to_string()
    } else {
        format!("{base} -s -- {}", flags.join(" "))
    };

    let tunnel_or_access_cmd = if clean_bind == "127.0.0.1" || clean_bind == "::1" {
        format!("ssh -N -L {port}:127.0.0.1:{port} root@<VPS_IP>")
    } else if !req.domain.trim().is_empty() {
        format!("sudo fp ssl {}", req.domain.trim())
    } else {
        let ent_display = if entrance.is_empty() { "/panel" } else { entrance };
        format!("sudo fp ssl --self-signed && echo 'https://<VPS_IP>:{port}{ent_display}'")
    };

    let update_cmd = if engine == "ferrousx" {
        "curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash -s -- --ferrousx".to_string()
    } else {
        "curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash".to_string()
    };

    HttpResponse::Ok().json(InstallCommandResponse {
        install_cmd,
        tunnel_or_access_cmd,
        update_cmd,
        warnings,
    })
}

fn sanitize_domain(raw: &str) -> String {
    let cleaned: String = raw
        .trim()
        .to_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '.' || *c == '-')
        .collect();
    if cleaned.contains('.') {
        cleaned
    } else {
        "app.ferrouspanel.dev".to_string()
    }
}

pub async fn preview_vhost(payload: web::Json<VhostPreviewRequest>) -> HttpResponse {
    let req = payload.into_inner();
    let is_en = req.lang.trim().eq_ignore_ascii_case("en");
    let domain = sanitize_domain(&req.domain);
    let slug = domain.replace('.', "-");
    let fw = req.framework.trim();
    let port = if req.internal_port == 0 {
        8080
    } else {
        req.internal_port
    };

    let is_static = fw.contains("Static") || fw.contains("Vite");
    let is_php = fw.contains("PHP");
    let mode_kind = if is_static {
        "static_spa"
    } else if is_php {
        "php_fpm"
    } else {
        "reverse_proxy"
    };

    let doc_root = if fw.contains("Vite") {
        format!("/www/wwwroot/{domain}/dist")
    } else if is_php {
        format!("/www/wwwroot/{domain}/public")
    } else {
        format!("/www/wwwroot/{domain}")
    };

    let handler_toml = match mode_kind {
        "static_spa" => {
            "[handler]\nkind = \"static_spa\"\nindex_file = \"index.html\"\nspa_fallback = true\nclean_urls = true\nprecompressed = true\nimmutable_assets = true".to_string()
        }
        "php_fpm" => {
            "[handler]\nkind = \"php_fpm\"\nphp_version = \"8.3\"\nfastcgi_socket = \"/run/php/php8.3-fpm.sock\"\nindex_file = \"index.php\"".to_string()
        }
        _ => format!(
            "[handler]\nkind = \"reverse_proxy\"\nupstream = \"127.0.0.1:{port}\"\npass_host_header = true\nforwarded_headers = true"
        ),
    };

    let ssl_toml = if req.ssl_enabled {
        format!(
            "[ssl]\nenabled = true\nredirect_https = true\ncert_path = \"/etc/letsencrypt/live/{domain}/fullchain.pem\"\nkey_path = \"/etc/letsencrypt/live/{domain}/privkey.pem\""
        )
    } else {
        "[ssl]\nenabled = false\nredirect_https = false".to_string()
    };

    let ferrousx_toml = format!(
        "# Generated by FerrousPanel for FerrousX (/etc/ferrousx/sites/{domain}.toml)\ndomain = \"{domain}\"\nserver_names = [\"www.{domain}\"]\nroot = \"{doc_root}\"\nrate_limit_rps = {}\nhttp3_quic = false\nwaf_mode = \"block\"\n\n[acme]\nprefix = \"/.well-known/acme-challenge/\"\nwebroot = \"/www/acme\"\nserve_before_redirect = true\n\n{ssl_toml}\n\n{handler_toml}\n",
        req.rate_limit_rps
    );

    let nginx_location = match mode_kind {
        "static_spa" => {
            "    location / {\n        try_files $uri $uri/ /index.html;\n    }".to_string()
        }
        "php_fpm" => {
            "    location / {\n        try_files $uri $uri/ /index.php?$query_string;\n    }\n    location ~ \\.php$ {\n        include snippets/fastcgi-php.conf;\n        fastcgi_pass unix:/run/php/php8.3-fpm.sock;\n    }".to_string()
        }
        _ => {
            let ws_lines = if req.websocket_enabled {
                "\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection \"upgrade\";"
            } else {
                ""
            };
            format!(
                "    location / {{\n        proxy_pass http://127.0.0.1:{port};\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;{ws_lines}\n    }}"
            )
        }
    };

    let rate_zone = if req.rate_limit_rps > 0 {
        format!(
            "limit_req_zone $binary_remote_addr zone=fp_{slug}:10m rate={}r/s;\n\n",
            req.rate_limit_rps
        )
    } else {
        String::new()
    };
    let rate_apply = if req.rate_limit_rps > 0 {
        format!("    limit_req zone=fp_{slug} burst=40 nodelay;\n")
    } else {
        String::new()
    };

    let nginx_conf = format!(
        "# Generated by FerrousPanel (/etc/nginx/sites-available/{domain}.conf)\n{rate_zone}server {{\n    listen 80;\n    listen [::]:80;\n    server_name {domain} www.{domain};\n    root {doc_root};\n\n    location ^~ /.well-known/acme-challenge/ {{\n        root /www/acme;\n    }}\n{rate_apply}{nginx_location}\n}}\n"
    );

    let exec_start = if fw.contains("Rust") {
        format!("/www/wwwroot/{domain}/target/release/app")
    } else if fw.contains("Next.js") {
        format!("/usr/local/bin/bun /www/wwwroot/{domain}/.next/standalone/server.js")
    } else if is_static || is_php {
        if is_en {
            format!(
                "# Mode {mode_kind} is served directly by FerrousX / Nginx (no auxiliary systemd daemon required)"
            )
        } else {
            format!(
                "# Chế độ {mode_kind} được phục vụ trực tiếp bởi FerrousX / Nginx (không cần tiến trình systemd phụ)"
            )
        }
    } else {
        "/usr/local/bin/bun --bun run start".to_string()
    };

    let systemd_unit = if is_static || is_php {
        exec_start
    } else {
        let repo_comment = if req.git_repo_url.trim().is_empty() {
            String::new()
        } else {
            format!("# Source Git Repo: {}\n", req.git_repo_url.trim())
        };
        format!(
            "{repo_comment}[Unit]\nDescription=FerrousPanel App {slug} ({domain})\nAfter=network.target\n\n[Service]\nType=simple\nUser=www-data\nGroup=www-data\nWorkingDirectory=/www/wwwroot/{domain}\nExecStart={exec_start}\nRestart=on-failure\nRestartSec=3\nMemoryMax={}M\nNoNewPrivileges=true\nPrivateTmp=true\nEnvironment=\"PATH=/usr/local/bin:/usr/bin:/bin\"\nEnvironment=\"HOME=/tmp\"\nEnvironment=\"HOST=127.0.0.1\"\nEnvironment=\"PORT={port}\"\nEnvironment=\"RUST_LOG=info\"\n\n[Install]\nWantedBy=multi-user.target\n",
            req.memory_limit_mb.max(64)
        )
    };

    HttpResponse::Ok().json(VhostPreviewResponse {
        domain,
        mode_kind,
        ferrousx_toml,
        nginx_conf,
        systemd_unit,
        valid: true,
    })
}

fn serve_asset_bytes(rel_path: &str) -> Option<(Vec<u8>, String, bool)> {
    let clean = rel_path.trim_start_matches('/');
    if clean.contains("..") || clean.contains('\0') {
        return None;
    }

    let disk_candidate = Path::new("dist").join(clean);
    let bytes_opt = if disk_candidate.is_file() {
        std::fs::read(&disk_candidate).ok()
    } else {
        EmbeddedFrontend::get(clean).map(|f| f.data.into_owned())
    };

    let bytes = bytes_opt?;
    let mime = mime_guess::from_path(clean)
        .first_or_octet_stream()
        .as_ref()
        .to_string();
    let immutable = clean.starts_with("assets/");
    Some((bytes, mime, immutable))
}

pub async fn serve_spa(req: HttpRequest) -> HttpResponse {
    let raw_path = req.path();
    let requested = if raw_path == "/" || raw_path.is_empty() {
        "index.html"
    } else {
        raw_path.trim_start_matches('/')
    };

    if let Some((bytes, mime, immutable)) = serve_asset_bytes(requested) {
        let cache = if immutable {
            "public, max-age=31536000, immutable"
        } else {
            "no-cache"
        };
        return HttpResponse::Ok()
            .content_type(mime)
            .insert_header(("Cache-Control", cache))
            .insert_header(("X-Content-Type-Options", "nosniff"))
            .body(bytes);
    }

    if let Some((index_bytes, mime, _)) = serve_asset_bytes("index.html") {
        return HttpResponse::Ok()
            .content_type(mime)
            .insert_header(("Cache-Control", "no-cache"))
            .insert_header(("X-Content-Type-Options", "nosniff"))
            .body(index_bytes);
    }

    HttpResponse::NotFound().body("Frontend bundle not found")
}
