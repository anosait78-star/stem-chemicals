#!/usr/bin/env bash
# Builds and starts the site. Run it again for every new version or change in shared/.env.
# SKIP_BUILD=true starts what build.sh already made.
source "$(dirname "$0")/common.sh"
sql -c 'select 1' > /dev/null || { echo "The database is not ready. See step 3 in README.md."; exit 1; }

if [ "${SKIP_BUILD:-}" != true ]; then "$HERE/build.sh"; fi
# A new version may change the tables, so keep a way back
if running; then "$HERE/backup.sh"; fi
new_release
start_site
pm2 save > /dev/null # so it comes back after the server restarts

if [ "$(sql -c 'select count(*) from site_settings')" = 0 ]; then
  echo "The site runs but is empty. Next: ./import-content.sh content.tar.gz"
else
  warm_up
fi
echo "Done: $(setting NEXT_PUBLIC_SITE_URL)"
