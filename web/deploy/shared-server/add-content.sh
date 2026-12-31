#!/usr/bin/env bash
# Adds the temporary product pictures and the guides (src/seed/showcase.ts) to the site that is running.
# Run it after the new code is in this folder. It only adds what is missing, so it is safe to run again.
source "$(dirname "$0")/common.sh"
cd "$CODE"
"$HERE/backup.sh"
# Read as plain values, never run as code
while IFS='=' read -r name value; do
  [[ $name =~ ^[A-Z][A-Z0-9_]*$ ]] && export "$name=$value"
done < "$ENV_FILE"
# Production, so Payload leaves the tables alone. New pictures go where the site keeps its uploads.
export NODE_ENV=production CI=true
[ -e media ] && [ ! -L media ] && { echo "Unexpected folder: $CODE/media"; exit 1; }
ln -sfn "$SHARED/media" media
trap 'rm -f "$CODE/media"' EXIT
nice -n 19 pnpm showcase
# The running site keeps finished pages, so it starts again with a clean copy
new_release
start_site
warm_up
