#!/usr/bin/env bash
# One file with everything: the database and all uploaded files.
source "$(dirname "$0")/common.sh"
umask 077 # applicants' documents are inside
mkdir -p "$BASE/backups"
name="stem-$(date +%Y%m%d-%H%M%S).tar.gz"
work=$(mktemp -d "$BASE/backups/.work.XXXXXX")
trap 'rm -rf "$work"' EXIT

pg_dump --format=custom --no-owner --no-privileges > "$work/database.dump"
# A copy cut short must not pass for a backup
pg_restore --list "$work/database.dump" | grep 'TABLE DATA public users' > /dev/null ||
  { echo "The database copy is not complete"; exit 1; }
tar -C "$SHARED" -cf "$work/files.tar" media private
tar -C "$work" -czf "$work/all.tar.gz" database.dump files.tar
mv "$work/all.tar.gz" "$BASE/backups/$name"
find "$BASE/backups" -maxdepth 1 -name 'stem-*.tar.gz' -mtime +14 -delete
echo "Saved $BASE/backups/$name ($(du -h "$BASE/backups/$name" | cut -f1))"
