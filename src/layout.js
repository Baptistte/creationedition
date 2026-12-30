// Gabarit unique : tête, navigation, pied de page et données structurées de toutes les pages.
const SERVICES = [
  ['Graphisme', '/services/creation-graphique-digitale/', [
    ['Logo & identité visuelle', '/services/creation-graphique-digitale/creation-logo-identite-visuelle/'],
    ['Flyers, cartes & imprimés', '/services/creation-graphique-digitale/supports-imprimes-print/'],
    ['Site internet', '/services/creation-graphique-digitale/creation-site-internet-frejus/'],
  ]],
  ['Broderie', '/services/broderie-marquage-textile/', [
    ['Broderie personnalisée', '/services/broderie-marquage-textile/broderie-personnalisee/'],
    ['Flocage & marquage', '/services/broderie-marquage-textile/flocage-marquage-textile/'],
    ['Vêtements de travail', '/services/broderie-marquage-textile/vetements-travail-personnalises/'],
    ['Broderie yachting', '/services/yachting/'],
  ]],
];
const LINKS = [['Réalisations', '/realisations/'], ['Blog', '/blog/'], ['À propos', '/a-propos/'], ['Contact', '/contact/']];
const BRAND = '<img src="/img/logo-creation-edition.png" width="480" height="194" alt="">';

function schema({ p, crumbs, isArticle, site }) {
  const org = `${site.url}/#organization`;
  const url = site.url + p.path;
  const full = ['/', '/contact/', '/a-propos/'].includes(p.path);
  const graph = [full ? {
    '@type': 'ProfessionalService', '@id': org, name: site.name, url: site.url + '/',
    description: 'Entreprise de graphisme et de broderie à Fréjus : logo, identité visuelle, impression, broderie et marquage textile.',
    logo: `${site.url}/img/logo-creation-edition.png`, image: `${site.url}/img/og.jpg`,
    telephone: site.phoneIntl, email: site.email, founder: { '@type': 'Person', name: 'Émilie' },
    address: { '@type': 'PostalAddress', streetAddress: site.street, postalCode: site.zip, addressLocality: site.city, addressRegion: 'Var', addressCountry: 'FR' },
    geo: { '@type': 'GeoCoordinates', latitude: site.lat, longitude: site.lng },
    areaServed: ['Fréjus', 'Saint-Raphaël', 'Var', 'Côte d’Azur'],
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
    sameAs: site.sameAs,
  } : { '@type': 'ProfessionalService', '@id': org, name: site.name, url: site.url + '/', telephone: site.phoneIntl,
    address: { '@type': 'PostalAddress', streetAddress: site.street, postalCode: site.zip, addressLocality: site.city, addressCountry: 'FR' } }];
  if (p.path === '/') graph.push({ '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url + '/', name: site.name, inLanguage: 'fr-FR', publisher: { '@id': org } });
  if (p.service) graph.push({ '@type': 'Service', name: p.service, description: p.description, url, provider: { '@id': org }, areaServed: ['Fréjus', 'Saint-Raphaël', 'Var', 'Côte d’Azur'] });
  if (isArticle) graph.push({
    '@type': 'Article', headline: p.h1, description: p.description, inLanguage: p.lang || 'fr', mainEntityOfPage: url,
    ...(p.published && { datePublished: p.published }), ...((p.updated || p.published) && { dateModified: p.updated || p.published }),
    ...(p.photo && { image: `${site.url}/img/${p.photo}-${p.photoW}.webp` }),
    author: { '@type': 'Person', name: 'Émilie', url: `${site.url}/a-propos/` }, publisher: { '@id': org },
  });
  if (crumbs.length > 1) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([u, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: site.url + u })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function layout({ p, body, crumbs, toc, related, isArticle, site, assets, esc, frDate, photo, photos }) {
  if (p.photo) p.photoW = photos[p.photo]?.sizes.at(-1);
  const url = site.url + p.path;
  const here = (u) => (p.path === u ? ' aria-current="page"' : '');
  const en = p.lang === 'en';
  const menu = `<li class="has-sub"><details><summary>Services</summary><div class="mega">${SERVICES.map(([n, u, subs]) => `<div><a class="mega-title" href="${u}"${here(u)}>${esc(n)}</a><ul>${subs.map(([a, b]) => `<li><a href="${b}"${here(b)}>${esc(a)}</a></li>`).join('')}</ul></div>`).join('')}</div></details></li>`
    + LINKS.map(([n, u]) => `<li><a href="${u}"${here(u)}>${n}</a></li>`).join('');
  const crumbHtml = crumbs.length > 1 ? `<nav class="crumbs wrap" aria-label="Fil d’Ariane"><ol>${crumbs.map(([u, n], i) => `<li>${i < crumbs.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>` : '';
  const maps = 'https://www.google.com/maps/search/?api=1&amp;query=25+Place+Dei+Doufin+83600+Fr%C3%A9jus';
  const cta = p.cta === false ? '' : `<section class="fin"><div class="in rose"><h2>${esc(p.ctaTitle || (en ? 'Tell us about your project' : 'Demander un devis'))}</h2><p>${esc(p.ctaText || (en ? 'Send us your logo, the garments you have in mind and the quantity. We reply with a free quote.' : 'Envoyez-nous votre logo ou votre idée, le support et la quantité. Le devis est gratuit.'))}</p><p class="gros"><a href="tel:${site.phoneIntl}">${site.phone}</a><a href="mailto:${site.email}">${site.email}</a></p><a class="btn" href="/contact/">${en ? 'Request a quote' : 'Demander un devis'}</a></div>
<div class="in"><h2>${en ? 'Visit <em>the workshop</em>' : 'Venir à <em>l’atelier</em>'}</h2><p>${esc(site.street)}<br>${site.zip} ${site.city}</p><p>${en ? 'Monday to Friday, 9 am to 5 pm, by appointment.' : 'Du lundi au vendredi, 9 h à 17 h, sur rendez-vous.'}</p><a class="btn btn--blanc" href="${maps}" rel="noopener">${en ? 'Open in Google Maps' : 'Voir sur Google Maps'}</a></div></section>`;
  const main = isArticle ? `<article class="article"${p.lang ? ` lang="${p.lang}"` : ''}>
<header class="article-head wrap"><p class="cat">${esc(p.category)}</p><h1>${esc(p.h1)}</h1>${p.lead ? `<p class="lead">${p.lead}</p>` : ''}
<p class="byline">${en ? 'By' : 'Par'} <a href="/a-propos/">Émilie</a>${en ? '' : ', graphiste et brodeuse à Fréjus'}${p.published ? ` <span>${en ? '' : 'Publié le '}<time datetime="${p.published}">${frDate(p.published, en ? 'en-GB' : 'fr-FR')}</time></span>` : ''}${p.updated && p.updated !== p.published ? ` <span>${en ? 'Updated' : 'Mis à jour le'} <time datetime="${p.updated}">${frDate(p.updated, en ? 'en-GB' : 'fr-FR')}</time></span>` : ''} <span>${p.minutes} min</span></p></header>
${p.photo ? `<div class="wrap article-photo">${photo(p.photo, { eager: true, sizes: '(min-width: 840px) 800px, 100vw' })}</div>` : ''}
<div class="wrap article-grid">${toc.length > 3 ? `<nav class="toc" aria-label="${en ? 'Contents' : 'Sommaire'}"><p>${en ? 'Contents' : 'Sommaire'}</p><ol>${toc.map(([i, t]) => `<li><a href="#${i}">${t}</a></li>`).join('')}</ol></nav>` : ''}<div class="prose">${body}</div></div>
${related ? `<section class="wrap related"><h2>${en ? 'Read next' : 'À lire ensuite'}</h2><ul class="articles">${related}</ul></section>` : ''}</article>` : body;
  return `<!DOCTYPE html>
<html lang="${p.lang || 'fr'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n<meta name="robots" content="max-image-preview:large">`}
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:type" content="${isArticle ? 'article' : 'website'}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/img/og.jpg">
<meta property="og:locale" content="${en ? 'en_GB' : 'fr_FR'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta name="twitter:card" content="summary_large_image">
${p.path === '/' ? '<meta name="google-site-verification" content="LD6l5XifAPHDIRZfQXVvPqWHv_9J63bXhCrELwdkk7k">' : ''}
<meta name="theme-color" content="#faf8f3">
<link rel="icon" href="/favicon.ico" sizes="32x32 48x48">
<link rel="icon" href="/favicon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/poppins-bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets.css}">
<script type="application/ld+json">${schema({ p, crumbs, isArticle, site })}</script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top"><div class="wrap">
<a class="brand" href="/" aria-label="${esc(site.name)}, accueil">${BRAND}</a>
<button type="button" class="burger" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu"><span></span></button>
<nav id="menu" aria-label="Principal"><ul>${menu}</ul><a class="btn" href="/contact/"${here('/contact/')}>Devis gratuit</a><a class="btn menu-tel" href="tel:${site.phoneIntl}">Appeler</a><p class="menu-infos">Atelier à ${site.city}, sur rendez-vous.<br>Du lundi au vendredi, 9 h à 17 h.</p></nav>
</div></header>
<main id="contenu">
${crumbHtml}
${main}
${cta}
</main>
<footer class="foot"><div class="wrap">
<div><a class="brand" href="/" aria-label="${esc(site.name)}, accueil">${BRAND}</a><address>${esc(site.street)}<br>${site.zip} ${site.city}<br><a href="tel:${site.phoneIntl}">${site.phone}</a><br><a href="mailto:${site.email}">${site.email}</a></address><p>Du lundi au vendredi, 9 h à 17 h.<br>Atelier ouvert sur rendez-vous.</p></div>
${SERVICES.map(([n, u, subs]) => `<div><p class="foot-title"><a href="${u}">${esc(n)}</a></p><ul>${subs.map(([a, b]) => `<li><a href="${b}">${esc(a)}</a></li>`).join('')}</ul></div>`).join('')}
<div><p class="foot-title">L’atelier</p><ul>${LINKS.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}<li><a href="${site.sameAs[2]}" rel="noopener">Instagram</a></li><li><a href="${site.sameAs[1]}" rel="noopener">Facebook</a></li><li><a href="${site.sameAs[3]}" rel="noopener">LinkedIn</a></li><li><a href="${site.sameAs[0]}" rel="noopener">Avis Google</a></li></ul></div>
<p class="legal">© ${new Date().getFullYear()} ${esc(site.name)} <a href="/mentions-legales/">Mentions légales</a> <a href="/politique-de-confidentialite/">Confidentialité</a> <a href="/cgv/">CGV</a></p>
</div></footer>
<div class="callbar"><a href="tel:${site.phoneIntl}">${en ? 'Call' : 'Appeler'}</a>${p.path === '/contact/' ? `<a href="mailto:${site.email}">Écrire un email</a>` : `<a href="/contact/">${en ? 'Request a quote' : 'Demander un devis'}</a>`}</div>
<script src="${assets.js}" defer></script>${p.path === '/' ? `\n<script src="${assets.formes}" defer></script>` : ''}
</body>
</html>
`;
}
