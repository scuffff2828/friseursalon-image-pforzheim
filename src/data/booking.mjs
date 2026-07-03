// ---------------------------------------------------------------
// Terminsystem — zentrale Konfiguration & Slot-Engine.
// Wird sowohl vom Frontend (Astro) als auch von den Netlify
// Functions importiert -> eine einzige Quelle der Wahrheit.
// ---------------------------------------------------------------

export const BUSINESS = {
  name: 'Friseursalon Image',
  timezone: 'Europe/Berlin',
  leadMinutes: 60, // heute frühestens in 60 Min buchbar
  horizonDays: 60, // wie weit im Voraus buchbar
};

// Buchbare Leistungen. durationMin bestimmt die Slot-Länge.
export const SERVICES = [
  {
    id: 'haarschnitt',
    name: 'Herrenhaarschnitt',
    durationMin: 30,
    desc: 'Waschen, Schnitt & Finish.',
  },
  {
    id: 'bart',
    name: 'Bart & Rasur',
    durationMin: 30,
    desc: 'Konturen, Trimmen, heißes Tuch.',
  },
  {
    id: 'haar-bart',
    name: 'Haarschnitt + Bart',
    durationMin: 60,
    desc: 'Das komplette Programm.',
  },
  {
    id: 'kids',
    name: 'Kinderhaarschnitt',
    durationMin: 30,
    desc: 'Für die Kleinen (bis 12 J.).',
  },
];

// Öffnungszeiten je Wochentag (0 = So … 6 = Sa). null = geschlossen.
// Werte in "HH:MM"-Paaren [von, bis].
export const OPENING = {
  0: null, // Sonntag
  1: ['10:00', '20:00'],
  2: ['10:00', '20:00'],
  3: ['10:00', '20:00'],
  4: ['10:00', '20:00'],
  5: ['10:00', '20:00'],
  6: ['10:00', '20:00'],
};

export const SLOT_STEP_MIN = 30; // Raster
export const CAPACITY = 1; // gleichzeitige Termine pro Slot

// ---- Helfer -------------------------------------------------------

export function getService(id) {
  return SERVICES.find((s) => s.id === id) || null;
}

export function timeToMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minToTime(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// "YYYY-MM-DD" -> Wochentag (0..6) stabil (Mittags-Anker vermeidet TZ-Kippen)
export function weekdayOf(dateStr) {
  return new Date(`${dateStr}T12:00:00`).getDay();
}

export function isValidDateStr(dateStr) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr) &&
    !Number.isNaN(new Date(`${dateStr}T12:00:00`).getTime());
}

// Aktuelle Zeit in Europe/Berlin als {dateStr, minutes}
export function nowInBerlin() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return {
    dateStr: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/**
 * Freie Startzeiten für einen Tag & eine Leistung.
 * @param {string} dateStr  "YYYY-MM-DD"
 * @param {object} service  Eintrag aus SERVICES
 * @param {Array<{start:number,duration:number,status:string}>} taken
 *        bereits vergebene Termine des Tages (Startminute + Dauer)
 * @returns {string[]} verfügbare "HH:MM"
 */
export function availableSlots(dateStr, service, taken) {
  const wd = weekdayOf(dateStr);
  const range = OPENING[wd];
  if (!range) return [];

  const open = timeToMin(range[0]);
  const close = timeToMin(range[1]);
  const dur = service.durationMin;

  const now = nowInBerlin();
  const isToday = dateStr === now.dateStr;
  const earliest = now.minutes + BUSINESS.leadMinutes;

  const blocking = (taken || []).filter(
    (t) => t.status === 'confirmed' || t.status === 'done',
  );

  const out = [];
  for (let start = open; start + dur <= close; start += SLOT_STEP_MIN) {
    if (isToday && start < earliest) continue;

    const end = start + dur;
    let overlaps = 0;
    for (const t of blocking) {
      const tEnd = t.start + t.duration;
      if (start < tEnd && t.start < end) overlaps += 1;
    }
    if (overlaps < CAPACITY) out.push(minToTime(start));
  }
  return out;
}
