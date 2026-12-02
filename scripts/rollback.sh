#!/usr/bin/env bash
set -Eeuo pipefail

UPSTREAM_FILE="/etc/nginx/conf.d/faima-upstream.conf"
SWITCH_SCRIPT="/opt/faima-his/scripts/switch-color.sh"

if [[ "$EUID" -ne 0 ]]; then
    echo "ERROR: Run this script as root."
    exit 1
fi

if [[ ! -f "$UPSTREAM_FILE" ]]; then
    echo "ERROR: Nginx upstream configuration not found."
    exit 1
fi

if [[ ! -x "$SWITCH_SCRIPT" ]]; then
    echo "ERROR: Active switch script not found: $SWITCH_SCRIPT"
    exit 1
fi

if grep -q '127.0.0.1:3001' "$UPSTREAM_FILE"; then
    TARGET="green"
elif grep -q '127.0.0.1:3002' "$UPSTREAM_FILE"; then
    TARGET="blue"
else
    echo "ERROR: Could not identify current active environment."
    exit 1
fi

echo "Current environment detected."
echo "Rolling back traffic to: $TARGET"

exec "$SWITCH_SCRIPT" "$TARGET"
