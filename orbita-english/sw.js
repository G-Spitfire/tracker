/* App-specific cache. Never read or remove caches of the other tracker apps. */
const CACHE='orbita-english-shell-v5';
const root=new URL('./',self.location.href);
const shell=new URL('index.html',root).href;
const files=['index.html','drills.js','drills.js?v=1.4','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(p=>new URL(p,root).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('orbita-english-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
  const request=event.request,u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==root.origin)return;
  if(request.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL(shell).pathname)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(request);if(response.ok)await cache.put(shell,response.clone());return response}catch(error){const cached=await cache.match(shell);if(cached)return cached;throw error}})());return;
  }
  if(files.includes(u.href))event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(request)||fetch(request)})());
});
