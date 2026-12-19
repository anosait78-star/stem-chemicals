#!/usr/bin/env bash
# Makes the first admin account. It only works while there are no accounts at all.
source "$(dirname "$0")/common.sh"
read -rp "Name: " NAME
read -rp "Email: " EMAIL
read -rsp "Password (10 characters or more): " PASSWORD; echo
read -rsp "Again: " AGAIN; echo
[ "$PASSWORD" = "$AGAIN" ] || { echo "The two passwords differ"; exit 1; }
# One per line through a pipe, so the password is never part of a command or a log
printf '%s\n' "$NAME" "$EMAIL" "$PASSWORD" | PORT=$PORT "$NODE" "$HERE/../create-admin.mjs"
