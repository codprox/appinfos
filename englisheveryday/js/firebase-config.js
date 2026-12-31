// EnglishEveryday — configuration publique WEB. Aucun compte de service ici.
// Copiez les valeurs de Paramètres du projet → Vos applications → SDK Web.
export const firebaseConfig = { 
  apiKey: "AIzaSyAfNq8OhTjmJraQA0P-JWq0AtjkLCRGnDE",
  authDomain: "englisheveryday-5c29d.firebaseapp.com",
  projectId: "englisheveryday-5c29d",
  storageBucket: "englisheveryday-5c29d.firebasestorage.app",
  messagingSenderId: "594334665090",
  appId: "1:594334665090:web:bc07960ba613373c2fe79b",
  measurementId: "G-MDW845RZGV"
};
// Pas de Firebase Analytics, aucun appel à Firebase pour apprendre hors ligne.
// Laissez false tant que les règles Firestore n'ont pas été publiées.
export const communityEnabled = true;
// Version du SDK modulaire proposée dans votre console Firebase.
export const sdkVersion = "13.5.1";
// Facultatif : clé de site publique reCAPTCHA Enterprise pour App Check (laisser vide au début).
export const appCheckSiteKey = "";
