// The speech engine is the operating system's. No external API requests are made by this module. A nonlocal OS voice can depend on the network.
export function chooseVoice(voices,lang,online=true){
 const norm=v=>String(v||'').toLowerCase().replace(/_/g,'-'),exact=v=>norm(v.lang)===norm(lang),english=v=>/^en(?:-|$)/.test(norm(v.lang));
 return voices.find(v=>exact(v)&&v.localService)||voices.find(v=>english(v)&&v.localService)||(online?(voices.find(exact)||voices.find(english)):undefined);
}
export function createSpeech({engine=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,getOptions,onStatus=()=>{},notify=()=>{},isOnline=()=>globalThis.navigator?.onLine!==false}={}){
 let voices=[],active=null,warming=null,warmTimer,warmed=false,slowTimer,timeoutTimer,preloadTimer;
 function prepare(){if(!engine)return;try{const list=engine.getVoices();if(list?.length)voices=list;}catch{}}
 function init(){if(!engine)return;prepare();engine.addEventListener?.('voiceschanged',prepare);let attempts=0;preloadTimer=setInterval(()=>{prepare();if(voices.length||++attempts>=8)clearInterval(preloadTimer);},500);preloadTimer.unref?.();}
 function finish(entry){if(active!==entry)return;clearTimeout(slowTimer);clearTimeout(timeoutTimer);active=null;onStatus('idle',entry.text);}
 function cancel(){const wasWarming=!!warming;if(warming){clearTimeout(warmTimer);warming=null;}const prior=active;if(prior)finish(prior);try{if(wasWarming||prior||engine?.speaking||engine?.pending)engine?.cancel();}catch{}}
 function speak(value){
  const text=String(value||'').trim();if(!text)return false;
  if(!engine||!Utterance){notify('La lecture audio n’est pas disponible sur ce navigateur.');return false;}
  // Ignore repeated taps while the same sentence waits for the Android voice engine.
  if(active?.text===text&&!active.started)return true;
  warmed=true;cancel();prepare();
  try{
   const options=getOptions(),u=new Utterance(text),voice=chooseVoice(voices,options.lang,isOnline());
   u.lang=options.lang;u.rate=options.rate;if(voice)u.voice=voice;
   const entry={text,u,started:false};active=entry;onStatus('loading',text);
   u.onstart=()=>{if(active!==entry)return;entry.started=true;clearTimeout(slowTimer);clearTimeout(timeoutTimer);onStatus('playing',text);};
   u.onend=()=>finish(entry);
   u.onerror=ev=>{if(active!==entry)return;finish(entry);if(!['canceled','interrupted'].includes(ev.error))notify('Voix anglaise indisponible. Vérifie la voix anglaise téléchargée dans les réglages de synthèse vocale.');};
   slowTimer=setTimeout(()=>{if(active===entry&&!entry.started)onStatus('slow',text);},1500);
   timeoutTimer=setTimeout(()=>{if(active===entry&&!entry.started){cancel();notify('La voix met trop de temps à démarrer. Réessaie ou vérifie la synthèse vocale anglaise.');}},30000);
   slowTimer.unref?.();timeoutTimer.unref?.();
   // Call synchronously on the user's click; do not wait for voices or cancel on the cold first call.
   if(engine.paused)engine.resume();engine.speak(u);return true;
  }catch{if(active)finish(active);notify('La lecture audio est indisponible.');return false;}
 }
 function warm(){
  if(warmed||warming||active||!engine||!Utterance||engine.pending||engine.speaking)return;
  prepare();const options=getOptions(),voice=chooseVoice(voices,options.lang,false);
  if(!voice?.localService)return;
  warmed=true;
  try{const u=new Utterance('Hello');u.lang=options.lang;u.voice=voice;u.volume=0;u.rate=options.rate;warming=u;
   const done=()=>{if(warming===u){clearTimeout(warmTimer);warming=null;}};
   u.onend=done;u.onerror=done;
   warmTimer=setTimeout(()=>{if(warming===u){warming=null;try{engine.cancel();}catch{}}},12000);warmTimer.unref?.();
   engine.speak(u);
  }catch{warming=null;clearTimeout(warmTimer);}
 }
 return {init,prepare,warm,speak,cancel,cancelPlayback:()=>{if(active)cancel();},status:()=>active?{text:active.text,state:active.started?'playing':'loading'}:null};
}
