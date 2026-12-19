#!/usr/bin/env bash
# Run on the computer where the content was prepared, in Git Bash. Takes the pages and public photos, and
# leaves out accounts, requests, messages and private documents. import-content.sh loads it on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p deploy/backups media
work=$(mktemp -d deploy/backups/.work.XXXXXX)
trap 'rm -rf "$work"' EXIT
skip=()
for table in users 'users_*' applications 'applications_*' messages documents 'payload_*'; do
  skip+=("--exclude-table-data=public.$table")
done
docker compose exec -T postgres pg_dump -U stem -d stem --data-only --format=custom "${skip[@]}" > "$work/content.dump"
tar -cf "$work/media.tar" media
tar -C "$work" -czf deploy/backups/content.tar.gz content.dump media.tar
echo "Saved deploy/backups/content.tar.gz ($(du -h deploy/backups/content.tar.gz | cut -f1))"
