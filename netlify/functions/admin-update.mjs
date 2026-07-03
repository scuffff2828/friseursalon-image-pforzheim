import {
  requireAuth,
  bookingsStore,
  bookingKey,
  sendMail,
  json,
} from './_shared.mjs';
import { getService } from '../../src/data/booking.mjs';
import { customerCancelHtml, formatDateDE } from './_mail.mjs';

// POST /api/admin-update { id, date, action: 'cancel' | 'done' | 'confirm' | 'delete' }
export default async (req) => {
  if (!(await requireAuth(req))) return json({ error: 'Nicht autorisiert' }, 401);
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Ungültige Daten' }, 400);
  }
  const { id, date, action } = body || {};
  if (!id || !date) return json({ error: 'id/date fehlt' }, 400);

  const store = bookingsStore();
  const key = bookingKey(date, id);
  const booking = await store.get(key, { type: 'json' });
  if (!booking) return json({ error: 'Termin nicht gefunden' }, 404);

  if (action === 'delete') {
    await store.delete(key);
    return json({ ok: true, deleted: true });
  }

  const map = { cancel: 'cancelled', done: 'done', confirm: 'confirmed' };
  const next = map[action];
  if (!next) return json({ error: 'Unbekannte Aktion' }, 400);

  const wasActive = booking.status === 'confirmed';
  booking.status = next;
  booking.updatedAt = new Date().toISOString();
  await store.setJSON(key, booking);

  // Bei Absage Kunden per Mail informieren.
  let mail = { skipped: true };
  if (action === 'cancel' && wasActive) {
    const service = getService(booking.service) || { name: booking.serviceName, durationMin: booking.durationMin };
    mail = await sendMail({
      to: booking.email,
      subject: `Termin abgesagt · ${formatDateDE(booking.date)}, ${booking.time} Uhr`,
      html: customerCancelHtml(booking, service),
    });
  }

  return json({ ok: true, status: next, mailSent: !mail.skipped && !mail.error });
};
