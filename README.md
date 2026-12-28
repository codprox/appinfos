# AppInfos — Portfolio EXPONENTIEL-GABON

Nouvelle vitrine autonome (HTML + CSS + JavaScript), construite depuis vos anciens `dbapps.json` et `category.json`. Sans AngularJS, Bootstrap, npm ou abonnement.

## 1. Installation dans le dépôt existant

1. Sauvegardez d'abord une copie de `Documents\devops\web\appinfos`.
2. Décompressez ce ZIP **dans ce dossier existant** (`appinfos`), et remplacez `index.html`. Conservez tous les dossiers de vos projets (pharmapilot, exocutpilot, edupilot, etc.).
3. Les fichiers `dbapps.json` et `category.json` fournis sont ceux que vous avez envoyés : ne remplacez pas vos variantes éventuellement plus récentes sans les comparer.
4. Dans Windows PowerShell, ouvrez le répertoire `appinfos` et lancez :

```powershell
python scripts/build_catalog.py --output .site
python -m http.server 8080 --directory .site
```

5. Rendez-vous sur `http://localhost:8080`. Vous pouvez aussi ouvrir `.site/index.html` directement (le catalogue est embarqué dans `assets/projects.js`).

**Important** : ne lancez pas `index.html` dans le dossier source pour tester une version fraîche. Ouvrez le `index.html` généré dans `.site/`.

## 2. Automatisation : plus besoin de modifier dbapps.json à chaque nouveau dossier

Le script détecte les dossiers de premier niveau (en excluant `design`, `assets`, `scripts`, les dossiers techniques, etc.). Il récupère les descriptions existantes dans `dbapps.json`, puis les précisions facultatives de `portfolio.config.json` et, le cas échéant, d'un `project.json` placé dans le dossier du projet.

Quand vous créez un dossier `monnouveauprojet`, le générateur ajoute automatiquement une fiche sous ce nom, **même sans project.json**, avec une description générique. Pour avoir une belle fiche, créez facultativement `monnouveauprojet/project.json` :

```json
{
  "title": "Mon Nouveau Projet",
  "description": "Application conçue pour faciliter la gestion d'une activité.",
  "category": "desktop",
  "year": "2026",
  "version": "1.0",
  "visibility": "private",
  "featured": false,
  "technologies": ["React", "FastAPI"],
  "cover": "cover.png",
  "icon": "icon.png"
}
```

Les catégories possibles sont : `desktop`, `mobile`, `web`, `pwa`, `ia`, `autre`. L'attribut `visibility` signifie **visibilité du code source**, pas de la fiche : les projets `private` sont affichés mais n'ont aucun lien vers le code.

Mettez `"publish": false` dans un `project.json` pour retirer totalement sa fiche du catalogue. Vous pouvez aussi surcharger la fiche depuis `portfolio.config.json`.

### Des démos publiques, uniquement après vérification

Pour un projet dont la démonstration est **déjà hébergée publiquement et prête à être partagée**, ajoutez :

```json
{
  "title": "Application Exemple",
  "visibility": "private",
  "demo_public": true,
  "demo_url": "https://exemple.com/demo/"
}
```

Le code peut rester privé tout en donnant un lien vers une application de démonstration. `demo_url` doit être une adresse HTTPS valide et `demo_public` doit valoir `true`. Aucune démo n'est déduite automatiquement de la présence d'un `index.html` : un `index.html` peut contenir du code qu'il ne faut pas exposer.

Pour un **code source explicitement public**, mettre `"visibility":"public"` et `"repo_url":"https://github.com/..."`.

### Images affichées

Le script cherche des fichiers `icon.png`, `logo.png`, `cover.webp`, `cover.png`, `cover.jpg`, `dashboard.png`, `dashboard.JPG`, etc., dans le dossier du projet. Il prend aussi en charge les chemins présents dans votre ancien `dbapps.json`. Si aucune image n'est présente, il affiche une illustration CSS soignée. Les images doivent être autorisées à la publication ; il faut éviter les captures contenant des données réelles/confidentielles.

## 3. Publication GitHub Pages automatique

1. Placez les nouveaux fichiers sur la branche `main` du dépôt `codprox/appinfos`.
2. Dans GitHub : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Faites un `git add`, `git commit` et `git push` :

```powershell
git add index.html assets scripts portfolio.config.json dbapps.json category.json .github/workflows/deploy-pages.yml .gitignore
git commit -m "Refonte AppInfos : portfolio et catalogue automatique"
git push origin main
```

4. Retrouvez votre déploiement dans **Actions → Publier AppInfos** et sur `https://codprox.github.io/appinfos/`.

**Évolution** : désormais, un nouveau dossier commité dans le dépôt sera détecté automatiquement au déploiement suivant. Le site public sera régénéré. GitHub Pages **ne peut pas lire directement les dossiers privés du PC Windows**, ni détecter des dossiers qui n'ont pas été poussés vers GitHub. Aucun jeton d'accès à vos dépôts privés n'est requis.

## 4. Sécurité : point essentiel

- `codprox/appinfos` est actuellement un dépôt **public**. Tout fichier commité dans le dépôt est lisible dans GitHub, **même si le site ne le publie pas**.
- Le workflow fourni ne déploie que les fichiers du portail, son catalogue de métadonnées et certaines images. Il **ne copie aucun dossier source** dans le site GitHub Pages.
- **N'ajoutez pas le code privé dans ce dépôt public.** Gardez le code dans un autre dépôt privé/local et ne copiez dans `appinfos` que des images et métadonnées approuvées.
- Dans `project.json`, n'ajoutez jamais de secrets (API keys, mots de passe, données clients). Le contenu autorisé du fichier est transformé en JSON public.
- Si un secret a déjà été commité publiquement, le retirer du site ou du dépôt ne suffit pas : le traiter comme compromis et le révoquer/renouveler ; l'historique Git doit également être pris en compte.
- Le statut `Code privé` est un **libellé d'affichage**, pas un mécanisme de contrôle d'accès ou de chiffrement.

## 5. Fichiers

- `index.html` : nouvelle page complète.
- `assets/app.css` : design responsive.
- `assets/app.js` : recherche, filtres, fiche projet, menu mobile.
- `assets/favicon.svg` : icône du site.
- `portfolio.config.json` : réglages communs et compléments des projets connus.
- `scripts/build_catalog.py` : détecte et transforme les fiches.
- `.github/workflows/deploy-pages.yml` : génère et publie automatiquement.
- `.site/` : version finale publique générée (non versionnée).

## 6. Compatibilité des anciens projets

Les anciens champs (`app`, `title`, `description`, `icon`, `bg`, `category`, `version`, `annee`) sont conservés sous une forme moderne. En revanche, les liens `check.json`, `mobile_check.json`, `desktop_check.json` et les fichiers TXT ne deviennent **jamais** des liens de navigation. Toutes les fiches sont dans la même page, via l'URL `#projet/nom-du-dossier`.

Le vieux doublon `EIU/eiu` est fusionné. L'entrée `respapi` du JSON est rapprochée du dossier `restapi` présent dans le dépôt public.
