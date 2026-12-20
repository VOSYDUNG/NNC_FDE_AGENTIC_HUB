import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dataFile = path.resolve(process.env.DATA_FILE || './data/db.json');

function ensureDb() {
  const dir = path.dirname(dataFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    const initial = { bookings: [], salesLeads: [] };
    fs.writeFileSync(dataFile, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      salesLeads: Array.isArray(parsed.salesLeads) ? parsed.salesLeads : []
    };
  } catch {
    return { bookings: [], salesLeads: [] };
  }
}

function saveDb(db) {
  const dir = path.dirname(dataFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpFile = `${dataFile}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, dataFile);
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

export function listBookings(limit = 50) {
  const db = ensureDb();
  return [...db.bookings]
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, limit);
}

export function createBooking(payload) {
  const db = ensureDb();
  const now = new Date().toISOString();
  const record = {
    id: makeId('bk'),
    ...payload,
    createdAt: now,
    updatedAt: now
  };
  db.bookings.unshift(record);
  saveDb(db);
  return record;
}

export function updateBooking(id, patch) {
  const db = ensureDb();
  const idx = db.bookings.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  db.bookings[idx] = {
    ...db.bookings[idx],
    ...patch,
    updatedAt: new Date().toISOString()
  };
  saveDb(db);
  return db.bookings[idx];
}

export function listSalesLeads(limit = 100) {
  const db = ensureDb();
  return [...db.salesLeads]
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, limit);
}

export function createSalesLead(payload) {
  const db = ensureDb();
  const now = new Date().toISOString();
  const record = {
    id: makeId('lead'),
    ...payload,
    createdAt: now,
    updatedAt: now
  };
  db.salesLeads.unshift(record);
  saveDb(db);
  return record;
}

export function updateSalesLead(id, patch) {
  const db = ensureDb();
  const idx = db.salesLeads.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  db.salesLeads[idx] = {
    ...db.salesLeads[idx],
    ...patch,
    updatedAt: new Date().toISOString()
  };
  saveDb(db);
  return db.salesLeads[idx];
}
