import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter = null;
if (env.smtp.host && env.smtp.user) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
}

/**
 * Sends an email when SMTP is configured in .env.
 * Without SMTP (development) the email is printed in the server terminal instead.
 */
export async function sendEmail({ to, subject, text, html }) {
  if (!transporter) {
    if (!env.isTest) {
      console.log(`\n✉  [email not sent: SMTP not configured]\n   To: ${to}\n   Subject: ${subject}\n   ${text}\n`);
    }
    return { delivered: false };
  }
  await transporter.sendMail({ from: env.smtp.from, to, subject, text, html });
  return { delivered: true };
}

export function passwordResetEmail(name, url) {
  const text = `Hello ${name},\n\nWe received a request to reset your Shakeel'S Collections password.\nOpen this link within 15 minutes to choose a new one:\n${url}\n\nIf you didn't ask for this, you can ignore this email.`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border-top:3px solid #D4AF37;padding:24px">
      <h2 style="font-family:Georgia,serif;color:#0B0B0B">Shakeel'S Collections</h2>
      <p>Hello ${name},</p>
      <p>We received a request to reset your password. This link works for 15 minutes:</p>
      <p><a href="${url}" style="display:inline-block;background:#0B0B0B;color:#D4AF37;padding:12px 22px;text-decoration:none;border-radius:4px">Reset my password</a></p>
      <p style="color:#6b6b6b;font-size:13px">If you didn't ask for this, you can ignore this email.</p>
    </div>`;
  return { subject: "Reset your Shakeel'S Collections password", text, html };
}
