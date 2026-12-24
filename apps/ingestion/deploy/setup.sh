#!/usr/bin/env bash
# Install or update the ingestion service on an Ubuntu 24.04 server (caddy is in its apt repo) in India.
# Why: government sites block Render's foreign IPs (18 of 38 sources failed from Render).
#
# First time (as root):
#   1. Put the secrets in /etc/applyfields-ingestion.env (same keys as apps/ingestion/.env.example:
#      DATABASE_URL, INTERNAL_SERVICE_TOKEN, GROQ_API_KEY, GROQ_MODEL), chmod 600.
#   2. curl -fsSL https://raw.githubusercontent.com/ApplyFields-in/applyfields/main/apps/ingestion/deploy/setup.sh | bash
#   3. Set INGESTION_URL to the printed https address: GitHub repo secret + Render API env.
# Update to the latest main: run step 2 again.
# DOMAIN=ingest.applyfields.com bash setup.sh  uses your own DNS name (A record -> this server's IP)
# instead of the free <ip>.sslip.io name.
set -euo pipefail

ENV_FILE=/etc/applyfields-ingestion.env
DIR=/opt/applyfields
[ -f "$ENV_FILE" ] || { echo "Create $ENV_FILE first (see the top of this script)."; exit 1; }
chmod 600 "$ENV_FILE"

if ! command -v caddy >/dev/null || ! command -v tesseract >/dev/null; then
  apt-get update -q
  apt-get install -yq git curl caddy tesseract-ocr ufw
fi
command -v uv >/dev/null || curl -LsSf https://astral.sh/uv/install.sh | env UV_INSTALL_DIR=/usr/local/bin sh

id ingestion >/dev/null 2>&1 || useradd --system --create-home --shell /usr/sbin/nologin ingestion
if [ -d "$DIR/.git" ]; then
  sudo -u ingestion git -C "$DIR" pull --ff-only -q
else
  install -d -o ingestion "$DIR"
  sudo -u ingestion git clone -q --depth 1 https://github.com/ApplyFields-in/applyfields.git "$DIR"
fi
(cd "$DIR/apps/ingestion" && sudo -u ingestion uv sync --frozen --no-dev -q)

cat >/etc/systemd/system/applyfields-ingestion.service <<EOF
[Unit]
Description=ApplyFields ingestion (scrapers + extraction)
After=network-online.target

[Service]
User=ingestion
WorkingDirectory=$DIR/apps/ingestion
EnvironmentFile=$ENV_FILE
ExecStart=$DIR/apps/ingestion/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
EOF

DOMAIN=${DOMAIN:-$(curl -fsS4 https://ifconfig.me).sslip.io}
cat >/etc/caddy/Caddyfile <<EOF
$DOMAIN {
	reverse_proxy 127.0.0.1:8000
}
EOF

ufw allow OpenSSH >/dev/null && ufw allow 80,443/tcp >/dev/null && ufw --force enable >/dev/null
systemctl daemon-reload
systemctl enable -q applyfields-ingestion caddy
systemctl restart applyfields-ingestion caddy

for _ in $(seq 30); do curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1 && break; sleep 2; done
curl -fsS http://127.0.0.1:8000/health && echo
echo "INGESTION_URL=https://$DOMAIN"
