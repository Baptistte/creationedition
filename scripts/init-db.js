// Crée le premier compte administrateur. Identifiants lus dans ADMIN_EMAIL et ADMIN_PASSWORD.
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { getDb } from '../db/connection.js';
import { admins } from '../db/schema.js';

dotenv.config();

const { ADMIN_EMAIL: email = '', ADMIN_PASSWORD: password = '' } = process.env;
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('ADMIN_EMAIL absent ou invalide.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('ADMIN_PASSWORD absent ou trop court : 12 caractères minimum.');
  process.exit(1);
}

try {
  const db = getDb();
  const existing = await db.select({ id: admins.id }).from(admins).limit(1);
  if (existing.length) {
    console.log('Un compte administrateur existe déjà : rien n’a été modifié.');
  } else {
    await db.insert(admins).values({ email, password: await bcrypt.hash(password, 10), nom: 'Admin', prenom: 'Système' });
    console.log('Compte administrateur créé.');
  }
} catch (err) {
  console.error('Échec de l’initialisation :', err.message);
  process.exit(1);
}
