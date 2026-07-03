import { esc } from './_shared.mjs';

const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function formatDateDE(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  const [y, m, day] = dateStr.split('-');
  return `${WD[d.getDay()]}, ${day}.${m}.${y}`;
}

const ADDRESS = 'Christophallee 4, 75177 Pforzheim';
const PHONE = '07231 9384821';

function shell(inner) {
  return `<!doctype html><html><body style="margin:0;background:#0b0a08;padding:24px 0;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:#14120e;border:1px solid #2a251d;border-radius:4px;overflow:hidden;">
    <tr><td style="padding:28px 32px 8px;">
      <div style="font-size:22px;font-weight:bold;letter-spacing:2px;color:#f5f1e8;">IMAGE<span style="color:#d8b662;font-size:11px;letter-spacing:3px;margin-left:8px;">PFORZHEIM</span></div>
    </td></tr>
    ${inner}
    <tr><td style="padding:20px 32px 28px;border-top:1px solid #2a251d;">
      <p style="margin:0;color:#8a8172;font-size:12px;line-height:1.7;">
        Friseursalon Image · ${ADDRESS}<br>
        Tel. <a href="tel:+4972319384821" style="color:#d8b662;text-decoration:none;">${PHONE}</a> · Mo–Sa 10–20 Uhr
      </p>
    </td></tr>
  </table></td></tr></table></body></html>`;
}

function row(label, value) {
  return `<tr>
    <td style="padding:6px 0;color:#8a8172;font-size:13px;width:120px;">${esc(label)}</td>
    <td style="padding:6px 0;color:#f5f1e8;font-size:15px;font-weight:bold;">${esc(value)}</td>
  </tr>`;
}

export function customerConfirmHtml(b, service) {
  return shell(`
    <tr><td style="padding:12px 32px 4px;">
      <h1 style="margin:0 0 6px;color:#f5f1e8;font-size:24px;">Termin bestätigt ✅</h1>
      <p style="margin:0 0 18px;color:#d8d2c6;font-size:15px;line-height:1.6;">
        Hallo ${esc(b.name)}, dein Termin bei Friseursalon Image ist reserviert. Wir freuen uns auf dich!
      </p>
    </td></tr>
    <tr><td style="padding:0 32px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0a08;border:1px solid #2a251d;border-radius:4px;padding:8px 16px;">
        ${row('Leistung', service.name)}
        ${row('Datum', formatDateDE(b.date))}
        ${row('Uhrzeit', b.time + ' Uhr')}
        ${row('Dauer', service.durationMin + ' Min')}
      </table>
    </td></tr>
    <tr><td style="padding:16px 32px 4px;">
      <p style="margin:0;color:#8a8172;font-size:13px;line-height:1.7;">
        Du kannst nicht? Ruf kurz an: <a href="tel:+4972319384821" style="color:#d8b662;text-decoration:none;">${PHONE}</a>.
      </p>
    </td></tr>`);
}

export function ownerNotifyHtml(b, service) {
  return shell(`
    <tr><td style="padding:12px 32px 4px;">
      <h1 style="margin:0 0 6px;color:#d8b662;font-size:22px;">Neue Buchung</h1>
      <p style="margin:0 0 18px;color:#d8d2c6;font-size:15px;">Es wurde ein neuer Termin gebucht.</p>
    </td></tr>
    <tr><td style="padding:0 32px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0a08;border:1px solid #2a251d;border-radius:4px;padding:8px 16px;">
        ${row('Leistung', service.name)}
        ${row('Datum', formatDateDE(b.date))}
        ${row('Uhrzeit', b.time + ' Uhr')}
        ${row('Name', b.name)}
        ${row('Telefon', b.phone)}
        ${row('E-Mail', b.email)}
        ${b.note ? row('Notiz', b.note) : ''}
      </table>
    </td></tr>`);
}

export function customerCancelHtml(b, service) {
  return shell(`
    <tr><td style="padding:12px 32px 4px;">
      <h1 style="margin:0 0 6px;color:#f5f1e8;font-size:24px;">Termin abgesagt</h1>
      <p style="margin:0 0 18px;color:#d8d2c6;font-size:15px;line-height:1.6;">
        Hallo ${esc(b.name)}, dein Termin am ${esc(formatDateDE(b.date))} um ${esc(b.time)} Uhr wurde storniert.
        Melde dich gern für einen neuen Termin.
      </p>
    </td></tr>
    <tr><td style="padding:0 32px 8px;">
      <a href="tel:+4972319384821" style="display:inline-block;background:#c79b3b;color:#0b0a08;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:2px;font-size:15px;">Neuen Termin: ${PHONE}</a>
    </td></tr>`);
}
