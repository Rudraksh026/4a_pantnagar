# Deployment Guide

## Prerequisites
- Vercel account
- MongoDB Atlas account
- Cloudflare R2 account
- SMTP provider (SendGrid, Mailgun, Postmark, etc.)

---

## 1. MongoDB Atlas Setup

1. **Create Cluster**
   - Provider: AWS / GCP / Azure (choose region close to Vercel)
   - Tier: M10+ for production (M0 for dev)
   - Enable "Automatic Backups" (continuous or scheduled)

2. **Database User**
   - Username/password authentication
   - Role: `readWrite` on target database
   - **Important**: Use a strong password (25+ chars)

3. **Network Access**
   - **Option A (Vercel Integration)**: Use Vercel's MongoDB Atlas integration (recommended)
   - **Option B (Manual)**: Add `0.0.0.0/0` with strong password, or use Atlas Private Endpoint

4. **Get Connection String**
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
   ```

---

## 2. Cloudflare R2 Setup

1. **Create Bucket**
   - Name: `pantnagar4a-uploads` (or your preferred name)
   - Region: Auto

2. **API Token (Scoped)**
   - Permissions: `Object Read` + `Object Write` on this bucket only
   - Account ID: Found in R2 dashboard URL

3. **Public Access (for serving images)**
   - **Option A**: Custom domain (recommended)
     - Add CNAME: `media.yourdomain.com` → `<bucket>.<account>.r2.dev`
     - Enable "Public Access" in bucket settings
   - **Option B**: Public bucket domain
     - Enable "Allow public access" 
     - Use `pub-xxx.r2.dev` URL

4. **CORS Policy** (Required for browser uploads)
   ```json
   [
     {
       "AllowedOrigins": ["https://yourdomain.com", "https://*.vercel.app"],
       "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

---

## 3. SMTP Setup

1. **Provider Configuration**
   - SendGrid / Mailgun / Postmark / AWS SES
   - Verify sending domain
   - Set up SPF, DKIM, DMARC records

2. **Required DNS Records**
   ```
   SPF: v=spf1 include:_spf.yourprovider.com ~all
   DKIM: (provided by SMTP provider)
   DMARC: v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com
   ```

3. **MAIL_FROM Address**
   - Use verified domain: `noreply@yourdomain.com`

---

## 4. Vercel Deployment

1. **Import Repository**
   - Connect GitHub/GitLab/Bitbucket
   - Select repository
   - Framework: Next.js (auto-detected)

2. **Environment Variables** (Production + Preview)
   ```
   MONGODB_URI=              # From Atlas
   JWT_SECRET=               # Generate: openssl rand -base64 32
   ADMIN_EMAIL=              # Your admin email
   ADMIN_PASSWORD=           # Strong password
   R2_ACCOUNT_ID=            # From R2
   R2_ACCESS_KEY_ID=         # From R2 API token
   R2_SECRET_ACCESS_KEY=     # From R2 API token
   R2_BUCKET=                # Bucket name
   R2_PUBLIC_URL=            # Public URL (custom domain or pub-xxx.r2.dev)
   R2_ENDPOINT=              # https://<account-id>.r2.cloudflarestorage.com
   NEXT_PUBLIC_SITE_URL=     # https://yourdomain.com
   SMTP_HOST=                # Optional
   SMTP_PORT=                # Optional (587)
   SMTP_USER=                # Optional
   SMTP_PASS=                # Optional
   MAIL_FROM=                # Optional
   ```

3. **Build Settings**
   - Build Command: `bun run build` (or `npm run build`)
   - Output Directory: `.next` (auto)
   - Install Command: `bun install` (or `npm install`)

4. **Region**
   - Select region closest to MongoDB Atlas cluster

5. **Custom Domain**
   - Add domain in Vercel dashboard
   - Configure DNS (CNAME to `cname.vercel-dns.com`)
   - Force HTTPS: Enabled

---

## 5. First Deployment Steps

```bash
# 1. Clone and setup locally
git clone <repo>
cd pantnagar4a
cp .env.example .env.local
# Fill in .env.local with development values

# 2. Install dependencies
bun install

# 3. Run development server
bun run dev

# 4. Deploy to Vercel (push to main branch)

# 5. After first successful deploy, run against production:
# (Set production env vars in Vercel first)

# Create database indexes
bun run db:indexes

# Seed admin user
bun run seed:admin

# Seed content from site-data.js
bun run seed:content

# Migrate external images to R2 (requires R2 credentials)
bun run migrate:images

# 6. Log in as admin and change password immediately
# Visit: https://yourdomain.com/admin
```

---

## 6. Post-Deploy Smoke Tests

- [ ] Register new alumni account → verify pending status
- [ ] Admin login → approve user
- [ ] Alumni login → access dashboard
- [ ] Upload profile photo → verify R2 upload
- [ ] Request life membership → admin approve
- [ ] Create news article → verify on `/news` and homepage
- [ ] Create event → verify on `/events` and homepage
- [ ] Hide nav item → verify hidden on public site
- [ ] Check `/sitemap.xml` and `/robots.txt`
- [ ] Test email delivery (registration, approval, life membership)
- [ ] Verify health endpoint: `GET /api/health`

---

## 7. Preview Deployments

For PR previews, use **separate resources**:
- Separate MongoDB database (or use `preview-` prefix)
- Separate R2 bucket (or use `preview/` folder prefix)
- Different SMTP credentials (or disable emails)

Set these in Vercel "Preview" environment variables.