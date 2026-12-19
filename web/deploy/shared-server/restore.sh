#!/usr/bin/env bash
# Puts everything back as it was in a backup. What is there now is replaced, after a last copy of it.
source "$(dirname "$0")/common.sh"
file=${1:?Usage: ./restore.sh ~/stem-chemicals/backups/stem-DATE.tar.gz}
[ -s "$file" ] || { echo "No such file: $file"; exit 1; }
echo "This replaces the whole database and all files of $(setting DOMAIN)."
read -rp "Type the domain to go on: " answer
[ "$answer" = "$(setting DOMAIN)" ] || { echo "Nothing was changed"; exit 1; }

umask 077
work=$(mktemp -d "$BASE/backups/.work.XXXXXX")
trap 'rm -rf "$work"' EXIT
tar -C "$work" -xzf "$file"
[ -s "$work/database.dump" ] && [ -s "$work/files.tar" ] || { echo "The backup is not complete"; exit 1; }
"$HERE/backup.sh"

if running; then pm2 stop $APP > /dev/null; fi
# Only this site's own tables, in its own database
{
  echo 'drop schema public cascade; create schema public;'
  pg_restore --no-owner --no-privileges -f - "$work/database.dump" | grep -v '^CREATE SCHEMA public;'
} > "$work/restore.sql"
sql -q --single-transaction -f "$work/restore.sql" > /dev/null
find "$SHARED/media" "$SHARED/private" -mindepth 1 -delete
tar -C "$SHARED" -xf "$work/files.tar"
new_release
start_site
warm_up
echo "Restored from $file"
