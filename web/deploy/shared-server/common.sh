# Shared by the other scripts. Everything of this site lives under one folder, see README.md.
set -euo pipefail
BASE=${STEM_BASE:-$HOME/stem-chemicals}
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
CODE=$(cd "$HERE/../.." && pwd)
SHARED=$BASE/shared
ENV_FILE=$SHARED/.env
NODE=$BASE/bin/node
APP=stem-chemicals
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE. Run first-time.sh."; exit 1; }

# Reads one value without running the file as code
setting() { grep -E "^$1=" "$ENV_FILE" | tail -1 | cut -d= -f2- || true; }
PORT=$(setting PORT)

# The password travels in the environment, where other users cannot see it
export PGPASSWORD PGHOST=127.0.0.1 PGUSER=stem_chemicals PGDATABASE=stem_chemicals
PGPASSWORD=$(setting POSTGRES_PASSWORD)
sql() { psql -X -v ON_ERROR_STOP=1 -At "$@"; }

running() { pm2 pid $APP 2> /dev/null | grep -qE '^[1-9]'; }

# A clean copy of the last build, without any page made from older content
new_release() {
  local built=$CODE/.next/standalone release
  release=$BASE/releases/$(date +%Y%m%d-%H%M%S)
  [ -f "$built/server.js" ] || { echo "Nothing is built yet. Run deploy.sh."; exit 1; }
  mkdir -p "$release" "$SHARED/media" "$SHARED/private/documents"
  cp -a "$built/." "$release/"
  mkdir -p "$release/.next/static"
  cp -a "$CODE/.next/static/." "$release/.next/static/"
  rm -rf "$release/public" "$release/media" "$release/private"
  cp -a "$CODE/public" "$release/public"
  # Uploaded files stay outside, so every version uses the same ones
  ln -s "$SHARED/media" "$release/media"
  ln -s "$SHARED/private" "$release/private"
  ln -sfn "$release" "$BASE/current"
  # The one in use and the one before it
  ls -1d "$BASE"/releases/*/ | sort | head -n -2 | xargs -r rm -rf
}

start_site() {
  if ! running && (exec 3<> "/dev/tcp/127.0.0.1/$PORT") 2> /dev/null; then
    echo "Port $PORT is used by another site. Change PORT in $ENV_FILE, then run setup-root.sh again."
    return 1
  fi
  STEM_BASE=$BASE STEM_PORT=$PORT pm2 startOrRestart "$HERE/ecosystem.config.cjs" --update-env > /dev/null
  for _ in $(seq 1 60); do
    if curl -fs -m 10 -o /dev/null "http://127.0.0.1:$PORT/sitemap.xml"; then return 0; fi
    sleep 2
  done
  echo "The site did not start. See: pm2 logs $APP --lines 50"
  return 1
}

warm_up() { PORT=$PORT "$NODE" "$HERE/warm-up.mjs"; }
