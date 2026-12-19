# Shared by the other scripts. ENV_FILE=rehearsal/.env runs them on the trial copy instead.
set -euo pipefail
export MSYS_NO_PATHCONV=1 # only matters for a rehearsal in Git Bash on Windows
cd "$(dirname "${BASH_SOURCE[0]}")"
ENV_FILE=${ENV_FILE:-.env}
[ -f "$ENV_FILE" ] || { echo "Missing deploy/$ENV_FILE. Copy its .env.example and fill it in."; exit 1; }

# Reads one value without running the file as code
setting() { grep -E "^$1=" "$ENV_FILE" | tail -1 | cut -d= -f2- || true; }

files=(-f docker-compose.yml)
if [ "$ENV_FILE" = rehearsal/.env ]; then files+=(-f rehearsal/docker-compose.yml); fi
dc() { docker compose --env-file "$ENV_FILE" "${files[@]}" "$@"; }
