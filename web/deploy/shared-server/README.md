# On a server that already runs other sites

The files one folder up need an empty server, because they bring their own Nginx and take ports 80 and 443. These put the
site beside others instead, with the Nginx, PostgreSQL and PM2 already there. Used for stem-ch.com.

Everything of this site is in `~/stem-chemicals`:

| Folder | What is in it |
|---|---|
| `code` | The contents of `web`. Its scripts are in `code/deploy/shared-server` |
| `shared` | `.env`, uploaded photos and private documents. New versions never touch it |
| `releases`, `current` | The version running now and the one before it |
| `backups` | Made before every new version. Copies stay 14 days |
| `bin` | Its own Node, so the one the other sites use stays as it is |

Outside that folder it only has a database and a role called `stem_chemicals`, one Nginx file named after the
domain, a certificate for each address, and `stem-chemicals` in PM2. It listens on 127.0.0.1 only. The scripts stop if another site has the port.

## First time

1. Point the domain at the server, and copy the tracked files of `web` to `~/stem-chemicals/code`.
2. In `code/deploy/shared-server`: `./first-time.sh trial.example.com 3070`
3. `sudo ./setup-root.sh` makes the database, the certificate and the Nginx file. It is the only part that needs sudo.
4. `./deploy.sh`
5. On your computer, in Git Bash, `./export-content.sh`. Copy `deploy/backups/content-sql.tar.gz` to the server, then
   `./import-content.sh content-sql.tar.gz`.
6. `./create-admin.sh`

## New versions

Copy the new code over, then `./deploy.sh`. The same after any change in `shared/.env`. `./restore.sh` brings back a backup.

## Another domain

1. Point the new domain, and its `www`, at the server.
2. In `shared/.env` change `DOMAIN`, `NEXT_PUBLIC_SITE_URL` and `EMAIL_FROM_ADDRESS`. Put the old domain and `www` in
   `REDIRECT_DOMAINS`, so old links lead to the same page on the new one.
3. `./build.sh`, then `sudo ./setup-root.sh`, then `SKIP_BUILD=true ./deploy.sh`.

A backup is also made every night by the server user's own schedule (`crontab -l`), and stays 14 days:

```
17 3 * * * $HOME/stem-chemicals/code/deploy/shared-server/backup.sh > $HOME/stem-chemicals/backups/last-night.log 2>&1
```

These copies are on this same server. A copy somewhere else is not set up. Do that before any real data goes in.

`./add-content.sh` adds the temporary product pictures and the guides. It is safe to run again.

`sudo ./update-server.sh` installs Ubuntu's security updates on the whole server. It saves the databases and settings in
`/root` first, never reboots by itself, and writes to `/var/log/server-security-updates.log`.
