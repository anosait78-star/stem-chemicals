#!/usr/bin/env bash
# One file with everything: the database and all uploaded files. Runs every night from cron.
source "$(dirname "$0")/common.sh"
umask 077 # applicants' documents are inside
KEEP_DAYS=14
KEEP_DAYS_OUTSIDE=60
mkdir -p backups
name="stem-$(date +%Y%m%d-%H%M%S).tar.gz"
work=$(mktemp -d backups/.work.XXXXXX)
trap 'rm -rf "$work"' EXIT

dc exec -T postgres pg_dump -U stem -d stem --format=custom > "$work/database.dump"
dc exec -T web tar -C /app -cf - media private/documents > "$work/files.tar"
# A copy cut short must not pass for a backup
dc exec -T postgres pg_restore --list < "$work/database.dump" | grep 'TABLE DATA public users' > /dev/null ||
  { echo "The database copy is not complete"; exit 1; }
tar -tf "$work/files.tar" > /dev/null

tar -C "$work" -czf "$work/all.tar.gz" database.dump files.tar
mv "$work/all.tar.gz" "backups/$name"
find backups -maxdepth 1 -name 'stem-*.tar.gz' -mtime +$KEEP_DAYS -delete
echo "Saved deploy/backups/$name ($(du -h "backups/$name" | cut -f1))"

remote=$(setting BACKUP_REMOTE)
if [ -n "$remote" ]; then
  rclone copy "backups/$name" "$remote"
  rclone delete --min-age ${KEEP_DAYS_OUTSIDE}d --include 'stem-*.tar.gz' "$remote"
  echo "Copied outside the server"
elif [ "$ENV_FILE" = .env ]; then
  echo "WARNING: BACKUP_REMOTE is empty. This copy is lost if the server is lost."
fi
