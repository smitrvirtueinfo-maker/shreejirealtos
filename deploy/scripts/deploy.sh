#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/shreeji-realtors"
BACKUP_DIR="/var/backups/shreeji-realtors"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"

echo "[1/7] Backing up MySQL before deployment..."
mkdir -p "$BACKUP_DIR"
bash "$APP_DIR/deploy/scripts/backup-mysql.sh" "$BACKUP_DIR/pre_deploy_${TIMESTAMP}.sql.gz"

echo "[2/7] Pulling latest verified release..."
cd "$APP_DIR"
git pull --ff-only origin main

echo "[3/7] Installing Laravel production dependencies & running safe migrations..."
cd "$APP_DIR/backend"
composer install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan l5-swagger:generate
php artisan queue:restart

echo "[4/7] Building Public Next.js Frontend..."
cd "$APP_DIR"
npm ci
npm run build

echo "[5/7] Building Admin Next.js Portal..."
cd "$APP_DIR/admin"
npm ci
npm run build

echo "[6/7] Restarting systemd services & reloading Nginx..."
sudo systemctl restart shreeji-web shreeji-admin shreeji-queue
sudo nginx -t && sudo systemctl reload nginx

echo "[7/7] Running health check..."
bash "$APP_DIR/deploy/scripts/healthcheck.sh"
echo "Deployment completed cleanly at $(date)."
