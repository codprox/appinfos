/** In-memory screen history. The URL and persisted learning data remain unchanged. */
export function createNavigation({capture,restore,history=globalThis.history,win=globalThis.window}){
 const screens=new Map();let serial=0,current=0,started=false;
 const token='ee-'+Date.now()+'-'+Math.random().toString(36).slice(2);
 let fallback=[];
 function start(){if(started)return;started=true;current=++serial;screens.set(current,capture());
  try{history.replaceState({ee:token,id:current},'');history.scrollRestoration='manual';}catch{history=null;}
  win?.addEventListener?.('popstate',ev=>{if(ev.state?.ee!==token||!screens.has(ev.state.id))return;if(ev.state.id!==current)screens.set(current,capture());current=ev.state.id;restore(screens.get(current));});
 }
 function navigate(change){start();const prior=capture();screens.set(current,prior);fallback.push(prior);change();current=++serial;screens.set(current,capture());try{history?.pushState({ee:token,id:current},'');}catch{history=null;}}
 function back(defaultAction){if(history&&history.state?.ee===token&&current!==1){history.back();return;}if(!history&&fallback.length){restore(fallback.pop());return;}defaultAction?.();}
 return {start,navigate,back};
}
