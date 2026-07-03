import { SERVICES, getService, availableSlots, isValidDateStr, timeToMin } from '../../src/data/booking.mjs';
import { listBookingsForDate, json } from './_shared.mjs';

// GET /api/slots?date=YYYY-MM-DD&service=<id>
// GET /api/slots            -> nur Service-Liste (Config fürs Frontend)
export default async (req) => {
  const url = new URL(req.url);
  const date = url.searchParams.get('date');
  const serviceId = url.searchParams.get('service');

  if (!date && !serviceId) {
    return json({ services: SERVICES });
  }

  if (!isValidDateStr(date)) return json({ error: 'Ungültiges Datum' }, 400);
  const service = getService(serviceId);
  if (!service) return json({ error: 'Ungültige Leistung' }, 400);

  const bookings = await listBookingsForDate(date);
  const taken = bookings.map((b) => ({
    start: timeToMin(b.time),
    duration: b.durationMin,
    status: b.status,
  }));

  const slots = availableSlots(date, service, taken);
  return json({ date, service: serviceId, slots });
};
