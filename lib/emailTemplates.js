import { env } from "./env.js";

const siteUrl = env.NEXT_PUBLIC_SITE_URL;

const baseStyles = `
  body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5; }
  .email-wrapper { padding: 40px 20px; }
  .email-container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
  .email-header { background: linear-gradient(135deg, #1e3a5f 0%, #2d5a8a 100%); padding: 32px; text-align: center; }
  .email-header h1 { margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; }
  .email-body { padding: 32px; color: #1f2937; line-height: 1.6; }
  .email-body h2 { margin: 0 0 16px; font-size: 20px; font-weight: 600; color: #111827; }
  .email-body p { margin: 0 0 16px; font-size: 15px; }
  .email-body a { color: #2563eb; text-decoration: none; }
  .email-body a:hover { text-decoration: underline; }
  .btn { display: inline-block; background: #2563eb; color: #ffffff !important; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 15px; text-decoration: none; margin: 16px 0; }
  .btn:hover { background: #1d4ed8; text-decoration: none; }
  .divider { border-top: 1px solid #e5e7eb; margin: 24px 0; }
  .email-footer { background: #f9fafb; padding: 24px 32px; text-align: center; border-top: 1px solid #e5e7eb; }
  .email-footer p { margin: 0; font-size: 13px; color: #6b7280; }
  .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-top: 8px; }
`;

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function approvedTemplate({ name, isLifeMember }) {
  const safeName = escapeHtml(name);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Registration Approved</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>🎓 Welcome to 4A Pantnagar!</h1>
      </div>
      <div class="email-body">
        <h2>Hi ${safeName},</h2>
        <p>Great news! Your alumni registration has been <strong>approved</strong>. You now have full access to the 4A Pantnagar alumni portal.</p>
        <p>You can log in and start connecting with fellow alumni, access exclusive resources, and stay updated on events and news.</p>
        <a href="${siteUrl}/dashboard" class="btn">Go to Dashboard</a>
        ${isLifeMember ? '<span class="badge">🎖️ Life Member Status Active</span>' : ''}
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">If you have any questions, feel free to reach out to the admin team.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}

export function rejectedTemplate({ name, reason }) {
  const safeName = escapeHtml(name);
  const safeReason = escapeHtml(reason);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Registration Update</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>Registration Update</h1>
      </div>
      <div class="email-body">
        <h2>Hi ${safeName},</h2>
        <p>Thank you for your interest in joining the 4A Pantnagar alumni community. After careful review, we regret to inform you that your registration has not been approved at this time.</p>
        ${reason ? `
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <p style="margin: 0; font-size: 14px;"><strong>Reason:</strong> ${safeReason}</p>
        </div>
        ` : ''}
        <p>If you believe this was an error or would like to discuss further, please contact the admin team.</p>
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">You may re-apply in the future if your circumstances change.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}

export function lifeMemberGrantedTemplate({ name }) {
  const safeName = escapeHtml(name);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Life Member Status Granted</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>🎖️ Life Member Status Granted</h1>
      </div>
      <div class="email-body">
        <h2>Congratulations, ${safeName}!</h2>
        <p>You have been upgraded to <strong>Life Member</strong> status in the 4A Pantnagar Alumni Association.</p>
        <p>As a Life Member, you enjoy lifetime access to all alumni benefits, events, and resources without any annual renewal.</p>
        <a href="${siteUrl}/dashboard" class="btn">View Dashboard</a>
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">Thank you for your continued support and commitment to the alumni community.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}

export function lifeRequestApprovedTemplate({ name, lifeMemberId }) {
  const safeName = escapeHtml(name);
  const safeLifeMemberId = escapeHtml(lifeMemberId);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Life Membership Approved</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>🎖️ Life Membership Approved</h1>
      </div>
      <div class="email-body">
        <h2>Congratulations, ${safeName}!</h2>
        <p>Your life membership request has been <strong>approved</strong>. You are now a Life Member of the 4A Pantnagar Alumni Association.</p>
        <p><strong>Your Life Member ID:</strong> ${safeLifeMemberId}</p>
        <p>As a Life Member, you enjoy lifetime access to all alumni benefits, events, and resources without any annual renewal.</p>
        <a href="${siteUrl}/dashboard" class="btn">View Dashboard</a>
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">Thank you for your continued support and commitment to the alumni community.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}

export function lifeRequestRejectedTemplate({ name, reason }) {
  const safeName = escapeHtml(name);
  const safeReason = escapeHtml(reason);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Life Membership Request Update</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>Life Membership Request Update</h1>
      </div>
      <div class="email-body">
        <h2>Hi ${safeName},</h2>
        <p>Thank you for your interest in becoming a Life Member of the 4A Pantnagar Alumni Association. After careful review, we regret to inform you that your life membership request has not been approved at this time.</p>
        ${reason ? `
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <p style="margin: 0; font-size: 14px;"><strong>Reason:</strong> ${safeReason}</p>
        </div>
        ` : ''}
        <p>You may submit a new request at any time through your dashboard.</p>
        <a href="${siteUrl}/dashboard/life-membership" class="btn">Apply Again</a>
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">If you have any questions, please contact the admin team.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}

export function lifeRequestSubmittedTemplate({ name }) {
  const safeName = escapeHtml(name);
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Life Membership Request Received</title></head>
<body>
  <div class="email-wrapper">
    <div class="email-container">
      <div class="email-header">
        <h1>Life Membership Request Received</h1>
      </div>
      <div class="email-body">
        <h2>Hi ${safeName},</h2>
        <p>We have received your life membership request. It is now <strong>awaiting admin review</strong>.</p>
        <p>You will be notified via email once a decision has been made. You can also check the status in your dashboard.</p>
        <a href="${siteUrl}/dashboard/life-membership" class="btn">View Request Status</a>
        <div class="divider"></div>
        <p style="font-size: 14px; color: #6b7280;">Thank you for your interest in becoming a Life Member.</p>
      </div>
      <div class="email-footer">
        <p>© ${new Date().getFullYear()} 4A Pantnagar Alumni Association. All rights reserved.</p>
      </div>
    </div>
  </div>
  <style>${baseStyles}</style>
</body>
</html>
  `.trim();
}