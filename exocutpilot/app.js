/**
 * ExoCut Pilot — Navigation documentaire interne.
 * Les articles sont intégrés à index.html : aucune requête vers data/*.txt
 * ou data/*.json n'est nécessaire, y compris en ouvrant index.html en local.
 */
(() => {
  'use strict';
  const home = document.getElementById('home-view');
  const reader = document.getElementById('document-view');
  const breadcrumb = document.getElementById('doc-breadcrumb');
  const articles = Array.from(document.querySelectorAll('[data-doc-id]'));
  const links = Array.from(document.querySelectorAll('[data-document-link]'));
  const homeTitle = 'ExoCut Pilot — Studio de montage vidéo libre et hors ligne';
  let previousRoute = '';

  const docs = new Map(articles.map(article => [article.dataset.docId, article]));

  function showRoute() {
    const hash = decodeURIComponent(location.hash || '#accueil');
    const routeMatch = /^#\/documents\/([a-z-]+)$/.exec(hash);
    const slug = routeMatch && docs.has(routeMatch[1]) ? routeMatch[1] : null;
    const route = slug ? `document:${slug}` : 'home';
    const changed = route !== previousRoute;

    home.hidden = Boolean(slug);
    reader.hidden = !slug;

    articles.forEach(article => {
      article.hidden = article.dataset.docId !== slug;
    });
    links.forEach(link => {
      if (link.closest('.document-sidebar')) {
        if (slug === link.dataset.documentLink) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    });

    if (slug) {
      const article = docs.get(slug);
      const heading = article.querySelector('h1');
      breadcrumb.textContent = heading.textContent;
      document.title = heading.textContent + ' — ExoCut Pilot';
      if (changed) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        heading.focus({ preventScroll: true });
      }
    } else {
      document.title = homeTitle;
      if (hash.startsWith('#') && !hash.startsWith('#/')) {
        requestAnimationFrame(() => {
          const target = document.getElementById(hash.slice(1));
          if (target) target.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      } else if (changed) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
    previousRoute = route;
  }

  window.addEventListener('hashchange', showRoute);
  showRoute();

  // Le manuel reste consultable sans serveur, avec filtrage local des chapitres.
  const search = document.getElementById('guide-search');
  const chapters = Array.from(document.querySelectorAll('[data-guide-chapter]'));
  const feedback = document.getElementById('guide-search-count');
  const empty = document.getElementById('guide-empty');
  const normalize = value => value.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  function filterChapters() {
    const query = normalize(search.value.trim());
    let visible = 0;
    chapters.forEach(chapter => {
      const matches = !query || normalize(chapter.textContent).includes(query);
      chapter.hidden = !matches;
      if (matches) visible++;
    });
    feedback.textContent = query ? `${visible} chapitre${visible > 1 ? 's' : ''} trouvé${visible > 1 ? 's' : ''} sur ${chapters.length}` : `${chapters.length} chapitres dans le guide`;
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filterChapters);
  filterChapters();
})();
