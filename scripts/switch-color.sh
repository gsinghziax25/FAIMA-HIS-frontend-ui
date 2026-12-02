#!/usr/bin/env bash
set -Eeuo pipefail

TARGET="${1:-}"
IMAGE="${2:-}"

BASE_DIR="/opt/faima-his"
COMPOSE_FILE="$BASE_DIR/docker/docker-compose.yml"
ENV_FILE="$BASE_DIR/config/production.env"
UPSTREAM_FILE="/etc/nginx/conf.d/faima-upstream.conf"
DOMAIN="faima.ai"
LOCK_FILE="$BASE_DIR/deploy.lock"

if [[ "$EUID" -ne 0 ]]; then
    echo "ERROR: Run this script as root."
    exit 1
fi

if [[ "$TARGET" != "blue" && "$TARGET" != "green" ]]; then
    echo "Usage: $0 <blue|green> [image]"
    exit 1
fi

if [[ ! -f "$COMPOSE_FILE" || ! -f "$ENV_FILE" ]]; then
    echo "ERROR: Compose file or production environment file not found."
    exit 1
fi

mkdir -p "$BASE_DIR/backups" "$BASE_DIR/logs"

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
    echo "ERROR: Another deployment is already running."
    exit 1
fi

case "$TARGET" in
    blue)
        TARGET_PORT="3001"
        ;;
    green)
        TARGET_PORT="3002"
        ;;
esac

COMPOSE=(docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE")

restore_upstream() {
    if [[ -f "$BACKUP_FILE" ]]; then
        RESTORE_TEMP="$(mktemp /etc/nginx/conf.d/faima-upstream.restore.XXXXXX)"
        cp "$BACKUP_FILE" "$RESTORE_TEMP"
        chmod 644 "$RESTORE_TEMP"
        mv -f "$RESTORE_TEMP" "$UPSTREAM_FILE"

        if nginx -t; then
            systemctl reload nginx
            echo "Previous Nginx upstream restored."
        else
            echo "ERROR: Restored Nginx configuration failed validation."
            return 1
        fi
    fi
}

echo "======================================"
echo "Target environment: $TARGET"
echo "Target port: $TARGET_PORT"
echo "======================================"

# Deploy a supplied image, if provided.
if [[ -n "$IMAGE" ]]; then
    if [[ ! "$IMAGE" =~ ^ghcr\.io/ziax-ai/faima-his-frontend:[a-zA-Z0-9._-]+$ ]]; then
        echo "ERROR: Invalid GHCR image name or tag."
        exit 1
    fi

    echo "Using image: $IMAGE"

    export APP_IMAGE="$IMAGE"

    echo "Pulling image..."
    "${COMPOSE[@]}" pull "$TARGET"

    echo "Starting target container..."
    "${COMPOSE[@]}" up -d --no-build "$TARGET"
fi

# Verify target application before changing Nginx.
echo "Checking target application health..."

HEALTHY=0

for attempt in $(seq 1 30); do
    HTTP_CODE="$(curl -sS -o /dev/null \
        -w '%{http_code}' \
        --connect-timeout 3 \
        --max-time 5 \
        "http://127.0.0.1:${TARGET_PORT}/" || true)"

    if [[ "$HTTP_CODE" =~ ^[23][0-9][0-9]$ ]]; then
        HEALTHY=1
        echo "Target is healthy. HTTP: $HTTP_CODE"
        break
    fi

    echo "Attempt $attempt/30: Target not ready yet."
    sleep 2
done

if [[ "$HEALTHY" -ne 1 ]]; then
    echo "ERROR: Target health check failed. Nginx was not changed."
    exit 1
fi

# Save current upstream configuration.
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_FILE="$BASE_DIR/backups/faima-upstream-${TIMESTAMP}.conf"

cp "$UPSTREAM_FILE" "$BACKUP_FILE"

TEMP_FILE="$(mktemp /etc/nginx/conf.d/faima-upstream.XXXXXX)"

cat > "$TEMP_FILE" <<NGINX
upstream faima_frontend {
    server 127.0.0.1:${TARGET_PORT};
    keepalive 32;
}
NGINX

# Switch Nginx upstream.
chmod 644 "$TEMP_FILE"
mv -f "$TEMP_FILE" "$UPSTREAM_FILE"

if ! nginx -t; then
    echo "ERROR: Nginx configuration test failed."
    restore_upstream
    exit 1
fi

if ! systemctl reload nginx; then
    echo "ERROR: Nginx reload failed."
    restore_upstream
    exit 1
fi

# Verify the website through local Nginx HTTPS.
echo "Verifying website through Nginx..."

if ! curl -fsS --max-time 20 \
    --resolve "${DOMAIN}:443:127.0.0.1" \
    "https://${DOMAIN}/" \
    -o /dev/null; then

    echo "ERROR: Website verification failed. Restoring previous upstream."
    restore_upstream
    exit 1
fi

echo "======================================"
echo "SUCCESS: Traffic switched to $TARGET"
echo "Port: $TARGET_PORT"
echo "Website: https://$DOMAIN"
echo "Backup: $BACKUP_FILE"
echo "======================================"
