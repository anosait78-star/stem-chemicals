#!/usr/bin/env bash
# Puts everything back as it was in a backup. What is there now is replaced, after a last copy of it.
source "$(dirname "$0")/common.sh"
file=${1:?Usage: ./restore.sh backups/stem-DATE.tar.gz}
[ -s "$file" ] || { echo "No such file: $file"; exit 1; }
echo "This replaces the whole database and all files of $(setting DOMAIN)."
read -rp "Type the domain to go on: " answer
[ "$answer" = "$(setting DOMAIN)" ] || { echo "Nothing was changed"; exit 1; }

umask 077
mkdir -p backups
work=$(mktemp -d backups/.work.XXXXXX)
trap 'rm -rf "$work"' EXIT
tar -C "$work" -xzf "$file"
[ -s "$work/database.dump" ] && [ -s "$work/files.tar" ] || { echo "The backup is not complete"; exit 1; }

dc up -d --wait postgres
if [ -n "$(dc ps -q --status running web)" ]; then ./backup.sh; fi
dc stop nginx web
dc exec -T postgres psql -q -U stem -d postgres -v ON_ERROR_STOP=1 \
  -c 'DROP DATABASE IF EXISTS stem WITH (FORCE)' -c 'CREATE DATABASE stem OWNER stem'
dc exec -T postgres pg_restore -U stem -d stem --exit-on-error --single-transaction < "$work/database.dump"
# A container of its own, because the site is stopped. It has the same user, who can then read the files.
dc run --rm --no-deps -T --entrypoint sh web -c \
  'find media private/documents -mindepth 1 -delete && tar -C /app -xf -' < "$work/files.tar"
# A fresh container forgets the pages made from the old content
dc up -d --wait --wait-timeout 300 --force-recreate web
dc up -d nginx
dc restart nginx
./warm-up.sh
echo "Restored from $file"
