import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { Resend } from 'resend';

// ---- Storage (Netlify Blobs) -------------------------------------
// Keys enthalten NIE ":" (Netlify-Blobs-Einschränkung).
// Schema Termine: "d_<YYYY-MM-DD>_<id>".

export function bookingsStore() {
  return getStore({ name: 'bookings', consistency: 'strong' });
}

function configStore() {
  return getStore({ name: 'app-config', consistency: 'strong' });
}

export function bookingKey(dateStr, id) {
  return `d_${dateStr}_${id}`;
}

export async function listBookingsForDate(dateStr) {
  const store = bookingsStore();
  const { blobs } = await store.list({ prefix: `d_${dateStr}_` });
  const out = [];
  for (const b of blobs) {
    const val = await store.get(b.key, { type: 'json' });
    if (val) out.push(val);
  }
  return out;
}

export async function listBookingsBetween(fromStr, toStr) {
  const store = bookingsStore();
  const { blobs } = await store.list({ prefix: 'd_' });
  const out = [];
  for (const b of blobs) {
    const dateStr = b.key.slice(2, 12); // d_YYYY-MM-DD_...
    if (dateStr >= fromStr && dateStr <= toStr) {
      const val = await store.get(b.key, { type: 'json' });
      if (val) out.push(val);
    }
  }
  out.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return out;
}

export function newId() {
  return crypto.randomBytes(6).toString('hex');
}

// ---- Konfiguration -----------------------------------------------
// Sensible Werte (Resend-Key, Admin-Secret) liegen in einem privaten
// Blobs-Store, NICHT im (öffentlichen) Repo. Fallback: Env -> Default.

const DEFAULTS = {
  adminUser: 'Admin123',
  adminPass: '123Admin',
  adminSecret: 'image-pforzheim-fallback-secret',
  ownerEmail: 'Seyyidsahin2828@gmail.com',
  mailFrom: 'Friseursalon Image <onboarding@resend.dev>',
  resendKey: '',
};

export async function getConfig() {
  let stored = {};
  try {
    stored = (await configStore().get('v1', { type: 'json' })) || {};
  } catch {
    stored = {};
  }
  const env = {
    adminUser: process.env.ADMIN_USER,
    adminPass: process.env.ADMIN_PASS,
    adminSecret: process.env.ADMIN_SECRET,
    ownerEmail: process.env.OWNER_EMAIL,
    mailFrom: process.env.MAIL_FROM,
    resendKey: process.env.RESEND_API_KEY,
  };
  const pick = (k) => stored[k] || env[k] || DEFAULTS[k];
  return {
    adminUser: pick('adminUser'),
    adminPass: pick('adminPass'),
    adminSecret: pick('adminSecret'),
    ownerEmail: pick('ownerEmail'),
    mailFrom: pick('mailFrom'),
    resendKey: pick('resendKey'),
  };
}

export async function saveConfig(partial) {
  const store = configStore();
  const current = (await store.get('v1', { type: 'json' })) || {};
  const next = { ...current, ...partial };
  await store.setJSON('v1', next);
  return next;
}

// ---- Admin-Auth (signiertes Token) -------------------------------

export async function checkCredentials(user, pass) {
  const cfg = await getConfig();
  const u = Buffer.from(String(user || ''));
  const p = Buffer.from(String(pass || ''));
  const eu = Buffer.from(cfg.adminUser);
  const ep = Buffer.from(cfg.adminPass);
  return (
    u.length === eu.length &&
    p.length === ep.length &&
    crypto.timingSafeEqual(u, eu) &&
    crypto.timingSafeEqual(p, ep)
  );
}

export async function issueToken(ttlHours = 12) {
  const cfg = await getConfig();
  const payload = { u: cfg.adminUser, exp: Date.now() + ttlHours * 3600e3 };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', cfg.adminSecret)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export async function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const cfg = await getConfig();
  const [body, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', cfg.adminSecret)
    .update(body)
    .digest('base64url');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now();
  } catch {
    return false;
  }
}

export async function requireAuth(req) {
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  return verifyToken(token);
}

// ---- E-Mail (Resend) ---------------------------------------------

export async function sendMail({ to, subject, html }) {
  const cfg = await getConfig();
  if (!cfg.resendKey) {
    console.warn('[mail] kein Resend-Key konfiguriert – übersprungen:', subject);
    return { skipped: true };
  }
  try {
    const resend = new Resend(cfg.resendKey);
    const res = await resend.emails.send({
      from: cfg.mailFrom,
      to,
      subject,
      html,
    });
    if (res.error) {
      console.error('[mail] Resend-Fehler:', res.error);
      return { error: res.error };
    }
    return { id: res.data?.id };
  } catch (err) {
    console.error('[mail] Ausnahme:', err);
    return { error: String(err) };
  }
}

export async function ownerEmail() {
  return (await getConfig()).ownerEmail;
}

// ---- HTTP-Helfer --------------------------------------------------

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export function esc(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ],
  );
}
