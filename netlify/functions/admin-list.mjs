import { requireAuth, listBookingsBetween, json } from './_shared.mjs';
import { nowInBerlin, BUSINESS } from '../../src/data/booking.mjs';

// GET /api/admin-list  (Authorization: Bearer <token>)
// Liefert alle Termine von heute bis Horizont, gruppiert wird im Frontend.
export default async (req) => {
  if (!(await requireAuth(req))) return json({ error: 'Nicht autorisiert' }, 401);

  const now = nowInBerlin();
  const to = new Date(`${now.dateStr}T12:00:00`);
  to.setDate(to.getDate() + BUSINESS.horizonDays);
  const toStr = to.toISOString().slice(0, 10);

  const bookings = await listBookingsBetween(now.dateStr, toStr);
  return json({ ok: true, today: now.dateStr, bookings });
};
