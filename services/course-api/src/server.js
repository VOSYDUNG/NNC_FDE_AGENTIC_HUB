import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { bookingSchema, normalizePhone, salesLeadSchema } from './validation.js';
import { createIcs, createMailer, escapeHtml } from './email.js';
import { sendTelegram } from './telegram.js';
import {
  createBooking,
  createSalesLead,
  listBookings,
  listSalesLeads,
  updateBooking,
  updateSalesLead
} from './store.js';
import {
  clearSessionCookie,
  createSessionToken,
  readSession,
  requireAdmin,
  setSessionCookie,
  verifyCredentials
} from './auth.js';
import { getCachedM6Telemetry } from './m6Telemetry.js';

const app = express();
const port = Number(process.env.PORT || 3100);
const host = String(process.env.HOST || '127.0.0.1');
const publicWebUrl = String(process.env.PUBLIC_WEB_URL || 'https://dungaios.duckdns.org').replace(/\/$/, '');
const extraOrigins = String(process.env.EXTRA_ALLOWED_ORIGINS || '')
  .split(',')
  .map((item) => item.trim().replace(/\/$/, ''))
  .filter(Boolean);
const allowedOrigins = new Set([
  publicWebUrl,
  ...extraOrigins,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

const hasSmtp = Boolean(process.env.SMTP_USER && process.env.SMTP_PASSWORD);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin không được phép.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use(express.json({ limit: '32kb' }));

const publicSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'nnc-fde-course-api',
    storage: 'vostro-local-json',
    smtpConfigured: hasSmtp,
    time: new Date().toISOString()
  });
});

// --- M6 FDE Factory Live Telemetry (read-only, sanitized, 3s cache) ---
app.get('/api/m6/telemetry', (_req, res) => {
  res.json(getCachedM6Telemetry());
});

// --- Auth endpoints (Admin / CRM) ---
app.get('/api/auth/me', (req, res) => {
  const session = readSession(req);
  if (!session) return res.json({ authenticated: false });
  return res.json({ authenticated: true, email: session.email });
});

app.post('/api/auth/login', publicSubmitLimiter, (req, res) => {
  const { email, password } = req.body || {};
  const check = verifyCredentials(email, password);
  if (!check.ok) {
    return res.status(401).json({ ok: false, message: check.reason });
  }
  const token = createSessionToken(check.email);
  setSessionCookie(res, token);
  return res.json({ ok: true, email: check.email });
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

// --- Admin Bookings & CRM Leads ---
app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  res.json({ ok: true, items: listBookings(100) });
});

app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { status, decisionReason } = req.body || {};
  if (!['approved', 'rejected', 'reschedule_required', 'pending'].includes(status)) {
    return res.status(400).json({ ok: false, message: 'Trạng thái không hợp lệ.' });
  }
  const updated = updateBooking(req.params.id, {
    status,
    decisionReason: String(decisionReason || '').slice(0, 500),
    decidedBy: req.adminUser.email,
    decidedAt: new Date().toISOString()
  });
  if (!updated) return res.status(404).json({ ok: false, message: 'Không tìm thấy yêu cầu.' });
  return res.json({ ok: true, item: updated });
});

app.get('/api/admin/leads', requireAdmin, (_req, res) => {
  res.json({ ok: true, items: listSalesLeads(200) });
});

app.patch('/api/admin/leads/:id', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!['new', 'contacted', 'qualified', 'closed'].includes(status)) {
    return res.status(400).json({ ok: false, message: 'Trạng thái khách hàng không hợp lệ.' });
  }
  const updated = updateSalesLead(req.params.id, {
    status,
    updatedBy: req.adminUser.email
  });
  if (!updated) return res.status(404).json({ ok: false, message: 'Không tìm thấy khách hàng.' });
  return res.json({ ok: true, item: updated });
});

// --- Public Bai 13 Sales Lead Form ---
app.post(['/api/bai13/white-lotus-order', '/api/bai13/submit'], publicSubmitLimiter, async (req, res) => {
  const parsed = salesLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).send(renderError('Thông tin đăng ký chưa hợp lệ.', parsed.error.issues[0]?.message));
  }

  const data = parsed.data;
  const fullName = data.ho_ten;
  const phone = normalizePhone(data.dien_thoai);
  const campaignSlug = data.campaign_slug || 'nnc-fde-agentic-hub';

  const lead = createSalesLead({
    campaignSlug,
    productName: 'NNC FDE Agentic Hub',
    fullName,
    email: data.email,
    phone,
    source: data.source || 'abs-bai13',
    status: 'new',
    emailStatus: hasSmtp ? 'pending' : 'not_configured',
    schemaVersion: 2
  });

  if (hasSmtp) {
    try {
      const mailer = createMailer();
      const safeName = escapeHtml(fullName);
      const subject = `Xác nhận đăng ký chương trình NNC FDE Agentic Hub — ${fullName}`;
      await mailer.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: data.email,
        replyTo: process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER,
        subject,
        text: `Xin chào ${fullName},\n\nCảm ơn ${fullName} đã đăng ký chương trình NNC FDE Agentic Hub. NNC đã ghi nhận thông tin.\n\nMã yêu cầu: ${lead.id}\n\nTrân trọng,\nNNC`,
        html: `<p>Xin chào <strong>${safeName}</strong>,</p><p>Cảm ơn <strong>${safeName}</strong> đã đăng ký chương trình NNC FDE Agentic Hub. NNC đã ghi nhận thông tin.</p><p>Mã yêu cầu: <code>${lead.id}</code></p><p>Trân trọng,<br>NNC</p>`
      });
      updateSalesLead(lead.id, { emailStatus: 'sent', emailSentAt: new Date().toISOString() });
    } catch (error) {
      updateSalesLead(lead.id, { emailStatus: 'failed', emailError: String(error?.message || error).slice(0, 300) });
    }
  }

  try {
    await sendTelegram(`🧾 Đăng ký mới (/mua)\nMã: ${lead.id}\nKhách: ${fullName}\nSĐT: ${phone}\nEmail: ${data.email}`);
  } catch {
    // Non-blocking notification
  }

  return res.redirect(303, `${publicWebUrl}/mua-thanh-cong.html?lead=${encodeURIComponent(lead.id)}`);
});

// --- Public Bai 12 Booking Form ---
app.post('/api/bai12/booking', publicSubmitLimiter, async (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, message: parsed.error.issues[0]?.message || 'Booking chưa hợp lệ.' });
  }

  const data = parsed.data;
  const duration = Number(req.body.durationMinutes || 30);
  const record = createBooking({
    ...data,
    status: 'pending',
    source: 'vostro-api',
    emailStatus: hasSmtp ? 'pending' : 'not_configured',
    telegramStatus: 'pending',
    schemaVersion: 3
  });

  let emailSent = false;
  if (hasSmtp) {
    try {
      const ics = createIcs({
        uid: `${record.id}@nnc-fde-hub`,
        title: `${data.meetingType} — ${data.projectName}`,
        description: `${data.objective}\n\nĐầu ra mong muốn: ${data.expectedOutput}`,
        startLocal: data.proposedTime1,
        durationMinutes: Number.isFinite(duration) ? Math.min(Math.max(duration, 15), 180) : 30,
        organizerEmail: process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER
      });
      const mailer = createMailer();
      const adminEmail = process.env.BOOKING_ADMIN_EMAIL || process.env.SMTP_USER;
      const subject = `Xác nhận đề nghị họp — ${data.projectName}`;
      const mail = {
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        subject,
        text: `Đã ghi nhận đề nghị họp của ${data.requesterName}.\nMã: ${record.id}\nLoại: ${data.meetingType}\nThời gian đề xuất đầu tiên: ${data.proposedTime1}\nMục tiêu: ${data.objective}`,
        attachments: [{ filename: 'meeting.ics', content: ics, contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }]
      };
      await mailer.sendMail({ ...mail, to: data.requesterEmail });
      if (adminEmail && adminEmail !== data.requesterEmail) await mailer.sendMail({ ...mail, to: adminEmail });
      updateBooking(record.id, { emailStatus: 'sent', emailSentAt: new Date().toISOString() });
      emailSent = true;
    } catch (error) {
      updateBooking(record.id, { emailStatus: 'failed', emailError: String(error?.message || error).slice(0, 300) });
    }
  }

  try {
    const telegramResult = await sendTelegram(`📅 Đề nghị họp mới\nMã: ${record.id}\nNgười gửi: ${data.requesterName} (${data.requesterEmail})\nChủ đề: ${data.projectName}\nThời gian 1: ${data.proposedTime1}`);
    updateBooking(record.id, { telegramStatus: telegramResult.skipped ? 'not_configured' : 'sent' });
  } catch (error) {
    updateBooking(record.id, { telegramStatus: 'failed', telegramError: String(error?.message || error).slice(0, 300) });
  }

  return res.status(201).json({ ok: true, id: record.id, status: 'pending', emailSent });
});

app.use((error, _req, res, _next) => {
  console.error('[course-api]', error?.message || error);
  res.status(500).json({ ok: false, message: 'Lỗi hệ thống. Kiểm tra log trên Vostro.' });
});

app.listen(port, host, () => {
  console.log(`course-api (Vostro self-hosted) listening on ${host}:${port}`);
});

function renderError(title, detail = '') {
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><body style="font-family:system-ui;padding:40px;max-width:760px;margin:auto"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(detail)}</p><p><a href="${publicWebUrl}/mua">Quay lại trang đăng ký</a></p></body></html>`;
}
