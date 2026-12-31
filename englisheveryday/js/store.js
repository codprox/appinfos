/* Local repository. Future API adapter can exchange the same schema_version 1 JSON.
   Child progress remains per profile; extensions are shared on this device. */
const KEY='englishEveryday.v1';
export const defaults=()=>({profile:'big',profiles:{small:{name:'Petit explorateur',favorites:[],known:[],seen:[],practice:0,correct:0},big:{name:'Grand explorateur',favorites:[],known:[],seen:[],practice:0,correct:0}},extensions:{categories:[],items:[],verbs:[],resources:[]},settings:{metricsConsent:false,theme:'auto',accent:'en-US',rate:0.85,pin:'',external:false}});
export function load(){try{const raw=JSON.parse(localStorage.getItem(KEY)); if(!raw)return defaults(); const d=defaults();return {...d,...raw,profiles:{small:{...d.profiles.small,...raw.profiles?.small},big:{...d.profiles.big,...raw.profiles?.big}},extensions:{...d.extensions,...raw.extensions},settings:{...d.settings,...raw.settings}};}catch{return defaults();}}
export function save(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,"'").trim();
export function safeUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&& !u.username&&!u.password?u.href:'';}catch{return '';}}
export function merge(base,extra){const result={schema_version:1};for(const key of ['categories','items','verbs','resources']){const map=new Map((base[key]||[]).map(row=>[row.id,row]));for(const row of extra[key]||[])map.set(row.id,row);result[key]=[...map.values()];}return result;}
const nonempty=(x,n=500)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const validID=x=>nonempty(x,100)&&/^[a-zA-Z0-9_-]+$/.test(x);
const requireField=(condition,msg)=>{if(!condition)throw new Error(msg);};
export function validateImport(raw,base,existing){
 requireField(raw&&raw.schema_version===1,'Version du catalogue non reconnue.');
 const out={categories:[],items:[],verbs:[],resources:[]};
 for(const key of Object.keys(out)){const a=raw[key]??[];requireField(Array.isArray(a)&&a.length<=10000,`Collection ${key} invalide.`);const ids=new Set();for(const r of a){requireField(r&&validID(r.id)&&!ids.has(r.id),`Identifiant absent ou dupliqué (${key}).`);ids.add(r.id);let item;
  if(key==='categories'){requireField(nonempty(r.name,100),'Univers sans nom.');item={id:r.id,name:r.name,icon:nonempty(r.icon,20)?r.icon:'📚',subtitle:nonempty(r.subtitle,200)?r.subtitle:''};}
  if(key==='items'){requireField(nonempty(r.fr)&&nonempty(r.en)&&validID(r.category)&&[1,2].includes(r.level)&&['word','phrase'].includes(r.kind),'Fiche mot/phrase invalide.');item={id:r.id,category:r.category,fr:r.fr,en:r.en,icon:nonempty(r.icon,20)?r.icon:'💬',level:r.level,kind:r.kind};if(Array.isArray(r.aliases))item.aliases=r.aliases.filter(x=>nonempty(x,200)).map(x=>x.trim()).slice(0,20);}
  if(key==='verbs'){requireField(['base','past','participle','fr','example','translation'].every(k=>nonempty(r[k]))&&[1,2].includes(r.level),'Verbe incomplet.');item={id:r.id,base:r.base,past:r.past,participle:r.participle,fr:r.fr,example:r.example,translation:r.translation,level:r.level};}
  if(key==='resources'){requireField(nonempty(r.title,150)&&safeUrl(r.url)&&['video','image','article','other'].includes(r.type)&&[1,2].includes(r.level)&&validID(r.category),'Ressource invalide.');item={id:r.id,title:r.title,url:safeUrl(r.url),type:r.type,description:nonempty(r.description,500)?r.description:'',category:r.category,level:r.level};}
  if(key==='verbs')item.type=r.type==='regular'?'regular':'irregular';
  out[key].push(item);
 }}
 const allowed=new Set(merge(base,merge(existing,out)).categories.map(c=>c.id));for(const row of [...out.items,...out.resources])requireField(allowed.has(row.category),`Univers inconnu : ${row.category}.`);
 return out;
}
export function newId(prefix){return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;}
