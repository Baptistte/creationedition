// Menu, filtres et chargement différé du widget d'avis. Tout le contenu reste lisible sans JavaScript.
const menu = document.getElementById('menu'), burger = document.querySelector('.burger');
const basculer = (ouvert) => {
  menu.classList.toggle('open', ouvert); burger.setAttribute('aria-expanded', ouvert);
  burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
  document.querySelectorAll('main, .foot, .callbar').forEach((el) => { el.inert = ouvert; });
  // sur une page de service, la rubrique s'ouvre d'elle-même
  if (ouvert) { const d = menu.querySelector('details'); d.open = !!d.querySelector('[aria-current]'); menu.scrollTop = 0; }
};
burger?.addEventListener('click', () => basculer(!menu.classList.contains('open')));
menu?.addEventListener('click', (e) => { if (e.target.closest('a') && menu.classList.contains('open')) basculer(false); });
matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches && menu.classList.contains('open')) basculer(false); });
const subs = [...document.querySelectorAll('.has-sub details')];
subs.forEach((d) => d.addEventListener('toggle', () => d.open && subs.forEach((o) => { if (o !== d) o.open = false; })));
document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub, .burger')) subs.forEach((d) => { d.open = false; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { subs.forEach((d) => { d.open = false; }); if (menu?.classList.contains('open')) { burger.click(); burger.focus(); } } });

// <div class="filters" data-target="id"><button data-filter="broderie">
document.querySelectorAll('.filters').forEach((bar) => bar.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll(`#${bar.dataset.target} > [data-cat]`).forEach((el) => { el.hidden = b.dataset.filter !== '' && el.dataset.cat !== b.dataset.filter; });
}));

// Téléphone : le blog s'affiche par lots de 12 articles
const liste = document.getElementById('liste');
if (liste && matchMedia('(max-width: 800px)').matches) {
  let lot = 12;
  const plus = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn--line plus', textContent: 'Afficher plus d’articles' });
  const maj = () => { const vus = [...liste.children].filter((li) => !li.hidden); vus.forEach((li, i) => li.classList.toggle('suite', i >= lot)); plus.hidden = vus.length <= lot; };
  plus.addEventListener('click', () => { const suivant = liste.querySelector('li.suite:not([hidden]) a'); lot += 12; maj(); suivant?.focus({ preventScroll: true }); });
  document.querySelector('.filters[data-target="liste"]')?.addEventListener('click', (e) => { if (e.target.closest('button')) { lot = 12; maj(); } });
  liste.after(plus); maj();
}

// Téléphone : la barre du bas s'efface quand un bouton de devis est déjà à l'écran
const barre = document.querySelector('.callbar'), devis = [...document.querySelectorAll('.txt .btn, .page-head .btn[href="/contact/"], .fin .rose .btn')];
if (barre && devis.length) {
  const visibles = new Set();
  const suivre = new IntersectionObserver((en) => { en.forEach((e) => (e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target))); barre.classList.toggle('cache', visibles.size > 0); });
  devis.forEach((b) => suivre.observe(b));
}

const reviews = document.querySelector('[data-reviews]');
if (reviews) new IntersectionObserver((en, o) => {
  if (!en[0].isIntersecting) return; o.disconnect();
  const s = document.createElement('script'); s.src = 'https://static.elfsight.com/platform/platform.js'; s.async = true; document.body.append(s);
}, { rootMargin: '600px' }).observe(reviews);

// Défilement : les photos glissent dans leur cadre, l'ouverture se décale, les blocs montent en arrivant.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cadres = [...document.querySelectorAll('.vue > img, .page-head .photo:not([data-kind="web"], [data-kind="logo"]) > img')].map((img) => ({ img, cadre: img.parentElement, vu: false }));
  const ouverture = document.querySelector('.ouverture'), txt = ouverture?.querySelector('.txt'), trio = ouverture ? [...ouverture.querySelectorAll('.trio img')] : [];
  let prevu = 0;
  const glisser = () => {
    prevu = 0;
    const h = innerHeight, y = scrollY;
    cadres.filter((c) => c.vu).map((c) => { const r = c.cadre.getBoundingClientRect(); return [c.img, (r.top + r.height / 2 - h / 2) / (h / 2 + r.height / 2)]; })
      .forEach(([img, p]) => { img.style.translate = `0 ${(-Math.max(-1, Math.min(1, p)) * 36).toFixed(1)}px`; });
    if (ouverture && y < ouverture.offsetHeight + 100) {
      txt.style.translate = `0 ${(y * .1).toFixed(1)}px`;
      const large = innerWidth > 1000;
      trio.forEach((img, i) => { img.style.translate = large && i !== 1 ? `0 ${(-Math.min(44, y * (i ? .1 : .06))).toFixed(1)}px` : ''; });
    }
  };
  const demander = () => { prevu ||= requestAnimationFrame(glisser); };
  const voir = new IntersectionObserver((en) => { en.forEach((e) => { cadres.find((c) => c.cadre === e.target).vu = e.isIntersecting; }); demander(); }, { rootMargin: '100px' });
  cadres.forEach((c) => voir.observe(c.cadre));
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', demander);

  const arrivee = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('la'); arrivee.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.col, .gallery > *, .articles > li, .moit > *, .split > *, .fin > *, .lect, .steps > li').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.style.setProperty('--rang', [...el.parentElement.children].indexOf(el) % 4);
    el.classList.add('arrive'); arrivee.observe(el);
  });
}
