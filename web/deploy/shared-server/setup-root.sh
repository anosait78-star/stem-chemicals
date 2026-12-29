#!/usr/bin/env bash
# The only part that needs sudo: this site's own database, certificates and Nginx file.
# Nothing that belongs to another site is changed. Safe to run again, also after changing DOMAIN.
set -euo pipefail
[ "$EUID" = 0 ] || { echo "Run it with sudo"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
env_file=$(cd "$here/../../.." && pwd)/shared/.env
setting() { grep -E "^$1=" "$env_file" | tail -1 | cut -d= -f2- || true; }
domain=$(setting DOMAIN)
port=$(setting PORT)
password=$(setting POSTGRES_PASSWORD)
read -ra redirects <<< "$(setting REDIRECT_DOMAINS)"
[[ $port =~ ^[0-9]+$ && $password =~ ^[A-Za-z0-9]{32,}$ ]] || { echo "Check PORT and POSTGRES_PASSWORD in $env_file"; exit 1; }
for name in "$domain" "${redirects[@]}"; do
  [[ $name =~ ^[a-z0-9.-]+$ ]] || { echo "Check DOMAIN and REDIRECT_DOMAINS in $env_file"; exit 1; }
done

sites=/etc/nginx/sites-available
live=/etc/nginx/sites-enabled
mark='Made by setup-root.sh for STEM Chemicals'
available=$sites/$domain
if [ -e "$available" ] && ! grep -q "$mark" "$available"; then
  echo "$available belongs to something else. Nothing was changed."
  exit 1
fi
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

echo "2/3 Certificates"
# Let's Encrypt asks for a file over plain http. A new address needs somewhere to answer from.
helper=$live/stem-chemicals-first-certificate
backup=$(mktemp -d)
trap 'rm -rf "$helper" "$backup"' EXIT
new=()
for name in "$domain" "${redirects[@]}"; do
  [ -e "/etc/letsencrypt/live/$name/fullchain.pem" ] || new+=("$name")
done
if [ ${#new[@]} -gt 0 ]; then
  mkdir -p /var/www/html
  cat > "$helper" << EOF
server {
    listen 80;
    server_name ${new[*]};
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location / { return 404; }
}
EOF
  nginx -t 2> /dev/null || { rm -f "$helper"; echo "Nginx refused the temporary file. Nothing was changed."; exit 1; }
  systemctl reload nginx
fi
# One certificate for each name, so losing an old address never blocks the renewal of the main one
for name in "$domain" "${redirects[@]}"; do
  if ! certbot certonly --webroot -w /var/www/html -d "$name" --cert-name "$name" --non-interactive \
    --keep-until-expiring --deploy-hook 'systemctl reload nginx'; then
    rm -f "$helper"
    systemctl reload nginx
    echo "No certificate for $name. Check that it points to this server. The site is as it was."
    exit 1
  fi
done

echo "3/3 Nginx"
# This site's own files from before, maybe under an older domain. Kept aside in case the new one fails.
mkdir "$backup/live" "$backup/sites"
[ ! -e "$available" ] || cp "$available" "$backup/sites/"
for file in "$live"/*; do
  if [ -L "$file" ] && grep -q "$mark" "$file"; then mv "$file" "$backup/live/"; fi
done
rm -f "$helper"

{
  sed -e "s/@DOMAIN@/$domain/g" -e "s/@PORT@/$port/g" "$here/nginx.conf.template"
  for name in "${redirects[@]}"; do
    sed -e "s/@DOMAIN@/$domain/g" -e "s/@FROM@/$name/g" "$here/nginx-redirect.conf.template"
  done
} > "$available"
chmod 644 "$available"
ln -sfn "$available" "$live/$domain"
if ! nginx -t; then
  rm -f "$live/$domain" "$available"
  cp -a "$backup/sites/." "$sites/"
  cp -a "$backup/live/." "$live/"
  systemctl reload nginx
  echo "The new Nginx file has a problem, so everything was put back. The other sites were not affected."
  exit 1
fi
systemctl reload nginx
echo "Ready: $domain"
