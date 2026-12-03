use chrono::Utc;
use serde_json::{json, Value};
use std::path::Path;
use std::time::{Duration, Instant};
use tokio::process::Command;
use tokio::sync::RwLock;

const EMBEDDED_SNAPSHOT_JSON: &str = include_str!("../../public/data/ecosystem-snapshot.json");
const SYNC_TTL: Duration = Duration::from_secs(300); // 5 minutes

struct UpstreamTarget {
    id: &'static str,
    owner: &'static str,
    repo: &'static str,
}

const TARGETS: [UpstreamTarget; 2] = [
    UpstreamTarget {
        id: "ferrous-panel",
        owner: "Ferrous-panel",
        repo: "Ferrous-Panel",
    },
    UpstreamTarget {
        id: "ferrousx",
        owner: "Ferrous-panel",
        repo: "FerrousX",
    },
];

struct CachedSnapshot {
    fetched_at: Option<Instant>,
    payload: Value,
}

pub struct UpstreamSyncCache {
    inner: RwLock<CachedSnapshot>,
}

impl UpstreamSyncCache {
    pub fn new() -> Self {
        let initial = load_disk_or_embedded_snapshot();
        Self {
            inner: RwLock::new(CachedSnapshot {
                fetched_at: None,
                payload: initial,
            }),
        }
    }

    pub async fn get_snapshot(&self, force_refresh: bool) -> Value {
        if !force_refresh {
            let guard = self.inner.read().await;
            if let Some(ts) = guard.fetched_at {
                if ts.elapsed() < SYNC_TTL {
                    return guard.payload.clone();
                }
            }
        }

        let refreshed = refresh_snapshot_from_github().await;
        let mut guard = self.inner.write().await;
        guard.fetched_at = Some(Instant::now());
        guard.payload = refreshed.clone();
        refreshed
    }
}

pub fn load_disk_or_embedded_snapshot() -> Value {
    let candidates = [
        "dist/data/ecosystem-snapshot.json",
        "public/data/ecosystem-snapshot.json",
    ];
    for candidate in candidates {
        let p = Path::new(candidate);
        if p.is_file() {
            if let Ok(raw) = std::fs::read_to_string(p) {
                if let Ok(parsed) = serde_json::from_str::<Value>(&raw) {
                    return parsed;
                }
            }
        }
    }
    serde_json::from_str::<Value>(EMBEDDED_SNAPSHOT_JSON).unwrap_or_else(|_| json!({}))
}

async fn curl_fetch_text(url: &str, accept: &str) -> Option<String> {
    let mut cmd = Command::new("curl");
    cmd.args([
        "-fsSL",
        "--max-time",
        "6",
        "-H",
        &format!("Accept: {accept}"),
        "-H",
        "User-Agent: ferrous-ecosystem-docs-rust-sync/2.5",
    ]);

    if let Ok(token) = std::env::var("GITHUB_TOKEN") {
        let trimmed = token.trim();
        if !trimmed.is_empty() {
            cmd.arg("-H")
                .arg(format!("Authorization: Bearer {trimmed}"));
        }
    }

    cmd.arg("--").arg(url);

    let out = cmd.output().await.ok()?;
    if !out.status.success() {
        return None;
    }
    String::from_utf8(out.stdout).ok()
}

fn extract_toml_string_field(raw: &str, key: &str) -> Option<String> {
    for line in raw.lines() {
        let trimmed = line.trim();
        if let Some(rest) = trimmed.strip_prefix(key) {
            let after_eq = rest.trim_start().strip_prefix('=')?.trim_start();
            let after_quote = after_eq.strip_prefix('"')?;
            let end_idx = after_quote.find('"')?;
            return Some(after_quote[..end_idx].to_string());
        }
    }
    None
}

fn decode_xml_entities(input: &str) -> String {
    input
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&amp;", "&")
}

fn classify_commit_headline(raw: &str) -> (String, String, String) {
    let headline = raw.lines().next().unwrap_or("").trim().to_string();
    if let Some(colon_idx) = headline.find(':') {
        let prefix = headline[..colon_idx].trim();
        let prefix_clean = prefix.strip_suffix('!').unwrap_or(prefix);
        if let Some(open_paren) = prefix_clean.find('(') {
            if let Some(close_paren) = prefix_clean.ends_with(')').then(|| prefix_clean.len() - 1)
            {
                let ctype = prefix_clean[..open_paren].to_lowercase();
                let scope = prefix_clean[open_paren + 1..close_paren].to_string();
                if ctype.chars().all(|c| c.is_ascii_alphabetic()) {
                    return (headline, ctype, scope);
                }
            }
        } else if !prefix_clean.is_empty() && prefix_clean.chars().all(|c| c.is_ascii_alphabetic())
        {
            return (headline.clone(), prefix_clean.to_lowercase(), String::new());
        }
    }
    (headline, "update".to_string(), String::new())
}

fn extract_between<'a>(haystack: &'a str, start_pat: &str, end_pat: &str) -> Option<&'a str> {
    let start = haystack.find(start_pat)? + start_pat.len();
    let rest = &haystack[start..];
    let end = rest.find(end_pat)?;
    Some(&rest[..end])
}

fn parse_atom_commits(atom_xml: &str, owner: &str, repo: &str) -> Vec<Value> {
    if !atom_xml.contains("<entry>") {
        return Vec::new();
    }
    let mut commits = Vec::new();
    for entry in atom_xml.split("<entry>").skip(1).take(6) {
        let Some(sha_raw) = extract_between(entry, "Commit/", "</id>") else {
            continue;
        };
        let sha = sha_raw.trim();
        if sha.len() < 7 {
            continue;
        }
        let short_sha = &sha[..7];
        let date = extract_between(entry, "<updated>", "</updated>")
            .map(str::trim)
            .unwrap_or("")
            .to_string();
        let author = extract_between(entry, "<name>", "</name>")
            .map(|s| decode_xml_entities(s.trim()))
            .unwrap_or_else(|| owner.to_string());

        let msg_raw = if let Some(pre_inner) = extract_between(entry, "&gt;", "&lt;/pre&gt;") {
            // Strip any leading attribute remnants if present
            let cleaned = pre_inner
                .rsplit_once("&gt;")
                .map(|(_, tail)| tail)
                .unwrap_or(pre_inner);
            decode_xml_entities(&decode_xml_entities(cleaned))
        } else if let Some(title_inner) = extract_between(entry, "<title>", "</title>") {
            decode_xml_entities(title_inner.trim())
        } else {
            continue;
        };

        let (headline, ctype, scope) = classify_commit_headline(&msg_raw);
        commits.push(json!({
            "sha": sha,
            "shortSha": short_sha,
            "message": headline,
            "type": ctype,
            "scope": scope,
            "date": date,
            "author": author,
            "url": format!("https://github.com/{owner}/{repo}/commit/{sha}"),
        }));
    }
    commits
}

async fn refresh_single_project(target: &UpstreamTarget, base_proj: &mut Value) -> bool {
    let api_base = format!("https://api.github.com/repos/{}/{}", target.owner, target.repo);
    let commits_url = format!("{api_base}/commits?per_page=6");
    let (repo_raw, commits_raw) = tokio::join!(
        curl_fetch_text(&api_base, "application/vnd.github+json"),
        curl_fetch_text(&commits_url, "application/vnd.github+json")
    );

    let repo_json = repo_raw
        .as_deref()
        .and_then(|s| serde_json::from_str::<Value>(s).ok());
    let commits_json = commits_raw
        .as_deref()
        .and_then(|s| serde_json::from_str::<Value>(s).ok());

    let branch = repo_json
        .as_ref()
        .and_then(|v| v.get("default_branch"))
        .and_then(Value::as_str)
        .or_else(|| base_proj.get("defaultBranch").and_then(Value::as_str))
        .unwrap_or("main")
        .to_string();

    let cargo_url = format!(
        "https://raw.githubusercontent.com/{}/{}/{branch}/Cargo.toml",
        target.owner, target.repo
    );
    let cargo_raw = curl_fetch_text(&cargo_url, "text/plain").await;

    let mut updated = false;

    if let Some(ref cargo_txt) = cargo_raw {
        updated = true;
        if let Some(ver) = extract_toml_string_field(cargo_txt, "version") {
            base_proj["version"] = Value::String(ver);
        }
        if let Some(rver) = extract_toml_string_field(cargo_txt, "rust-version") {
            base_proj["rustVersion"] = Value::String(rver);
        }
        if let Some(ed) = extract_toml_string_field(cargo_txt, "edition") {
            base_proj["edition"] = Value::String(ed);
        }
        if let Some(lic) = extract_toml_string_field(cargo_txt, "license") {
            base_proj["license"] = Value::String(lic);
        }
    }

    if let Some(ref rj) = repo_json {
        updated = true;
        if let Some(stars) = rj.get("stargazers_count").and_then(Value::as_u64) {
            base_proj["stars"] = json!(stars);
        }
        if let Some(forks) = rj.get("forks_count").and_then(Value::as_u64) {
            base_proj["forks"] = json!(forks);
        }
        if let Some(issues) = rj.get("open_issues_count").and_then(Value::as_u64) {
            base_proj["openIssues"] = json!(issues);
        }
        if let Some(pushed) = rj.get("pushed_at").and_then(Value::as_str) {
            base_proj["pushedAt"] = Value::String(pushed.to_string());
        }
        if let Some(desc) = rj.get("description").and_then(Value::as_str) {
            if !desc.is_empty() {
                base_proj["description"] = Value::String(desc.to_string());
            }
        }
    }

    let mut new_commits: Vec<Value> = Vec::new();
    if let Some(Value::Array(arr)) = commits_json {
        for item in arr.into_iter().take(6) {
            let Some(sha) = item.get("sha").and_then(Value::as_str) else {
                continue;
            };
            if sha.len() < 7 {
                continue;
            }
            let raw_msg = item
                .pointer("/commit/message")
                .and_then(Value::as_str)
                .unwrap_or("");
            let (headline, ctype, scope) = classify_commit_headline(raw_msg);
            let date = item
                .pointer("/commit/author/date")
                .and_then(Value::as_str)
                .unwrap_or("");
            let author = item
                .pointer("/commit/author/name")
                .and_then(Value::as_str)
                .unwrap_or(target.owner);
            let url = item
                .get("html_url")
                .and_then(Value::as_str)
                .map(ToString::to_string)
                .unwrap_or_else(|| {
                    format!("https://github.com/{}/{}/commit/{sha}", target.owner, target.repo)
                });
            new_commits.push(json!({
                "sha": sha,
                "shortSha": &sha[..7],
                "message": headline,
                "type": ctype,
                "scope": scope,
                "date": date,
                "author": author,
                "url": url,
            }));
        }
    }

    // Rate-limit-immune Atom XML syndication fallback when unauthenticated api.github.com returns 403
    if new_commits.is_empty() {
        let atom_url = format!(
            "https://github.com/{}/{}/commits/{branch}.atom",
            target.owner, target.repo
        );
        if let Some(atom_xml) = curl_fetch_text(&atom_url, "application/atom+xml").await {
            new_commits = parse_atom_commits(&atom_xml, target.owner, target.repo);
        }
    }

    if let Some(first_commit) = new_commits.first().cloned() {
        updated = true;
        if let Some(commit_date) = first_commit.get("date").and_then(Value::as_str) {
            if !commit_date.is_empty() && repo_json.is_none() {
                base_proj["pushedAt"] = Value::String(commit_date.to_string());
            }
        }
        base_proj["latestCommit"] = first_commit;
        base_proj["recentCommits"] = Value::Array(new_commits);
    }

    updated
}

async fn refresh_snapshot_from_github() -> Value {
    let mut snapshot = load_disk_or_embedded_snapshot();
    let mut any_live = false;

    if let Some(Value::Array(projects)) = snapshot.get_mut("projects") {
        for proj in projects.iter_mut() {
            let proj_id = proj
                .get("id")
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
            if let Some(target) = TARGETS.iter().find(|t| t.id == proj_id) {
                if refresh_single_project(target, proj).await {
                    any_live = true;
                }
            }
        }
    }

    if any_live {
        snapshot["syncedAt"] = Value::String(Utc::now().to_rfc3339());
        snapshot["syncSource"] = Value::String("backend-live".to_string());

        let panel_ver = snapshot
            .get("projects")
            .and_then(Value::as_array)
            .and_then(|arr| {
                arr.iter()
                    .find(|p| p.get("id").and_then(Value::as_str) == Some("ferrous-panel"))
            })
            .and_then(|p| {
                let v = p.get("version").and_then(Value::as_str)?.to_string();
                let rv = p.get("rustVersion").and_then(Value::as_str)?.to_string();
                Some((v, rv))
            });

        if let Some((ver, rver)) = panel_ver {
            snapshot["ecosystem"]["version"] = Value::String(ver);
            snapshot["ecosystem"]["rustMinVersion"] = Value::String(format!("{rver}+"));
        }
    }

    snapshot
}
