import { checkCredentials, saveConfig, json } from './_shared.mjs';

// POST /api/admin-config { user, pass, config: {...} }
// Schreibt sensible Konfiguration in den privaten Blobs-Store.
// Bootstrap: authentifiziert per Login/Passwort (nicht per Token),
// damit es auch beim allerersten Einrichten funktioniert.
export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Ungültige Daten' }, 400);
  }
  if (!(await checkCredentials(body?.user, body?.pass))) {
    return json({ error: 'Login oder Passwort falsch.' }, 401);
  }
  const allowed = [
    'adminUser',
    'adminPass',
    'adminSecret',
    'ownerEmail',
    'mailFrom',
    'resendKey',
  ];
  const partial = {};
  for (const k of allowed) {
    if (typeof body?.config?.[k] === 'string' && body.config[k].length) {
      partial[k] = body.config[k];
    }
  }
  if (!Object.keys(partial).length) {
    return json({ error: 'Keine Konfiguration übergeben.' }, 400);
  }
  await saveConfig(partial);
  return json({ ok: true, saved: Object.keys(partial) });
};
