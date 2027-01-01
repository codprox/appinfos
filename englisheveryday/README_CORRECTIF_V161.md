# EnglishEveryday 1.6.1 — Nombres et argent

Correctif cumulatif à appliquer UNIQUEMENT sur EnglishEveryday 1.6 (archive LOCAL ou GITHUB).

## Mise à jour
1. Décompressez le ZIP dans votre dossier EnglishEveryday existant.
2. Autorisez le remplacement de navigation.css, sw.js, js/app.js et js/firebase-client.js.
3. Pour GitHub Pages, effectuez le commit/push dans le dossier existant appinfos/englisheveryday/.
4. Ouvrez l'application en ligne ; attendez que le cache de la version 1.6.1 s'installe puis fermez et rouvrez l'application si nécessaire. La version est visible dans À propos.
5. Testez Nombres et argent à zoom normal en portrait, saisissez 999999999 et lancez chaque type de jeu.

Ne supprimez pas l'application, le stockage ou la base de données. Le correctif ne contient pas js/firebase-config.js : votre configuration Firebase reste intacte. Il ne change ni les données ni le manifeste, les icônes ou la logique des nombres. Les versions visibles et les métadonnées techniques passent à 1.6.1.

## Modification de l'affichage
La grille principale utilise une colonne minmax(0,1fr), les éléments ne peuvent plus imposer leur largeur intrinsèque à la page, les montants proposés se répartissent sur plusieurs lignes, les contrôles sont empilés sur téléphone, les grands nombres et la traduction peuvent se répartir sur plusieurs lignes. Le zoom reste autorisé. Les autres modules ne sont pas modifiés.

## Validation
Les tests automatisés de logique et du service worker ont réussi pour les deux tailles d'hébergement (racine locale et sous-dossier GitHub Pages). Le navigateur graphique n'est pas opérationnel dans l'environnement de développement : la vérification du rendu réel sur un téléphone Android est donc encore nécessaire.

EXPONENTIEL-GABON — exponentielgabon@gmail.com
