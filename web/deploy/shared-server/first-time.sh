#!/usr/bin/env bash
# Writes the settings file, with new random secrets that are shown to nobody.
set -euo pipefail
domain=${1:?Usage: ./first-time.sh trial.example.com [port]}
port=${2:-3070}
[[ $domain =~ ^[a-z0-9.-]+$ && $port =~ ^[0-9]+$ ]] || { echo "Check the domain and port"; exit 1; }
BASE=${STEM_BASE:-$HOME/stem-chemicals}
file=$BASE/shared/.env
[ ! -e "$file" ] || { echo "$file is already there. Nothing was changed."; exit 1; }
if (exec 3<> "/dev/tcp/127.0.0.1/$port") 2> /dev/null; then
  echo "Port $port belongs to another site. Choose another."
  exit 1
fi
umask 077
mkdir -p "$BASE/shared" "$BASE/bin" "$BASE/releases" "$BASE/backups"
password=$(openssl rand -hex 32)
cat > "$file" << EOF
# Run deploy.sh after any change. Never send this file to anyone.
DOMAIN=$domain
PORT=$port
NEXT_PUBLIC_SITE_URL=https://$domain
# Other addresses that lead to this one, with spaces between them, like: www.example.com old.example.com
REDIRECT_DOMAINS=

# Lets Google in. Never set it to true on a trial address.
SITE_INDEXABLE=false

POSTGRES_PASSWORD=$password
DATABASE_URL=postgresql://stem_chemicals:$password@127.0.0.1:5432/stem_chemicals
PAYLOAD_SECRET=$(openssl rand -hex 32)

# dash.cloudflare.com > Turnstile. The forms refuse everything while these are empty.
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=

# MapTiler or Stadia. OpenStreetMap's own server is used while these are empty, which is fine only for a trial.
NEXT_PUBLIC_MAP_TILES=
NEXT_PUBLIC_MAP_ATTRIBUTION=

# The mail service. Nothing is sent while SMTP_HOST is 127.0.0.1.
SMTP_HOST=127.0.0.1
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM_ADDRESS=no-reply@$domain
EMAIL_FROM_NAME=STEM Chemicals
EOF
echo "Saved $file"
