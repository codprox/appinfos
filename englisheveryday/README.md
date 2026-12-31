# EnglishEveryday V1.4 — Everyday, day & night
**L’anglais du quotidien, sans pression.** Une PWA gratuite pour les enfants, collégiens et tous les débutants. Chaque situation réelle devient une occasion d'écouter, de nommer, de jouer et de parler.

## Démarrer en local (Windows)
1. Décompresser l'archive **LOCAL**. Ouvrir le dossier `EnglishEveryday-V1.4`.
2. Python 3 doit être installé. Double-cliquer sur `start_windows.bat` ou lancer `py -m http.server 8080 --bind 127.0.0.1` depuis le dossier.
3. Ouvrir **http://localhost:8080/** dans Chrome ou Edge. Si le port est occupé, fermer l'ancien serveur et relancer, ou employer un autre port.
4. Ne pas ouvrir index.html directement : les modules ES et le service worker nécessitent HTTP(S).

L'application en localhost est distincte de la version Netlify : favoris, photos et enregistrements ne sont pas partagés entre les deux adresses.

## Déployer sur Netlify (version Android/PWA)
1. Décompresser le ZIP **NETLIFY**. Le dossier obtenu contient directement index.html, sw.js, _headers, manifest.webmanifest, assets/, icons/, js/ et data/.
2. Dans le **site Netlify existant**, ouvrir Deploys et déposer le dossier décompressé (publication manuelle). Aucun build ni backend requis. Si un upload ZIP est proposé, le ZIP lui-même est prêt.
3. Conserver exactement l'URL déjà utilisée sur les tablettes : cela permet de conserver les favoris, profils et ajouts des versions précédentes. Une nouvelle URL crée un autre espace de stockage.
4. Ouvrir l'application en ligne. Fermer et rouvrir si nécessaire, attendre **V1.4 · Prêt hors ligne** (affiché dans le menu latéral desktop).
5. Si elle n'est pas encore installée, utiliser « Installer l'application » ou le menu de Chrome Android.
6. Passer en mode avion : fermer / rouvrir l'application et tester les nouvelles aventures, recherche et audio.
7. Pour la voix anglaise hors connexion, installer une voix locale dans le moteur de synthèse vocale Android, puis vérifier en mode avion. Selon le moteur et la tablette, toutes les voix proposées dans la liste ne fonctionnent pas hors ligne.

**Important :** ne pas désinstaller, vider les données du site ou effacer le stockage pendant une mise à jour. Les progrès sont propres à l'origine (URL) et à l'appareil.

## Nouveautés V1.4
- **Clair / Sombre / Auto** : en haut de chaque page. Le réglage est mémorisé sur l'appareil. Auto passe au sombre de 18 h 30 à 6 h selon l'heure locale, ou lorsque le système préfère le sombre. Aucun accès Internet nécessaire.
- **À propos** : bouton visible dans la barre supérieure sur ordinateur, téléphone et tablette. Attribution et coordonnées d'EXPONENTIEL-GABON.
- **Nombres et argent** : saisie de tout entier de 0 à 999 999 999 ; lecture anglaise selon l'accent choisi, montant CFA, audio et enregistrement. Recherche de nombres, montants simples (par exemple « donne-moi les 200 là ») et jeux aléatoires (traduire, écouter, francs CFA) jusqu'à 1 000 000.
- **Jeux** : vocabulaire de tous les univers au hasard, univers ciblé, écoute de mots et expressions, verbes et nombres. Rejouer garde le type de partie. Félicitations intégrées à la fin, sans autorisation de notifications ni collecte de données.
- **Pratique orale** : écouter, enregistrer, réécouter sa voix et recommencer, y compris les formes verbales, les dialogues, les histoires, les missions, la mémoire, les réponses de jeux et les demandes traduites. Aucune évaluation automatique de la prononciation.
- **Catalogue** : 657 fiches supplémentaires (par rapport à la V1.3) et 12 nouveaux visuels. Politesse, encouragements, vie au collège, activité sportive, loisirs, argent et grands nombres. Les anciennes fiches et leurs identifiants sont conservés.

## Déployer depuis GitHub (GitHub Pages et Netlify)
L'archive GITHUB peut servir aux deux plateformes : elle contient également netlify.toml.
1. Décompresser l'archive. Copier les fichiers à la racine de la branche utilisée par votre site (index.html, sw.js, manifest.webmanifest, .nojekyll, assets/, js/, data/…). Ne pas créer un niveau de dossier supplémentaire si la publication cible la racine.
2. Faire commit et push sur GitHub. Dans Settings → Pages, sous Build and deployment, choisir Deploy from a branch, la branche souhaitée (p. ex. main) et /(root), puis Save.
3. Dans Settings → Pages, cliquer sur Visit site après déploiement. Pour un projet, l'adresse est normalement https://COMPTE.github.io/DEPOT/ . Les liens relatifs et la portée du service worker sont compatibles avec ce sous-chemin.
4. Si Netlify est déjà connecté au dépôt GitHub et à la même branche, le push peut aussi déclencher automatiquement Netlify. Vérifier le déploiement sur le **site existant**, publication à la racine, sans commande de build.
5. Sur la tablette, conserver l'URL Netlify déjà installée si vous souhaitez retrouver les progrès existants. GitHub Pages et Netlify sont deux origines différentes : leurs données ne sont pas synchronisées.

La version à apprendre reste l'anglais ; Firebase, la collecte statistique et le parcours inverse pour anglophones sont volontairement reportés.

## Catalogue
- 3 971 mots, objets et expressions dans 34 univers : maison, chambre, hygiène, repas, école, jeux, famille, santé, émotions, argent, horaires, politesse, marché, cuisine, vêtements, village, nature, météo, jardin, déplacements, transports, numérique, etc.
- 375 verbes : 163 irréguliers, 212 réguliers (base, passé, participe, exemple et formes utiles du quotidien).
- 627 combinaisons de phrases issues de modèles bilingues : actions, repas, boissons, objets, déplacements, argent, vêtements.
- 402 repères sur 62 scènes et planches interactives, dans 13 univers visuels, 30 missions, 20 dialogues et 12 histoires.

Les deux profils Découverte et Complet ont accès à toutes les fiches et conservent leurs progrès séparément. Découverte : voix plus lente, 5 questions, 3 choix. Complet : 10 questions, 4 choix. Les anciens profils sont conservés.

## Les nouveaux parcours
- **Smart Search** : taper une expression en français ou en anglais. Elle gère certains synonymes (« bic », « frigo », « télé », « WC »), les accents, ponctuation, formulations « Comment dit-on… ? » et petites fautes. Elle classe les fiches connues, sans traduction générative ni IA distante. En l'absence de correspondance, ajouter une demande.
- **My Talking House** : choisir un lieu parmi 13 univers visuels et 62 images, toucher un repère, écouter et répéter. Trois modes : Explorer, Deviner et Écoute et trouve. 402 repères (objets et actions). La galerie peut défiler ou être affichée en grille. Les fiches correspondantes du catalogue disposent d’un raccourci vers leur illustration.
- **Play Together** : deux enfants sur le même appareil, chacun son tour. Deviner, mimer ou écouter. Pas de classement compétitif.
- **Funny English** : plaisanteries, expressions et jeux verbaux de tous les jours.
- **My Real Life** : photos et courtes vidéos annotées, stockées uniquement dans le navigateur.
- **My Little Missions** : 5 activités du jour, facultatives, renouvelées chaque jour, avec sauvegarde par profil.
- **Little Conversations** : choisir une situation, écouter et jouer une réplique en anglais.
- **My English Stories** : histoires courtes, écoute complète ou phrase par phrase, possibilité de masquer la traduction et découvrir la réponse.
- **Build my sentence** : compléter une phrase avec des choix du quotidien, écouter et conserver dans les favoris.
- **My Voice Notebook / Comment dit-on ?** : noter une question ou enregistrer jusqu'à 30 secondes, pour un parent. Le parent écoute, saisit le français et sa traduction, puis ajoute à la bibliothèque. Ce n'est PAS de la reconnaissance vocale. Le clip est supprimé lors de la résolution ou du retrait de la demande.
- **My Memory** : rappels espacés, sans note, à partir des fiches déjà écoutées, des favoris et des acquis.
- **English Everywhere** : exploration des situations familières, y compris le village, le marché et le jardin.
- **Good manners** : salutations, demandes, remerciements, bon appétit, pardon, bonne nuit et autres formules de politesse.

## My Real Life : exemple dans la cuisine
1. Ouvrir My Real Life puis Ajouter une scène (parent).
2. Donner un titre (ex. « Notre cuisine »), puis **Prendre une photo**, **Filmer** ou **Choisir un fichier**. Android peut ouvrir son application de caméra selon navigateur. Autoriser la caméra si demandé.
3. Photo : toucher le couteau à l'écran. Vidéo : avancer à la seconde où le couteau apparaît, mettre en pause, toucher le couteau.
4. Chercher « couteau » dans le catalogue et choisir « le couteau · the knife ». Répéter pour la cuillère, le congélateur, etc. Les repères des vidéos sont liés à un instant approximatif (±2 secondes) : ils ne suivent pas les objets automatiquement.
5. Revenir à My Real Life, sélectionner la scène. En mode Explorer, toucher les repères pour apprendre. En mode Deviner, l'enfant choisit ou écrit le nom anglais et reçoit un retour bienveillant. Les synonymes courants sont acceptés ; une petite faute est signalée comme proche.
6. Si un objet n'est pas dans le catalogue, l'ajouter depuis la bibliothèque parent, puis lui associer un repère.

Photos jusqu'à 15 Mo, vidéos jusqu'à 60 Mo. Préférer JPG/PNG et MP4 (H.264) ou WebM selon la tablette. Certains codecs, comme HEIC/HEVC, peuvent être acceptés comme fichier mais ne pas s'afficher sur tous les appareils. Les capacités de stockage dépendent du navigateur et de l'espace disque disponible. **Aucune reconnaissance automatique des objets, aucun transfert de photo, vidéo ou voix.**

## Enrichir la bibliothèque
Espace parent → Mots & phrases, Verbes, Univers ou Médias. Ajouter des variantes de recherche (alias), des exemples et des liens sélectionnés. Export JSON / import JSON au format version 1. Le code PIN local (facultatif) évite les modifications involontaires, mais n'est pas une authentification forte. Les liens externes doivent être activés par le parent et nécessitent Internet.

Le catalogue JSON exporté ne contient ni les enregistrements, ni les photos/vidéos annotées, ni les progrès. L'export des demandes contient les textes et les métadonnées des demandes vocales, pas les clips. Ces contenus privés restent dans LocalStorage/IndexedDB de chaque appareil ; effacer le stockage du site les efface. Ne pas importer un ancien export complet sans vérifier : les identifiants identiques du catalogue seront remplacés.

## Architecture et tests
Application statique HTML/CSS/JavaScript, sans npm en production, sans service distant.
- `data/content.json` : catalogue initial stable, extensible via JSON.
- `js/store.js` : données et profils locaux, clé V1 conservée.
- `js/learning.js` : recherche, correction textuelle, répétition, formes verbales.
- `js/feature-data.js` : scènes, dialogues, missions et modèles de phrases.
- `js/features.js` : parcours V1.4, galerie filtrable, jeu d’écoute et raccourcis visuels.
- `js/atlas-data.js` : données des scènes illustrées.
- `assets/atlas-*.webp` : sept planches originales, divisées chacune en six scènes (WebP hors ligne).
- `data/atlas_v13.txt` : coordonnées et exemples des 46 scènes ajoutées à My Talking House ; source annotée modifiable.
- `data/build_atlas_v13.py` puis `data/enrich_v13.py` : régénération et enrichissement idempotent.
- `js/media-store.js` : IndexedDB pour médias et repères.
- `sw.js` : 28 ressources locales à précharger ; service worker version 1.4.
- `data/enrich_v12.py` (version locale) : enrichissement reproductible, sans renommer les anciens identifiants.
- `docs/V2_API.md` : piste future de connexion à une base centrale, à adapter aux modules V1.4.

Vérifications réalisées : syntaxe JS, validation du catalogue, navigation simulée, progression, recherche, jeux, navigation des 62 scènes, filtres thématiques, « Écoute et trouve », liens du catalogue vers les images, annotation et stockage multimédia simulé, cycle hors ligne du service worker simulé. Les scripts Node (version locale) sont `node tests/test_logic.mjs`, `node tests/test_media.mjs`, `node tests/test_sw.mjs`. Le script navigateur `tests/test_app.py` nécessite Chrome/Chromium et Playwright. Le navigateur Chromium n’a pas pu démarrer dans l’environnement de construction (binaire absent) ; la caméra, le microphone, la lecture de fichiers réels et l'apparence finale sur Android doivent être vérifiés avec la version locale puis Netlify. Le script `tests/test_visual_browser.py` permet de valider les nouveaux parcours dans Playwright avec un Chromium effectivement installé.

Aucune API d'IA, aucun service de reconnaissance vocale, aucun compte requis.


## V1.4 : les 62 images
La bibliothèque comprend les quatre images interactives de V1.2, quatre anciennes illustrations de situations de vie désormais annotées, et 54 images générées (neuf atlas de six panneaux). Ces illustrations originales sont intégrées localement ; elles ne sont ni récupérées à la demande, ni chargées depuis Internet. Chaque repère a été positionné sur un élément identifiable dans l'image et accompagné d'un mot ou d'une action, d'une traduction et d'un exemple. Quelques repères peuvent être proches dans les scènes denses : la rangée numérotée sous l'image permet aussi de les sélectionner.

| Univers visuel | Images | Repères |
|---|---:|---:|
| Maison et chambre | 7 | 51 |
| Cuisine et vaisselle | 5 | 37 |
| Repas et aliments | 3 | 18 |
| Toilette et soins | 6 | 41 |
| Vêtements | 4 | 24 |
| École et fournitures | 5 | 32 |
| Jeux et loisirs | 2 | 12 |
| Dehors et marché | 7 | 44 |
| Transport et route | 2 | 12 |
| Appareils et horaires | 3 | 18 |
| Ma journée | 6 | 39 |
| Au collège | 6 | 36 |
| Ensemble et en famille | 6 | 38 |
| Total | 62 | 402 |

L'anglais est la langue à apprendre ; la traduction et l'interface restent en français dans cette version. Une version destinée aux anglophones apprenant le français est envisagée ultérieurement, sans réécriture nécessaire du catalogue bilingue.

## Conception et contact
**EXPONENTIEL-GABON — Nous créons l’avenir.**

- Email : exponentielgabon@gmail.com
- Téléphone / WhatsApp : +241 074.51.15.94

La rubrique À propos et le pied de page affichent l'attribution au concepteur. Les coordonnées ne nécessitent pas de connexion internet.
