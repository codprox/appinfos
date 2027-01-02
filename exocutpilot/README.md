# ExoCut Pilot — Site de présentation (GitHub Pages)

Documentation ExoCut Pilot **1.0.9 — Virtual Studio & Faith Motion**, actualisée le 2 janvier 2027. Version du site adaptée pour `https://codprox.github.io/appinfos/exocutpilot/`.

## Navigation et documentation

- `index.html` : page d'accueil **et** pages documentaires intégrées. Les adresses de lecture ressemblent à `index.html#/documents/presentation` ou `index.html#/documents/guide` : tous les liens ouvrent le même site, sans afficher de fichier texte brut.
- `style.css` : habillage responsive, y compris lecteur documentaire et galerie de captures.
- `app.js` : navigation interne par `#` (URL partageable, retour navigateur), sélection des rubriques et recherche dans le guide.
- `icons/` : sept captures d’écran réelles : les quatre historiques (`Splascreen.PNG`, `Interface_principale.PNG`, `Table_de_mixage.PNG`, `About.PNG`) et les trois nouvelles (`Titles.webp`, `scenes.webp`, `scenes_1.webp`). Les anciennes captures sont explicitement identifiées comme historiques.
- `data/*.txt`, `data/*.json`, `check.json` : **conservés** pour les éventuels clients ou applications qui consomment leurs URL. Ils ne sont pas utilisés comme destinations des liens de documentation du site.

Les documents publics de `data/` sont synchronisés dans les articles HTML de `index.html`. Le guide comprend 24 chapitres et l’historique des versions 1.0.4 à 1.0.9. Si les fichiers de documentation source sont mis à jour, exécuter `python tools/build_site.py` depuis le dossier `exocutpilot/` pour synchroniser leur contenu dans le HTML. Ce script n'est **pas** nécessaire au fonctionnement du site publié. Le site ne fait appel à aucune police, bibliothèque ou API externe pour son affichage.

## Téléchargement

Le fichier `check.json` contient la version active (`version`) et un objet `versions` associant chaque version disponible à son lien Google Drive. Pour cette édition, la 1.0.9 est recommandée et la 1.0.4 reste proposée en archive. Le générateur utilise directement `versions[version]` pour le bouton principal, puis affiche les autres versions. Les liens sont statiques dans le HTML pour une consultation locale.

Pour ajouter une version, mettre à jour `check.json`, `data/main.json`, `data/guide.json`, `download/version.txt` et `download/windows_x64_url.txt`, puis relancer `python tools/build_site.py`. L’ancienne clé `download.windows_x64` n’est plus présente, conformément au nouveau schéma. Les éventuels consommateurs externes de l’ancien schéma doivent être adaptés.

**Le site n’atteste pas de la sûreté ni de la disponibilité effective des fichiers hébergés.**

## Installation

Copier le dossier complet `exocutpilot/` dans le dépôt GitHub Pages, à l'emplacement `appinfos/exocutpilot/`, puis publier. Ne pas transférer uniquement `index.html` : `style.css`, `app.js`, les images et les données d'application doivent rester à leurs emplacements respectifs.

Il est possible de tester le site directement en double-cliquant `index.html` (mode `file://`), ou via un serveur statique local. Cliquer sur toutes les cartes de documentation, utiliser les boutons de retour, et vérifier les sept captures d’écran et les deux liens de téléchargement sur ordinateur et téléphone.

**Note éditoriale :** les textes de confidentialité et de conditions d'utilisation sont explicitement marqués « version de travail » dans les données d'origine ; ils doivent être validés par l'éditeur avant publication officielle.
