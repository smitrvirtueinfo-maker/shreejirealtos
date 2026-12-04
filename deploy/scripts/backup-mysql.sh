#!/usr/bin/env bash
set -euo pipefail

OUT_FILE="${1:-/var/backups/shreeji-realtors/daily_$(date +%Y%m%d_%H%M%S).sql.gz}"
mkdir -p "$(dirname "$OUT_FILE")"

# Uses ~/.my.cnf or MYSQL_PWD environment variable — never hardcode credentials here
mysqldump --single-transaction --routines --triggers "${DB_DATABASE:-shreeji_realtors_v2}" | gzip > "$OUT_FILE"

# Retain last 14 backups
find "$(dirname "$OUT_FILE")" -name "*.sql.gz" -type f -mtime +14 -delete
echo "MySQL backup written to $OUT_FILE"
