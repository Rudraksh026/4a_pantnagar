import { createTransport } from "nodemailer";
import { env } from "./env.js";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = env;

  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  transporter = createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT, 10),
    secure: parseInt(SMTP_PORT, 10) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
}

export async function sendMail({ to, subject, html }) {
  const transporter = getTransporter();
  const from = env.MAIL_FROM || env.SMTP_USER;

  if (!transporter || !from) {
    // Log email to console instead of sending
    console.log("[mailer] SMTP not configured. Email would be sent to:", to);
    console.log("[mailer] Subject:", subject);
    console.log("[mailer] HTML:", html);
    return { emailSent: false, reason: "SMTP not configured" };
  }

  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });
    return { emailSent: true };
  } catch (error) {
    console.error("[mailer] Failed to send email:", error);
    return { emailSent: false, reason: error.message };
  }
}