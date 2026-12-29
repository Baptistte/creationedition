// Reçoit le formulaire de contact : crée ou met à jour le client et enregistre le message.
// Appelée en même temps que send-email par le formulaire ; chacune a son propre compteur.
import { getSql } from '../lib/db.js';
import { clean, corsHeaders, isEmail, logError, parseBody, rateLimiter, reply } from '../lib/http.js';

const headers = corsHeaders('POST, OPTIONS');
const isRateLimited = rateLimiter(3, 10 * 60 * 1000);

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return reply(headers, 405, { error: 'Méthode non autorisée' });
  if (isRateLimited(event)) return reply(headers, 429, { error: 'Trop de messages envoyés. Réessayez dans 10 minutes.' });

  try {
    const data = parseBody(event);
    const p = clean(data.prenom, 100);
    const n = clean(data.nom, 100);
    const e = clean(data.email, 200).toLowerCase();
    const t = clean(data.telephone, 20);
    const s = clean(data.service, 100);
    const m = clean(data.message, 2000);

    if (!p || !n || !e || !m) return reply(headers, 400, { error: 'Champs requis manquants' });
    if (!isEmail(e)) return reply(headers, 400, { error: 'Email invalide' });

    const sql = getSql();

    // 1. Vérifier si le client existe déjà
    const existingClients = await sql`
      SELECT * FROM clients WHERE email = ${e} LIMIT 1
    `;

    let clientId;

    if (existingClients.length > 0) {
      const client = existingClients[0];
      clientId = client.id;

      const nombreMessages = (client.nombre_messages || 0) + 1;
      const statut = nombreMessages >= 2 ? 'client-regulier' : (client.statut || 'prospect');

      await sql`
        UPDATE clients
        SET
          nombre_messages = ${nombreMessages},
          statut = ${statut},
          derniere_activite = NOW(),
          telephone = COALESCE(telephone, ${t || null}),
          updated_at = NOW()
        WHERE id = ${clientId}
      `;
    } else {
      const result = await sql`
        INSERT INTO clients (
          nom, prenom, email, telephone,
          statut, nombre_messages,
          premiere_prise_contact, derniere_activite,
          source, created_at, updated_at
        )
        VALUES (
          ${n}, ${p}, ${e}, ${t || null},
          'prospect', 1,
          NOW(), NOW(),
          'formulaire-contact', NOW(), NOW()
        )
        RETURNING id
      `;

      clientId = result[0].id;
    }

    // 2. Enregistrer le message
    await sql`
      INSERT INTO messages (
        client_id, prenom, nom, email, telephone,
        service_interesse, message,
        statut, lu, archive,
        date_reception, created_at, updated_at
      )
      VALUES (
        ${clientId}, ${p}, ${n}, ${e}, ${t || null},
        ${s || null}, ${m},
        'nouveau', FALSE, FALSE,
        NOW(), NOW(), NOW()
      )
    `;

    return reply(headers, 200, { success: true, message: 'Message envoyé avec succès' });
  } catch (err) {
    if (err instanceof SyntaxError) return reply(headers, 400, { error: 'Requête invalide' });
    logError('contact-submit', err);
    return reply(headers, 500, { error: "Erreur lors de l'envoi du message" });
  }
};
