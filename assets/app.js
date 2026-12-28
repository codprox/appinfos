/* AppInfos | Site statique. Navigation interne uniquement : aucun check.json/TXT. */
(() => {
  'use strict';
  const raw = Array.isArray(window.APPINFOS_PROJECTS) ? window.APPINFOS_PROJECTS : [];
  const projects = raw.filter(p => p && p.id && p.title && p.publish !== false);
  const names = { desktop:'Desktop', mobile:'Mobile', web:'Web', pwa:'PWA', ia:'Intelligence artificielle', autre:'Autres' };
  const colors = [ ['#7469ce','#242a56'],['#55b9b4','#173e58'],['#d590ad','#51284f'],['#b5a0f0','#24356a'],['#c3a169','#4e3c40'],['#6e95d9','#1b3e5b'] ];
  const state = { category:'tous', query:'', sort:'featured' };
  const grid = document.getElementById('project-grid');
  const filters = document.getElementById('category-filters');
  const count = document.getElementById('result-count');
  const dialog = document.getElementById('project-dialog');
  const detail = document.getElementById('project-detail');
  const empty = document.getElementById('empty-state');
  let toastTimeout;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const years = p => Number(p.year) || 0;
  const kind = p => names[p.category] || 'Autres';
  const safeMedia = value => typeof value === 'string' && /^\.\/media\/[a-z0-9_./-]+\.(?:jpg|jpeg|png|webp|gif)$/i.test(value) && !value.includes('..') ? value : '';
  const safeExternal = value => typeof value === 'string' && /^https:\/\/[a-z0-9][^\s<>"']*$/i.test(value) ? value : '';
  const art = (p, i, large=false) => {
    const [a,b] = colors[i % colors.length];
    const title = String(p.title || '?').trim();
    const letters = title.split(/[\s-]+/).filter(Boolean).map(w => w[0]).slice(0,2).join('').toUpperCase() || 'AI';
    const img = safeMedia(p.cover) || safeMedia(p.icon);
    return img ? `<img src="${esc(img)}" alt="Visuel de ${esc(title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.hidden=false"><span class="card-art" style="--a:${a};--b:${b}" hidden><span class="card-art__symbol">${esc(letters)}</span></span>`
      : `<span class="card-art" style="--a:${a};--b:${b}"><span class="card-art__symbol">${esc(letters)}</span></span>`;
  };
  function getSorted() {
    const matches = projects.filter(p => {
      if (state.category !== 'tous' && (p.category || 'autre') !== state.category) return false;
      const haystack = norm([p.title, p.description, p.category, ...(p.technologies || [])].join(' '));
      return haystack.includes(norm(state.query.trim()));
    });
    matches.sort((a,b) => {
      if(state.sort==='name') return String(a.title).localeCompare(String(b.title),'fr');
      if(state.sort==='recent') return years(b)-years(a) || String(a.title).localeCompare(String(b.title),'fr');
      return Number(!!b.featured)-Number(!!a.featured) || years(b)-years(a) || String(a.title).localeCompare(String(b.title),'fr');
    });
    return matches;
  }
  function renderFilters() {
    const labels = [['tous','Tous les projets'],['desktop','Desktop'],['mobile','Mobile'],['web','Web'],['pwa','PWA'],['ia','IA'],['autre','Autres']];
    const entries = labels.filter(([key]) => key === 'tous' || projects.some(p => (p.category || 'autre') === key));
    filters.innerHTML = entries.map(([key,label]) => {
      const n = key === 'tous' ? projects.length : projects.filter(p => (p.category || 'autre') === key).length;
      return `<button type="button" class="filter-btn" data-category="${key}" aria-pressed="${state.category===key}">${label}<em>${n}</em></button>`;
    }).join('');
  }
  function renderGrid() {
    const results = getSorted();
    count.textContent = `${results.length} réalisation${results.length>1?'s':''} ${results.length===projects.length ? 'à découvrir' : 'sur '+projects.length}`;
    empty.hidden = results.length !== 0;
    grid.hidden = results.length === 0;
    grid.innerHTML = results.map(p => {
      const idx = Math.max(0,projects.indexOf(p));
      const privateCode = p.visibility !== 'public';
      return `<article class="project-card">
        <button class="project-card__preview" type="button" data-open="${esc(p.id)}" aria-label="Voir la présentation de ${esc(p.title)}">
          ${art(p,idx)}<span class="preview-tag">${esc(kind(p))}</span><span class="preview-arrow" aria-hidden="true">↗</span>
        </button>
        <div class="project-card__body"><div class="card-meta"><span class="card-meta__category">${esc(kind(p))}</span><span>${p.year ? esc(p.year) : 'Réalisation'}</span></div>
          <h3>${esc(p.title)}</h3><p class="project-card__description">${esc(p.description || 'Découvrez ce projet et son univers. Une réalisation de notre atelier numérique.')}</p>
          <div class="card-footer"><span class="visibility-tag ${privateCode?'':'visibility-tag--public'}">${privateCode?'Code privé':'Code public'}</span><button class="card-detail-btn" data-open="${esc(p.id)}" type="button">Découvrir →</button></div>
        </div></article>`;
    }).join('');
  }
  function toast(message) {
    const box = document.getElementById('toast'); box.textContent = message; box.classList.add('is-visible'); clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => box.classList.remove('is-visible'), 3100);
  }
  function dialogHtml(p) {
    const idx = Math.max(0,projects.indexOf(p));
    const privateCode = p.visibility !== 'public';
    const demo = p.demo_public ? safeExternal(p.demo_url) : '';
    const source = !privateCode ? safeExternal(p.repo_url) : '';
    const technologies = Array.isArray(p.technologies) ? p.technologies.filter(x => typeof x === 'string').slice(0,8) : [];
    return `<div class="detail-banner">${art(p,idx,true)}</div><div class="detail-content">
       <div class="detail-kicker">${esc(kind(p))}<span>·</span>${privateCode?'Présentation publique / code privé':'Projet à code public'}</div>
       <h2 class="detail-title" id="detail-title">${esc(p.title)}</h2>
       <p class="detail-description">${esc(p.description || 'Découvrez les principaux éléments de cette réalisation et son positionnement.')}</p>
       <div class="detail-data"><div><span>Catégorie</span><strong>${esc(kind(p))}</strong></div><div><span>Année</span><strong>${esc(p.year || 'Non précisée')}</strong></div><div><span>Version</span><strong>${esc(p.version || 'Non précisée')}</strong></div></div>
       ${technologies.length ? `<div class="detail-tech">${technologies.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}
       <div class="detail-note"><span class="detail-note__icon">${privateCode?'◈':'✳'}</span><span>${privateCode ? 'Ce projet est présenté à titre de démonstration et de portfolio. Son code source et ses fichiers de développement ne sont pas disponibles publiquement.' : 'Cette réalisation est identifiée comme publique. Seuls les liens explicitement autorisés sont proposés.'}${p.has_index && !demo ? ' Une page index existe dans son dossier, mais elle n’est pas publiée automatiquement comme démonstration.' : ''}</span></div>
       <div class="detail-actions">
         ${demo ? `<a class="btn btn--dark" target="_blank" rel="noopener noreferrer" href="${esc(demo)}">Ouvrir la démonstration <span>↗</span></a>`:''}
         ${source ? `<a class="btn btn--dark" target="_blank" rel="noopener noreferrer" href="${esc(source)}">Consulter le code public <span>↗</span></a>`:''}
         <button class="btn btn--secondary" type="button" id="copy-project-link">Copier le lien de cette fiche <span>↗</span></button>
       </div></div>`;
  }
  function syncRoute() {
    const encoded = window.location.hash.slice(1);
    if(!encoded.startsWith('projet/')) { if(dialog.open) dialog.close(); return; }
    const slug = decodeURIComponent(encoded.slice('projet/'.length));
    const found = projects.find(p => p.id === slug);
    if(!found){if(dialog.open) dialog.close();toast('Ce projet n’est pas présent dans le catalogue.');return;}
    detail.innerHTML = dialogHtml(found);
    if(!dialog.open) dialog.showModal();
  }
  function onClose() {
    if(window.location.hash.startsWith('#projet/')) window.location.hash='catalogue';
  }
  document.addEventListener('click', ev => {
    const open = ev.target.closest('[data-open]');
    if(open){ window.location.hash='projet/'+encodeURIComponent(open.dataset.open); return; }
    const cat = ev.target.closest('[data-category]');
    if(cat){ state.category=cat.dataset.category; renderFilters();renderGrid(); }
  });
  document.getElementById('search-input').addEventListener('input', e=>{ state.query=e.target.value;renderGrid(); });
  document.getElementById('sort-select').addEventListener('change', e=>{ state.sort=e.target.value;renderGrid(); });
  document.getElementById('reset-filters').addEventListener('click', ()=>{
    state.query='';state.category='tous';state.sort='featured';document.getElementById('search-input').value='';document.getElementById('sort-select').value='featured';renderFilters();renderGrid();
  });
  document.getElementById('detail-close').addEventListener('click', ()=>dialog.close());
  dialog.addEventListener('close',onClose);
  dialog.addEventListener('click', ev => {if(ev.target===dialog) dialog.close();});
  detail.addEventListener('click', async ev=>{
    if(!ev.target.closest('#copy-project-link'))return;
    const link = window.location.href;
    try { await navigator.clipboard.writeText(link);toast('Lien de la fiche copié !'); }
    catch { const el=document.createElement('textarea');el.value=link;el.style.position='fixed';document.body.appendChild(el);el.select();const ok=document.execCommand('copy');el.remove();toast(ok?'Lien copié !':'Copiez le lien depuis la barre d’adresse.'); }
  });
  window.addEventListener('hashchange',syncRoute);
  const menuToggle=document.getElementById('menu-toggle'); const mobileNav=document.getElementById('mobile-nav');
  menuToggle.addEventListener('click',()=>{ mobileNav.hidden=!mobileNav.hidden;menuToggle.setAttribute('aria-expanded',String(!mobileNav.hidden));menuToggle.setAttribute('aria-label',mobileNav.hidden?'Ouvrir le menu':'Fermer le menu'); });
  mobileNav.addEventListener('click',e=>{if(e.target.closest('a')){mobileNav.hidden=true;menuToggle.setAttribute('aria-expanded','false');}});
  document.getElementById('current-year').textContent=String(new Date().getFullYear());
  document.getElementById('stat-total').textContent=projects.length;
  document.getElementById('stat-desktop').textContent=projects.filter(p=>p.category==='desktop').length;
  document.getElementById('stat-mobile').textContent=projects.filter(p=>p.category==='mobile').length;
  document.getElementById('stat-web').textContent=projects.filter(p=>['web','pwa'].includes(p.category)).length;
  renderFilters();renderGrid();syncRoute();
  if(!projects.length) {grid.innerHTML='<div class="loading-state">Catalogue indisponible : générez les données avec <code>python scripts/build_catalog.py</code>.</div>';}
})();
