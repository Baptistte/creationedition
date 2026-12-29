// Vérification publique de la connexion à la base
import { getSql } from '../lib/db.js';
import { corsHeaders, reply, logError } from '../lib/http.js';

const headers = corsHeaders('GET, OPTIONS');

export const handler = async () => {
  const timestamp = new Date().toISOString();
  try {
    await getSql()`SELECT 1`;
    return reply(headers, 200, { success: true, status: 'healthy', database: 'connected', timestamp });
  } catch (err) {
    logError('health-check', err);
    return reply(headers, 500, { success: false, status: 'unhealthy', database: 'disconnected', timestamp });
  }
};
