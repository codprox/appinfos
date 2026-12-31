/** Offline theme controller. Same preference is shared by both local profiles. */
export const THEME_MODES=['auto','light','dark'];
export function themeMode(value){return THEME_MODES.includes(value)?value:'auto';}
export function resolveTheme(mode, now=new Date(), systemDark=false){
 mode=themeMode(mode);
 if(mode!=='auto')return mode;
 const minutes=now.getHours()*60+now.getMinutes();
 return systemDark||minutes>=18*60+30||minutes<6*60?'dark':'light';
}
export function applyTheme(mode,doc=globalThis.document,now=new Date(),systemDark=globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches||false){
 const actual=resolveTheme(mode,now,systemDark);
 if(doc?.documentElement){doc.documentElement.dataset.theme=actual;doc.documentElement.style.colorScheme=actual;}
 const meta=doc?.querySelector?.('meta[name="theme-color"]');
 meta?.setAttribute?.('content',actual==='dark'?'#101b27':'#164e63');
 return actual;
}
