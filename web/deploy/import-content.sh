#!/usr/bin/env bash
# Loads the result of export-content.sh into a new, still empty site. Both must be the same version.
source "$(dirname "$0")/common.sh"
file=${1:?Usage: ./import-content.sh backups/content.tar.gz}
[ -s "$file" ] || { echo "No such file: $file"; exit 1; }
mkdir -p backups
work=$(mktemp -d backups/.work.XXXXXX)
trap 'rm -rf "$work"' EXIT
tar -C "$work" -xzf "$file"
sql() { dc exec -T postgres psql -U stem -d stem -v ON_ERROR_STOP=1 -At "$@"; }

count=$(sql -c 'select (select count(*) from products) + (select count(*) from distributors) + (select count(*) from posts) + (select count(*) from crops)')
[ "$count" = 0 ] || { echo "This site already has content. Nothing was changed."; exit 1; }

dc exec -T postgres pg_restore -U stem -d stem --data-only --disable-triggers --exit-on-error --single-transaction < "$work/content.dump"
# The requests these came from stay behind
sql -q -c 'update distributors set application_id = null where application_id is not null'
dc exec -T web tar -C /app -xf - < "$work/media.tar"
# A fresh container forgets the empty pages
dc up -d --wait --wait-timeout 300 --force-recreate web
dc restart nginx
./warm-up.sh
for table in products crops deficiencies distributors posts; do
  echo "$table: $(sql -c "select count(*) from $table")"
done
