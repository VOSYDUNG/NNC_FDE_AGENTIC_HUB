import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from './firebase.js';
import { bookingSchema, normalizePhone, salesLeadSchema } from './validation.js';
import { createIcs, createMailer, escapeHtml } from './email.js';
import { sendTelegram } from './telegram.js';

const app = express();
const port = Number(process.env.PORT || 8080);
const publicWebUrl = String(process.env.PUBLIC_WEB_URL || 'https://nnc-fde-hub-v1.web.app').replace(/\/$/, '');
const allowedOrigins = new Set([
  publicWebUrl,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin không được phép.'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(express.json({ limit: '32kb' }));
app.use(rateLimit({ windowMs: 60 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'nnc-fde-course-api', lessons: [12, 13], time: new Date().toISOString() });
});

app.post(['/api/bai13/white-lotus-order', '/api/bai13/submit'], async (req, res) => {
  const parsed = salesLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).send(renderError('Thông tin đăng ký chưa hợp lệ.', parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  const db = getAdminDb();
  const leadRef = db.collection('salesLeads').doc();
  const fullName = data.ho_ten;
  const phone = normalizePhone(data.dien_thoai);
  const campaignSlug = data.campaign_slug || 'nnc-fde-agentic-hub';

  await leadRef.set({
    campaignSlug,
    productName: 'NNC FDE Agentic Hub',
    fullName,
    email: data.email,
    phone,
    source: data.source || 'abs-bai13',
    status: 'new',
    emailStatus: 'pending',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    schemaVersion: 1
  });

  try {
    const mailer = createMailer();
    const safeName = escapeHtml(fullName);
    const subject = `Xác nhận đăng ký chương trình NNC FDE Agentic Hub — ${fullName}`;
    await mailer.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: data.email,
      replyTo: process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER,
      subject,
      text: `Xin chào ${fullName},\n\nCảm ơn ${fullName} đã đăng ký chương trình NNC FDE Agentic Hub. NNC đã ghi nhận thông tin.\n\nMã yêu cầu: ${leadRef.id}\n\nTrân trọng,\nNNC`,
      html: `<p>Xin chào <strong>${safeName}</strong>,</p><p>Cảm ơn <strong>${safeName}</strong> đã đăng ký chương trình NNC FDE Agentic Hub. NNC đã ghi nhận thông tin.</p><p>Mã yêu cầu: <code>${leadRef.id}</code></p><p>Trân trọng,<br>NNC</p>`
    });
    await leadRef.update({ emailStatus: 'sent', emailSentAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  } catch (error) {
    await leadRef.update({ emailStatus: 'failed', emailError: String(error?.message || error).slice(0, 300), updatedAt: FieldValue.serverTimestamp() });
    return res.status(502).send(renderError('Đã ghi nhận đăng ký nhưng chưa gửi được email xác nhận.', 'Kiểm tra cấu hình SMTP rồi thử lại.'));
  }

  return res.redirect(303, `${publicWebUrl}/mua-thanh-cong.html?lead=${encodeURIComponent(leadRef.id)}`);
});

app.post('/api/bai12/booking', async (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, message: parsed.error.issues[0]?.message || 'Booking chưa hợp lệ.' });
  }

  const data = parsed.data;
  const db = getAdminDb();
  const ref = db.collection('bookings').doc();
  const duration = Number(req.body.durationMinutes || 30);
  const ics = createIcs({
    uid: `${ref.id}@nnc-fde-hub`,
    title: `${data.meetingType} — ${data.projectName}`,
    description: `${data.objective}\n\nĐầu ra mong muốn: ${data.expectedOutput}`,
    startLocal: data.proposedTime1,
    durationMinutes: Number.isFinite(duration) ? Math.min(Math.max(duration, 15), 180) : 30,
    organizerEmail: process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER
  });

  await ref.set({
    ...data,
    requesterUid: '',
    status: 'pending',
    source: 'bai12-docker-api',
    emailStatus: 'pending',
    telegramStatus: 'pending',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    schemaVersion: 2
  });

  try {
    const mailer = createMailer();
    const adminEmail = process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER;
    const subject = `Xác nhận đề nghị họp — ${data.projectName}`;
    const mail = {
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      subject,
      text: `Đã ghi nhận đề nghị họp của ${data.requesterName}.\nMã: ${ref.id}\nLoại: ${data.meetingType}\nThời gian đề xuất đầu tiên: ${data.proposedTime1}\nMục tiêu: ${data.objective}`,
      attachments: [{ filename: 'meeting.ics', content: ics, contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }]
    };
    await mailer.sendMail({ ...mail, to: data.requesterEmail });
    if (adminEmail && adminEmail !== data.requesterEmail) await mailer.sendMail({ ...mail, to: adminEmail });
    await ref.update({ emailStatus: 'sent', emailSentAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  } catch (error) {
    await ref.update({ emailStatus: 'failed', emailError: String(error?.message || error).slice(0, 300), updatedAt: FieldValue.serverTimestamp() });
    return res.status(502).json({ ok: false, id: ref.id, message: 'Đã lưu booking nhưng gửi email thất bại.' });
  }

  try {
    const telegramResult = await sendTelegram(`📅 Đề nghị họp mới\nMã: ${ref.id}\nNgười gửi: ${data.requesterName}\nChủ đề: ${data.projectName}\nThời gian 1: ${data.proposedTime1}`);
    await ref.update({ telegramStatus: telegramResult.skipped ? 'not_configured' : 'sent', updatedAt: FieldValue.serverTimestamp() });
  } catch (error) {
    await ref.update({ telegramStatus: 'failed', telegramError: String(error?.message || error).slice(0, 300), updatedAt: FieldValue.serverTimestamp() });
  }

  return res.status(201).json({ ok: true, id: ref.id, status: 'pending', emailSent: true });
});

app.use((error, _req, res, _next) => {
  console.error('[course-api]', error?.message || error);
  res.status(500).json({ ok: false, message: 'Lỗi hệ thống. Kiểm tra log local.' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`course-api listening on :${port}`);
});

function renderError(title, detail = '') {
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><body style="font-family:system-ui;padding:40px;max-width:760px;margin:auto"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(detail)}</p><p><a href="${publicWebUrl}/mua">Quay lại trang đăng ký</a></p></body></html>`;
}
