import {normalizeText} from './learning.js';
// Everyday expressions are taken from the existing catalogue; no generated duplicates.
const themes=[
 /reveill|leve|lit|dormi|matin|fatigu|pret|rideau|alarme|bonjour/,
 /dent|douch|lav|toilet|savon|serviette|bain|coiff|bross|robinet/,
 /dejeuner|lait|pain|beurre|cereal|tartine|oeuf|faim|soif|jus|eau|fruit|banane|manger|boire/,
 /ecole|classe|cahier|crayon|cartable|stylo|devoir|tableau|prof|livre|compren|lecon|recre/,
 /manger|riz|poisson|poulet|repas|faim|soif|assiette|table|servir|delicieux|dejeuner|legume|encore/,
 /jou|ballon|football|gagn|tour|cour|saut|partie|amuse|ami|velo|cache/,
 /famille|papa|maman|frere|soeur|aime|calin|aider|maison|journee|ensemble|parent/,
 /dorm|couch|pyjama|nuit|reve|lit|oreiller|couverture|lampe|fatigu|histoire|repos/
];
export function stageExpressions(items,stage,index){
 const wanted=stage.phrases.map(normalizeText), pattern=themes[index]||/.*/;
 const group=items.filter(x=>x.category===stage.cat&&x.kind==='phrase'),top=[];
 for(const phrase of wanted){const match=items.find(x=>x.kind==='phrase'&&normalizeText(x.fr)===phrase);if(match)top.push(match);}
 // Food stages rank breakfast/lunch-specific phrases first, but preserve full group access.
 const rest=group.filter(x=>pattern.test(normalizeText(x.fr))),other=group.filter(x=>!pattern.test(normalizeText(x.fr)));
 const used=new Set(),result=[];
 for(const item of [...top,...rest,...other]){const key=normalizeText(item.fr)+'|'+normalizeText(item.en);if(!used.has(key)){used.add(key);result.push(item);}}
 return result;
}
