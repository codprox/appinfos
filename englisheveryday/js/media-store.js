/* Private, same-origin device storage. No upload and no network calls. */
const DB='englishEveryday.media.v1',VERSION=1;
let opening=null;
function database(){if(opening)return opening;opening=new Promise((resolve,reject)=>{if(!globalThis.indexedDB){reject(new Error('Le stockage multimédia local n’est pas disponible.'));return;}const r=indexedDB.open(DB,VERSION);r.onupgradeneeded=()=>{const db=r.result;for(const name of ['scenes','voice'])if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('Impossible d’ouvrir le stockage multimédia.'));r.onblocked=()=>reject(new Error('Ferme les autres onglets de l’application, puis réessaie.'));}).catch(err=>{opening=null;throw err});return opening;}
async function operation(store,mode,fn){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);const request=fn(tx.objectStore(store));let value;request.onsuccess=()=>{value=request.result};request.onerror=()=>reject(request.error);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error||new Error('Impossible de sauvegarder le média.'));tx.onabort=()=>reject(tx.error||new Error('Sauvegarde annulée.'));});}
export const localMedia={
 allScenes:()=>operation('scenes','readonly',s=>s.getAll()),
 scene:id=>operation('scenes','readonly',s=>s.get(id)),
 putScene:scene=>operation('scenes','readwrite',s=>s.put(scene)),
 deleteScene:id=>operation('scenes','readwrite',s=>s.delete(id)),
 putVoice:voice=>operation('voice','readwrite',s=>s.put(voice)),
 voice:id=>operation('voice','readonly',s=>s.get(id)),
 deleteVoice:id=>operation('voice','readwrite',s=>s.delete(id))
};
export function mediaKind(file){const mime=String(file?.type||'').toLowerCase();const name=String(file?.name||'').toLowerCase();if(/^image\/(?:jpeg|png|webp|gif|avif|bmp|heic|heif)$/.test(mime)||(!mime&&/\.(?:jpe?g|png|webp|gif|avif|heic|heif)$/.test(name)))return 'image';if(/^video\/(?:mp4|webm|quicktime|3gpp|ogg)$/.test(mime)||(!mime&&/\.(?:mp4|webm|mov|3gp|ogv)$/.test(name)))return 'video';return ''}
