import {firebaseConfig,communityEnabled,sdkVersion,appCheckSiteKey} from './firebase-config.js';
export const configured=()=>communityEnabled&&['apiKey','projectId','appId'].every(k=>typeof firebaseConfig[k]==='string'&&firebaseConfig[k].trim().length>2);
let modules;
export async function cloud(){
 if(!configured())throw new Error('Firebase n’est pas encore configuré.');
 if(!modules)modules=(async()=>{
  const base='https://www.gstatic.com/firebasejs/'+sdkVersion+'/firebase-';
  const [a,auth,db]=await Promise.all([import(base+'app.js'),import(base+'auth.js'),import(base+'firestore.js')]);
  const instance=a.getApps().length?a.getApp():a.initializeApp(firebaseConfig);
  if(appCheckSiteKey.trim()){const ac=await import(base+'app-check.js');ac.initializeAppCheck(instance,{provider:new ac.ReCaptchaEnterpriseProvider(appCheckSiteKey.trim()),isTokenAutoRefreshEnabled:true});}
  return {auth,db,instance,account:auth.getAuth(instance),store:db.getFirestore(instance)};
 })().catch(e=>{modules=null;throw e});
 return modules;
}
let signing;
async function anonymous(c){
 await c.account.authStateReady();
 if(c.account.currentUser?.isAnonymous)return c.account.currentUser;
 // Public app never uses an administrator account.
 if(c.account.currentUser)throw new Error('Utilise un autre navigateur pour les contributions publiques.');
 if(!signing)signing=c.auth.signInAnonymously(c.account).then(r=>r.user).finally(()=>signing=null);
 return signing;
}
const allowed=new Set(['feedbacks','expression_requests','suggestions','usage_stats']);
export async function sendRecord(record){
 if(!allowed.has(record.collection))throw new Error('Collection interdite.');
 const c=await cloud(), user=await anonymous(c), id=user.uid+'_'+record.id;
 const ref=c.db.doc(c.store,record.collection,id);
 // Create-only server rules; stable ID permits safe retry after a lost response.
 const payload={...record.payload,owner_uid:user.uid,created_at:c.db.serverTimestamp(),app_version:'1.5.0'};
 try{await c.db.setDoc(ref,payload);}
 catch(err){
  // The first write may have committed even if no confirmation was received.
  try{const prior=await c.db.getDocFromServer(ref);if(prior.exists()&&prior.data().owner_uid===user.uid)return;}catch{}
  throw err;
 }
}
