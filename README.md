# 4A Pantnagar Alumni Association

A modern alumni management platform built with Next.js 15, MongoDB, and Cloudflare R2.

## Features

### Public Site
- Dynamic homepage with database-driven sections (Hero, Leadership, University, Resources, Featured Alumni, Gallery)
- News & Events with detail pages
- Video gallery with YouTube embeds
- SEO optimized: sitemap.xml, robots.txt, JSON-LD Organization schema
- Responsive design (mobile, tablet, desktop)

### Alumni Portal (`/dashboard`)
- Profile management (photo, bio, contact info, social links)
- Member directory with search/filter (batch, branch, life members)
- Life membership requests with admin approval workflow
- Password change with rate limiting
- Membership status tracking

### Admin CMS (`/admin`)
- **Members**: Approve/reject registrations, manage life membership
- **News/Events/Pages**: Full CRUD with rich text (Tiptap), publishing workflow
- **Gallery**: Albums with drag-drop image reordering
- **Videos**: YouTube video management with ordering
- **Navigation**: Hierarchical menus with visibility controls
- **Banners**: Homepage carousel management
- **Leadership**: Database-driven leadership sections (groups: Core Team, Chapter Heads, etc.)
- **Resources**: Categorized resource links (Documents, Links, Forms, etc.)
- **Featured Alumni**: Testimonials with LinkedIn links
- **Settings**: Site identity, contact info, socials, university block
- **Statistics**: Dashboard metrics
- **Activity Log**: Full audit trail with CSV export
- **Users**: Admin user management

### Security
- JWT-based auth (httpOnly, SameSite=Lax, Secure cookies)
- Role-based access control (admin/alumni)
- MongoDB-backed rate limiting with lockout
- Login hardening: constant-time comparison, 5-attempt lockout
- Input validation (Zod) + MongoDB operator injection protection
- HTML sanitization (sanitize-html) on all rich text
- CSV formula injection protection
- Security headers (CSP, HSTS, X-Frame-Options, etc.)
- Presigned R2 uploads with folder whitelist

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Runtime | Bun / Node.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (jose) + bcryptjs |
| Storage | Cloudflare R2 (S3-compatible) |
| Email | Nodemailer (SMTP) |
| Rich Text | Tiptap |
| Validation | Zod v4 |
| Sanitization | sanitize-html |
| Testing | Vitest + Playwright |
| Linting | ESLint 9 |
| Deployment | Vercel + MongoDB Atlas + Cloudflare R2 |

---

## Project Structure

```
pantnagar4a/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── admin/                # Admin-only endpoints
│   │   ├── alumni/               # Alumni endpoints
│   │   ├── auth/                 # Auth endpoints
│   │   ├── upload/               # R2 presign
│   │   └── health/               # Health check
│   ├── admin/                    # Admin panel pages
│   ├── dashboard/                # Alumni dashboard pages
│   ├── components/               # React components
│   │   ├── admin/                # Admin-specific components
│   │   ├── dashboard/            # Dashboard components
│   │   ├── layout/               # Layout components
│   │   ├── sections/             # Homepage sections
│   │   └── shared/               # Shared components
│   ├── [slug]/                   # Dynamic pages (CMS)
│   ├── news/                     # News pages
│   ├── events/                   # Event pages
│   ├── gallery/                  # Gallery pages
│   ├── videos/                   # Video pages
│   ├── layout.jsx                # Root layout
│   ├── page.jsx                  # Homepage
│   ├── loading.jsx               # Loading UI
│   ├── error.jsx                 # Error boundary
│   ├── not-found.jsx             # 404 page
│   ├── sitemap.js                # Dynamic sitemap
│   └── robots.js                 # Robots.txt
├── lib/                          # Shared utilities
│   ├── auth.js                   # JWT/session helpers
│   ├── api.js                    # API response helpers
│   ├── content.js                # Cached content fetchers
│   ├── db.js                     # MongoDB connection
│   ├── emailTemplates.js         # Email templates (escaped)
│   ├── mailer.js                 # Nodemailer wrapper
│   ├── media.js                  # R2 URL helpers
│   ├── rateLimit.js              # MongoDB-backed rate limiter
│   ├── r2.js                     # R2 presigned URLs
│   ├── validation.js             # Input sanitization
│   ├── activity.js               # Activity logging
│   └── env.js                    # Environment validation
├── models/                       # Mongoose models
│   ├── User.js                   # Alumni + Admin
│   ├── News.js, Event.js, Page.js
│   ├── Album.js, Video.js
│   ├── Banner.js, Nav.js
│   ├── Leader.js, Resource.js, FeaturedAlumni.js
│   ├── Settings.js               # Site settings + university
│   ├── ActivityLog.js
│   ├── RateLimit.js              # Rate limit tracking
│   └── index.js                  # Barrel exports
├── scripts/                      # Utility scripts
│   ├── seed-admin.js             # Create admin user
│   ├── seed-content.js           # Migrate site-data.js → DB
│   ├── migrate-images.js         # Download external images → R2
│   └── ensure-indexes.js         # Create DB indexes
├── tests/                        # Test files
│   ├── setup.js                  # Test DB setup
│   ├── validation.test.js        # Validation utils
│   ├── rateLimit.test.js         # Rate limiter
│   ├── csv.test.js               # CSV escaping
│   ├── utils.test.js             # Slug, YouTube, completeness
│   ├── schemas.test.js           # Zod schemas
│   └── e2e/                      # Playwright tests
├── docs/                         # Documentation
│   ├── AUDIT.md                  # Security audit log
│   ├── DEPLOY.md                 # Deployment guide
│   └── RUNBOOK.md                # Operational procedures
├── middleware.js                 # Auth middleware
├── next.config.js                # Next.js config + security headers
├── package.json
├── vitest.config.js
├── playwright.config.js
├── .env.example                  # Environment template
└── README.md
```

---

## Local Development

### Prerequisites
- Bun v1.1+ (or Node.js 20+)
- MongoDB (local or Atlas)
- Cloudflare R2 account (for uploads)

### Setup

```bash
# 1. Clone and install
git clone <repository>
cd pantnagar4a
bun install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your values

# 3. Start MongoDB (if local)
# mongod --dbpath ./data

# 4. Run database indexes
bun run db:indexes

# 5. Seed admin user
bun run seed:admin

# 6. Seed content (optional)
bun run seed:content

# 7. Start development server
bun run dev
```

Open http://localhost:3000

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | ≥32 chars (`openssl rand -base64 32`) |
| `ADMIN_EMAIL` | ✅ | Admin login email |
| `ADMIN_PASSWORD` | ✅ | Admin password (min 8 chars) |
| `R2_ACCOUNT_ID` | ✅ | Cloudflare R2 account ID |
| `R2_ACCESS_KEY_ID` | ✅ | R2 API token access key |
| `R2_SECRET_ACCESS_KEY` | ✅ | R2 API token secret |
| `R2_BUCKET` | ✅ | R2 bucket name |
| `R2_PUBLIC_URL` | ✅ | Public bucket URL (custom domain or `pub-xxx.r2.dev`) |
| `R2_ENDPOINT` | ✅ | S3 API endpoint (`https://<account>.r2.cloudflarestorage.com`) |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Site URL (e.g., `http://localhost:3000`) |
| `SMTP_HOST` | ❌ | SMTP server |
| `SMTP_PORT` | ❌ | SMTP port (587) |
| `SMTP_USER` | ❌ | SMTP username |
| `SMTP_PASS` | ❌ | SMTP password |
| `MAIL_FROM` | ❌ | From address for emails |

### R2 CORS Configuration

For browser uploads, configure CORS on your R2 bucket:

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

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server |
| `bun run build` | Production build |
| `bun run start` | Start production server |
| `bun run lint` | Run ESLint |
| `bun run test` | Run unit tests (Vitest) |
| `bun run test:watch` | Run tests in watch mode |
| `bun run test:e2e` | Run E2E tests (Playwright) |
| `bun run test:e2e:headed` | Run E2E tests with browser UI |
| `bun run check` | Run lint + tests + build |
| `bun run seed:admin` | Create initial admin user |
| `bun run seed:content` | Migrate static content to database |
| `bun run migrate:images` | Download external images to R2 |
| `bun run db:indexes` | Ensure MongoDB indexes exist |

---

## API Overview

### Authentication
```
POST   /api/auth/register      # Alumni registration
POST   /api/auth/login         # Login (alumni/admin)
POST   /api/auth/logout        # Logout
GET    /api/auth/me            # Current session
```

### Alumni (requires alumni session)
```
GET    /api/alumni/profile           # Get profile
PATCH  /api/alumni/profile           # Update profile
POST   /api/alumni/change-password   # Change password
GET    /api/alumni/life-request      # Get life membership status
POST   /api/alumni/life-request      # Request life membership
GET    /api/alumni/members           # Directory (approved only)
GET    /api/alumni/members/:id       # Member detail
```

### Admin (requires admin session)
```
# Members
GET    /api/admin/alumni              # List with filters
PATCH  /api/admin/alumni/:id          # Update profile
POST   /api/admin/alumni/:id/approve  # Approve registration
POST   /api/admin/alumni/:id/reject   # Reject registration
POST   /api/admin/alumni/:id/membership  # Change membership
POST   /api/admin/alumni/bulk         # Bulk actions
GET    /api/admin/alumni/export       # CSV export

# Content (News, Events, Pages, Albums, Videos, Banners, Nav)
GET    /api/admin/<resource>          # List
POST   /api/admin/<resource>          # Create
GET    /api/admin/<resource>/:id      # Get one
PATCH  /api/admin/<resource>/:id      # Update
DELETE /api/admin/<resource>/:id      # Delete
POST   /api/admin/<resource>/reorder  # Reorder (where applicable)

# Leadership, Resources, Featured Alumni
GET    /api/admin/leaders             # List
POST   /api/admin/leaders             # Create
... (full CRUD)

# Settings
GET    /api/admin/settings            # Get settings
PUT    /api/admin/settings            # Update settings (incl. university)

# Activity
GET    /api/admin/activity            # Activity log
GET    /api/admin/activity/export     # CSV export

# Statistics
GET    /api/admin/statistics          # Dashboard metrics

# Upload
POST   /api/upload/sign               # Presigned R2 upload URL
```

### Public
```
GET    /api/news                      # Published news
GET    /api/news/:id                  # News detail
GET    /api/events                    # Published events
GET    /api/events/:id                # Event detail
GET    /api/gallery                   # Published albums
GET    /api/videos                    # Published videos
GET    /api/health                    # Health check
```

---

## Deployment

See [DEPLOY.md](docs/DEPLOY.md) for complete deployment guide covering:
- MongoDB Atlas setup
- Cloudflare R2 configuration
- SMTP provider setup
- Vercel deployment
- First-deploy steps
- Post-deploy smoke tests

---

## Operations

See [RUNBOOK.md](docs/RUNBOOK.md) for operational procedures:
- JWT secret rotation
- Admin password reset
- MongoDB backup/restore
- R2 CORS management
- Activity log analysis
- Email troubleshooting
- Upload failure debugging
- Database connection issues
- Performance monitoring

---

## Security Audit

See [AUDIT.md](docs/AUDIT.md) for security audit findings and remediation status.

---

## Testing

### Unit Tests (Vitest)
```bash
bun run test
```
Tests cover:
- Validation utilities (MongoDB injection, regex escape, CSV escaping)
- Rate limiter (MongoDB-backed with lockout)
- Zod schemas (register, login, profile, life request)
- Utility functions (slug, YouTube parsing, completeness)

### E2E Tests (Playwright)
```bash
bun run test:e2e
```
Tests cover:
- Authentication flows (register, login, admin approval)
- Admin panel CRUD operations
- Public page rendering
- Responsive design (375px, 768px, 1280px)
- Accessibility (axe-core, no serious/critical violations)
- Keyboard navigation

### Accessibility
```bash
# Runs as part of E2E tests
# Audits: Homepage, News, Events, Login, Admin Dashboard, Alumni Dashboard
```

---

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Run `bun run check` (lint + tests + build)
4. Commit changes (`git commit -m 'Add amazing feature'`)
5. Push to branch (`git push origin feature/amazing-feature`)
6. Open Pull Request

---

## License

Private project for 4A Pantnagar Alumni Association.

---

## Links

- [Deployment Guide](docs/DEPLOY.md)
- [Runbook](docs/RUNBOOK.md)
- [Security Audit](docs/AUDIT.md)
- [Health Check](http://localhost:3000/api/health)