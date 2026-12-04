'use strict';

const SCOPE=new URL(self.registration.scope);
const PREFIX='calendar-shell:'+SCOPE.href;
const CACHE=PREFIX+'v1';
const PAGE=new URL('index.html',SCOPE);
const ASSETS=new Set([PAGE.href,new URL('style.css?v=20261124-debt',SCOPE).href,new URL('app.js?v=20261204-offline',SCOPE).href]);

self.addEventListener('install',event=>{
  // Do not activate an incomplete bundle, or replace a bundle in use by an open tab.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...ASSETS].map(url=>new Request(url,{cache:'reload'})))));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==SCOPE.origin)return;
  const entry=request.mode==='navigate'&&(url.pathname===SCOPE.pathname||url.pathname===PAGE.pathname);
  if(!entry&&!ASSETS.has(url.href))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(entry?PAGE.href:request))||fetch(request)));
});
