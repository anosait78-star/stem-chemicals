#!/usr/bin/env bash
# Loads the result of export-content.sh into a new, still empty site. Both must be the same version.
source "$(dirname "$0")/common.sh"
file=${1:?Usage: ./import-content.sh content-sql.tar.gz}
[ -s "$file" ] || { echo "No such file: $file"; exit 1; }
work=$(mktemp -d "$BASE/.work.XXXXXX")
trap 'rm -rf "$work"' EXIT
tar -C "$work" -xzf "$file"

count=$(sql -c 'select (select count(*) from products) + (select count(*) from distributors) + (select count(*) from posts) + (select count(*) from crops)')
[ "$count" = 0 ] || { echo "This site already has content. Nothing was changed."; exit 1; }

# Tables point at each other, so the links are taken off, and put back (and checked) once everything is in.
# It all happens or none of it does.
cat > "$work/load.sql" << 'SQL'
begin;
create temp table links as
  select conrelid::regclass::text as tbl, conname, pg_get_constraintdef(oid) as def
  from pg_constraint where contype = 'f' and connamespace = 'public'::regnamespace;
do $$ declare l record; begin
  for l in select * from links loop execute format('alter table %s drop constraint %I', l.tbl, l.conname); end loop;
end $$;
\ir content.sql
set search_path = public;
-- The requests these came from stay behind
update distributors set application_id = null where application_id is not null;
do $$ declare l record; begin
  for l in select * from links loop execute format('alter table %s add constraint %I %s', l.tbl, l.conname, l.def); end loop;
end $$;
commit;
SQL
sql -q -f "$work/load.sql" > /dev/null
tar -C "$SHARED" -xf "$work/media.tar"

new_release
start_site
warm_up
for table in products crops deficiencies distributors posts; do
  echo "$table: $(sql -c "select count(*) from $table")"
done
