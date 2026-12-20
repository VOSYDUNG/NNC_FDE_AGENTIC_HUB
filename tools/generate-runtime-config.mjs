import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const input = path.join(root, 'input-public');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const readOptional = (file) => (fs.existsSync(file) ? read(file) : {});

const required = {
  lock: path.join(input, 'PROJECT_LOCK.json'),
  backend: path.join(input, 'COURSE_BACKEND.json'),
  profile: path.join(input, 'CONTENT_PROFILE.json'),
  projects: path.join(input, 'PROJECTS.json')
};

for (const file of Object.values(required)) {
  if (!fs.existsSync(file)) throw new Error(`Thiếu ${path.basename(file)}.`);
}

const lock = read(required.lock);
const backend = read(required.backend);
const profile = read(required.profile);
const projects = read(required.projects);
const firebase = readOptional(path.join(input, 'FIREBASE_WEB_CONFIG.json'));

const admins = lock.access?.adminGoogleEmails ?? [];
if (!admins.length) throw new Error('Thiếu adminGoogleEmails trong PROJECT_LOCK.json.');

const apiBase = String(backend.publicApiBaseUrl || '').replace(/\/$/, '');
if (!/^https?:\/\//i.test(apiBase)) {
  throw new Error('COURSE_BACKEND.publicApiBaseUrl phải là URL http/https.');
}
const webUrl = String(backend.publicWebUrl || apiBase).replace(/\/$/, '');

const runtime = {
  configured: true,
  firebase,
  backend: { publicApiBaseUrl: apiBase, publicWebUrl: webUrl },
  access: { adminEmails: admins, allowedEmailDomains: lock.access?.allowedEmailDomains ?? [] },
  booking: lock.booking,
  branding: { showNncLogo: lock.identity?.showNncLogo === 'approved', logoPath: '/assets/nnc-logo.png' },
  content: { product: lock.product, identity: lock.identity, profile, projects }
};

fs.mkdirSync(path.join(root, 'app/public/assets'), { recursive: true });
const assets = path.join(input, 'assets');
if (fs.existsSync(assets)) {
  fs.cpSync(assets, path.join(root, 'app/public/assets'), { recursive: true, force: true });
}
fs.writeFileSync(path.join(root, 'app/public/runtime-config.json'), JSON.stringify(runtime, null, 2));

const salesTemplate = fs.readFileSync(path.join(root, 'app/public/templates/mua.template.html'), 'utf8');
fs.writeFileSync(path.join(root, 'app/public/mua.html'), salesTemplate.replaceAll('{{API_BASE_URL}}', apiBase));

console.log(`CONFIGURED (Vostro self-hosted) web=${webUrl} api=${apiBase} admin=${admins[0]} projects=${projects.length}`);
