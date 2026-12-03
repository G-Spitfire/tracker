const CACHE='ritm-shell-0.3.2';
const ROOT=new URL('./',self.location.href);
const FILES=['ritm-v0.1.html','ritm/app.js?v=0.3.2','ritm/styles.css?v=0.3.2','ritm/assets/design.css?v=0.3.2','ritm/assets/icons.js?v=0.3.2','ritm.webmanifest?v=0.3.2','ritm-icon.svg','ritm-icon-180.png','ritm-icon-192.png','ritm-icon-512.png','ritm-icon-maskable-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('ritm-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==ROOT.origin)return;const shell=new URL('ritm-v0.1.html',ROOT);if(e.request.mode==='navigate'&&u.pathname===shell.pathname){e.respondWith(caches.open(CACHE).then(c=>c.match(shell.href)).then(r=>r||fetch(e.request)));return}if(FILES.includes(u.href))e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));});
