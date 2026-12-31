#!/usr/bin/env bash
# Installs Ubuntu's security updates on the whole server, not only for this site. Needs sudo.
# It keeps going if the connection drops, keeps everybody's settings files, and never reboots by itself.
# Node.js and the hosting company's own tools are left alone: they do not come from Ubuntu's security updates.
set -uo pipefail
LOG=/var/log/server-security-updates.log
[ "$(id -u)" = 0 ] || { echo "Run it with sudo"; exit 1; }

if [ "${1:-}" != --run ]; then
  : > "$LOG"
  chmod 644 "$LOG"
  setsid nohup bash "$(readlink -f "$0")" --run > "$LOG" 2>&1 < /dev/null &
  echo "Working. This takes about 5 to 15 minutes. If the window closes, the work goes on."
  tail -n +1 -f --pid=$! "$LOG" | grep --line-buffered "^>>"
  exit 0
fi

# One run at a time
exec 9> /run/server-security-updates.lock
flock -n 9 || { echo ">> Already running"; exit 1; }

export DEBIAN_FRONTEND=noninteractive LC_ALL=C
# Do not restart the sites one by one. The reboot afterwards restarts everything once, at a quiet time.
export NEEDRESTART_SUSPEND=1
say() { echo ">> $*"; }
stop() { say "STOPPED: $*"; say "Nothing more will be changed. Tell Claude."; exit 1; }
apt() { apt-get -y -o DPkg::Lock::Timeout=300 -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold "$@"; }
security_left() { apt-get -s dist-upgrade 2>/dev/null | grep -c '^Inst.*-security'; }
services() {
  for unit in nginx postgresql@16-main pm2-claude pm2-root cron ssh.socket; do
    systemctl is-active --quiet "$unit" && echo "$unit" || true
  done
}

# Two of Ubuntu's own groups were lost from /etc/group (blank lines in their place) but are still in /etc/gshadow, so
# systemd could not be set up. They come back with their usual numbers and no members: nobody gains any rights.
repair_groups() {
  local file=$1 name id
  for name in sudo:27 root:0; do
    id=${name#*:} name=${name%:*}
    grep -q "^$name:" "$file" && continue
    if awk -F: -v id="$id" '$3 == id { found = 1 } END { exit !found }' "$file"; then
      echo "group number $id is used by another group"
      return 1
    fi
    echo "bringing back the group $name"
    { echo "$name:x:$id:" && sed '/^$/d' "$file"; } > "$file.new" || return 1
    # Everything that was there, and one line more
    [ "$(wc -l < "$file.new")" = "$(($(grep -c . "$file") + 1))" ] || return 1
    chown --reference="$file" "$file.new" && chmod --reference="$file" "$file.new" && mv "$file.new" "$file" || return 1
  done
}

say "1/5 Saving the databases and settings first"
umask 077
SAVED=/root/before-updates-$(date +%Y%m%d-%H%M%S)
mkdir -p "$SAVED"
(cd / && runuser -u postgres -- pg_dumpall) | gzip > "$SAVED/databases.sql.gz" || stop "the databases could not be saved"
tar -czf "$SAVED/etc.tar.gz" -C / etc || stop "the settings could not be saved"
dpkg-query -W > "$SAVED/packages.txt"
umask 022
before=$(services)

say "2/5 Repairing the update that got stuck"
echo "--- what it said before"
zgrep -hE -A3 'dpkg: error processing package systemd |Setting up systemd \(' /var/log/apt/term.log* 2>/dev/null | tail -20
repair_groups /etc/group || stop "the group file could not be repaired"
grpck -r
apt update || stop "the update lists could not be fetched"
dpkg --configure -a
apt -f install
if ! apt-get check || [ -n "$(dpkg --audit)" ]; then
  echo "--- details"
  dpkg --audit
  systemd-machine-id-setup; echo "machine id: $?"
  SYSTEMD_LOG_LEVEL=debug systemd-sysusers basic.conf systemd-journal.conf systemd-network.conf; echo "users: $?"
  stop "the stuck update could not be repaired"
fi

say "3/5 Installing the security updates"
say "    Waiting: $(security_left)"
unattended-upgrade -v || stop "the security updates did not finish"
# Kept back by the tool above when a settings file differs. Ours is kept.
left=$(apt-get -s dist-upgrade 2>/dev/null | awk '/^Inst.*-security/ {print $2}')
[ -z "$left" ] || apt install --only-upgrade $left

say "4/5 Checking"
apt-get check || stop "packages are not consistent"
nginx -t || stop "Nginx does not accept its settings"
after=$(services)
[ "$before" = "$after" ] || say "    These ran before and do not now: $(comm -23 <(sort <<< "$before") <(sort <<< "$after") | tr '\n' ' ')"
say "    Security updates still waiting: $(security_left)"

say "5/5 Done. Saved copies: $SAVED"
[ -e /var/run/reboot-required ] && say "The server needs a reboot to use the new kernel. Tell Claude before you do it."
exit 0
