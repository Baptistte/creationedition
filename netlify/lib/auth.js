import jwt from 'jsonwebtoken';
import { corsHeaders, reply, logError } from './http.js';
import { getSql } from './db.js';

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw Object.assign(new Error('JWT non configuré'), { code: 'JWT_SECRET_MANQUANT' });
  return secret;
}

// Contenu du jeton, ou null s'il est absent, invalide ou expiré
export function verifyToken(event) {
  const secret = jwtSecret();
  const auth = event.headers?.authorization || event.headers?.Authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try { return jwt.verify(auth.slice(7), secret, { algorithms: ['HS256'] }); } catch { return null; }
}

export const adminHeaders = corsHeaders('GET, POST, PUT, DELETE, OPTIONS', 'Content-Type, Authorization');

// Enveloppe des fonctions du CRM : méthode, authentification, connexion et erreurs
export const adminHandler = (name, methods, run) => async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: adminHeaders, body: '' };
  if (!methods.includes(event.httpMethod)) return reply(adminHeaders, 405, { error: 'Méthode non autorisée' });
  try {
    if (!verifyToken(event)) return reply(adminHeaders, 401, { error: 'Non autorisé' });
    return await run(event, getSql());
  } catch (err) {
    if (err instanceof SyntaxError) return reply(adminHeaders, 400, { error: 'Requête invalide' });
    logError(name, err);
    return reply(adminHeaders, 500, { error: 'Erreur serveur' });
  }
};
