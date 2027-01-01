/* GitHub Pages-ready offline shell. Bump RELEASE when app files change. */
const RELEASE='1.6.1';
const scopePath=new URL(self.registration.scope).pathname;
const prefix='english-everyday-scope-'+encodeURIComponent(scopePath)+'-';
const CACHE=prefix+RELEASE;
const CORE=['./','./index.html','./style.css','./theme.css','./navigation.css','./js/navigation.js','./js/daily.js','./js/speech.js','./js/theme.js','./js/numbers.js','./js/community.js','./js/firebase-config.js','./js/firebase-client.js','./js/community-store.js','./js/install.js','./js/extras.js','./js/scene-pack.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./js/app.js','./js/store.js','./data/content.json','./js/learning.js','./js/feature-data.js','./js/features.js','./js/media-store.js','./assets/house.png','./assets/life.png','./js/atlas-data.js','./assets/atlas-kitchen.webp','./assets/atlas-home.webp','./assets/atlas-school.webp','./assets/atlas-clothes.webp','./assets/atlas-outside.webp','./assets/atlas-devices.webp','./assets/atlas-routine.webp','./assets/atlas-college.webp','./assets/atlas-social.webp','./assets/atlas-everyday.webp'];
const urls=CORE.map(p=>new URL(p,self.registration.scope).href);
const coreSet=new Set(urls);
const entry=new URL('./index.html',self.registration.scope).href;
const root=new URL('./',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Cache the complete release before activating. Fail installation if any file is missing.
 const cache=await caches.open(CACHE);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>(k.startsWith(prefix)||(scopePath==='/'&&k.startsWith('english-everyday-v')))&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 const clean=new URL(url.href);clean.search='';clean.hash='';
 // All app resources are same-release cache-first. The browser checks sw.js for updates.
 // Never intercept external media or hide legitimate missing-asset HTTP errors.
 const isEntry=request.mode==='navigate'&&(clean.href===root||clean.href===entry);
 if(!isEntry&&!coreSet.has(clean.href))return;
 const key=isEntry?entry:clean.href;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE),cached=await cache.match(key);
   if(cached)return cached;
   const response=await fetch(request);
   if(response.ok){try{await cache.put(key,response.clone());}catch{/* remain usable if quota is exhausted */}}
   return response;
 })());
});
