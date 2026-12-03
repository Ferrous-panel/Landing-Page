use std::path::Path;
use std::process::Command;

/// FerrousPanel Git-Deploy Smart Build Hook:
/// 1. When deployed as `Actix-Web (Rust)` on FerrousPanel, `cargo build --release` runs automatically.
/// 2. If `node_modules` is already present, builds directly via `npm` or `bun` without network overhead.
/// 3. Otherwise installs via `npm` (if present) or `bun` (Zero-Node.js VPS) and builds `dist/`.
/// 4. If no JS toolchain is installed (`--no-js-toolchain`), `dist/` already holds prebuilt SPA assets
///    so `rust-embed` produces a 100% self-contained single Rust binary without failing the build.
fn command_exists(bin: &str) -> bool {
    Command::new(bin)
        .arg("--version")
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

fn main() {
    println!("cargo:rerun-if-changed=index.html");
    println!("cargo:rerun-if-changed=package.json");
    println!("cargo:rerun-if-changed=vite.config.ts");
    println!("cargo:rerun-if-changed=src");
    println!("cargo:rerun-if-changed=public/data/ecosystem-snapshot.json");
    println!("cargo:rerun-if-changed=dist/index.html");

    let dist_index = Path::new("dist/index.html");
    let skip_js = std::env::var("FERROUS_DOCS_SKIP_JS_BUILD")
        .map(|v| matches!(v.trim(), "1" | "true" | "yes"))
        .unwrap_or(false);

    if !skip_js && Path::new("package.json").is_file() {
        let has_vite_bin = Path::new("node_modules/.bin/vite").exists();
        let npm_bin = if command_exists("npm") {
            Some("npm")
        } else {
            None
        };
        let bun_bin = ["/usr/local/bin/bun", "bun"]
            .into_iter()
            .find(|b| command_exists(b));

        if has_vite_bin {
            let build_ok = if let Some(npm) = npm_bin {
                Command::new(npm)
                    .args(["run", "build"])
                    .env("NODE_ENV", "production")
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false)
            } else if let Some(bun) = bun_bin {
                Command::new(bun)
                    .args(["--bun", "run", "build"])
                    .env("NODE_ENV", "production")
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false)
            } else {
                false
            };

            if !build_ok && !dist_index.is_file() {
                println!("cargo:warning=frontend build failed and dist/index.html is missing");
            }
        } else if let Some(npm) = npm_bin {
            let install_ok = Command::new(npm)
                .args(["install", "--no-audit", "--no-fund"])
                .env("NODE_ENV", "development")
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            if install_ok {
                let _ = Command::new(npm)
                    .args(["run", "build"])
                    .env("NODE_ENV", "production")
                    .status();
            }
        } else if let Some(bun) = bun_bin {
            let install_ok = Command::new(bun)
                .args(["install", "--no-progress"])
                .env("NODE_ENV", "development")
                .status()
                .map(|s| s.success())
                .unwrap_or(false);
            if install_ok {
                let _ = Command::new(bun)
                    .args(["--bun", "run", "build"])
                    .env("NODE_ENV", "production")
                    .status();
            }
        }
    }

    if !dist_index.is_file() {
        let _ = std::fs::create_dir_all("dist");
        let _ = std::fs::write(
            dist_index,
            "<!doctype html><html lang=\"vi\"><head><meta charset=\"utf-8\"/><title>Ferrous Ecosystem Docs</title></head><body><h1>FerrousPanel &amp; FerrousX Docs</h1></body></html>",
        );
    }
}
