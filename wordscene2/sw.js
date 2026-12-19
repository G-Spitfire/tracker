const cacheName='wordscene2-5.3'
const files=['./','index.html','font-400.woff','font-700.woff','OFL.txt','journey.js','lab.js','scenes.webp','memory.js','art/storyfox.webp','art/cues.png',...Array.from({length:10},(_,i)=>'art/story'+i+'.webp'),'model.js','style.css','edition.js','app.js',...[...'ABCDEFGHIJKL'].map(key=>'art/lesson'+key+'.webp'),'school.txt','words.json','illustrations.js','fox.svg','hills.svg','icon.png','small.png','app.webmanifest','ATTRIBUTION.md',
 ...Array.from({length:37},(_,i)=>'art/book'+i+'.webp')
]
// Keep the previous version active until every card works offline. A retry can
// reuse completed downloads in this version's cache on a slow connection.
async function install(){
 const cache=await caches.open(cacheName)
 const pending=files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'}))
 async function load(){
  while(pending.length){
   const req=pending.shift()
   if(!await cache.match(req))await cache.add(req)
  }
 }
 await Promise.all(Array.from({length:4},load))
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wordscene2-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
