use std::path::Path;
use std::process::Command;

/// FerrousPanel Git-Deploy Smart Build Hook:
/// 1. When deployed as `Actix-Web (Rust)` on FerrousPanel, `cargo build --release` runs automatically.
/// 2. If `bun` is available on the VPS (`/usr/local/bin/bun` or `PATH`), this build script compiles
///    the Vite + React 19 + Tailwind CSS v4 frontend into `dist/` with Zero Node.js.
/// 3. If `bun` is not installed, `dist/` already contains the prebuilt production SPA assets so
///    `rust-embed` still produces a 100% self-contained single Rust binary without failing the build.
fn main() {
    println!("cargo:rerun-if-changed=index.html");
    println!("cargo:rerun-if-changed=package.json");
    println!("cargo:rerun-if-changed=vite.config.ts");
    println!("cargo:rerun-if-changed=src");
    println!("cargo:rerun-if-changed=dist/index.html");

    let dist_index = Path::new("dist/index.html");
    let skip_js = std::env::var("FERROUS_DOCS_SKIP_JS_BUILD")
        .map(|v| matches!(v.trim(), "1" | "true" | "yes"))
        .unwrap_or(false);

    if !skip_js && Path::new("package.json").is_file() {
        let bun_candidates = ["/usr/local/bin/bun", "bun"];
        let resolved_bun = bun_candidates.iter().copied().find(|bin| {
            Command::new(bin)
                .arg("--version")
                .output()
                .map(|o| o.status.success())
                .unwrap_or(false)
        });

        if let Some(bun_bin) = resolved_bun {
            let install_ok = Command::new(bun_bin)
                .args(["install", "--no-progress"])
                .env("NODE_ENV", "development")
                .status()
                .map(|s| s.success())
                .unwrap_or(false);

            if install_ok {
                let build_ok = Command::new(bun_bin)
                    .args(["--bun", "run", "build"])
                    .env("NODE_ENV", "production")
                    .status()
                    .map(|s| s.success())
                    .unwrap_or(false);

                if !build_ok && !dist_index.is_file() {
                    println!("cargo:warning=bun build did not succeed and dist/index.html is missing");
                }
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
