#!/usr/bin/env bash
# Builds and starts the site. Run it again for every new version or .env change.
source "$(dirname "$0")/common.sh"

for name in DOMAIN SITE_URL POSTGRES_PASSWORD PAYLOAD_SECRET TURNSTILE_SITE_KEY TURNSTILE_SECRET_KEY \
  MAP_TILES MAP_ATTRIBUTION SMTP_HOST EMAIL_FROM_ADDRESS; do
  [ -n "$(setting $name)" ] || { echo "$name is empty in deploy/$ENV_FILE"; exit 1; }
done
if [ "$ENV_FILE" = .env ]; then
  [ "$(setting SITE_URL)" = "https://$(setting DOMAIN)" ] || { echo "SITE_URL must be https:// followed by DOMAIN"; exit 1; }
  case "$(setting TURNSTILE_SECRET_KEY)" in
    1x0* | 2x0* | 3x0*) echo "TURNSTILE_SECRET_KEY is a test key, which lets every bot in"; exit 1 ;;
  esac
  case "$(setting POSTGRES_PASSWORD)" in
    *[!A-Za-z0-9]*) echo "POSTGRES_PASSWORD may only have letters and digits"; exit 1 ;;
  esac
  secret=$(setting PAYLOAD_SECRET)
  [ ${#secret} -ge 32 ] || { echo "PAYLOAD_SECRET is too short"; exit 1; }
  for file in certs/origin.pem certs/origin.key; do
    [ -s "$file" ] || { echo "Missing deploy/$file"; exit 1; }
  done
fi

echo "1/4 Building. The site that is running now stays up."
dc build web

# A new version may change the tables, so keep a way back
if [ -n "$(dc ps -q --status running postgres)" ] && [ -n "$(dc ps -q --status running web)" ]; then
  echo "2/4 Backing up first"
  ./backup.sh
else
  echo "2/4 The site is not running, so there is no backup before this start"
fi

echo "3/4 Starting"
dc up -d --wait --wait-timeout 300
# Nginx remembers the old container's address, and does not notice a changed file
dc restart nginx

if [ "$(dc exec -T postgres psql -U stem -d stem -Atc 'select count(*) from site_settings')" = 0 ]; then
  echo "4/4 The site runs but is empty, so its pages show an error until the content arrives."
  echo "    Next: ./import-content.sh backups/content.tar.gz, or ./restore.sh with a backup"
else
  echo "4/4 Making every page, so the first visitor does not wait"
  ./warm-up.sh
fi
# Old versions of the website image only
docker image prune -f --filter label=app=stem-web > /dev/null
echo "Done: $(setting SITE_URL)"
