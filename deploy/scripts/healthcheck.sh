#!/usr/bin/env bash
set -euo pipefail

curl -fsS "http://127.0.0.1:8000/api/v1/health" > /dev/null
curl -fsS "http://127.0.0.1:3000/" > /dev/null
curl -fsS "http://127.0.0.1:3001/login" > /dev/null
redis-cli ping | grep -q "PONG"

echo "Healthcheck passed: API, Web, Admin, and Redis are healthy."
