# Shreeji Realtors — Ubuntu VPS Production Deployment & Monitoring Guide

## 1. Domains & Architecture
- `www.shreejirealtors.com` → Next.js Public Website (`127.0.0.1:3000`)
- `admin.shreejirealtors.com` → Next.js Admin & CRM (`127.0.0.1:3001`, `noindex, nofollow`)
- `api.shreejirealtors.com` → Laravel 13 API (`backend/public` via `php8.3-fpm`)

## 2. Ubuntu Server Provisioning
```bash
sudo apt update && sudo apt install -y nginx mysql-server redis-server php8.3-fpm php8.3-mysql php8.3-redis php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip certbot python3-certbot-nginx
```
- **Firewall (UFW)**:
```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```
- **Nginx**: Copy `deploy/nginx/*.conf` to `/etc/nginx/sites-available/`, symlink to `/etc/nginx/sites-enabled/`, and issue SSL certificates:
```bash
sudo certbot --nginx -d www.shreejirealtors.com -d shreejirealtors.com -d admin.shreejirealtors.com -d api.shreejirealtors.com
```
- **Systemd & Scheduler**:
  - Copy `deploy/systemd/*.service` to `/etc/systemd/system/`, then `sudo systemctl enable --now shreeji-web shreeji-admin shreeji-queue`.
  - Add Laravel Scheduler to `www-data` crontab:
    `* * * * * cd /var/www/shreeji-realtors/backend && php artisan schedule:run >> /dev/null 2>&1`
  - Add daily MySQL backup cron:
    `0 2 * * * /var/www/shreeji-realtors/deploy/scripts/backup-mysql.sh >> /var/log/shreeji-backup.log 2>&1`

## 3. Monitoring & Logging
- **Laravel Logs**: `/var/www/shreeji-realtors/backend/storage/logs/laravel.log` (rotate via `/etc/logrotate.d/laravel`).
- **Nginx Logs**: `/var/log/nginx/access.log` and `/var/log/nginx/error.log`.
- **Queue & Uptime**: `systemctl status shreeji-queue` and `deploy/scripts/healthcheck.sh` (can be polled every 5 minutes by UptimeRobot/Pingdom).

## 4. Safe Rollback Procedure
1. `cd /var/www/shreeji-realtors && git checkout <previous_tag_or_commit>`
2. If a migration must be reverted: restore the pre-deploy MySQL dump from `/var/backups/shreeji-realtors/pre_deploy_*.sql.gz`.
3. Rebuild frontends (`npm run build`), clear Laravel caches (`php artisan optimize:clear && php artisan config:cache`), and restart `shreeji-web shreeji-admin shreeji-queue`.
