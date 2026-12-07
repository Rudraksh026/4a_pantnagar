# Pantnagar4A

The Pantnagar4A site is built with Next.js and managed with Bun.

## Getting started

```sh
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Other commands

```sh
bun run lint
bun run build
bun run start
```

## Backend setup

### Environment variables

Copy `.env.example` to `.env.local` and fill in all values:

```sh
cp .env.example .env.local
```

Required variables:
- `MONGODB_URI` — MongoDB connection string (e.g., `mongodb://localhost:27017/pantnagar4a` or Atlas URI)
- `JWT_SECRET` — Random string ≥ 32 chars (generate with `openssl rand -base64 32`)
- `ADMIN_EMAIL` — Admin login email
- `ADMIN_PASSWORD` — Admin login password (min 8 chars)
- `R2_ACCOUNT_ID` — Cloudflare R2 account ID
- `R2_ACCESS_KEY_ID` — R2 API token access key ID
- `R2_SECRET_ACCESS_KEY` — R2 API token secret access key
- `R2_BUCKET` — R2 bucket name
- `R2_PUBLIC_URL` — Public URL for the bucket (e.g., `https://pub-xxx.r2.dev` or custom domain)
- `NEXT_PUBLIC_SITE_URL` — Site URL (e.g., `http://localhost:3000` for dev)

### Cloudflare R2 CORS configuration

For browser-based PUT uploads to work, configure CORS on your R2 bucket:

1. Go to Cloudflare Dashboard → R2 → Your bucket → Settings → CORS policy
2. Add the following rule:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-production-domain.com"],
    "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

Replace `http://localhost:3000` with your actual development/production URLs.

### Health check

Once running with valid env vars:

```
GET /api/health
→ { "ok": true, "db": true }
```

### Protected routes

- `/admin/*` — Requires admin role (redirects to `/?login=1` if not authenticated)
- `/dashboard/*` — Requires alumni role (redirects to `/?login=1` if not authenticated)

### Upload signing

```
POST /api/upload/sign
Body: { "folder": "avatars", "contentType": "image/jpeg", "size": 102400 }
→ { "uploadUrl": "...", "fields": {...}, "key": "...", "publicUrl": "..." }
```

Requires valid session cookie. Returns 401 without authentication.