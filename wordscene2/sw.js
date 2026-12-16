const cacheName='wordscene2-20261216-30a'
const files=['./','index.html','journey.js','lab.js','scenes.webp','memory.js','art/storyfox.webp',...Array.from({length:10},(_,i)=>'art/story'+i+'.webp'),'model.js','style.css','app.js','school.txt','words.json','illustrations.js','fox.svg','hills.svg','icon.png','small.png','app.webmanifest','ATTRIBUTION.md']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wordscene2-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
