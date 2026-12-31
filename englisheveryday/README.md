# EnglishEveryday V1.6 — Navigation mobile et audio
**L’anglais du quotidien, sans pression. Une création EXPONENTIEL-GABON.**  
> Important : avant toute mise à jour, lire CHANGELOG_V16.md. Conserver le fichier js/firebase-config.js déjà configuré sur GitHub ; les archives contiennent un modèle vide.
Contact : exponentielgabon@gmail.com · WhatsApp +241 074.51.15.94

## Démarrage et publication
- **LOCAL** : décompresser, ouvrir EnglishEveryday-V1.6, double-cliquer sur start_windows.bat (Python 3 requis), ouvrir http://localhost:8080/. Ne pas ouvrir index.html directement.
- **GITHUB** : copier le contenu décompressé dans le dossier déjà publié `appinfos/englisheveryday/` de votre dépôt (la racine du ZIP contient index.html, js/, data/, assets/ et sw.js). Ne pas créer un sous-dossier V1.6 supplémentaire. Commit/push puis vérifier l’URL https://codprox.github.io/appinfos/englisheveryday/ .
- Ne pas vider le stockage du site, ne pas désinstaller l'ancienne PWA. Conserver l'URL et le chemin identiques : les profils, favoris, progression, scènes, enregistrements et ajouts locaux restent sur la même origine.
- Après le déploiement, ouvrir avec Internet et attendre que le nouveau service worker termine le cache (V1.6). Actualiser/rouvrir, puis vérifier en mode avion. L'audio hors ligne dépend d’une voix anglaise locale installée dans Android.
- Pas de Netlify. Aucun npm/build ni serveur distant nécessaire pour apprendre.

## V1.5
- 4 257 fiches (54 nouvelles depuis V1.5), 35 univers, 375 verbes, 68 scènes, 441 repères, 14 univers visuels, 34 missions, 25 dialogues, 15 histoires.
- Nouveau : Greetings & Farewells, Surprise Me, My Words Today (fiches du catalogue écoutées dans la journée), Family Challenge (2 joueurs sur le même appareil), My Sandbox, EnglishEveryday Community.
- Auto : thème clair de 06 h 00 à 17 h 59, sombre de 18 h 00 à 05 h 59, indépendamment de la préférence système. Clair et Sombre restent manuels.
- L'invite d'installation centrale propose « Installer maintenant » puis demande la confirmation native du navigateur si disponible. Si la PWA est déjà détectée en mode autonome/installation confirmée/Chrome getInstalledRelatedApps, les invites, boutons et bloc parent d'installation disparaissent. Un navigateur intégré WhatsApp/Facebook ou Safari peut imposer le menu d'installation ; aucun site ne peut imposer une installation sans interaction. La détection entre deux navigateurs/installations anciennes n'est pas universelle.
- Suppression des fonctions d'import/export du catalogue JSON dans l'espace parent. Attention : un catalogue statique nécessaire hors ligne reste téléchargeable techniquement par un utilisateur avancé, même sans bouton.
- My Real Life : nom lisible, repères enregistrés en touchant un objet puis en sélectionnant effectivement la traduction proposée. Un clic sur un repère sélectionne le mot. Pour les vidéos, chaque repère est associé à un instant ; les repères ne suivent pas automatiquement les objets et disparaissent lorsqu'ils ne correspondent plus à l'instant affiché. La rangée numérotée est toujours accessible, un clic amène à l'instant correspondant. Terminer et explorer revient au premier objet. Renommer, dupliquer, supprimer. Export/import **d'une scène personnelle uniquement** (pack JSON incluant son média et ses repères), partage explicite, aucune diffusion Firebase des photos/vidéos/voix. L'export de scène n'exporte pas le catalogue.
- Mode Wi-Fi multi-appareils reporté : WebRTC nécessite un mécanisme d'appairage/signaling fiable ; accès local natif non disponible dans une PWA. Le jeu familial reste local sur une tablette.

## Firebase — facultatif
Lire **GUIDE_FIREBASE.md** avant l'activation. La configuration se fait uniquement dans `js/firebase-config.js`. Remplir la configuration Web publique et activer `communityEnabled` uniquement après les règles et les tests.
- Les contributions textuelles choisies avec accord adulte sont stockées dans IndexedDB. L'envoi est tenté lorsque l'application est ouverte en ligne et configurée. Pas d'envoi de recherche automatique, ni de photo, vidéo, voix, progression, prénom ou mail d'enfant.
- L'authentification technique anonyme crée un UID pseudonyme. Les règles limitent la lecture aux documents propres accessibles individuellement et aux administrateurs valides ; aucune lecture de liste par le public.
- Les compteurs d'utilisation sont facultatifs (désactivés par défaut), avec autorisation adulte dans Espace parent. Ils comptent les visites des modules, parties terminées et installations détectées, pas les téléchargements réels ni les utilisateurs uniques. Les données envoyées restent chez Firebase jusqu'à suppression par le responsable.
- FCM/notifications push : pas encore activées. L'image, seule, ne constitue pas une inscription aux notifications. La notification d'installation est locale. Aucune Firebase Analytics, IA distante ou Cloud Functions.
- Le tableau de bord admin est **uniquement dans le ZIP LOCAL**. Démarrer start_admin_windows.bat, utiliser http://localhost:8081/admin/ (port distinct de l'app pour séparer les sessions Auth). Secure login avec UID autorisé. Voir GUIDE_FIREBASE.md.
- Cette version n'est pas une intégration Firebase vérifiée sur votre projet réel : les paramètres sont volontairement vides et les tests de la base en ligne devront être réalisés par le propriétaire avant diffusion du formulaire.

## Vérification
Node.js récent (22+) : `node tests/test_logic.mjs`, `node tests/test_media.mjs`, `node tests/test_community.mjs`, `node tests/test_install.mjs`, `node tests/test_sw.mjs`, `node tests/test_sw.mjs --github`. Tests de logique/stockage/service worker simulés, pas d'écriture vers votre projet Firebase.
Le navigateur physique et les permissions média doivent être testés sur Android. Playwright est facultatif (`tests/test_visual_browser.py`).
