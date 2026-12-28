# ExoCut Pilot — Site de présentation (GitHub Pages)

Version du site adaptée pour `https://codprox.github.io/appinfos/exocutpilot/`.

## Navigation et documentation

- `index.html` : page d'accueil **et** pages documentaires intégrées. Les adresses de lecture ressemblent à `index.html#/documents/presentation` ou `index.html#/documents/guide` : tous les liens ouvrent le même site, sans afficher de fichier texte brut.
- `style.css` : habillage responsive, y compris lecteur documentaire et galerie de captures.
- `app.js` : navigation interne par `#` (URL partageable, retour navigateur), sélection des rubriques et recherche dans le guide.
- `icons/` : quatre captures d'écran originales exploitées sur le site (`Splascreen.PNG`, `Interface_principale.PNG`, `Table_de_mixage.PNG`, `About.PNG`).
- `data/*.txt`, `data/*.json`, `check.json` : **conservés** pour les éventuels clients ou applications qui consomment leurs URL. Ils ne sont pas utilisés comme destinations des liens de documentation du site.

Les documents publics présents dans `data/` ont été reproduits dans les articles HTML de `index.html`, sans changer leur contenu. Si les fichiers de documentation source sont mis à jour, exécuter `python tools/build_site.py` depuis le dossier `exocutpilot/` pour synchroniser leur contenu dans le HTML. Ce script n'est **pas** nécessaire au fonctionnement du site publié. Le site ne fait appel à aucune police, bibliothèque ou API externe pour son affichage.

## Téléchargement

Le bouton « Télécharger pour Windows » utilise l'URL Google Drive déjà présente dans `check.json` au moment de cette mise à jour. **Le site n'atteste pas de la sûreté ni de la disponibilité effective du fichier hébergé.** La mention antérieure « en cours de validation » a été supprimée.

## Installation

Copier le dossier complet `exocutpilot/` dans le dépôt GitHub Pages, à l'emplacement `appinfos/exocutpilot/`, puis publier. Ne pas transférer uniquement `index.html` : `style.css`, `app.js`, les images et les données d'application doivent rester à leurs emplacements respectifs.

Il est possible de tester le site directement en double-cliquant `index.html` (mode `file://`), ou via un serveur statique local. Cliquer sur toutes les cartes de documentation, utiliser les boutons de retour, et vérifier les quatre captures d’écran sur ordinateur et téléphone.

**Note éditoriale :** les textes de confidentialité et de conditions d'utilisation sont explicitement marqués « version de travail » dans les données d'origine ; ils doivent être validés par l'éditeur avant publication officielle.
