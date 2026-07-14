import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const input = path.join(root, 'input-public');
const files = {
  lock: path.join(input, 'PROJECT_LOCK.json'),
  project: path.join(input, 'FIREBASE_PROJECT.json'),
  web: path.join(input, 'FIREBASE_WEB_CONFIG.json'),
  backend: path.join(input, 'COURSE_BACKEND.json'),
  profile: path.join(input, 'CONTENT_PROFILE.json'),
  projects: path.join(input, 'PROJECTS.json')
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
for (const file of Object.values(files)) if (!fs.existsSync(file)) throw new Error(`Thiếu ${path.basename(file)}.`);
const lock = read(files.lock); const project = read(files.project); const firebase = read(files.web); const backend = read(files.backend);
const profile = read(files.profile); const projects = read(files.projects);
if (!project.projectId || !firebase.apiKey || !firebase.appId) throw new Error('Firebase Web Config chưa đầy đủ.');
if (firebase.projectId !== project.projectId) throw new Error('Firebase projectId không khớp.');
const admins = lock.access?.adminGoogleEmails ?? [];
if (!admins.length) throw new Error('Thiếu adminGoogleEmails.');
const apiBase = String(backend.publicApiBaseUrl || '').replace(/\/$/, '');
if (!/^https?:\/\//i.test(apiBase)) throw new Error('COURSE_BACKEND.publicApiBaseUrl phải là URL http/https.');
const runtime = {
  configured: true,
  firebase,
  backend: { publicApiBaseUrl: apiBase, publicWebUrl: backend.publicWebUrl || project.hostingUrl },
  access: { adminEmails: admins, allowedEmailDomains: lock.access?.allowedEmailDomains ?? [] },
  booking: lock.booking,
  branding: { showNncLogo: lock.identity?.showNncLogo === 'approved', logoPath: '/assets/nnc-logo.png' },
  content: { product: lock.product, identity: lock.identity, profile, projects }
};
fs.mkdirSync(path.join(root, 'app/public/assets'), { recursive: true });
const assets = path.join(input, 'assets');
if (fs.existsSync(assets)) fs.cpSync(assets, path.join(root, 'app/public/assets'), { recursive: true, force: true });
fs.writeFileSync(path.join(root, 'app/public/runtime-config.json'), JSON.stringify(runtime, null, 2));
fs.writeFileSync(path.join(root, '.firebaserc'), JSON.stringify({ projects: { default: project.projectId } }, null, 2));
const rules = fs.readFileSync(path.join(root, 'firestore.rules.template'), 'utf8').replaceAll('{{ADMIN_EMAIL}}', admins[0].replaceAll('"', ''));
fs.writeFileSync(path.join(root, 'firestore.rules'), rules);
const salesTemplate = fs.readFileSync(path.join(root, 'app/public/templates/mua.template.html'), 'utf8');
fs.writeFileSync(path.join(root, 'app/public/mua.html'), salesTemplate.replaceAll('{{API_BASE_URL}}', apiBase));
console.log(`CONFIGURED project=${project.projectId} api=${apiBase} admin=${admins[0]} projects=${projects.length}`);
