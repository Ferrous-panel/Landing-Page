#!/usr/bin/env bash
# ==============================================================================
# Helper script: Deploy or Sync `ferrous-ecosystem-docs` onto FerrousPanel via API
# Supports:
#   1. Initial Git-Install (`POST /api/apps`)
#   2. Zero-Downtime Git Re-Deploy (`POST /api/jobs/apps/{id}/git-deploy`)
#
# Usage:
#   export PANEL_URL="http://127.0.0.1:8443"
#   export PANEL_USER="admin_ferrous"
#   export PANEL_PASS="<your-admin-password>"
#   bash scripts/deploy-on-ferrous.sh --domain docs.example.com \
#     --repo https://github.com/Ferrous-panel/ferrous-ecosystem-docs.git \
#     --engine ferrousx --mode rust
# ==============================================================================
set -euo pipefail

PANEL_URL="${PANEL_URL:-http://127.0.0.1:8443}"
PANEL_USER="${PANEL_USER:-admin_ferrous}"
PANEL_PASS="${PANEL_PASS:-}"
DOMAIN=""
GIT_REPO=""
GIT_BRANCH="main"
ENGINE="ferrousx"
MODE="rust" # rust | spa
UPSTREAM_PORT="8080"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="$2"; shift 2 ;;
    --repo) GIT_REPO="$2"; shift 2 ;;
    --branch) GIT_BRANCH="$2"; shift 2 ;;
    --engine) ENGINE="$2"; shift 2 ;;
    --mode) MODE="$2"; shift 2 ;;
    --port) UPSTREAM_PORT="$2"; shift 2 ;;
    *) echo "[ERROR] Unknown argument: $1" >&2; exit 1 ;;
  esac
done

if [[ -z "$DOMAIN" || -z "$GIT_REPO" ]]; then
  echo "Usage: bash scripts/deploy-on-ferrous.sh --domain <DOMAIN> --repo <GIT_URL> [--branch main] [--engine ferrousx|nginx] [--mode rust|spa]" >&2
  exit 1
fi

if [[ -z "$PANEL_PASS" ]]; then
  read -r -s -p "Enter FerrousPanel password for ${PANEL_USER}: " PANEL_PASS
  echo ""
fi

COOKIE_JAR="$(mktemp)"
trap 'rm -f "$COOKIE_JAR"' EXIT

echo "[1/3] Authenticating against FerrousPanel (${PANEL_URL}/api/auth/login)..."
curl -fsSL -c "$COOKIE_JAR" \
  -H "Content-Type: application/json" \
  -X POST "${PANEL_URL}/api/auth/login" \
  -d "{\"username\":\"${PANEL_USER}\",\"password\":\"${PANEL_PASS}\"}" >/dev/null

if [[ "$ENGINE" == "nginx" ]]; then
  ENGINE_LABEL="Nginx 1.26"
  HTTP3_FLAG="false"
else
  ENGINE_LABEL="FerrousX (Rust Web Server)"
  HTTP3_FLAG="false"
fi

if [[ "$MODE" == "spa" ]]; then
  FRAMEWORK_LABEL="Vite + React 19 / Vue 3 SPA"
  RUN_SUB_DIR="/dist"
  EXEC_CMD="ferrousx static_spa"
  PORT_NUM=80
else
  FRAMEWORK_LABEL="Actix-Web (Rust)"
  RUN_SUB_DIR="/"
  EXEC_CMD="/www/wwwroot/${DOMAIN}/target/release/ferrous-ecosystem-docs"
  PORT_NUM="${UPSTREAM_PORT}"
fi

APP_ID="app-${DOMAIN//./-}"
echo "[2/3] Deploying Git repository ${GIT_REPO} (${GIT_BRANCH}) -> ${DOMAIN} [${FRAMEWORK_LABEL}]..."

PAYLOAD=$(cat <<EOF
{
  "name": "${DOMAIN//./-}",
  "framework": "${FRAMEWORK_LABEL}",
  "webServerEngine": "${ENGINE_LABEL}",
  "domain": "${DOMAIN}",
  "aliases": ["www.${DOMAIN}"],
  "internalPort": ${PORT_NUM},
  "workingDir": "/www/wwwroot/${DOMAIN}",
  "runSubDir": "${RUN_SUB_DIR}",
  "execCommand": "${EXEC_CMD}",
  "workers": 4,
  "memoryLimitMb": 256,
  "sslEnabled": true,
  "http3Quic": ${HTTP3_FLAG},
  "websocketEnabled": false,
  "rateLimitRps": 120,
  "createDatabase": false,
  "dbEngine": "PostgreSQL 17",
  "dbName": "",
  "dbUser": "",
  "dbPassword": "",
  "createFtp": false,
  "ftpUser": "",
  "gitRepoUrl": "${GIT_REPO}",
  "gitBranch": "${GIT_BRANCH}"
}
EOF
)

HTTP_CODE=$(curl -sS -o /tmp/fp_deploy_resp.json -w "%{http_code}" -b "$COOKIE_JAR" \
  -H "Content-Type: application/json" \
  -X POST "${PANEL_URL}/api/apps" \
  -d "$PAYLOAD")

if [[ "$HTTP_CODE" == "200" || "$HTTP_CODE" == "201" ]]; then
  echo "[3/3] Deployed cleanly! Probing live HTTP status (${PANEL_URL}/api/apps/${APP_ID}/test-http)..."
  curl -fsSL -b "$COOKIE_JAR" -X POST "${PANEL_URL}/api/apps/${APP_ID}/test-http" || true
  echo ""
  echo "Done! Future updates can be pulled via: POST ${PANEL_URL}/api/jobs/apps/${APP_ID}/git-deploy"
else
  echo "[INFO] App may already exist (HTTP ${HTTP_CODE}); triggering Git-Deploy sync for ${APP_ID}..."
  curl -fsSL -b "$COOKIE_JAR" -X POST "${PANEL_URL}/api/apps/${APP_ID}/git-deploy"
  echo ""
fi
