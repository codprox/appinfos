# EnglishEveryday V1.6 — Configuration Firebase pas à pas
**EXPONENTIEL-GABON** · Ce guide et les règles sont des modèles : l'administrateur du projet doit les valider avant de partager publiquement.
> Mise à jour V1.6 : conserver votre js/firebase-config.js déjà configuré. Les règles et collections V1.5 restent compatibles. Voir CHANGELOG_V16.md pour les nouveaux indicateurs (appareils estimés, périodes, pagination). 

## 1. Projet Firebase
Dans la console https://console.firebase.google.com/, choisir le projet englisheveryday. Vos captures montrent Auth email/mot de passe, Google et anonyme actifs ; Firestore (default) créé avec règles fermées ; Messaging ouvert ; application Web enregistrée.
- Auth anonyme : indispensable aux contributions publiques, PAS à l'apprentissage.
- Email/mot de passe : réservé au tableau de bord admin. Aucun bouton d'inscription nominatifs dans la PWA. Google n'est pas utilisé (peut rester désactivé dans ce projet si vous n'en avez pas d'autre usage).
- Firestore : garder mode production, ne jamais utiliser "allow read, write: if true".
- Ne pas activer Firebase Analytics. Le SDK Firebase n'est téléchargé que si une connexion communautaire est explicitement nécessaire.
- Messaging : l'URL d'image fournie est https://codprox.github.io/appinfos/englisheveryday/icons/icon-512.png . C'est une image de notification, pas un jeton de réception. Pour FCM réel il faudra une clé VAPID publique, une permission navigateur demandée volontairement par un adulte, une inscription de l'instance et une intégration compatible avec le service worker. Cette édition n'envoie pas de notifications push.

## 2. Le seul fichier de configuration
Ouvrir **js/firebase-config.js** dans les deux copies (LOCAL et GITHUB).
Récupérer les paramètres publics via Paramètres du projet → Général → Vos applications → application Web → configuration SDK.
Remplacer les chaînes vides :
```js
export const firebaseConfig = {
  apiKey: "VOTRE_API_KEY_WEB",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJECT_ID",
  storageBucket: "VOTRE_STORAGE_BUCKET",
  messagingSenderId: "VOTRE_MESSAGING_SENDER_ID",
  appId: "VOTRE_APP_ID"
};
export const communityEnabled = false;
export const sdkVersion = "13.5.1";
export const appCheckSiteKey = "";
```
Ne pas copier getAnalytics, measurementId ou initializeApp du bloc Firebase dans index.html. Le module firebase-client.js gère cela. Ne jamais mettre de clé privée Admin SDK, mot de passe ou compte de service dans le code GitHub.
La clé API Web et la configuration publique ne sont pas des secrets d'administration ; l'accès est sécurisé par les règles, l'auth et éventuellement App Check. Conserver enabled=false jusqu'à l'étape 5.

## 3. Règles Firestore obligatoires
Dans Cloud Firestore → Règles, copier TOUT le contenu de **firestore.rules**, fourni à la racine du ZIP LOCAL (et GITHUB pour la procédure), puis Publier. Les règles valident collection, champs, valeurs/types, taille, UID, horodatage serveur et statut. Les écritures publiques sont réservées aux comptes anonymes, les lectures individuelles au propriétaire du document et à l'admin. Les listes, la modération et la suppression sont admin uniquement. Aucun droit d'écriture publique aux documents admins. Les refus généraux restent en place.
Les règles ne constituent pas un véritable limiteur anti-spam : l'application applique une temporisation locale et une taille maximale, mais un client hostile peut contourner la limitation locale. Avant diffusion large, envisager App Check, vérifier la consommation et les quotas Spark, et désactiver l'envoi communautaire en cas d'abus. L'apprentissage n'est pas affecté par l'indisponibilité de Firebase.

## 4. Créer l'accès administratif, séparé du public
1. Authentication → Utilisateurs → Ajouter un utilisateur, créer votre compte admin email/mot de passe. Choisir un mot de passe robuste et ne jamais le publier.
2. Copier l'UID de ce compte dans la console Authentication.
3. Firestore → Données → Créer une collection nommée **admins**. ID de document = cet UID exact. Champ facultatif : role (string) = admin. Ce document est créé par vous via la console propriétaire ; le public ne peut pas le créer. Supprimez le document pour retirer l'accès.
4. Dans le ZIP LOCAL, lancer start_admin_windows.bat, qui ouvre http://localhost:8081/admin/. Le port différent évite de réutiliser les sessions anonymes du port 8080. Le tableau de bord n'est PAS dans le ZIP GitHub public.
5. Connectez-vous. Le tableau affiche avis, note, propositions, erreurs, expressions regroupées par texte normalisé, compteurs volontaires par module, installations détectées et parties. Il permet la modération (pending/accepted/rejected/completed) et suppression. Le tableau charge d’abord 1000 documents récents par collection. Les statistiques antérieures peuvent être chargées manuellement par lots de 1000. Les totaux sont signalés partiels si la limite est atteinte. Pour un grand volume, prévoir une agrégation serveur et une politique de conservation.
6. Les collections feedbacks, expression_requests, suggestions, usage_stats se créent automatiquement au premier envoi valide.
7. Si le navigateur refuse la connexion locale, vérifier Authentication → Paramètres → Domaines autorisés ; ajouter localhost si nécessaire. Pour le site public, vérifier codprox.github.io (pas le chemin /appinfos/englisheveryday/).

## 5. Test avant publication
Mettre `communityEnabled = true` dans la version locale et démarrer start_windows.bat. Ne pas publier de données personnelles. Tester un avis fictif, une expression et une idée. Vérifier dans Firestore les documents créés et leur statut dans l'appli ; contrôler leur visibilité admin avec start_admin_windows.bat. Mettre hors connexion, enregistrer une proposition, reconnecter, cliquer Synchroniser ; vérifier absence de doublon après retry. Tester que les utilisateurs publics ne peuvent pas lister les contributions ni modifier/admin. Tester également la mise hors connexion de l'apprentissage.
Vérifier les règles via l'outil de test Firebase ou l'émulateur, notamment : non authentifié refusé, anonyme création valide acceptée, champ supplémentaire refusé, lecture d'un autre UID refusée, liste refusée, mise à jour refusée, admin autorisé. Cette livraison ne contient pas de résultat d'essai réel sur votre projet, dont les paramètres n'ont pas été communiqués.
Lorsque les essais sont bons, renseigner le même fichier dans le ZIP GitHub et activer communityEnabled. Faire commit/push sur la racine existante du dossier publié appinfos/englisheveryday. Pour toute modification ultérieure de la configuration ou des ressources, incrémenter RELEASE dans sw.js afin de mettre à jour le cache de PWA.

## 6. App Check en option
Configurer App Check pour votre application Web avec reCAPTCHA Enterprise, ajouter le domaine public et les domaines de test nécessaires, recopier la clé de site publique dans appCheckSiteKey. Le module charge App Check uniquement lorsque Firebase est utilisé. Tester sur GitHub et le tableau de bord local, vérifier les métriques App Check. Ne pas activer l'enforcement Firestore avant vérification du bon fonctionnement de tous les clients ; les environnements de développement peuvent nécessiter une configuration de debug privée (ne jamais publier un jeton debug). App Check limite certains abus, pas les quotas ni toutes les soumissions hostiles.

## 7. Données et confidentialité
- Feedback : note (1..5), rôle générique, texte facultatif 500 caractères.
- Expression : texte français 300 caractères, version normalisée pour regrouper les demandes.
- Suggestion : idée, erreur, scène ou encouragement ; texte 500 caractères.
- Statistiques : date locale, module, type de compteur, nombre. Mesure volontaire, partielle, pseudonyme (UID technique), pas un suivi complet des enfants. Un événement d'installation détecté est comptabilisé au maximum une fois par stockage local après consentement ; il ne représente pas un téléchargement unique ni un taux global. Le dashboard calcule la part d'utilisation des modules parmi les compteurs reçus.
- Toutes les contributions incluent un UID technique, une version et un horodatage de réception. Aucun nom, email, localisation, média, profil enfant ni trajectoire de navigation détaillée n'est envoyé par le programme. Les textes libres peuvent accidentellement contenir des données personnelles : avertissement et accord adulte, PIN parent si défini. Modération uniquement privée. Retirer une contribution reçue via la console/admin ; annuler un brouillon ne rappelle pas une transmission déjà lancée.
- Les règles, l'authentification anonyme et le consentement sont des garde-fous techniques, pas une garantie de conformité juridique. Pour une diffusion enfant/internationale, définir une notice de confidentialité, modalités et durée de conservation, contact et processus de retrait adaptés ; examiner les obligations applicables avant collecte à grande échelle et désactiver le module en attendant si nécessaire.
