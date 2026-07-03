import {
  getService,
  availableSlots,
  isValidDateStr,
  timeToMin,
  BUSINESS,
  nowInBerlin,
} from '../../src/data/booking.mjs';
import {
  bookingsStore,
  bookingKey,
  listBookingsForDate,
  newId,
  sendMail,
  ownerEmail,
  json,
} from './_shared.mjs';
import {
  customerConfirmHtml,
  ownerNotifyHtml,
  formatDateDE,
} from './_mail.mjs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/book  { service, date, time, name, phone, email, note }
export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Ungültige Daten' }, 400);
  }

  const { service: serviceId, date, time, name, phone, email, note } = body || {};

  // --- Validierung ---
  const service = getService(serviceId);
  if (!service) return json({ error: 'Bitte eine Leistung wählen.' }, 400);
  if (!isValidDateStr(date)) return json({ error: 'Bitte ein Datum wählen.' }, 400);
  if (!/^\d{2}:\d{2}$/.test(time || '')) return json({ error: 'Bitte eine Uhrzeit wählen.' }, 400);
  if (!name || String(name).trim().length < 2) return json({ error: 'Bitte deinen Namen angeben.' }, 400);
  if (!phone || String(phone).trim().length < 5) return json({ error: 'Bitte eine Telefonnummer angeben.' }, 400);
  if (!EMAIL_RE.test(email || '')) return json({ error: 'Bitte eine gültige E-Mail angeben.' }, 400);

  // nicht in der Vergangenheit / zu weit voraus
  const now = nowInBerlin();
  const horizon = new Date(`${now.dateStr}T12:00:00`);
  horizon.setDate(horizon.getDate() + BUSINESS.horizonDays);
  if (date < now.dateStr || new Date(`${date}T12:00:00`) > horizon) {
    return json({ error: 'Dieses Datum ist nicht buchbar.' }, 400);
  }

  // --- Server-seitige Verfügbarkeitsprüfung (verhindert Doppelbuchung) ---
  const existing = await listBookingsForDate(date);
  const taken = existing.map((b) => ({
    start: timeToMin(b.time),
    duration: b.durationMin,
    status: b.status,
  }));
  const free = availableSlots(date, service, taken);
  if (!free.includes(time)) {
    return json(
      { error: 'Dieser Termin ist leider gerade vergeben. Bitte wähle einen anderen.' },
      409,
    );
  }

  // --- Speichern ---
  const id = newId();
  const booking = {
    id,
    service: service.id,
    serviceName: service.name,
    durationMin: service.durationMin,
    date,
    time,
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    note: note ? String(note).trim().slice(0, 500) : '',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };

  const store = bookingsStore();
  await store.setJSON(bookingKey(date, id), booking);

  // --- E-Mails (best effort, blockieren die Buchung nicht) ---
  const owner = await ownerEmail();
  const [custRes, ownRes] = await Promise.all([
    sendMail({
      to: booking.email,
      subject: `Termin bestätigt · ${formatDateDE(date)}, ${time} Uhr`,
      html: customerConfirmHtml(booking, service),
    }),
    sendMail({
      to: owner,
      subject: `Neue Buchung · ${booking.name} · ${formatDateDE(date)} ${time}`,
      html: ownerNotifyHtml(booking, service),
    }),
  ]);

  return json({
    ok: true,
    booking: { id, date, time, service: service.name },
    mail: {
      customer: !custRes.skipped && !custRes.error,
      owner: !ownRes.skipped && !ownRes.error,
    },
  });
};
