import { getDb } from '../../db/connection.js';
import { admins } from '../../db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { jwtSecret } from '../lib/auth.js';
import { corsHeaders, reply, parseBody, rateLimiter, logError } from '../lib/http.js';

const headers = corsHeaders('POST, OPTIONS');
const isRateLimited = rateLimiter(10, 15 * 60 * 1000);

// Empreinte d'un mot de passe aléatoire oublié : un email inconnu coûte le même calcul
// qu'un mauvais mot de passe, donc le temps de réponse ne révèle pas les comptes.
const DUMMY_HASH = '$2a$10$DvEdW7eRTytdO9qIMDmlbeVUKf0W46IWpYY0aGv4rLH0eK1EVOvfK';

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return reply(headers, 405, { error: 'Méthode non autorisée' });
  if (isRateLimited(event)) return reply(headers, 429, { error: 'Trop de tentatives. Réessayez dans 15 minutes.' });

  try {
    const { email, password } = parseBody(event);
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return reply(headers, 400, { error: 'Email et mot de passe requis' });
    }

    const secret = jwtSecret();
    const [admin] = await getDb().select().from(admins).where(eq(admins.email, email));
    const valid = await bcrypt.compare(password, admin?.password || DUMMY_HASH);
    if (!admin || !valid) return reply(headers, 401, { error: 'Identifiants incorrects' });

    const profile = { id: admin.id, email: admin.email, nom: admin.nom, prenom: admin.prenom };
    const token = jwt.sign(profile, secret, { expiresIn: '24h' });
    return reply(headers, 200, { success: true, token, admin: profile });
  } catch (err) {
    if (err instanceof SyntaxError) return reply(headers, 400, { error: 'Requête invalide' });
    logError('auth-login', err);
    return reply(headers, 500, { error: 'Erreur serveur' });
  }
};
