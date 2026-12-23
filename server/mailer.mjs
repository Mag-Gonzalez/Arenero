import nodemailer from 'nodemailer';

let transporter = null;

export function isConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_FROM);
}

export function getTransporter() {
  if (!isConfigured()) return null;
  if (transporter) return transporter;
  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
      : undefined,
  });
  return transporter;
}

export async function sendDepartureMail({ to, subject, html, text }) {
  const tx = getTransporter();
  if (!tx) {
    throw new Error('SMTP no configurado. Revisa las variables de entorno del servidor.');
  }
  const from = process.env.SMTP_FROM;
  const info = await tx.sendMail({ from, to, subject, html, text });
  return { messageId: info.messageId };
}
