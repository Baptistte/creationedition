// Menu, filtres et chargement différé du widget d'avis. Tout le contenu reste lisible sans JavaScript.
const menu = document.getElementById('menu'), burger = document.querySelector('.burger');
burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
const subs = [...document.querySelectorAll('.has-sub details')];
subs.forEach((d) => d.addEventListener('toggle', () => d.open && subs.forEach((o) => { if (o !== d) o.open = false; })));
document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub')) subs.forEach((d) => { d.open = false; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { subs.forEach((d) => { d.open = false; }); if (menu?.classList.contains('open')) { burger.click(); burger.focus(); } } });

// <div class="filters" data-target="id"><button data-filter="broderie">
document.querySelectorAll('.filters').forEach((bar) => bar.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll(`#${bar.dataset.target} > [data-cat]`).forEach((el) => { el.hidden = b.dataset.filter !== '' && el.dataset.cat !== b.dataset.filter; });
}));

const reviews = document.querySelector('[data-reviews]');
if (reviews) new IntersectionObserver((en, o) => {
  if (!en[0].isIntersecting) return; o.disconnect();
  const s = document.createElement('script'); s.src = 'https://static.elfsight.com/platform/platform.js'; s.async = true; document.body.append(s);
}, { rootMargin: '600px' }).observe(reviews);
