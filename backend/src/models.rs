use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthResponse {
    pub status: &'static str,
    pub service: &'static str,
    pub version: &'static str,
    pub rust_backend: &'static str,
    pub frontend_stack: &'static str,
    pub git_deploy_ready: bool,
    pub uptime_seconds: u64,
    pub timestamp: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectCard {
    pub id: &'static str,
    pub name: &'static str,
    pub tagline: &'static str,
    pub version: &'static str,
    pub license: &'static str,
    pub repo_url: &'static str,
    pub binary_names: Vec<&'static str>,
    pub memory_footprint: &'static str,
    pub core_stack: Vec<&'static str>,
    pub highlights: Vec<&'static str>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EcosystemOverview {
    pub version: &'static str,
    pub rust_min_version: &'static str,
    pub supported_os: Vec<&'static str>,
    pub supported_arch: Vec<&'static str>,
    pub projects: Vec<ProjectCard>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DocSummary {
    pub slug: &'static str,
    pub chapter_number: u8,
    pub category: &'static str,
    pub title: &'static str,
    pub summary: &'static str,
    pub keywords: Vec<&'static str>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchHit {
    pub slug: &'static str,
    pub category: &'static str,
    pub title: &'static str,
    pub summary: &'static str,
    pub score: u32,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchQuery {
    #[serde(default)]
    pub q: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallCommandRequest {
    #[serde(default = "default_engine")]
    pub engine: String,
    #[serde(default = "default_bind")]
    pub bind: String,
    #[serde(default = "default_port")]
    pub port: u16,
    #[serde(default = "default_entrance")]
    pub entrance: String,
    #[serde(default)]
    pub domain: String,
    #[serde(default)]
    pub prebuilt_binary: bool,
    #[serde(default)]
    pub no_js_toolchain: bool,
    #[serde(default)]
    pub no_swap: bool,
}

fn default_engine() -> String {
    "ferrousx".to_string()
}

fn default_bind() -> String {
    "127.0.0.1".to_string()
}

const fn default_port() -> u16 {
    8443
}

fn default_entrance() -> String {
    "/panel".to_string()
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallCommandResponse {
    pub install_cmd: String,
    pub tunnel_or_access_cmd: String,
    pub update_cmd: String,
    pub warnings: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VhostPreviewRequest {
    #[serde(default = "default_preview_domain")]
    pub domain: String,
    #[serde(default = "default_preview_framework")]
    pub framework: String,
    #[serde(default = "default_upstream_port")]
    pub internal_port: u16,
    #[serde(default = "default_true")]
    pub ssl_enabled: bool,
    #[serde(default = "default_true")]
    pub websocket_enabled: bool,
    #[serde(default = "default_rate_limit")]
    pub rate_limit_rps: u32,
    #[serde(default = "default_mem_limit")]
    pub memory_limit_mb: u64,
    #[serde(default)]
    pub git_repo_url: String,
}

fn default_preview_domain() -> String {
    "docs.ferrouspanel.dev".to_string()
}

fn default_preview_framework() -> String {
    "Actix-Web (Rust)".to_string()
}

const fn default_upstream_port() -> u16 {
    8080
}

const fn default_true() -> bool {
    true
}

const fn default_rate_limit() -> u32 {
    120
}

const fn default_mem_limit() -> u64 {
    256
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VhostPreviewResponse {
    pub domain: String,
    pub mode_kind: &'static str,
    pub ferrousx_toml: String,
    pub nginx_conf: String,
    pub systemd_unit: String,
    pub valid: bool,
}
