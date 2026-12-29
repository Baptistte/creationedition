// API pour gérer les messages reçus via le formulaire de contact (VERSION AMÉLIORÉE)
import { adminHandler, adminHeaders as headers } from '../lib/auth.js';
import { parseBody } from '../lib/http.js';

export const handler = adminHandler('messages', ['GET', 'PUT', 'DELETE'], async (event, sql) => {
  // GET - Liste tous les messages avec infos client et filtres
  if (event.httpMethod === 'GET') {
    const params = event.queryStringParameters || {};
    const statut = params.statut;
    const categorie = params.categorie;
    const archive = params.archive;

    let query = `
      SELECT
        m.*,
        c.entreprise as client_entreprise,
        c.statut as client_statut,
        c.nom as client_nom,
        c.prenom as client_prenom
      FROM messages m
      LEFT JOIN clients c ON m.client_id = c.id
      WHERE 1=1
    `;

    const queryParams = [];

    if (statut) {
      queryParams.push(statut);
      query += ` AND m.statut = $${queryParams.length}`;
    }

    if (categorie) {
      queryParams.push(categorie);
      query += ` AND m.categorie = $${queryParams.length}`;
    }

    if (archive !== undefined) {
      queryParams.push(archive === 'true');
      query += ` AND m.archive = $${queryParams.length}`;
    }

    query += ` ORDER BY m.date_reception DESC`;

    const messages = await sql(query, queryParams);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, data: messages }),
    };
  }

  // PUT - Mettre à jour un message (statut, tags, catégorie, etc.)
  if (event.httpMethod === 'PUT') {
    const data = parseBody(event);
    const { id, statut, lu, archive, priorite, notes_internes, tags, categorie, reponse } = data;

    if (!id) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'ID message requis' }),
      };
    }

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (statut !== undefined) {
      updates.push(`statut = $${paramCount}`);
      values.push(statut);
      paramCount++;
    }

    if (lu !== undefined) {
      updates.push(`lu = $${paramCount}`);
      values.push(lu);
      paramCount++;

      if (lu) {
        updates.push(`date_lecture = NOW()`);
      }
    }

    if (archive !== undefined) {
      updates.push(`archive = $${paramCount}`);
      values.push(archive);
      paramCount++;
    }

    if (priorite !== undefined) {
      updates.push(`priorite = $${paramCount}`);
      values.push(priorite);
      paramCount++;
    }

    if (notes_internes !== undefined) {
      updates.push(`notes_internes = $${paramCount}`);
      values.push(notes_internes);
      paramCount++;
    }

    if (tags !== undefined) {
      // Tags est un tableau
      updates.push(`tags = $${paramCount}`);
      values.push(tags);
      paramCount++;
    }

    if (categorie !== undefined) {
      updates.push(`categorie = $${paramCount}`);
      values.push(categorie);
      paramCount++;
    }

    if (reponse !== undefined) {
      updates.push(`reponse = $${paramCount}`);
      values.push(reponse);
      paramCount++;

      if (reponse) {
        updates.push(`date_reponse = NOW()`);
      }
    }

    if (updates.length === 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Aucune donnée à mettre à jour' }),
      };
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE messages
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await sql(query, values);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Message mis à jour', data: result[0] }),
    };
  }

  // DELETE - Supprimer un message
  if (event.httpMethod === 'DELETE') {
    let id;

    // Essayer de récupérer l'ID depuis query params OU body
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

    await sql`DELETE FROM messages WHERE id = ${parseInt(id)}`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, message: 'Message supprimé' }),
    };
  }
});
