// Native prompt is only callable after a real user gesture.
export function installedMode(win=globalThis.window,nav=globalThis.navigator){
 return !!(win?.matchMedia?.('(display-mode: standalone)')?.matches||win?.matchMedia?.('(display-mode: fullscreen)')?.matches||win?.matchMedia?.('(display-mode: window-controls-overlay)')?.matches||nav?.standalone);
}
export function createInstall(ctx){
 let prompt=null,confirmed=false,shown=false,dialog=null;
 const remembered=()=>{try{return localStorage.getItem('ee.install.confirmed')==='yes'}catch{return false}};
 const mark=value=>{confirmed=value;try{if(value)localStorage.setItem('ee.install.confirmed','yes');else localStorage.removeItem('ee.install.confirmed')}catch{}};
 const installed=()=>installedMode()||confirmed||remembered();
 const button=(label='⬇ Installer l’application',cls='btn secondary')=>installed()?'':`<button data-install-surface class="${cls}" data-action="install">${label}</button>`;
 function checkMetric(){if(!installed()||!ctx.state.settings.metricsConsent)return;if(ctx.state.installMetricRecorded)return;ctx.state.installMetricRecorded=true;ctx.track('home','installs');void ctx.flushMetrics?.();}
 function close(){if(dialog){dialog.close?.();dialog.remove();dialog=null;}}
 function update(){if(installed()){close();document.querySelectorAll?.('[data-install-surface]')?.forEach(x=>x.remove());checkMetric();}}
 function instructions(){
  const ua=globalThis.navigator?.userAgent||'';
  if(/iPhone|iPad|iPod/i.test(ua))return 'Dans Safari, touche Partager puis Sur l’écran d’accueil.';
  if(/Android/i.test(ua))return 'Dans Chrome, touche ⋮, puis Installer l’application ou Ajouter à l’écran d’accueil. Si tu es dans WhatsApp ou Facebook, ouvre d’abord le lien dans Chrome.';
  return 'Dans Chrome ou Edge, utilise l’icône d’installation dans la barre d’adresse ou le menu du navigateur.';
 }
 function show(){
  if(installed()||shown||!document.createElement||!document.body)return;
  shown=true;const d=document.createElement('dialog');dialog=d;d.className='pronunciation-dialog install-dialog';
  d.innerHTML=`<div class="install-hero"><img src="./icons/icon-192.png" alt="" width="76" height="76"><h2>Installe EnglishEveryday !</h2><p>Ton anglais dans la poche, gratuit et hors ligne.</p></div><p>Ajoute l’application à l’écran d’accueil pour apprendre partout, même sans Internet après le premier chargement.</p><p id="install-help" class="audio-status">${prompt?'Appuie sur Installer pour confirmer.':instructions()}</p><div class="toggle-row"><button class="btn" data-install-now>📲 Installer maintenant</button><button class="btn ghost" data-install-later>Plus tard</button></div>`;
  document.body.append(d);d.querySelector('[data-install-now]').onclick=()=>void request();d.querySelector('[data-install-later]').onclick=close;d.addEventListener('close',()=>{d.remove();if(dialog===d)dialog=null;},{once:true});
  if(d.showModal)d.showModal();else d.setAttribute('open','');
 }
 async function request(){
  if(installed()){update();return;}
  if(prompt){const p=prompt;prompt=null;try{await p.prompt();const choice=await p.userChoice;if(choice.outcome==='accepted'){close();ctx.toast('Installation acceptée.');}else{close();}}catch{if(dialog)dialog.querySelector('#install-help').textContent=instructions();else ctx.toast(instructions());}return;}
  if(dialog){dialog.querySelector('#install-help').textContent=instructions();return;}
  shown=false;show();
 }
 async function init(){
  if(installedMode())mark(true);update();
  // Same-scope Chrome detection, available only on supporting platforms.
  const production='https://codprox.github.io/appinfos/englisheveryday/';
  if(globalThis.location?.href?.startsWith(production)&&globalThis.navigator?.getInstalledRelatedApps){
   try{const result=await Promise.race([navigator.getInstalledRelatedApps(),new Promise(resolve=>setTimeout(()=>resolve(null),800))]);if(result?.some(x=>x.platform==='webapp')){mark(true);update();ctx.render();}}catch{}
  }
  if(!installed())setTimeout(show,600).unref?.();
 }
 function before(ev){ev.preventDefault();if(installedMode())return;mark(false);prompt=ev;if(dialog)dialog.querySelector('#install-help').textContent='Appuie sur Installer pour confirmer.';ctx.render();if(!shown)show();}
 function complete(){prompt=null;mark(true);update();ctx.render();ctx.toast('Application installée !');}
 globalThis.window?.addEventListener?.('beforeinstallprompt',before);
 globalThis.window?.addEventListener?.('appinstalled',complete);
 globalThis.window?.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change',ev=>{if(ev.matches)complete();});
 return {installed,button,init,request,checkMetric,update};
}
