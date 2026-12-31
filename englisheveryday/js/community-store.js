// Separate IndexedDB so existing media databases and V1.4 data remain untouched.
const DB='englishEveryday.community.v1';
let opening;
function open(){
 if(!opening)opening=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Stockage en cours d’ouverture.'));}).catch(e=>{opening=null;throw e});
 return opening;
}
async function run(mode,fn){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('queue',mode),r=fn(tx.objectStore('queue'));tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Enregistrement annulé.'));});}
export const queueStore={all:()=>run('readonly',s=>s.getAll()),put:o=>run('readwrite',s=>s.put(o)),remove:id=>run('readwrite',s=>s.delete(id))};
