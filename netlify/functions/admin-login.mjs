import { checkCredentials, issueToken, json } from './_shared.mjs';

// POST /api/admin-login { user, pass }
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
  return json({ ok: true, token: await issueToken() });
};
