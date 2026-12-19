# Putting the site on the server

These files run the website, PostgreSQL and Nginx on one Ubuntu 24.04 server (2 CPUs and 4 GB of memory or more), with
Cloudflare in front. They were rehearsed on Windows with Docker Desktop, not yet on a real server.

| File | What it does |
|---|---|
| `deploy.sh` | Checks `.env`, builds, backs up, starts, and opens every page once |
| `create-admin.sh` | Makes the first admin. This is closed to the internet |
| `export-content.sh` / `import-content.sh` | Move the content from your computer to the new server |
| `backup.sh` / `restore.sh` | The database and all uploaded files, in one file |
| `rehearsal/` | Settings to try all of this on your own computer |

## First time

1. On the server: a user with an SSH key, password login off, and a firewall that allows SSH, 80 and 443 only.
   Docker opens the ports it publishes by itself, past `ufw`. Here those are 80 and 443. PostgreSQL publishes none.
2. Install Docker Engine with the Compose plugin, from Docker's own instructions. With 4 GB of memory, add 4 GB of swap,
   because building needs it.
3. In Cloudflare: add the domain, point `@` and `www` at the server with the orange cloud on, and set SSL/TLS to
   **Full (strict)**. Under SSL/TLS > Origin Server create a certificate, and save its two parts as
   `certs/origin.pem` and `certs/origin.key`. It lasts up to 15 years and only works behind Cloudflare.
4. Copy the project to the server. Then, in `web/deploy`:

   ```bash
   cp .env.example .env
   nano .env
   chmod 600 .env certs/origin.key
   ./deploy.sh
   ./create-admin.sh
   ```

5. On your computer, in Git Bash: `./export-content.sh`. Copy `backups/content.tar.gz` to the same folder on the server, then:

   ```bash
   ./import-content.sh backups/content.tar.gz
   ```

   Accounts, requests, messages and private documents are left behind on purpose.
6. Add the nightly backup with `crontab -e`:

   ```
   30 3 * * * /path/to/web/deploy/backup.sh >> /path/to/web/deploy/backups/backup.log 2>&1
   ```

Keep `SITE_INDEXABLE=false` until the demo content is gone. Then set it to `true` and run `./deploy.sh` again.

## Backups outside the server

Backups hold applicants' documents, so they must be encrypted before they leave. Install `rclone`, run `rclone config`, add
your storage (Cloudflare R2, Backblaze B2, Google Drive), then add a second remote of type **crypt** on top of it. Put the
crypt remote in `.env`, for example `BACKUP_REMOTE=stem-backups:`. Keep the crypt passwords somewhere other than the server:
without them the backups cannot be opened.

Copies stay 14 days on the server and 60 days outside. A backup nobody has restored is only a hope, so try `restore.sh` before launch.
To restore on a new server, do steps 1 to 4 without `create-admin.sh`, then `./restore.sh backups/stem-DATE.tar.gz`.

## New versions

Copy the new code over, then `./deploy.sh`. It backs up first, and new migrations run when the site starts. Expect the site to be
away for some seconds while it restarts. To go back: put the old code back, deploy it, and restore the backup if tables changed.

After changing a collection, create its migration on your computer and commit it: `pnpm payload migrate:create some-name`.

## When something is wrong

```bash
docker compose ps
docker compose logs --tail 100 web
docker compose logs --tail 100 nginx
```

## Rehearsal on your own computer

Needs Docker Desktop and `pnpm db:up` (for Mailpit). In Git Bash, from `web/deploy`:

```bash
cp rehearsal/.env.example rehearsal/.env
mkdir -p rehearsal/certs
MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
  -addext "subjectAltName=DNS:localhost" -keyout rehearsal/certs/origin.key -out rehearsal/certs/origin.pem
ENV_FILE=rehearsal/.env ./deploy.sh
```

The site is then at https://localhost:30443, and the browser warns about the certificate because you signed it yourself.
To run the browser tests against it, load content with `import-content.sh`, then from `web`:

```bash
E2E_BASE_URL=https://localhost:30443 NEXT_PUBLIC_SITE_URL=https://localhost:30443 SITE_INDEXABLE=true \
  DATABASE_URL=postgresql://stem:rehearsal-only-password@127.0.0.1:30432/stem pnpm test:e2e
```

To remove only the rehearsal, with its data: `docker compose -p stem-rehearsal down -v`.
