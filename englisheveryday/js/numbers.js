/** Local, deterministic integer reading. No API or huge precomputed catalogue. */
export const MAX_NUMBER=999_999_999;
const unitEN=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tensEN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const unitFR=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'];
const tensFR=['','','vingt','trente','quarante','cinquante','soixante'];
const bounded=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX_NUMBER;
export function parseNumber(raw){
 const s=String(raw??'').trim();
 if(!/^(?:\d+|\d{1,3}(?:[\s.,]\d{3})+)$/.test(s))return null;
 const n=Number(s.replace(/[\s.,]/g,''));
 return bounded(n)?n:null;
}
export const prettyNumber=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(n);
function enSmall(n,british){if(n<20)return unitEN[n];if(n<100)return tensEN[Math.floor(n/10)]+(n%10?'-'+unitEN[n%10]:'');const r=n%100;return unitEN[Math.floor(n/100)]+' hundred'+(r?(british?' and ':' ')+enSmall(r,british):'');}
export function numberEnglish(n,british=false){
 if(!bounded(n))return '';
 if(n<1000)return enSmall(n,british);
 const chunks=[];const millions=Math.floor(n/1e6),thousands=Math.floor(n%1e6/1000),rest=n%1000;
 if(millions)chunks.push(enSmall(millions,british)+' million');
 if(thousands)chunks.push(enSmall(thousands,british)+' thousand');
 if(rest)chunks.push((british&&rest<100?'and ':'')+enSmall(rest,british));
 return chunks.join(' ');
}
function frSmall(n,beforeMille=false){
 if(n<20)return unitFR[n];
 if(n<70){const a=Math.floor(n/10),b=n%10;return tensFR[a]+(b===1?' et un':b?'-'+unitFR[b]:'')}
 if(n<80){const r=n-60;return 'soixante'+(r===11?' et onze':'-'+frSmall(r))}
 if(n<100){const r=n-80;return 'quatre-vingt'+(r?'-'+frSmall(r):beforeMille?'':'s')}
 const h=Math.floor(n/100),r=n%100;return(h===1?'cent':unitFR[h]+' cent'+(!r&&!beforeMille?'s':''))+(r?' '+frSmall(r,beforeMille):'');
}
export function numberFrench(n){
 if(!bounded(n))return '';
 if(n<1000)return frSmall(n);
 const chunks=[],m=Math.floor(n/1e6),k=Math.floor(n%1e6/1000),r=n%1000;
 if(m)chunks.push(frSmall(m)+' million'+(m>1?'s':''));
 if(k)chunks.push((k===1?'':frSmall(k,true)+' ')+'mille');
 if(r)chunks.push(frSmall(r));
 return chunks.join(' ');
}
export function lookupNumber(input,stripQuestion=s=>s){
 let q=stripQuestion(String(input??'')).trim().toLowerCase().replace(/[’']/g,' ').replace(/\s+/g,' ');
 const direct=parseNumber(q);if(direct!==null)return{n:direct,kind:'number'};
 let m=q.match(/^(\d+(?:[ . ,]\d{3})*)\s*(?:francs?(?: cfa)?|fcfa|xaf)$/);
 if(m){const n=parseNumber(m[1]);if(n!==null)return{n,kind:'money'}}
 m=q.match(/^(donne moi(?: les)?|j ai mis|j ai|ca coute|ça coûte|je veux|rends moi)\s+(\d+(?:[ . ,]\d{3})*)(?:\s*(?:francs?(?: cfa)?|fcfa|xaf))?(?:\s+la)?$/);
 if(m){const n=parseNumber(m[2]);if(n!==null)return{n,kind:'phrase',prefix:m[1]}}
 return null;
}
export function lookupText(hit,british=false){
 const {n,kind,prefix}=hit, en=numberEnglish(n,british),digits=prettyNumber(n);
 const monetary=en+' '+(n===1?'franc':'francs');
 if(kind==='number')return {fr:digits+' — '+numberFrench(n),en};
 if(kind==='money')return{fr:digits+' FCFA',en:monetary};
 const a={'donne moi':['Donne-moi','Give me'],'donne moi les':['Donne-moi','Give me'],'j ai mis':['J’ai mis','I put'],'j ai':['J’ai','I have'],'ca coute':['Ça coûte','It costs'],'ça coûte':['Ça coûte','It costs'],'je veux':['Je veux','I want'],'rends moi':['Rends-moi','Give me back']}[prefix];
 return {fr:a[0]+' '+digits+' francs.',en:a[1]+' '+monetary+'.'};
}
const randInt=(n,random=Math.random)=>Math.floor(random()*(n+1));
export function sampleNumbers(max,count,mode='read',random=Math.random){
 const result=new Set();
 const nice=[2,5,10,15,20,25,50,75,100,150,200,250,500,750,1000,1500,2000,2500,5000,10000,15000,20000,50000,100000,150000,250000,500000,1000000].filter(n=>n<=max&&n>=1);
 // Mix common prices with arbitrary integers, while keeping questions distinct.
 for(let attempt=0;result.size<count&&attempt<count*50;attempt++){
  let v=nice.length&&random()<.55?nice[randInt(nice.length-1,random)]:randInt(max,random);
  if(mode==='money'&&v===0)v=1;
  result.add(v);
 }
 for(let n=mode==='money'?1:0;result.size<count&&n<=max;n++)result.add(n);
 return [...result];
}
export function numberOptions(value,max,count,random=Math.random){
 const set=new Set([value]),deltas=[1,2,10,11,20,100,200,500,1000,5000,10000].filter(x=>x<=max);
 for(let i=0;i<80&&set.size<count;i++){const d=deltas[randInt(deltas.length-1,random)],n=value+(random()<.5?-d:d);if(n>=0&&n<=max)set.add(n);}
 for(let n=0;set.size<count&&n<=max;n++)set.add(n);
 const out=[...set];for(let i=out.length-1;i>0;i--){const j=randInt(i,random);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export function createNumberLab(ctx){
 const {e,attr,speak,openRecorder,toast,render,small,current,commit}=ctx;
 let draft='15000',difficulty=100000,mode='read',quiz=null;
 const lookup=input=>lookupNumber(input,ctx.clean);
 const british=()=>ctx.state.settings.accent==='en-GB';
 function answerMarkup(value){
  const n=parseNumber(value);
  if(n===null)return '<p class="audio-status">Saisis un nombre entier de 0 à 999 999 999.</p>';
  const en=numberEnglish(n,british()),fr=prettyNumber(n)+' — '+numberFrench(n),money=en+' '+(n===1?'franc':'francs');
  return `<div class="number-answer"><div class="number-digit">${e(prettyNumber(n))}</div><p>${e(numberFrench(n))}</p><h2 lang="en">${e(en)}</h2><div class="toggle-row"><button class="btn secondary" data-speak="${attr(en)}">🔊 Écouter</button><button class="btn ghost" data-record="${attr(en)}" data-french="${attr(fr)}">🎙️ Répéter</button></div><div class="number-money"><p><strong>En argent</strong> · ${e(prettyNumber(n))} FCFA</p><strong lang="en">${e(money)}</strong><div class="toggle-row"><button class="btn secondary" data-speak="${attr(money)}">🔊 Écouter</button><button class="btn ghost" data-record="${attr(money)}" data-french="${attr(prettyNumber(n)+' francs')}">🎙️ Répéter</button></div></div></div>`;
 }
 function searchMarkup(input){const hit=lookup(input);if(!hit)return '';const x=lookupText(hit,british());return `<section class="panel number-search-result"><div class="heading"><h2>🔢 Les nombres du quotidien</h2></div><p>${e(x.fr)}</p><p class="en" lang="en">${e(x.en)}</p><div class="toggle-row"><button class="btn secondary" data-speak="${attr(x.en)}">🔊 Écouter</button><button class="btn ghost" data-record="${attr(x.en)}" data-french="${attr(x.fr)}">🎙️ Répéter</button><button class="btn ghost" data-number-open="${hit.n}">Plus de nombres →</button></div></section>`;}
 function start(){const list=sampleNumbers(difficulty,small()?5:10,mode);quiz={mode,max:difficulty,list,i:0,score:0,choice:null,done:false};quiz.options=numberOptions(list[0],difficulty,small()?3:4);render();}
 function game(){
  if(!quiz)return `<div class="panel number-game"><h2>🎯 Jouer avec les nombres</h2><p>Chaque partie mélange des nombres et des montants différents.</p><div class="fields"><label>Jusqu’à combien ?<select data-number-field="difficulty">${[100,1000,10000,100000,1000000].map(n=>`<option value="${n}" ${n===difficulty?'selected':''}>${e(prettyNumber(n))}</option>`).join('')}</select></label><label>Mon jeu<select data-number-field="mode">${[['read','Trouver les mots anglais'],['listen','Écouter et trouver le nombre'],['money','Les francs CFA']].map(([id,l])=>`<option value="${id}" ${id===mode?'selected':''}>${l}</option>`).join('')}</select></label></div><button class="btn" type="button" data-number-action="start" style="margin-top:12px">🎲 Jouer</button></div>`;
  if(quiz.done)return `<div class="quiz number-game"><div class="quiz-emoji">🏆</div><h2>Bravo, partie terminée !</h2><p>${quiz.score} / ${quiz.list.length} bonnes réponses</p><p>Chaque essai te fait avancer.</p><div class="quiz-footer"><button class="btn" data-number-action="start">Rejouer</button><button class="btn ghost" data-number-action="exit">Choisir un autre défi</button></div></div>`;
  const n=quiz.list[quiz.i],en=numberEnglish(n,british()),fr=prettyNumber(n),listen=quiz.mode==='listen',money=quiz.mode==='money',model=money?'Give me '+en+' '+(n===1?'franc':'francs')+'.':en;
  const optionLabel=v=>listen?prettyNumber(v):money?'Give me '+numberEnglish(v,british())+' '+(v===1?'franc':'francs')+'.':numberEnglish(v,british());
  return `<div class="quiz number-game"><div class="barrow"><span class="result-meta">Question ${quiz.i+1}/${quiz.list.length}</span><button class="linkbtn" data-number-action="exit">Quitter</button></div><div class="track"><div style="width:${100*(quiz.i+1)/quiz.list.length}%"></div></div><div class="quiz-emoji">${listen?'👂':money?'💵':'🔢'}</div><h2>${listen?'Quel nombre entends-tu ?':money?'Donne-moi '+e(fr)+' francs.':e(fr)}</h2>${listen?`<button class="btn secondary" data-speak="${attr(model)}">🔊 Écouter le nombre</button>`:''}<div class="choices">${quiz.options.map(v=>`<button class="choice ${quiz.choice!==null?(v===n?'right':v===quiz.choice?'wrong':''):''}" data-number-answer="${v}" ${quiz.choice!==null?'disabled':''}>${e(optionLabel(v))}</button>`).join('')}</div>${quiz.choice!==null?`<div class="feedback" role="status">${quiz.choice===n?'🌟 Bravo !':'💛 Tu peux réessayer une autre fois.'} <strong>${e(model)}</strong></div><div class="quiz-footer"><button class="btn secondary" data-speak="${attr(model)}">🔊 Écouter</button><button class="btn ghost" data-record="${attr(model)}" data-french="${attr(money?'Donne-moi '+fr+' francs.':fr)}">🎙️ Répéter</button><button class="btn" data-number-action="next">${quiz.i===quiz.list.length-1?'Mes résultats':'Suivant →'}</button></div>`:''}</div>`;
 }
 function lab(){return `<section class="number-lab"><div class="panel"><h2>🔢 Dis-moi ce nombre</h2><p>Écris n’importe quel nombre entier, jusqu’à 999 999 999. Écoute sa prononciation, puis répète.</p><div class="number-entry"><input id="number-input" type="text" inputmode="numeric" maxlength="16" value="${attr(draft)}" placeholder="Ex. 15000" aria-label="Nombre à prononcer"><button class="btn secondary" data-number-action="random">🎲 Au hasard</button></div><div class="pills number-examples">${[200,500,1000,2000,10000,15000,100000,1000000].map(n=>`<button class="pill" data-number-value="${n}">${e(prettyNumber(n))}</button>`).join('')}</div><div id="number-answer">${answerMarkup(draft)}</div></div>${game()}</section>`;}
 function click(d){
  if(d.numberOpen!==undefined){draft=String(d.numberOpen);quiz=null;ctx.go('numbers');return true;}
  if(d.numberValue!==undefined){draft=d.numberValue;render();return true;}
  if(d.numberAnswer!==undefined&&quiz&&quiz.choice===null){const value=Number(d.numberAnswer);if(!quiz.options.includes(value))return true;quiz.choice=value;const p=current();p.practice++;if(value===quiz.list[quiz.i]){quiz.score++;p.correct++}commit();render();return true;}
  if(!d.numberAction)return false;
  switch(d.numberAction){
   case 'random':draft=String(randInt(100000));render();break;
   case 'start':start();break;
   case 'exit':quiz=null;render();break;
   case 'next':if(!quiz||quiz.choice===null)return true;quiz.i++;if(quiz.i>=quiz.list.length){quiz.done=true;const p=current();p.gamesCompleted=(p.gamesCompleted||0)+1;commit();render();ctx.celebrate(quiz.score,quiz.list.length);}else{quiz.choice=null;quiz.options=numberOptions(quiz.list[quiz.i],quiz.max,small()?3:4);render()}break;
  }
  return true;
 }
 function input(ev){if(ev.target.id!=='number-input')return false;draft=ev.target.value;const out=document.querySelector('#number-answer');if(out)out.innerHTML=answerMarkup(draft);return true;}
 function change(ev){const f=ev.target.dataset?.numberField;if(!f)return false;if(f==='difficulty')difficulty=Number(ev.target.value);if(f==='mode')mode=ev.target.value;return true;}
 return {lab,searchMarkup,click,input,change,lookup,reset:()=>{quiz=null}};
}
