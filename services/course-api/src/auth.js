import crypto from 'node:crypto';

const COOKIE_NAME = 'nnc_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSecret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || 'change-me-in-course-env';
}

function getAdminEmail() {
  return String(process.env.ADMIN_EMAIL || process.env.BOOKING_ADMIN_EMAIL || 'dungvs11102002@gmail.com').trim().toLowerCase();
}

function sign(payloadB64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('base64url');
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyCredentials(email, password) {
  const expectedPassword = String(process.env.ADMIN_PASSWORD || '');
  if (!expectedPassword) {
    return { ok: false, reason: 'ADMIN_PASSWORD chưa được cấu hình trên Vostro (/etc/nnc-fde-hub/course.env).' };
  }
  const normalizedEmail = String(email || getAdminEmail()).trim().toLowerCase();
  if (normalizedEmail !== getAdminEmail()) {
    return { ok: false, reason: 'Email quản trị không khớp.' };
  }
  if (!safeEqual(String(password || ''), expectedPassword)) {
    return { ok: false, reason: 'Mật khẩu quản trị không đúng.' };
  }
  return { ok: true, email: normalizedEmail };
}

export function createSessionToken(email) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function parseCookies(header = '') {
  const result = {};
  for (const part of String(header).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function readSession(req) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  if (!safeEqual(sig, sign(payloadB64))) return null;
  try {
    const data = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!data?.email || !data?.exp || Date.now() > data.exp) return null;
    return { email: data.email };
  } catch {
    return null;
  }
}

export function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

export function requireAdmin(req, res, next) {
  const session = readSession(req);
  if (!session) {
    return res.status(401).json({ ok: false, message: 'Vui lòng đăng nhập quản trị viên.' });
  }
  req.adminUser = session;
  return next();
}
