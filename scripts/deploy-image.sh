#!/usr/bin/env bash
set -Eeuo pipefail

IMAGE="${1:-}"

BASE_DIR="/opt/faima-his"
UPSTREAM_FILE="/etc/nginx/conf.d/faima-upstream.conf"
SWITCH_SCRIPT="/opt/faima-his/scripts/switch-color.sh"

if [[ "$EUID" -ne 0 ]]; then
    echo "ERROR: Run this script as root."
    exit 1
fi

if [[ -z "$IMAGE" ]]; then
    echo "Usage: $0 <docker-image>"
    echo "Example: $0 ghcr.io/ziax-ai/faima-his-frontend:latest"
    exit 1
fi

if [[ ! "$IMAGE" =~ ^ghcr\.io/ziax-ai/faima-his-frontend:[a-zA-Z0-9._-]+$ ]]; then
    echo "ERROR: Invalid image name."
    echo "Expected: ghcr.io/ziax-ai/faima-his-frontend:<tag>"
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

# Identify the inactive environment.
if grep -q '127.0.0.1:3001' "$UPSTREAM_FILE"; then
    TARGET="green"
elif grep -q '127.0.0.1:3002' "$UPSTREAM_FILE"; then
    TARGET="blue"
else
    echo "ERROR: Could not identify active environment."
    exit 1
fi

echo "======================================"
echo "Image: $IMAGE"
echo "Current active environment is the opposite of: $TARGET"
echo "Deploying to: $TARGET"
echo "======================================"

exec "$SWITCH_SCRIPT" "$TARGET" "$IMAGE"
