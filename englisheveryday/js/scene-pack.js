// Media packs contain only one user-selected scene and its labels, never the full catalogue.
import {mediaKind} from './media-store.js';
const MAX=60*1024*1024;
const txt=(s,max)=>String(s??'').trim().slice(0,max);
export async function encodeScene(scene){
 if(!scene?.blob||scene.blob.size>MAX)throw new Error('Média absent ou trop volumineux.');
 const media=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(scene.blob)});
 return {format:'english-everyday-scene',version:1,title:txt(scene.title,80),type:scene.type,media,pins:scene.pins.map(({itemId,fr,en,icon,x,y,time})=>({itemId,fr,en,icon,x,y,time}))};
}
export function decodeScene(pack,newId){
 if(pack?.format!=='english-everyday-scene'||pack.version!==1||!['image','video'].includes(pack.type)||!Array.isArray(pack.pins)||pack.pins.length>150)throw new Error('Pack de scène invalide.');
 if(typeof pack.media!=='string'||pack.media.length>Math.ceil(MAX*4/3)+200)throw new Error('Média trop volumineux.');
 const match=pack.media.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);if(!match||mediaKind({type:match[1]})!==pack.type)throw new Error('Format de média non autorisé.');
 const decoded=atob(match[2]);if(decoded.length>(pack.type==='image'?15:60)*1024*1024)throw new Error('Fichier trop volumineux.');
 const blob=new Blob([Uint8Array.from(decoded,c=>c.charCodeAt(0))],{type:match[1]});
 const pins=pack.pins.map(p=>{
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>100||p.y<0||p.y>100||!txt(p.fr,500)||!txt(p.en,500))throw new Error('Repère invalide.');
  return {id:newId('pin'),itemId:txt(p.itemId,100),fr:txt(p.fr,500),en:txt(p.en,500),icon:txt(p.icon,20)||'📷',x:p.x,y:p.y,time:Math.max(0,Math.min(86400,Number(p.time)||0))};
 });
 return {id:newId('scene'),title:txt(pack.title,80)||'Ma scène importée',type:pack.type,pins,blob,createdAt:Date.now()};
}
