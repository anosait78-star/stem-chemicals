#!/usr/bin/env bash
# Builds the code that is in this folder. The site that is running now is not touched.
source "$(dirname "$0")/common.sh"
cd "$CODE"
export NEXT_TELEMETRY_DISABLED=1 CI=true
for name in NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_TURNSTILE_SITE_KEY NEXT_PUBLIC_MAP_TILES NEXT_PUBLIC_MAP_ATTRIBUTION SITE_INDEXABLE; do
  export "$name=$(setting $name)"
done
# The other sites come first: low priority, and a limit on memory, so a heavy build stops instead of them
gently() { systemd-run --user --scope -q -p MemoryMax=3500M -p MemorySwapMax=0 nice -n 19 ionice -c 3 "$@"; }

gently pnpm install --frozen-lockfile
# The Node version from pnpm-workspace.yaml, kept for running the site too
mkdir -p "$(dirname "$NODE")"
node_path=$(pnpm exec node -p process.execPath)
cmp -s "$node_path" "$NODE" || { cp "$node_path" "$NODE.new" && mv "$NODE.new" "$NODE"; }

rm -rf .next
# These values only let the build start. The real ones are read when the site runs.
DATABASE_URL=postgresql://none:none@127.0.0.1:1/none PAYLOAD_SECRET=only-for-the-build \
  SMTP_HOST=none EMAIL_FROM_ADDRESS=none@none.example \
  BUILD_WITHOUT_DATABASE=true BUILD_STANDALONE=true \
  NODE_OPTIONS="--no-deprecation --max-old-space-size=2560" \
  gently pnpm exec next build
echo "Built with Node $("$NODE" -v)"
