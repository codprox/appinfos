# EnglishEveryday V1.6 — navigation mobile et audio

## Important pour la mise à jour
Conservez le fichier js/firebase-config.js **déjà configuré** sur GitHub et copiez-le dans la version LOCAL pour que l'administration utilise votre projet Firebase. Les archives contiennent un modèle vide. Ne remplacez pas votre configuration réelle. Les collections et les règles V1.5 restent compatibles. Même URL GitHub, même stockage utilisateur. Ne désinstallez pas la PWA et ne videz pas ses données.

## Nouveautés
- Navigation par écrans distincts : My Daily Life (moments → expressions ou mini-dialogue), My Talking House (univers → galerie → image), My Real Life (liste → scène). Retour à l'écran précédent, y compris la recherche et sa position de défilement, sans changer l'URL publique. Bouton Retour et historique du navigateur.
- 12 expressions par moment au premier affichage, 12 supplémentaires par appui. Le mini-dialogue est accessible directement par onglet, tout l’univers par lien. 54 expressions originales ajoutées ; total 4 257 fiches, 35 univers, 375 verbes, 68 scènes, 441 repères.
- Mobile et tablette portrait : menu inférieur et entête compacte dans les détails, saisies de taille lisible, grilles adaptatives. Les images conservent leur ratio, sans désactiver le zoom utilisateur.
- Little Conversations : dialogue et image du marché à l'ouverture. Répliques précédentes repliées, accessibles sur demande.
- Audio : chargement anticipé des voix, priorité à une voix anglaise locale, préchauffage silencieux opportuniste sur le premier geste de navigation si une voix locale est disponible. Un appui suffit pour attendre le démarrage ; états préparation/lecture affichés et répétitions accidentelles ignorées. Le moteur système reste maître du délai. Une voix anglaise locale téléchargée est requise pour les lectures hors ligne. Aucune IA ou API distante ajoutée.
- Admin : installations estimées (UID Firebase distincts avec un événement d’installation), événements d’installation reçus, appareils actifs estimés, visites, parties, pourcentage par module, périodes 7/30 jours ou toutes les données chargées, pagination manuelle des statistiques anciennes. Pas de nouvelle collecte de données personnelles ; métriques facultatives avec accord adulte.
- Les 1 000 documents récents par collection sont chargés au départ ; les statistiques antérieures peuvent être chargées par lots. Les totaux incomplets sont signalés. Un identifiant technique peut être recréé si l’utilisateur efface les données ou change de navigateur. Les installations non consentantes ou non synchronisées ne sont pas comptées. Ce ne sont pas des téléchargements ou des personnes uniques.

## Tests
Lancer node tests/test_v16.mjs en plus des tests historiques test_logic.mjs, test_media.mjs, test_install.mjs, test_community.mjs, test_sw.mjs (aussi avec --github).
Le fichier tests/test_visual_browser.py permet le test visuel sur Chromium local, hors ligne, en plusieurs tailles d’écran. Le comportement Web Speech réel et les permissions Android doivent être validés sur les tablettes : les tests de synthèse vocale ici utilisent un moteur simulé. Firebase réel n’est pas testé sans vos paramètres.
