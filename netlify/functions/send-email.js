// Envoie par email le message du formulaire de contact
import { Resend } from 'resend';
import { clean, corsHeaders, escapeHtml, isEmail, logError, parseBody, rateLimiter, reply } from '../lib/http.js';

const headers = corsHeaders('POST, OPTIONS');
const isRateLimited = rateLimiter(3, 10 * 60 * 1000);

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return reply(headers, 405, { error: 'Méthode non autorisée' });
  if (isRateLimited(event)) return reply(headers, 429, { error: 'Trop de messages envoyés. Réessayez dans 10 minutes.' });

  if (!process.env.RESEND_API_KEY) {
    console.error('[send-email] RESEND_API_KEY manquante');
    return reply(headers, 500, { error: 'Configuration serveur manquante' });
  }

  try {
    const raw = parseBody(event);
    const firstname = clean(raw.firstname, 100);
    const lastname = clean(raw.lastname, 100);
    const email = clean(raw.email, 200).toLowerCase();
    const phone = clean(raw.phone, 20);
    const service = clean(raw.service, 100);
    const message = clean(raw.message, 2000);

    if (!firstname || !lastname || !email || !message) return reply(headers, 400, { error: 'Champs requis manquants' });
    if (!isEmail(email)) return reply(headers, 400, { error: 'Email invalide' });

    const h = Object.fromEntries(Object.entries({ firstname, lastname, email, phone, service, message }).map(([k, v]) => [k, escapeHtml(v)]));

    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: 'Contact Site <contact@creationeditionbroderie.com>',
      to: ['emiliecreationbroderie@gmail.com', 'baptistegrincourt@gmail.com'],
      replyTo: email,
      subject: `Nouveau message de ${firstname} ${lastname} — ${service || 'Contact'}`.replace(/[\p{Cc}\u2028\u2029]+/gu, ' '),
      html: `
        <h2>Nouveau message depuis le formulaire de contact</h2>
        <p><strong>Prénom :</strong> ${h.firstname}</p>
        <p><strong>Nom :</strong> ${h.lastname}</p>
        <p><strong>Email :</strong> <a href="mailto:${h.email}">${h.email}</a></p>
        <p><strong>Téléphone :</strong> ${h.phone || 'Non renseigné'}</p>
        <p><strong>Service :</strong> ${h.service || 'Non renseigné'}</p>
        <hr />
        <p><strong>Message :</strong></p>
        <p>${h.message.replace(/\r?\n/g, '<br>')}</p>
      `,
    });

    if (error) {
      logError('send-email', error);
      return reply(headers, 502, { error: "Erreur lors de l'envoi de l'email" });
    }
    return reply(headers, 200, { success: true });
  } catch (err) {
    if (err instanceof SyntaxError) return reply(headers, 400, { error: 'Requête invalide' });
    logError('send-email', err);
    return reply(headers, 500, { error: 'Erreur serveur' });
  }
};
