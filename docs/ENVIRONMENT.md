# Shreeji Realtors — Environment & Full-Stack Setup

## 1. Backend (`backend/.env`)
- `APP_URL=http://localhost:8000`
- `FRONTEND_URL=http://localhost:3000`
- `DB_CONNECTION=mysql`
- `DB_HOST=127.0.0.1`
- `DB_PORT=3306`
- `DB_DATABASE=shreeji_realtors_v2`
- `DB_USERNAME=shreeji_app`
- `DB_PASSWORD=<configured in backend/.env>`
- `CACHE_STORE=redis`
- `QUEUE_CONNECTION=redis`
- `MEDIA_DISK=public` (set to `s3` with `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET`, `AWS_ENDPOINT` for S3-compatible object storage)

### Running the Laravel Backend
```bash
cd backend
php artisan migrate:fresh --seed
php artisan l5-swagger:generate
php artisan serve --port=8000
php artisan queue:work
```
- Swagger UI: `http://127.0.0.1:8000/api/documentation`
- API v1 Base: `http://127.0.0.1:8000/api/v1`

## 2. Frontend (`.env.local` in root)
- `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1`

### Running the Next.js Frontend
```bash
npm run dev
```
