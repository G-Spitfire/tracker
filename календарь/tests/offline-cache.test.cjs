'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const dir=path.join(__dirname,'..');
const base='https://example.test/tracker/'+encodeURIComponent('календарь')+'/';
const build=(missing)=> {
  const handlers={}, assets=new Map(), removed=[];
  const old='calendar-shell:'+base+'v0';
  const other='school-shell-v1';
  const self={
    location:new URL('sw.js',base),registration:{scope:base},
    clients:{claim:async()=>{}},addEventListener:(type,fn)=>{handlers[type]=fn;}
  };
  const caches={
    open:async()=>({
      addAll:async requests=>{
        const urls=requests.map(request=>request.url);
        assert.ok(!urls.some(url=>url.includes(missing||'not-an-asset')), 'asset unavailable');
        for(const url of urls){
          const file=new URL(url).pathname.split('/').pop()||'index.html';
          assets.set(url,fs.readFileSync(path.join(dir,file),'utf8'));
        }
      },match:async req=>assets.get(req.url||req)
    }),
    keys:async()=>[old,other],delete:async key=>removed.push(key)
  };
  vm.runInNewContext(fs.readFileSync(path.join(dir,'sw.js'),'utf8'),{
    self,caches,URL,Request,fetch:async()=>{throw new Error('offline');}
  });
  const lifecycle=type=>new Promise((resolve,reject)=>{
    handlers[type]({waitUntil:p=>Promise.resolve(p).then(resolve,reject)});
  });
  const request=(url,mode='cors',method='GET')=>{
    let response;
    handlers.fetch({request:{url:new URL(url,base).href,method,mode},respondWith:p=>{response=p;}});
    return response;
  };
  return {lifecycle,request,removed,old};
};

test('serves both calendar entry points and current CSS and JS offline',async()=>{
  const worker=build();
  await worker.lifecycle('install');
  const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  assert.match(html,/serviceWorker|app\.js/);
  const inline=fs.readFileSync(path.join(dir,'app.js'),'utf8');
  assert.match(inline,/serviceWorker\.register\(/);
  for(const entry of ['./','index.html','index.html?from=shortcut']){
    assert.equal(await worker.request(entry,'navigate'),html);
  }
  for(const [,asset] of html.matchAll(/(?:src|href)="([^"]+\.(?:css|js)[^"]*)"/g)){
    assert.equal(await worker.request(asset),fs.readFileSync(path.join(dir,asset.split('?')[0]),'utf8'));
  }
  assert.equal(worker.request('../school-simple/','navigate'),undefined);
  assert.equal(worker.request('https://another.test/script.js'),undefined);
  assert.equal(worker.request('app.js?v=unknown'),undefined);
  assert.equal(worker.request('./','navigate','POST'),undefined);
  await worker.lifecycle('activate');
  assert.deepEqual(worker.removed,[worker.old]);
});

test('missing asset fails installation and does not clean up existing caches',async()=>{
  const worker=build('style.css');
  await assert.rejects(worker.lifecycle('install'),/asset unavailable/);
  assert.deepEqual(worker.removed,[]);
});
