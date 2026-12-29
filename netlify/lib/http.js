// Outils communs aux fonctions : réponses, nettoyage des champs, limitation de débit, journal.
export const corsHeaders = (methods, allow = 'Content-Type') => ({
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': 'https://creationeditionbroderie.com',
  'Access-Control-Allow-Headers': allow,
  'Access-Control-Allow-Methods': methods,
});

export const reply = (headers, statusCode, data) => ({ statusCode, headers, body: JSON.stringify(data) });

export const clean = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Lève une SyntaxError si le corps n'est pas un objet JSON
export function parseBody(event) {
  const data = JSON.parse(event.body);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SyntaxError('Objet JSON attendu');
  return data;
}

// Compteur en mémoire, propre à chaque instance de fonction : il freine les abus simples,
// mais repart de zéro à chaque démarrage à froid et n'est pas partagé entre instances.
export function rateLimiter(max, windowMs) {
  const hits = new Map();
  return (event) => {
    const h = event.headers || {};
    const ip = h['x-nf-client-connection-ip'] || h['x-forwarded-for']?.split(',')[0].trim() || 'unknown';
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
    const entry = hits.get(ip) || { count: 0, start: now };
    hits.set(ip, entry);
    return ++entry.count > max;
  };
}

// Les messages d'erreur de Postgres ou de Resend peuvent contenir des données personnelles :
// on ne journalise que le type, le code et la pile d'appels.
export function logError(name, err) {
  const stack = String(err?.stack || '').split('\n').filter((l) => /^\s+at /.test(l)).slice(0, 4).join('\n');
  console.error(`[${name}] ${err?.name || 'Erreur'} ${err?.code || err?.statusCode || ''}\n${stack}`);
}
