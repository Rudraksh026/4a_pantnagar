# Runbook - Operational Procedures

---

## 1. JWT Secret Rotation

### When to Rotate
- Suspected compromise
- Team member departure
- Scheduled rotation (every 90 days)

### Procedure
```bash
# 1. Generate new secret
openssl rand -base64 32

# 2. Update in Vercel (Production + Preview)
# Go to Vercel Dashboard → Settings → Environment Variables
# Update JWT_SECRET for both environments

# 3. Redeploy
# Vercel will auto-redeploy on env change, or trigger manually

# 4. Effect
# - All existing sessions invalidated (users must log in again)
# - No data loss
# - Admin users will be redirected to login
```

### Rollback
If issues occur, revert to previous secret and redeploy.

---

## 2. Admin Password Reset

### Via Database (if admin locked out)
```javascript
// Connect to MongoDB
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('new-secure-password', 12);

db.users.updateOne(
  { email: 'admin@yourdomain.com' },
  { $set: { passwordHash: hash } }
);
```

### Via Admin Panel (if another admin exists)
1. Login as other admin
2. Go to `/admin/users`
3. Edit admin user → change password

---

## 3. MongoDB Atlas Backup & Restore

### Backup (Automatic)
- Atlas continuous backups enabled by default on M10+
- Point-in-time recovery: last 24-48 hours
- Scheduled snapshots: daily/weekly/monthly

### Manual Backup
```bash
# Using mongodump (from Atlas CLI or local)
mongodump --uri="mongodb+srv://..." --out=./backup-$(date +%F)
```

### Restore Procedure
1. **Point-in-time** (preferred for recent issues):
   - Atlas UI → Clusters → Backup → "Restore"
   - Select timestamp → New cluster or existing
   - Update `MONGODB_URI` in Vercel

2. **From Snapshot**:
   - Atlas UI → Backup → Snapshots → "Restore"
   - Download or restore to new cluster

3. **Verify**:
   - Check data integrity
   - Run `bun run db:indexes`
   - Test critical paths

---

## 4. R2 CORS Origin Management

### Add New Origin (e.g., new preview domain)
```bash
# Via Cloudflare Dashboard
# R2 → Buckets → Settings → CORS Policy → Edit

# Or via Wrangler CLI
wrangler r2 bucket cors put <bucket-name> --rules='
[
  {"AllowedOrigins":["https://yourdomain.com","https://*.vercel.app"],"AllowedMethods":["GET","PUT","POST"],"AllowedHeaders":["*"],"MaxAgeSeconds":3600}
]'
```

### Verify CORS
```bash
curl -H "Origin: https://new-preview.vercel.app" \
     -H "Access-Control-Request-Method: PUT" \
     -X OPTIONS \
     https://<account>.r2.cloudflarestorage.com/<bucket>/test
# Should return 200 with Access-Control-Allow-Origin
```

---

## 5. Activity Log Analysis

### Access Logs
```bash
# Admin UI
/admin/activity

# API Export
GET /api/admin/activity/export?dateFrom=2025-01-01&dateTo=2025-01-31
```

### Key Actions to Monitor
| Action | Description | Alert Threshold |
|--------|-------------|-----------------|
| `login_failed` | Failed login attempts | >10/hour per IP |
| `alumni_approve` | User approvals | Audit trail |
| `membership_change` | Life membership grants | Review monthly |
| `settings_update` | Config changes | All logged |
| `content_delete` | News/event/page deletion | Review |

### Export for Compliance
```bash
# CSV export includes: Date, Admin, Action, Target, Details, IP, User Agent
# Retain for 7 years per policy
```

---

## 6. Email Delivery Troubleshooting

### Symptoms & Checks

| Symptom | Check |
|---------|-------|
| No emails sent | SMTP vars not set in Vercel (logs show "SMTP not configured") |
| Emails in spam | Verify SPF/DKIM/DMARC; check `MAIL_FROM` domain reputation |
| Some emails fail | Check Vercel function logs for nodemailer errors |
| Delayed delivery | SMTP provider queue; check provider dashboard |

### Test Email
```bash
# Via admin panel: create test user → triggers approval email
# Or via API:
curl -X POST https://yourdomain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"password123"}'
```

### Common Fixes
- **SendGrid**: Verify Single Sender or Domain Authentication
- **Mailgun**: Add domain, verify DNS, check sending limits
- **Postmark**: Verify domain, check bounce/suppression lists
- **AWS SES**: Request production access, verify identities

---

## 7. Upload Failure Troubleshooting

### Presign Errors
```bash
# Check browser console for:
# - 401: Session expired → re-login
# - 403: Folder not in ALLOWED_FOLDERS
# - 400: Invalid content-type or size > 5MB
# - 500: R2 credentials invalid
```

### Direct Upload (PUT to R2) Fails
| Error | Cause | Fix |
|-------|-------|-----|
| 403 Forbidden | CORS misconfigured | Add origin to R2 CORS policy |
| 400 Bad Request | Content-Type mismatch | Ensure client sends exact Content-Type from presign |
| 413 Payload Too Large | File > 5MB | Enforce 5MB client-side |
| Network Error | R2 endpoint wrong | Verify `R2_ENDPOINT` matches account ID |

### Debug Steps
1. Check `/api/upload/sign` response has `uploadUrl`, `fields`, `key`
2. Verify client PUTs to `uploadUrl` with `fields` + file
3. Check R2 bucket metrics in Cloudflare dashboard

---

## 8. Database Connection Issues

### Symptoms
- `GET /api/health` returns `db: false`
- API routes timeout
- "MongoServerSelectionError" in logs

### Checks
1. **Atlas Status**: cloud.mongodb.com → Clusters → Check green dot
2. **IP Whitelist**: Vercel IPs or 0.0.0.0/0
3. **Connection String**: Correct password, database name
4. **Pool Exhaustion**: Check `maxPoolSize` in `lib/db.js` (default 10)

### Fixes
```bash
# Restart Vercel deployment (clears connection cache)
# Vercel Dashboard → Deployments → "Redeploy"

# Or increase pool size in lib/db.js:
maxPoolSize: 20  # For high traffic
```

---

## 9. Performance Monitoring

### Key Metrics
- **API Latency**: Check Vercel Analytics → Functions
- **DB Query Time**: `dbLatencyMs` in `/api/health`
- **Build Time**: Vercel build logs
- **Core Web Vitals**: Vercel Speed Insights

### Slow Query Investigation
```javascript
// Enable Mongoose debug in development
mongoose.set('debug', true);

// Or check Atlas Performance Advisor
// Atlas → Performance → Query Profiler
```

---

## 10. Emergency Contacts

| Service | Support Channel |
|---------|-----------------|
| Vercel | Dashboard → Help → Priority Support |
| MongoDB Atlas | Atlas UI → Support → Create Ticket |
| Cloudflare R2 | Dashboard → Support → Enterprise/Standard |
| SMTP Provider | Provider-specific (SendGrid, Mailgun, etc.) |

---

## 11. Version Upgrade Checklist

### Next.js Major Version
- [ ] Read migration guide
- [ ] Update dependencies
- [ ] Run `bun run check` locally
- [ ] Test in preview deployment
- [ ] Deploy to production

### MongoDB Driver/Mongoose
- [ ] Check breaking changes
- [ ] Run `bun run db:indexes` after upgrade
- [ ] Verify all models work

### Node.js / Bun Version
- [ ] Update `packageManager` in package.json
- [ ] Test locally
- [ ] Update Vercel Node.js version in settings