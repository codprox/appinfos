# ExoCut Pilot — Dossier GitHub Pages

Reprend la structure du dossier EduPilot fourni en exemple (`check.json`, `data/main.json`, documents publics, icônes et `download/`), avec une identité propre à ExoCut Pilot.

**Destination suggérée (non publiée par cette archive) :** `https://codprox.github.io/appinfos/exocutpilot/`. Copier le dossier `exocutpilot/` dans le dépôt GitHub Pages correspondant ; vérifier que le déploiement est bien configuré.

**Avant publication :** compléter les coordonnées de support et les mentions légales, vérifier les textes de confidentialité/CGU, construire l'installeur signé sur Windows, scanner l'EXE, publier l'URL réelle du téléchargement dans `check.json` et `data/main.json` puis recalculer la somme SHA-256. Aucune URL d'EXE n'est inventée.

Les textes de la documentation et du manuel local sont synchronisés par `npm run docs:sync`. Le site est purement statique : aucune dépendance CDN.
