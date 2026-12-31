// Junction offline cache. The build stamp below changes with every published build, which is how a device learns there is an update.
const BUILD='2026-12-31.dev-3dfd86b',CACHE='junction-'+BUILD,FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];      // the page is kept once: opening the folder address is answered from index.html (see fetch)
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
// a new build waits until the player chooses to update; the old one keeps running, and its cache is only dropped once the new one is in charge
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('junction-')===0&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(new URL(e.request.url).pathname.indexOf('/core/')>=0)return;      // the experimental sandbox in core/ is never answered from this cache
 
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):null)).then(r=>r||fetch(e.request))))});
