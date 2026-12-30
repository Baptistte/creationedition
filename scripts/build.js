// Générateur statique : src/ + public/ + admin/ -> dist/. Aucune dépendance.
import { readFileSync as read, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { layout } from '../src/layout.js';
import { check } from './check.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, process.env.DIST || 'dist');
const json = (f) => JSON.parse(read(join(SRC, 'data', f), 'utf8'));
const site = json('site.json');
const photos = json('photos.json');

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const esc = (s = '') => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// Espaces insécables avant la ponctuation double et dans les guillemets, hors balises
const nbsp = (h) => h.replace(/>[^<]+/g, (s) => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'));
const slugify = (s) => s.replace(/<[^>]+>/g, '').replace(/&\w+;/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Chaque fichier source commence par <!--{ JSON }-->
function load(file) {
  const raw = read(file, 'utf8');
  const m = raw.match(/^\s*<!--(\{[\s\S]*?\})-->/);
  if (!m) throw new Error(`En-tête JSON absent : ${file}`);
  try { return { ...JSON.parse(m[1]), body: raw.slice(m[0].length).trim(), file }; }
  catch (e) { throw new Error(`En-tête JSON invalide dans ${file} : ${e.message}`); }
}

function photo(slug, { alt, sizes = '(min-width: 900px) 50vw, 100vw', eager, cls } = {}) {
  const p = photos[slug];
  if (!p) throw new Error(`Photo inconnue : ${slug}`);
  const last = p.sizes.at(-1);
  return `<img src="/img/${slug}-${last}.webp" srcset="${p.sizes.map((w) => `/img/${slug}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${last}" height="${Math.round(p.h * last / p.w)}" alt="${esc(alt ?? p.alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const figure = (slug, o = {}) => {
  const p = photos[slug];
  const img = photo(slug, o);
  const cap = o.caption ?? p.client ? `<b>${esc(p.client)}</b> ${esc(p.technique)}` : `<b>${esc(p.technique)}</b>`;
  const links = p.links && o.filter ? `<span class="liens">${p.links.map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</span>` : '';
  return `<figure class="photo${o.cls ? ' ' + o.cls : ''}" data-kind="${p.cat}"${o.filter ? ` data-cat="${p.cat}"` : ''}>${img}<figcaption>${cap}${links}</figcaption></figure>`;
};
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? true]));

const articles = walk(join(SRC, 'articles')).filter((f) => f.endsWith('.html')).map((f) => {
  const a = load(f);
  a.slug = relative(join(SRC, 'articles'), f).replace(/\.html$/, '');
  a.path = `/blog/articles/${a.slug}.html`;
  a.minutes = Math.max(1, Math.round(a.body.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));
  return a;
}).sort((a, b) => (b.published || '').localeCompare(a.published || '') || a.slug.localeCompare(b.slug));
const bySlug = Object.fromEntries(articles.map((a) => [a.slug, a]));
const frDate = (d, locale = 'fr-FR') => new Date(d + 'T12:00:00Z').toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const card = (a) => `<li data-cat="${esc(a.category)}"><a href="${a.path}"${a.lang ? ` lang="${a.lang}"` : ''}>${a.photo ? photo(a.photo, { alt: '', sizes: '(min-width: 800px) 380px, 100vw' }) : ''}<span class="in"><span class="cat">${esc(a.category)}</span><strong>${a.lang === 'en' ? esc(a.h1) : nbsp('>' + esc(a.h1)).slice(1)}</strong><span class="desc">${a.lang === 'en' ? esc(a.description) : nbsp('>' + esc(a.description)).slice(1)}</span></span></a></li>`;

// Balises maison : <x-photo>, <x-gallery>, <x-articles>
function expand(html, file) {
  return html
    .replace(/<x-photo\s+([^>]*?)\/?>(?:<\/x-photo>)?/g, (_, s) => {
      const a = attrs(s);
      const o = { alt: a.alt, sizes: a.sizes, eager: a.eager, cls: a.class, caption: a.caption };
      return a.plain ? photo(a.slug, o) : figure(a.slug, o);
    })
    .replace(/<x-gallery\s*([^>]*?)\/?>(?:<\/x-gallery>)?/g, (_, s) => {
      const a = attrs(s);
      const list = a.slugs ? a.slugs.split(',').map((x) => x.trim())
        : Object.keys(photos).filter((k) => !a.cats || a.cats.split(',').includes(photos[k].cat));
      return `<div class="gallery${a.class ? ' ' + a.class : ''}"${a.id ? ` id="${a.id}"` : ''}>${list.map((k) => figure(k, { sizes: '(min-width: 1000px) 33vw, (min-width: 600px) 50vw, 100vw', filter: true })).join('')}</div>`;
    })
    .replace(/<x-articles\s*([^>]*?)\/?>(?:<\/x-articles>)?/g, (_, s) => {
      const a = attrs(s);
      const list = a.slugs ? a.slugs.split(',').map((x) => {
        const it = bySlug[x.trim()];
        if (!it) throw new Error(`Article inconnu « ${x} » dans ${file}`);
        return it;
      }) : articles;
      return `<ul class="articles"${a.id ? ` id="${a.id}"` : ''}>${list.map(card).join('')}</ul>`;
    });
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(ROOT, 'public'), DIST, { recursive: true });
cpSync(join(ROOT, 'admin'), join(DIST, 'admin'), { recursive: true });
const hash = (f) => createHash('md5').update(read(join(ROOT, 'public', f))).digest('hex').slice(0, 8);
const assets = { css: `/site.css?v=${hash('site.css')}`, js: `/site.js?v=${hash('site.js')}`, formes: `/formes.js?v=${hash('formes.js')}` };

const pages = walk(join(SRC, 'pages')).filter((f) => f.endsWith('.html')).map((f) => {
  const p = load(f);
  const rel = relative(join(SRC, 'pages'), f);
  p.path = '/' + rel.replace(/index\.html$/, '');
  return p;
});
const names = Object.fromEntries(pages.map((p) => [p.path, p.crumb || p.h1 || p.title]));

const out = [];
for (const p of [...pages, ...articles]) {
  const isArticle = 'slug' in p;
  // Fil d'Ariane : uniquement les niveaux qui existent vraiment
  const crumbs = [];
  if (isArticle) crumbs.push(['/', 'Accueil'], ['/blog/', 'Blog'], [p.path, p.h1]);
  else if (p.path !== '/' && !p.path.endsWith('.html')) {
    const parts = p.path.split('/').filter(Boolean);
    crumbs.push(['/', 'Accueil']);
    parts.forEach((_, i) => { const u = '/' + parts.slice(0, i + 1).join('/') + '/'; if (names[u]) crumbs.push([u, names[u]]); });
  }
  let body = expand(p.lang === 'en' ? p.body : nbsp(p.body), p.file);
  let toc = [];
  if (isArticle) {
    const seen = new Set();
    body = body.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (m, at = '', t) => {
      let id = (at.match(/id="([^"]+)"/) || [])[1];
      if (!id) { id = slugify(t) || 'section'; while (seen.has(id)) id += '-2'; at += ` id="${id}"`; }
      seen.add(id); toc.push([id, t.replace(/<[^>]+>/g, '').trim()]);
      return `<h2${at}>${t}</h2>`;
    });
  }
  const related = isArticle ? (p.related?.length ? p.related.map((s) => { if (!bySlug[s]) throw new Error(`Article lié inconnu « ${s} » dans ${p.slug}`); return bySlug[s]; })
    : articles.filter((a) => a !== p && a.category === p.category).slice(0, 3)).map(card).join('') : '';
  if (p.lang !== 'en') for (const k of ['h1', 'lead', 'ctaTitle', 'ctaText']) if (p[k]) p[k] = nbsp('>' + p[k]).slice(1);
  const html = layout({ p, body, crumbs, toc, related, isArticle, site, assets, esc, frDate, photo, photos });
  const file = join(DIST, p.path.endsWith('/') ? p.path + 'index.html' : p.path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  out.push({ path: p.path, html, noindex: p.noindex, updated: p.updated || p.published });
}

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${out.filter((o) => !o.noindex)
  .map((o) => `  <url><loc>${site.url}${o.path}</loc>${o.updated ? `<lastmod>${o.updated}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);

// Les anciennes adresses d'images restent valides
const legacy = Object.entries(photos).flatMap(([k, p]) => p.from ? [p.from, p.from.replace(/\.\w+$/, '.webp')].map((f) => `${f} /img/${k}-${p.sizes.at(-1)}.webp 301`) : []);
writeFileSync(join(DIST, '_redirects'), read(join(ROOT, 'public/_redirects'), 'utf8').trimEnd() + '\n\n# Anciennes images (généré)\n' + legacy.join('\n') + '\n');

const { errors, warnings } = check(DIST, out);
warnings.forEach((w) => console.warn('⚠︎ ' + w));
errors.forEach((e) => console.error('✗ ' + e));
console.log(`${out.length} pages (${articles.length} articles), ${errors.length} erreur(s), ${warnings.length} avertissement(s)`);
if (errors.length) process.exit(1);
