// Fonction Netlify pour gérer les DEVIS
import { adminHandler, adminHeaders as headers } from '../lib/auth.js';
import { parseBody } from '../lib/http.js';

export const handler = adminHandler('devis', ['GET', 'POST', 'PUT', 'DELETE'], async (event, sql) => {
  // GET - Liste ou détail
  if (event.httpMethod === 'GET') {
    const params = event.queryStringParameters || {};

    if (params.id) {
      const result = await sql`
        SELECT
          d.id,
          d.client_id,
          d.numero_devis,
          d.titre,
          d.service,
          d.commentaire,
          d.montant_ht as prix,
          d.montant_ttc,
          d.tva,
          d.statut,
          d.date_creation,
          d.date_envoi,
          d.date_acceptation,
          d.date_paiement,
          d.created_at,
          d.updated_at,
          c.nom,
          c.prenom,
          c.email
        FROM devis d
        LEFT JOIN clients c ON d.client_id = c.id
        WHERE d.id = ${parseInt(params.id)}
      `;

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, devis: result[0] }),
      };
    }

    // Liste complète
    const result = await sql`
      SELECT
        d.id,
        d.client_id,
        d.numero_devis,
        d.titre,
        d.service,
        d.commentaire,
        d.montant_ht as prix,
        d.montant_ttc,
        d.tva,
        d.statut,
        d.date_creation,
        d.date_envoi,
        d.date_acceptation,
        d.date_paiement,
        d.created_at,
        d.updated_at,
        c.nom,
        c.prenom,
        c.email
      FROM devis d
      LEFT JOIN clients c ON d.client_id = c.id
      ORDER BY d.created_at DESC
    `;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, data: result }),
    };
  }

  // POST - Créer
  if (event.httpMethod === 'POST') {
    const data = parseBody(event);

    if (!data.client_id || !data.service || data.prix === undefined) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Client, service et prix requis' }),
      };
    }

    // Générer un numéro unique
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    const numero_devis = `DEV-${year}-${timestamp}`;

    // Calculer les montants
    const montantHT = parseFloat(data.prix);
    const tva = 20.00; // TVA par défaut
    const montantTTC = montantHT * (1 + tva / 100);

    // Insérer dans la base avec les bonnes colonnes
    const result = await sql`
      INSERT INTO devis (
        client_id, numero_devis, titre, service, commentaire,
        montant_ht, montant_ttc, tva, statut,
        date_creation, created_at, updated_at
      )
      VALUES (
        ${data.client_id},
        ${numero_devis},
        ${data.service}, -- titre = service
        ${data.service},
        ${data.commentaire || null},
        ${montantHT},
        ${montantTTC},
        ${tva},
        ${data.statut || 'brouillon'},
        NOW(), NOW(), NOW()
      )
      RETURNING *
    `;

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({
        success: true,
        devis: result[0],
        message: `Devis ${numero_devis} créé avec succès`
      }),
    };
  }

  // PUT - Modifier
  if (event.httpMethod === 'PUT') {
    const data = parseBody(event);

    if (!data.id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'ID requis' }),
      };
    }

    const updates = [];
    const values = [];
    let idx = 1;

    if (data.client_id !== undefined) {
      updates.push(`client_id = $${idx++}`);
      values.push(data.client_id);
    }
    if (data.service !== undefined) {
      updates.push(`service = $${idx++}`);
      values.push(data.service);
      updates.push(`titre = $${idx++}`);
      values.push(data.service); // titre = service
    }
    if (data.commentaire !== undefined) {
      updates.push(`commentaire = $${idx++}`);
      values.push(data.commentaire);
    }
    if (data.prix !== undefined) {
      const montantHT = parseFloat(data.prix);
      const tva = 20.00;
      const montantTTC = montantHT * (1 + tva / 100);

      updates.push(`montant_ht = $${idx++}`);
      values.push(montantHT);
      updates.push(`montant_ttc = $${idx++}`);
      values.push(montantTTC);
      updates.push(`tva = $${idx++}`);
      values.push(tva);
    }
    if (data.statut !== undefined) {
      updates.push(`statut = $${idx++}`);
      values.push(data.statut);

      // Mettre à jour les dates
      if (data.statut === 'envoye' || data.statut === 'a-envoyer') {
        updates.push(`date_envoi = NOW()`);
      } else if (data.statut === 'accepte') {
        updates.push(`date_acceptation = NOW()`);
      } else if (data.statut === 'paye') {
        updates.push(`date_paiement = NOW()`);
      }
    }

    updates.push(`updated_at = NOW()`);
    values.push(data.id);

    const query = `
      UPDATE devis
      SET ${updates.join(', ')}
      WHERE id = $${idx}
      RETURNING *
    `;

    const result = await sql(query, values);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, devis: result[0] }),
    };
  }

  // DELETE - Supprimer
  if (event.httpMethod === 'DELETE') {
    let id;

    if (event.queryStringParameters?.id) {
      id = event.queryStringParameters.id;
    } else if (event.body) {
      const data = parseBody(event);
      id = data.id;
    }

    if (!id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'ID requis' }),
      };
    }

    await sql`DELETE FROM devis WHERE id = ${parseInt(id)}`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true }),
    };
  }
});
