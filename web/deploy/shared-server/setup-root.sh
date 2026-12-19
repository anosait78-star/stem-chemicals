#!/usr/bin/env bash
# The only part that needs sudo: this site's own database, certificate and Nginx file.
# Nothing that belongs to another site is changed. Safe to run again.
set -euo pipefail
[ "$EUID" = 0 ] || { echo "Run it with sudo"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
env_file=$(cd "$here/../../.." && pwd)/shared/.env
setting() { grep -E "^$1=" "$env_file" | tail -1 | cut -d= -f2-; }
domain=$(setting DOMAIN)
port=$(setting PORT)
password=$(setting POSTGRES_PASSWORD)
[[ $domain =~ ^[a-z0-9.-]+$ && $port =~ ^[0-9]+$ && $password =~ ^[A-Za-z0-9]{32,}$ ]] ||
  { echo "Check DOMAIN, PORT and POSTGRES_PASSWORD in $env_file"; exit 1; }

# Stop before changing anything if Nginx already has a problem of its own
nginx -t 2> /dev/null || { echo "Nginx already reports a problem. Nothing was changed:"; nginx -t; exit 1; }

echo "1/3 Database"
cd / # the postgres user cannot read this folder
exists=$(sudo -u postgres psql -XAtc "select 1 from pg_roles where rolname = 'stem_chemicals'")
[ "$exists" = 1 ] || sudo -u postgres psql -Xq -v ON_ERROR_STOP=1 -c 'create role stem_chemicals login'
# Through a pipe, so the password is never part of a command
printf "alter role stem_chemicals password '%s';\n" "$password" | sudo -u postgres psql -Xq -v ON_ERROR_STOP=1
exists=$(sudo -u postgres psql -XAtc "select 1 from pg_database where datname = 'stem_chemicals'")
[ "$exists" = 1 ] || sudo -u postgres psql -Xq -v ON_ERROR_STOP=1 \
  -c "create database stem_chemicals owner stem_chemicals template template0 encoding 'UTF8'"
sudo -u postgres psql -Xq -v ON_ERROR_STOP=1 -d stem_chemicals \
  -c 'revoke connect on database stem_chemicals from public' -c 'alter schema public owner to stem_chemicals'

echo "2/3 Certificate"
certbot certonly --webroot -w /var/www/html -d "$domain" --non-interactive --keep-until-expiring \
  --deploy-hook 'systemctl reload nginx'

echo "3/3 Nginx"
available=/etc/nginx/sites-available/$domain
enabled=/etc/nginx/sites-enabled/$domain
if [ -e "$available" ] && ! grep -q 'Made by setup-root.sh for STEM Chemicals' "$available"; then
  echo "$available belongs to something else. Nothing was changed there."
  exit 1
fi
old=$(mktemp)
trap 'rm -f "$old"' EXIT
had_old=false
if [ -e "$available" ]; then cp "$available" "$old"; had_old=true; fi
sed -e "s/@DOMAIN@/$domain/g" -e "s/@PORT@/$port/g" "$here/nginx.conf.template" > "$available"
chmod 644 "$available"
ln -sfn "$available" "$enabled"
if ! nginx -t; then
  if $had_old; then cp "$old" "$available"; else rm -f "$enabled" "$available"; fi
  echo "The new Nginx file has a problem, so it was taken out. The other sites were not affected."
  exit 1
fi
systemctl reload nginx
echo "Ready: $domain"
