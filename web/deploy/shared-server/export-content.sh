#!/usr/bin/env bash
# Run on the computer where the content was prepared, in Git Bash. Like ../export-content.sh, but as plain SQL:
# the server here has an older PostgreSQL, which cannot open the usual format.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p deploy/backups media
work=$(mktemp -d deploy/backups/.work.XXXXXX)
trap 'rm -rf "$work"' EXIT
skip=()
for table in users 'users_*' applications 'applications_*' messages documents 'payload_*'; do
  skip+=("--exclude-table-data=public.$table")
done
docker compose exec -T postgres pg_dump -U stem -d stem --data-only --no-owner "${skip[@]}" |
  grep -v '^SET transaction_timeout' > "$work/content.sql"
tar -cf "$work/media.tar" media
tar -C "$work" -czf deploy/backups/content-sql.tar.gz content.sql media.tar
echo "Saved deploy/backups/content-sql.tar.gz ($(du -h deploy/backups/content-sql.tar.gz | cut -f1))"
