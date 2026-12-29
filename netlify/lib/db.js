import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
  if (!url) throw Object.assign(new Error('Base non configurée'), { code: 'DATABASE_URL_MANQUANTE' });
  return neon(url);
}
