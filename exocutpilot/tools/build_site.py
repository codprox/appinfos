from pathlib import Path
import json, re, html
base=Path(__file__).resolve().parent.parent
D=base/'data'
esc=lambda s: html.escape(str(s),quote=True)
check=json.loads((base/'check.json').read_text(encoding='utf-8'))
guide=json.loads((D/'guide.json').read_text(encoding='utf-8'))
charter=json.loads((D/'charte.json').read_text(encoding='utf-8'))
drive_url=check['download']['windows_x64']
assert drive_url.startswith('https://drive.google.com/file/d/')

def docplain(filename):
    content=(D/filename).read_text(encoding='utf-8').strip()
    chunks=re.split(r'\n\s*\n',content)
    items=[]
    for i,par in enumerate(chunks):
        par=par.strip()
        if not par: continue
        if i==0: # title already in page heading
            continue
        if re.match(r'^\d+\.\s',par):
            title,_,body=par.partition('. ')
            # separate heading from first sentence using the next '. '
            heading, sep, rest=body.partition('. ')
            if sep: items.append(f'<section class="legal-clause"><div class="clause-number">{esc(title).zfill(2)}</div><div><h3>{esc(heading)}</h3><p>{esc(rest)}</p></div></section>')
            else: items.append(f'<p>{esc(par)}</p>')
        elif par.startswith('Version de travail'):
            items.append(f'<div class="notice-note"><span aria-hidden="true">ⓘ</span><span>{esc(par)}</span></div>')
        elif par.startswith('Contact'):
            items.append(f'<p class="endnote">{esc(par)}</p>')
        else:
            items.append(f'<p>{esc(par)}</p>')
    return '\n'.join(items)

route_labels=[
 ('presentation',"Présentation de l’application","Découvrir le logiciel, ses modules et sa philosophie."),
 ('guide','Guide utilisateur','Premiers pas, montage, capture, audio et export.'),
 ('confidentialite','Confidentialité','Traitement local et protection des fichiers.'),
 ('conditions',"Conditions d’utilisation","Droits, licences et règles d’utilisation."),
 ('version','Informations de version','Compatibilité, édition et support.'),
 ('charte',"Charte d’usage","Nos principes pour une création responsable."),
]

def route_link(slug,label,cls=''):
    return f'<a href="#/documents/{esc(slug)}" data-document-link="{esc(slug)}" class="{esc(cls)}">{esc(label)}</a>'

def docarticle(slug,title,kicker,lead,inside):
    return f'''<article class="doc-article" data-doc-id="{esc(slug)}" hidden>
    <div class="doc-eyebrow">{esc(kicker)} <span class="dot-sep">·</span> ExoCut Pilot</div>
    <h1 tabindex="-1">{esc(title)}</h1>
    <p class="doc-lead">{esc(lead)}</p>
    <div class="doc-body">{inside}</div>
    <div class="doc-bottom"><span>Documentation ExoCut Pilot · EXPONENTIEL-GABON</span>{route_link('guide','Consulter le guide →','doc-next')}</div>
    </article>'''

about=docplain('about_web.txt')
about_content=f'''<figure class="doc-figure"><img src="icons/About.PNG" alt="Fenêtre À propos d’ExoCut Pilot" loading="lazy"><figcaption>Fenêtre « À propos » du logiciel</figcaption></figure><div class="prose-flow">{about}</div>'''
privacy=docplain('privacy_web.txt')
terms=docplain('terms_conditions_web.txt')

chapters=[]
for n,chapter in enumerate(guide['chapters'],1):
    chapter_id=f'guide-chap-{n}'
    chapters.append(f'<section class="guide-chapter" id="{chapter_id}" data-guide-chapter><span class="chapter-index">CHAPITRE {n:02d}</span><h3>{esc(chapter["title"])}</h3><p>{esc(chapter["content"])}</p></section>')
shortcutrows=''.join(f'<tr><th scope="row"><kbd>{esc(k["keys"])}</kbd></th><td>{esc(k["action"])}</td></tr>' for k in guide['shortcuts'])
guide_content=f'''<div class="doc-intro-row"><div><span class="small-label">Édition {esc(guide['version'])}</span><p>{esc(guide['overview'])}</p></div><span class="small-label">Mis à jour le {esc(guide['updated'])}</span></div>
    <div class="guide-tools"><label for="guide-search">Rechercher dans le guide</label><input type="search" id="guide-search" autocomplete="off" placeholder="Ex. mixeur, CapturePilot, MP4…"><p id="guide-search-count" class="search-feedback" aria-live="polite"></p></div>
    <h2>Les étapes du manuel</h2><div class="guide-chapters">{''.join(chapters)}</div><p id="guide-empty" hidden>Aucun chapitre ne correspond à votre recherche.</p>
    <h2>Raccourcis clavier</h2><div class="table-wrap"><table class="shortcut-table"><thead><tr><th>Raccourci</th><th>Action</th></tr></thead><tbody>{shortcutrows}</tbody></table></div>'''

meta_items=[('Version',check['version']),('Plateforme',check['platform']),('Éditeur','EXPONENTIEL-GABON'),('Compte requis','Non'),('Paiement requis','Non'),('Assistance',check['support']['email'])]
meta_cards=''.join(f'<div class="meta-cell"><span>{esc(k)}</span><strong>{esc(v)}</strong></div>' for k,v in meta_items)
version_content=f'''<div class="meta-grid">{meta_cards}</div><div class="doc-info-panel"><h2>Obtenir ExoCut Pilot</h2><p>Le lien de distribution Windows indiqué dans les métadonnées du projet est disponible sur Google Drive.</p><a href="{esc(drive_url)}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Ouvrir le téléchargement <span aria-hidden="true">↗</span></a><p class="fineprint">Lien externe fourni dans le fichier check.json du projet. Le contenu distant n’est pas contrôlé par ce site.</p></div>'''
charter_items=''.join(f'<div class="charter-item"><span class="charter-number">{i:02d}</span><h3>{esc(item["title"])}</h3><p>{esc(item["description"])}</p></div>' for i,item in enumerate(charter,1))
charter_content=f'<div class="charter-grid">{charter_items}</div>'
docs=[
    docarticle('presentation','Présentation de l’application','Découvrir','Un studio de montage vidéo libre, pensé pour créer localement et sans abonnement.',about_content),
    docarticle('guide','Guide utilisateur','Apprendre','Un guide complet, organisé par tâches et consultable directement sur cette page.',guide_content),
    docarticle('confidentialite','Politique de confidentialité','Vie privée','Comment ExoCut Pilot gère les projets, les médias, les captures et les informations locales.',privacy),
    docarticle('conditions','Conditions d’utilisation','Informations légales','Licences, responsabilités et bonnes pratiques applicables à l’utilisation du logiciel.',terms),
    docarticle('version','Informations de version','Fiche technique','Les informations publiques de la version actuelle du logiciel.',version_content),
    docarticle('charte','Charte d’usage','Nos engagements','Les principes essentiels d’une création vidéo libre, respectueuse et responsable.',charter_content)
]

support_tiles=[('presentation','file-text','Présentation de l’application','Une vue d’ensemble du logiciel et de son approche.'),('guide','book-open','Guide utilisateur','Les étapes pour prendre ExoCut Pilot en main.'),('confidentialite','shield','Confidentialité','Comment vos contenus et projets sont traités.'),('conditions','scale','Conditions d’utilisation','Licence, droits et responsabilité des utilisateurs.'),('version','cpu','Informations de version','Version, configuration et assistance.'),('charte','sparkles','Charte d’usage','Liberté, qualité et respect des créations.')]
icons={
 'file-text':'▣','book-open':'☷','shield':'◇','scale':'≡','cpu':'⌘','sparkles':'✧'
}
tiles=''.join(f'''<a class="doc-card" href="#/documents/{slug}" data-document-link="{slug}"><div class="doc-icon" aria-hidden="true">{icons[ico]}</div><div><h3>{esc(name)}</h3><p>{esc(desc)}</p></div><span class="card-arrow" aria-hidden="true">↗</span></a>''' for slug,ico,name,desc in support_tiles)
sidebar=''.join(f'<a href="#/documents/{slug}" data-document-link="{slug}">{esc(label)}<span aria-hidden="true">›</span></a>' for slug,label,_ in route_labels)

htmlpage=f'''<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#08101c">
  <meta name="description" content="ExoCut Pilot, studio de montage vidéo gratuit, local et multipiste pour Windows, par EXPONENTIEL-GABON.">
  <title>ExoCut Pilot — Studio de montage vidéo libre et hors ligne</title>
  <link rel="icon" href="favicon.ico">
  <link rel="stylesheet" href="style.css">
  <script src="app.js" defer></script>
</head>
<body>
  <a href="#contenu" class="skip-link">Aller au contenu</a>
  <header class="site-header">
    <div class="header-inner container">
      <a class="brand" href="#accueil" aria-label="ExoCut Pilot — accueil"><img src="icon.png" width="34" height="34" alt=""><strong>ExoCut <em>Pilot</em></strong></a>
      <nav class="site-nav" aria-label="Navigation principale">
        <a href="#fonctions">Fonctionnalités</a>
        <a href="#apercu">Captures d’écran</a>
        <a href="#demarrer">Télécharger</a>
        <a href="#support">Documentation</a>
        <a href="#contact">Contact</a>
      </nav>
      <div class="header-tag">v{esc(check['version'])} <span>·</span> Windows</div>
    </div>
  </header>

  <main id="home-view">
    <div id="contenu" class="home-anchor"></div>
    <section id="accueil" class="hero container">
      <div class="hero-copy">
        <div class="eyebrow"><span class="glowdot" aria-hidden="true"></span> EXPONENTIEL-GABON <span class="slash">/</span> NOUS CRÉONS L’AVENIR</div>
        <h1>Imaginez. Montez.<br><span>Donnez vie à vos idées.</span></h1>
        <p class="hero-lead">Un studio de montage vidéo complet et gratuit, pensé pour les créateurs, les formateurs et les entreprises. <strong>Vos médias restent chez vous.</strong></p>
        <div class="hero-actions"><a class="btn btn-primary" href="#demarrer">Découvrir le téléchargement <span aria-hidden="true">↗</span></a><a class="btn btn-outline" href="#/documents/guide" data-document-link="guide">Consulter le guide <span aria-hidden="true">→</span></a></div>
        <div class="hero-metrics"><div><strong>30</strong><span>pistes au maximum</span></div><div><strong>100 %</strong><span>montage local</span></div><div><strong>0 €</strong><span>abonnement requis</span></div></div>
      </div>
      <div class="hero-visual"><div class="hero-image-glow"></div><div class="app-window"><div class="app-window-top"><span class="window-dots"><i></i><i></i><i></i></span><span>EXOCUT PILOT <span class="window-dot">•</span> STUDIO</span><span class="window-badge">MULTIPISTE</span></div><img src="icons/Interface_principale.PNG" alt="Interface principale d’ExoCut Pilot montrant le lecteur, les médias et la timeline" loading="eager"></div><div class="visual-caption"><span class="mini-signal" aria-hidden="true">✦</span> Un véritable espace de création, sur votre PC Windows</div></div>
    </section>

    <div class="section-divider container"></div>
    <section id="fonctions" class="features-section section-wrap container">
      <div class="section-heading"><div><div class="section-kicker">LE STUDIO</div><h2>Tout pour transformer vos idées en vidéo.</h2><p>Montage libre, tutoriels, automatisation et finalisation audio : retrouvez l’essentiel dans un seul environnement.</p></div><span class="section-number">01 / 04</span></div>
      <div class="features-grid">
        <article class="feature-card"><div class="feature-symbol">▤</div><h3>Timeline professionnelle</h3><p>Jusqu’à 10 pistes vidéo, 10 pistes texte et 10 pistes audio. Découpes, transitions, fondus et boucle A/B.</p><span class="feature-label">MONTAGE</span></article>
        <article class="feature-card"><div class="feature-symbol">◉</div><h3>CapturePilot & tutoriels</h3><p>Capture du bureau et des fenêtres Windows, microphone, CameraZoom et annotations pédagogiques.</p><span class="feature-label">FORMATION</span></article>
        <article class="feature-card"><div class="feature-symbol">✳</div><h3>Création automatique</h3><p>StoryMaker, SmartMontage et SceneTemplates avec effets, animations et transitions adaptables.</p><span class="feature-label">CRÉATION</span></article>
        <article class="feature-card"><div class="feature-symbol">≋</div><h3>Audio & narration</h3><p>Mixeur multipiste, enregistrement vocal, traitements Master et mesure AudioCheck LUFS.</p><span class="feature-label">SON</span></article>
        <article class="feature-card"><div class="feature-symbol">↗</div><h3>PublicationPilot</h3><p>Export MP4 et profils de diffusion : paysage, carré, vertical ou connexion limitée.</p><span class="feature-label">EXPORT</span></article>
        <article class="feature-card"><div class="feature-symbol">⌁</div><h3>Extensions locales</h3><p>Prise en charge facultative de Frei0r, de l’aperçu dotLottie et du filtrage RNNoise selon configuration.</p><span class="feature-label">EXTENSIONS</span></article>
      </div>
    </section>

    <section id="apercu" class="showcase-section section-wrap container">
      <div class="section-heading"><div><div class="section-kicker">EN IMAGES</div><h2>Découvrez ExoCut Pilot de l’intérieur.</h2><p>Les captures proviennent de l’application : depuis son démarrage jusqu’au mixage sonore.</p></div><span class="section-number">02 / 04</span></div>
      <div class="showcase-grid">
        <figure class="screenshot-card screenshot-large"><div class="screenshot-image"><img src="icons/Splascreen.PNG" alt="Écran de démarrage d’ExoCut Pilot avec chargement des modules" loading="lazy"></div><figcaption><span class="screenshot-n">01</span><div><strong>Un lancement soigné</strong><p>Le splash screen prépare votre studio de travail.</p></div></figcaption></figure>
        <figure class="screenshot-card"><div class="screenshot-image"><img src="icons/Table_de_mixage.PNG" alt="Table de mixage multipiste et réglages audio d’ExoCut Pilot" loading="lazy"></div><figcaption><span class="screenshot-n">02</span><div><strong>Table de mixage</strong><p>Réglages par piste, niveaux et Master.</p></div></figcaption></figure>
        <figure class="screenshot-card"><div class="screenshot-image"><img src="icons/About.PNG" alt="Fenêtre À propos d’ExoCut Pilot avec informations sur le logiciel" loading="lazy"></div><figcaption><span class="screenshot-n">03</span><div><strong>À propos du logiciel</strong><p>Les engagements d’EXPONENTIEL-GABON.</p></div></figcaption></figure>
      </div>
    </section>

    <section id="demarrer" class="download-section section-wrap container">
      <div class="download-panel"><div class="download-copy"><div class="section-kicker">INSTALLATION WINDOWS</div><h2>Prêt à créer ?<br>Votre studio vous attend.</h2><p>ExoCut Pilot pour Windows 10/11 (64 bits). Le téléchargement est accessible via le lien Google Drive fourni par l’éditeur.</p><div class="download-actions"><a href="{esc(drive_url)}" class="btn btn-primary btn-download" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↓</span> Télécharger pour Windows <span aria-hidden="true">↗</span></a><a class="download-help" href="#/documents/guide" data-document-link="guide">Voir le guide d’installation <span aria-hidden="true">→</span></a></div><p class="download-disclaimer">Lien externe Google Drive. Vérifiez le fichier avant installation.</p></div><div class="download-art" aria-hidden="true"><div class="orb orb-one"></div><div class="orb orb-two"></div><img src="icons/icon-256x256.png" alt=""><span>ExoCut Pilot</span><small>ÉDITION WINDOWS</small></div></div>
    </section>

    <section id="support" class="documents-section section-wrap container">
      <div class="section-heading"><div><div class="section-kicker">CENTRE DE RESSOURCES</div><h2>Documentation & informations</h2><p>Retrouvez chaque rubrique dans une page de lecture intégrée au site. Aucun fichier TXT ou JSON à ouvrir.</p></div><span class="section-number">03 / 04</span></div>
      <div class="documents-grid">{tiles}</div>
    </section>

    <section id="contact" class="contact-section section-wrap container">
      <div class="section-heading"><div><div class="section-kicker">BESOIN D’AIDE ?</div><h2>Une question sur ExoCut Pilot ?</h2><p>L’équipe d’EXPONENTIEL-GABON peut recevoir vos suggestions et signalements. Ne joignez pas de médias privés ou d’informations sensibles sans précaution.</p></div><span class="section-number">04 / 04</span></div>
      <div class="contact-grid"><a href="mailto:exponentielgabon@gmail.com"><span class="contact-icon" aria-hidden="true">@</span><div><span>Écrivez-nous</span><strong>exponentielgabon@gmail.com</strong></div><span class="contact-arrow" aria-hidden="true">↗</span></a><a href="tel:+241074511594"><span class="contact-icon" aria-hidden="true">✆</span><div><span>Appelez-nous · Gabon</span><strong>+241 074.51.15.94</strong></div><span class="contact-arrow" aria-hidden="true">↗</span></a></div>
    </section>
  </main>

  <main id="document-view" hidden>
    <div class="container document-layout" id="document-content">
      <aside class="document-sidebar" aria-label="Sommaire de la documentation"><a href="#support" class="back-home"><span aria-hidden="true">←</span> Retour à la documentation</a><p class="sidebar-title">DOCUMENTATION</p><nav aria-label="Rubriques disponibles">{sidebar}</nav><div class="sidebar-help"><p>Besoin d’une information ?</p><a href="mailto:exponentielgabon@gmail.com">Contacter le support <span aria-hidden="true">↗</span></a></div></aside>
      <div class="document-main"><div class="breadcrumbs"><a href="#accueil">Accueil</a><span aria-hidden="true">/</span><a href="#support">Documentation</a><span aria-hidden="true">/</span><strong id="doc-breadcrumb">Présentation</strong></div>{''.join(docs)}<div class="mobile-doc-back"><a href="#support">← Retour à la documentation</a></div></div>
    </div>
  </main>

  <footer class="site-footer"><div class="container footer-inner"><div class="footer-brand"><img src="icon.png" width="30" height="30" alt=""><div><strong>ExoCut Pilot</strong><span>EXPONENTIEL-GABON · « Nous créons l’avenir. »</span></div></div><div class="footer-meta"><span>© 2026 EXPONENTIEL-GABON</span><span>Logiciel sous licence MIT · Composants tiers soumis à leurs licences</span></div></div></footer>
</body>
</html>
'''
(base/'index.html').write_text(htmlpage,encoding='utf-8')
print('Generated HTML',len(htmlpage),'bytes, download',drive_url)
