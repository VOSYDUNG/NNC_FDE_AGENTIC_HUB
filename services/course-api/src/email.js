import nodemailer from 'nodemailer';

function bool(value, fallback = false) {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === 'true';
}

export function createMailer(env = process.env) {
  const port = Number(env.SMTP_PORT || 465);
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
    throw new Error('Thiếu SMTP_HOST, SMTP_USER hoặc SMTP_PASSWORD.');
  }
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: bool(env.SMTP_SECURE, port === 465),
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000
  });
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createIcs({ uid, title, description, startLocal, durationMinutes = 30, organizerEmail }) {
  const start = new Date(startLocal);
  if (Number.isNaN(start.getTime())) throw new Error('Thời gian booking không hợp lệ.');
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const format = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const clean = (text) => String(text ?? '').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NNC FDE Agentic Hub//ABS BAI12//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${clean(uid)}`,
    `DTSTAMP:${format(new Date())}`,
    `DTSTART:${format(start)}`,
    `DTEND:${format(end)}`,
    `SUMMARY:${clean(title)}`,
    `DESCRIPTION:${clean(description)}`,
    organizerEmail ? `ORGANIZER:MAILTO:${clean(organizerEmail)}` : '',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean).join('\r\n');
}
