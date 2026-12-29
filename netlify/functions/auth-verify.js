import { verifyToken } from '../lib/auth.js';
import { corsHeaders, reply, logError } from '../lib/http.js';

const headers = corsHeaders('GET, OPTIONS', 'Content-Type, Authorization');

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'GET') return reply(headers, 405, { error: 'Méthode non autorisée' });
  try {
    const admin = verifyToken(event);
    return admin ? reply(headers, 200, { success: true, admin }) : reply(headers, 401, { error: 'Non autorisé' });
  } catch (err) {
    logError('auth-verify', err);
    return reply(headers, 500, { error: 'Erreur serveur' });
  }
};
