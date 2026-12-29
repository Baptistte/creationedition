// Contrôles de publication : liens internes, H1, titres, descriptions, alt, JSON-LD.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function check(dist, pages) {
  const errors = [], warnings = [], titles = new Map(), descs = new Map();
  for (const { path, html, noindex } of pages) {
    const n = (re) => (html.match(re) || []).length;
    if (n(/<h1[\s>]/g) !== 1) errors.push(`${path} : ${n(/<h1[\s>]/g)} balise(s) H1`);
    const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    if (!title || !desc) errors.push(`${path} : title ou description absent`);
    if (!noindex) {
      if (titles.has(title)) errors.push(`${path} : title identique à ${titles.get(title)}`); titles.set(title, path);
      if (descs.has(desc)) warnings.push(`${path} : description identique à ${descs.get(desc)}`); descs.set(desc, path);
      if (title.length > 70) warnings.push(`${path} : title long (${title.length})`);
      if (desc.length > 170 || desc.length < 70) warnings.push(`${path} : description de ${desc.length} caractères`);
    }
    for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\balt="/.test(img)) errors.push(`${path} : image sans alt`);
    for (const [, j] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(j); } catch { errors.push(`${path} : JSON-LD invalide`); }
    }
    if (/<\/?x-/.test(html)) errors.push(`${path} : balise x- non remplacée`);
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, u] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(u)) continue;
      if (u.startsWith('#')) { if (u.length > 1 && !ids.has(u.slice(1))) errors.push(`${path} : ancre ${u} absente`); continue; }
      if (!u.startsWith('/')) { errors.push(`${path} : lien relatif « ${u} »`); continue; }
      const f = decodeURI(u.split(/[?#]/)[0]);
      if (!existsSync(join(dist, f.endsWith('/') ? f + 'index.html' : f)) || (!f.endsWith('/') && !/\.\w+$/.test(f))) errors.push(`${path} : lien cassé ${u}`);
    }
  }
  return { errors, warnings };
}
