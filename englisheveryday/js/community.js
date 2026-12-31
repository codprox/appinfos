import {configured,sendRecord} from './firebase-client.js';
import {queueStore} from './community-store.js';
import {normalizeText} from './learning.js';
const types=['idea','error','scene','encouragement'];
const roles=['parent','student','teacher','other'];
const modules=['home','daily','explore','adventure','numbers','practice','verbs','favorites','resources','requests','house','together','real','missions','conversations','stories','builder','memory','everywhere','surprise','today','family','sandbox','greetings'];
const clean=s=>String(s??'').trim();
export function contribution(kind,f){
 if(!f.consent)throw new Error('Confirme qu’un adulte autorise cet envoi.');
 if(kind==='feedback'){
  const rating=Number(f.rating),role=clean(f.role),comment=clean(f.comment);
  if(!Number.isInteger(rating)||rating<1||rating>5||!roles.includes(role)||comment.length>500)throw new Error('Vérifie la note et le commentaire.');
  return {collection:'feedbacks',payload:{rating,role,comment,status:'pending'}};
 }
 if(kind==='expression'){
  const expression=clean(f.expression);
  if(!expression||expression.length>300)throw new Error('Écris une expression de 1 à 300 caractères.');
  return {collection:'expression_requests',payload:{expression,normalized_text:normalizeText(expression).slice(0,300),status:'pending'}};
 }
 if(kind==='suggestion'){
  const type=clean(f.type),text=clean(f.description);
  if(!types.includes(type)||!text||text.length>500)throw new Error('Vérifie la proposition (500 caractères maximum).');
  return {collection:'suggestions',payload:{type,description:text,status:'pending'}};
 }
 throw new Error('Type inconnu.');
}
const online=()=>globalThis.navigator?.onLine!==false;
const id=()=>globalThis.crypto?.randomUUID?.().replace(/-/g,'')||Date.now().toString(36)+Math.random().toString(36).slice(2);
const day=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export function createCommunity(ctx,deps={}){
 const {e,attr,heading,toast,state,commit,render,getView}=ctx;
 const store=deps.store||queueStore,send=deps.send||sendRecord,isConfigured=deps.configured||configured,isOnline=deps.online||online;
 let rows=[],loaded=false,busy=false,sending=false,aggregating=false,notice='',formKind='feedback',draft='',requestRef='',lastSubmit=0,metricTimer;
 const label={feedbacks:'Avis',expression_requests:'Expression',suggestions:'Suggestion',usage_stats:'Statistiques'};
 const forms={feedback:'⭐ Donner mon avis',expression:'💬 Proposer une expression',suggestion:'💡 Idée, scène ou erreur'};
 async function init(){try{rows=await store.all();loaded=true;if(getView()==='community')render();if(isConfigured()&&isOnline())void flush();}catch{notice='Stockage des contributions indisponible.';}}
 function refresh(preserve=true){
  if(getView()!=='community')return;
  const old=preserve?globalThis.document?.querySelector?.('[data-form="community"]'):null;
  const values=old?.elements?Array.from(old.elements).filter(x=>x.name).map(x=>({name:x.name,value:x.value,checked:x.checked,type:x.type})):[];
  render();
  const form=globalThis.document?.querySelector?.('[data-form="community"]');
  if(form?.elements)for(const v of values){const field=form.elements.namedItem(v.name);if(field){if(v.type==='checkbox')field.checked=v.checked;else field.value=v.value;}}
 }
 function settings(){return `<section class="panel"><h2>🌍 Contributions et confidentialité</h2><p>Les photos, vidéos, voix, noms de profils, textes recherchés et progrès restent sur cet appareil. Seuls les textes que vous choisissez d’envoyer et les compteurs autorisés partent vers Firebase.</p><form data-form="metrics-consent" class="fields"><label class="check wide"><input type="checkbox" name="metrics" ${state.settings.metricsConsent?'checked':''}> J’autorise, en tant qu’adulte, des compteurs techniques facultatifs (modules, parties et installations détectées).</label><button class="btn secondary">Enregistrer mon choix</button></form><p class="audio-status">Aucune collecte tant que cette option est désactivée. Les comptes Firebase anonymes sont des identifiants techniques, pas des comptes enfants.</p></section>`;}
 function page(){
  const status=isConfigured()?(isOnline()?'Connexion disponible':'Hors connexion · envoi différé'):'Communauté pas encore configurée · brouillons locaux';
  return `${heading('🌍 EnglishEveryday Community','Partage une idée avec EXPONENTIEL-GABON, avec l’accord d’un adulte.')}<div class="panel community-status"><strong>${e(status)}</strong><p>Ne saisis ni nom, numéro, adresse, école, email, ni information personnelle. Aucun fichier audio ou image n’est transmis.</p></div><div class="pills">${Object.entries(forms).map(([k,v])=>`<button class="pill ${formKind===k?'active':''}" data-community-kind="${k}">${e(v)}</button>`).join('')}</div><form class="panel fields" data-form="community"><h2 class="wide">${e(forms[formKind])}</h2>${formKind==='feedback'?'<label>Ma note<select name="rating" required><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Très bien</option><option value="3">★★★ Bien</option><option value="2">★★ À améliorer</option><option value="1">★ Insatisfait</option></select></label><label>Je suis<select name="role"><option value="parent">Parent</option><option value="student">Élève</option><option value="teacher">Enseignant</option><option value="other">Autre</option></select></label><label class="wide">Commentaire (facultatif)<textarea name="comment" maxlength="500"></textarea></label>':formKind==='expression'?`<label class="wide">Expression en français<textarea name="expression" maxlength="300" required>${e(draft)}</textarea></label>`:'<label>Type<select name="type"><option value="idea">Idée de fonctionnalité</option><option value="error">Erreur de traduction ou problème</option><option value="scene">Nouvelle scène</option><option value="encouragement">Encouragement</option></select></label><label class="wide">Ma proposition<textarea name="description" maxlength="500" required></textarea></label>'}<label class="check wide"><input type="checkbox" name="consent" required> Un adulte autorise l’envoi de ce texte à EXPONENTIEL-GABON, maintenant ou dès le retour d’Internet.</label><button class="btn" type="submit" ${busy?'disabled':''}>📨 Enregistrer et transmettre</button></form><div class="panel"><div class="heading"><h2>Mes contributions</h2><button class="btn secondary" data-community-action="sync" ${sending?'disabled':''}>↻ Synchroniser</button></div><p role="status">${e(notice)}</p>${!loaded?'Chargement…':rows.filter(r=>r.collection!=='usage_stats').length?rows.filter(r=>r.collection!=='usage_stats').slice().reverse().map(r=>`<div class="parent-row"><div><strong>${e(label[r.collection])} · ${e(r.payload.expression||r.payload.description||r.payload.comment||r.payload.rating+'/5')}</strong><p class="audio-status">${r.sent?'✓ Transmise':'⏳ En attente de transmission'}</p></div><button class="btn ghost" data-community-remove="${attr(r.id)}">${r.sent?'Masquer':'Annuler l’envoi'}</button></div>`).join(''):'Aucune contribution pour le moment.'}<p class="audio-status">Annuler un brouillon empêche les tentatives futures, mais ne peut pas rappeler un envoi déjà lancé. Masquer une contribution transmise ne supprime pas sa copie reçue par l’équipe. Pour demander son retrait : exponentielgabon@gmail.com.</p></div>`;
 }
 async function flush(){
  if(sending||!loaded||!isConfigured()||!isOnline())return;
  sending=true;notice='Transmission en cours…';refresh();
  try{
   for(const r of rows.filter(x=>!x.sent).slice(0,20)){
    if(!isOnline())break;if(!rows.some(x=>x.id===r.id))continue;
    if(r.collection==='usage_stats'&&!state.settings.metricsConsent){await store.remove(r.id);rows=rows.filter(x=>x.id!==r.id);continue;}
    let timer;
    try{await Promise.race([send(r),new Promise((_,reject)=>timer=setTimeout(()=>reject(new Error('Connexion lente.')),18000))]);}
    catch{notice='Transmission non confirmée. Réessaie plus tard.';return;}
    finally{clearTimeout(timer);}
    const sent={...r,sent:true};if(r.collection==='usage_stats'){await store.remove(r.id);rows=rows.filter(x=>x.id!==r.id);}else{await store.put(sent);rows=rows.map(x=>x.id===r.id?sent:x);if(r.requestRef){const req=state.requests.find(x=>x.id===r.requestRef);if(req){req.communityStatus='sent';commit();}}}
   }
   notice='Synchronisation terminée.';
  }catch{notice='Impossible de sauvegarder l’état de transmission.';}finally{sending=false;refresh();}
 }
 async function submit(f){
  if(busy)return;if(state.settings.pin&&globalThis.prompt?.('Code PIN parent pour autoriser cette contribution :')!==state.settings.pin){toast('Code PIN incorrect ou annulé.');return;}let data;try{data=contribution(formKind,f);}catch(err){toast(err.message);return;}
  if(Date.now()-lastSubmit<10000){toast('Patiente quelques secondes avant un autre envoi.');return;}
  if(rows.filter(r=>!r.sent).length>=50){toast('File locale pleine. Synchronise ou annule des contributions.');return;}
  busy=true;
  try{const record={...data,id:id(),sent:false,requestRef:formKind==='expression'?requestRef:'',queuedAt:Date.now()};await store.put(record);rows.push(record);loaded=true;lastSubmit=Date.now();if(record.requestRef){const request=state.requests.find(r=>r.id===record.requestRef);if(request){request.communityStatus='queued';commit();}}draft='';requestRef='';notice='Contribution enregistrée sur cet appareil.';toast('Merci pour ta contribution !');}
  catch{toast('Impossible d’enregistrer la contribution. Réessaie.');}
  finally{busy=false;refresh(false);}if(isConfigured()&&isOnline())void flush();
 }
 function propose(text,ref=''){formKind='expression';draft=clean(text).slice(0,300);requestRef=ref;ctx.go('community');}
 function click(d){
  if(d.communityKind){formKind=d.communityKind;draft='';requestRef='';refresh(false);return true;}
  if(d.communityAction==='sync'){if(!isConfigured()){toast('Firebase doit être configuré.');return true;}if(!isOnline()){toast('En attente de connexion.');return true;}void flush();return true;}
  if(d.communityRemove){if(sending){toast('Attends la fin de la synchronisation.');return true;}const r=rows.find(x=>x.id===d.communityRemove);if(r)void store.remove(r.id).then(()=>{rows=rows.filter(x=>x.id!==r.id);if(!r.sent&&r.requestRef){const req=state.requests.find(x=>x.id===r.requestRef);if(req){delete req.communityStatus;commit();}}refresh();}).catch(()=>toast('Impossible de retirer ce brouillon.'));return true;}
  return false;
 }
 function track(module,event='visits'){
  if(!state.settings.metricsConsent||!modules.includes(module)||!['visits','games','installs'].includes(event))return;
  state.metricsPending??={};const key=day()+'|'+module+'|'+event;state.metricsPending[key]=Math.min(1000,(state.metricsPending[key]||0)+1);commit();
  clearTimeout(metricTimer);metricTimer=setTimeout(()=>void enqueueMetrics(),45000);metricTimer.unref?.();
 }
 async function enqueueMetrics(){
  if(aggregating||!state.settings.metricsConsent||!loaded||!isConfigured())return;
  aggregating=true;try{
  for(const [key,count] of Object.entries(state.metricsPending||{}).slice(0,30)){
   const [date,module,event_type]=key.split('|');if(!state.settings.metricsConsent)break;if(!count||!modules.includes(module))continue;
   const r={id:id(),collection:'usage_stats',payload:{date,module,event_type,count},sent:false,queuedAt:Date.now()};
   // Only remove the counted portion after durable local queue storage.
   try{await store.put(r);if(!state.settings.metricsConsent){await store.remove(r.id);break;}rows.push(r);state.metricsPending[key]=Math.max(0,(state.metricsPending[key]||0)-count);if(!state.metricsPending[key])delete state.metricsPending[key];commit();}catch{break;}
  }
  }finally{aggregating=false;}if(isOnline())void flush();
 }
 async function consent(enabled){
  state.settings.metricsConsent=enabled;if(!enabled){state.metricsPending={};for(const r of rows.filter(x=>x.collection==='usage_stats')){try{await store.remove(r.id);}catch{}}rows=rows.filter(x=>x.collection!=='usage_stats');}commit();toast(enabled?'Compteurs facultatifs activés.':'Compteurs désactivés.');if(enabled){if(modules.includes(getView()))track(getView());ctx.checkInstallMetric?.();}render();
 }
 return {page,settings,propose,click,submit,init,flush,track,enqueueMetrics,consent};
}
