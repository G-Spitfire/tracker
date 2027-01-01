// Run with a locally installed Playwright: node school-simple/tests/tetris.browser.cjs
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const out=path.resolve('tetris-screenshots');
const fixture={schemaVersion:1,children:{polina:{marks:[{subjectId:'m',subject:'Math',value:5,date:'2026-11-19'}]},matvey:{marks:[{subjectId:'m',subject:'Math',value:5,date:'2026-11-19'}]}}};
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost'),name=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(name==='school-sync-client.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end('window.SchoolSync={readCached:async()=>null,sync:async()=>({data:'+JSON.stringify(fixture)+',source:"cache"})}')}
  try{const file=path.resolve(__dirname,'..',name);if(!file.startsWith(path.resolve(__dirname,'..')+path.sep))throw Error('invalid path');const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end()}
});
async function check(browserType,name,origin){
  const browser=await browserType.launch();
  try{
    // Exercise access through real UI in a fresh context, without preauthorizing it.
    {
      const c=await browser.newContext({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
      const p=await c.newPage();
      await p.clock.setFixedTime(new Date('2026-12-02T12:00:00+03:00'));
      await p.goto(origin);
      const child=i=>p.locator('[data-action=child][data-value="'+i+'"]');
      const pin=async code=>{for(const digit of code)await p.locator('[data-pin-key="'+digit+'"]').click()};
      await child(0).click();await pin('0000');await p.locator('#school-pin-error').filter({hasText:'Неверный PIN-код'}).waitFor();
      await pin('2746');await p.locator('.charge-value').waitFor();
      await p.reload();await p.locator('.charge-value').waitFor();
      await p.locator('#profile').click();
      await p.locator('.own-profile .role-polina').waitFor();
      assert.equal(await child(1).count(),0);assert.equal(await p.locator('[data-action=parent-access]').count(),0);
      await p.locator('[data-action=profile-logout]').click();
      await p.locator('.parent-entry .role-parent').waitFor();
      assert.equal(await p.locator('.access-screen .role-avatar').count(),3);
      await p.locator('[data-action=parent-access]').click();await p.locator('.pin-identity .role-parent').waitFor();
      await p.locator('[data-action=close-detail]').click();await p.waitForFunction(()=>!document.querySelector('.detail-overlay'));
      await p.locator('[data-action=parent-access]').click();await pin('1313');
      await p.locator('.charge-value').waitFor();await p.locator('#profile').click();await child(1).click();
      assert.equal(await p.evaluate(()=>state.child),1);
      await p.reload();await p.locator('.charge-value').waitFor();assert.equal(await p.evaluate(()=>parentAccess&&state.child===1),true);
      await p.locator('#profile').click();await p.locator('.parent-role-label').waitFor();assert.equal(await child(0).count(),1);assert.equal(await child(1).count(),1);
      await p.locator('[data-action=profile-logout]').click();
      await child(1).click();await pin('3741');await p.locator('.charge-value').waitFor();
      assert.equal(await p.evaluate(()=>state.child),1);
      assert.equal(await p.locator('#nav').isVisible(),true);
      await p.reload();await p.locator('.charge-value').waitFor();
      assert.equal(await p.evaluate(()=>state.child),1);
      await p.locator('#profile').click();await p.locator('.own-profile .role-matvey').waitFor();
      assert.equal(await child(0).count(),0);
      await p.locator('[data-action=profile-logout]').click();
      await child(1).waitFor();await p.reload();await child(1).waitFor();
      assert.equal(await p.evaluate(()=>hasProfileAccess()),false);
      await child(0).click();await p.locator('[data-pin-key="5"]').click();await p.locator('[data-pin-key="del"]').click();assert.equal(await p.locator('.pin-dots .filled').count(),0);
      await pin('2746');await p.locator('.charge-value').waitFor();
      for(const pct of [null,0,65,69,70,71,100]){
        await p.evaluate(n=>{kids[state.child].subjects=[{name:'Test',grades:(n===null?[]:Array.from({length:100},(_,i)=>({date:'2026-11-19',value:i<n?5:3}))).concat([{date:'2026-09-10',value:5}])}];state.quarter='1';render()},pct);
        assert.equal(await p.evaluate(()=>tetrisAccess()),pct);
        const b=await p.locator('.charge-value').boundingBox();for(let i=0;i<3;i++)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
        if(pct===null||pct<70){await p.getByRole('dialog',{name:'Тетрис пока недоступен'}).waitFor();if(pct!==null)assert.ok((await p.locator('.detail-overlay').textContent()).includes(String(70-pct)+' п. п.'));await p.locator('[data-action=close-detail]').click();await p.waitForFunction(()=>!document.querySelector('.detail-overlay'))}
        else{await p.locator('.school-tetris').waitFor();await p.locator('[data-t=exit]').tap();await p.locator('.school-tetris').waitFor({state:'detached'})}
      }
      console.log(name,'PROFILE AND CHARGE ACCESS PASS');await c.close();
    }
    for(const [palette,theme] of [['classic','light'],['classic','dark'],['lavender','light'],['lavender','dark'],['rose','light'],['rose','dark']]){
      const context=await browser.newContext({viewport:{width:375,height:667},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
 await page.addInitScript(()=>{localStorage.setItem('school-profile-access-v1','0');localStorage.setItem('school-parent-access-v1','1')});
      page.on('pageerror',e=>errors.push(e.message));
      await context.addInitScript(()=>{
        const Audio=window.AudioContext||window.webkitAudioContext;
        const audit=window.tetrisAudioAudit={contexts:[],notes:0,live:0};
        if(!Audio)return;
        class ObservedAudio extends Audio {
          constructor(...args){super(...args);audit.contexts.push(this)}
          createOscillator(){const o=super.createOscillator(),start=o.start.bind(o);o.start=(...args)=>{start(...args);audit.notes++;audit.live++;o.addEventListener('ended',()=>audit.live--,{once:true})};return o}
        }
        window.AudioContext=ObservedAudio;
      });
      await context.addInitScript(({palette,theme})=>{localStorage.setItem('school-palette-0',palette);localStorage.setItem('school-theme-0',theme);localStorage.setItem('school-active-child','0')},{palette,theme});
      await page.clock.setFixedTime(new Date('2026-12-02T12:00:00+03:00'));await page.goto(origin);
      const battery=page.locator('.charge-value'),game=page.locator('.school-tetris');
      await battery.waitFor();
      const open=async()=>{const r=await battery.boundingBox();for(let i=0;i<3;i++){await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);if(i<2)assert.equal(await game.count(),0)}await game.waitFor()};
      await open();
      assert.equal(await game.locator('.tc').isVisible(),false);
      const field=game.locator('#tg-board');
      const gestureLayout=await game.evaluate(el=>({scroll:el.scrollHeight,height:el.clientHeight,board:el.querySelector('#tg-board').getBoundingClientRect().toJSON()}));
      assert.ok(gestureLayout.scroll<=gestureLayout.height+1,JSON.stringify(gestureLayout));
      assert.ok(Math.abs(gestureLayout.board.height/gestureLayout.board.width-2)<.05,JSON.stringify(gestureLayout));
      assert.ok(gestureLayout.board.bottom<=667);
      
      const initial=await field.evaluate(c=>c.toDataURL());
      if(name==='chromium'){
        const session=await context.newCDPSession(page),r=await field.boundingBox(),x=r.x+r.width/2,y=r.y+60;
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-r.width/5,y}]});
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await session.detach();
      }else await field.evaluate((el)=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+60;for(const [type,dx] of [['pointerdown',0],['pointermove',-r.width/5],['pointerup',-r.width/5]])el.dispatchEvent(new PointerEvent(type,{pointerId:1,pointerType:'touch',isPrimary:true,clientX:x+dx,clientY:y,button:0,bubbles:true}))});
      assert.notEqual(await field.evaluate(c=>c.toDataURL()),initial);
      // A fast vertical flick must lock exactly one piece; slow drag must score only soft-drop points.
      const flick=async(dy,delay=0)=>field.evaluate(async(el,{dy,delay})=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+60;const fire=(type,offset)=>el.dispatchEvent(new PointerEvent(type,{pointerId:2,pointerType:'touch',isPrimary:true,clientX:x,clientY:y+offset,button:0,bubbles:true}));fire('pointerdown',0);if(delay)await new Promise(r=>setTimeout(r,delay));fire('pointermove',dy);fire('pointerup',dy)},{dy,delay});
      await flick(90);
      assert.ok(Number(await game.locator('#tg-score').textContent())>=30);
      const softBefore=Number(await game.locator('#tg-score').textContent());
      await flick(gestureLayout.board.width/5+1,260);
      assert.equal(Number(await game.locator('#tg-score').textContent()),softBefore+2);
      await page.screenshot({path:path.join(out,name+'-'+palette+'-'+theme+'-gestures.png')});
      await game.locator('[data-t=pause]').tap();
      assert.equal(await game.locator('#tg-status').textContent(),'Пауза');
      await game.locator('[data-t=mode]').tap();
      await game.locator('[data-t=pause]').tap();
      assert.equal(await game.locator('.tc').isVisible(),true);
      const layout=await game.evaluate(el=>({scroll:el.scrollHeight,height:el.clientHeight,controls:[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,bottom:r.bottom}}),board:el.querySelector('#tg-board').getBoundingClientRect().toJSON()}));
      assert.ok(layout.scroll<=layout.height+1,JSON.stringify(layout));
      assert.ok(layout.controls.every(b=>b.w>=44&&b.h>=44&&b.bottom<=667),JSON.stringify(layout));
      assert.ok(Math.abs(layout.board.height/layout.board.width-2)<.05,JSON.stringify(layout.board));
      const board=game.locator('#tg-board');
      const before=await board.evaluate(c=>c.toDataURL());
      await game.locator('[data-t=left]').tap();
      assert.notEqual(await board.evaluate(c=>c.toDataURL()),before);
      await game.locator('[data-t=drop]').tap();
      assert.ok(Number(await game.locator('#tg-score').textContent())>0);
      await page.waitForFunction(()=>window.tetrisAudioAudit.contexts.some(c=>c.state==='running'));
      await page.waitForFunction(()=>window.tetrisAudioAudit.notes>0);
      const best=await game.locator('#tg-best').textContent();
      await game.locator('[data-t=pause]').tap();assert.equal(await game.locator('#tg-status').textContent(),'Пауза');
      const pausedScore=await game.locator('#tg-score').textContent();
      await game.locator('[data-t=drop]').tap();
      assert.equal(await game.locator('#tg-score').textContent(),pausedScore);
      await game.locator('[data-t=pause]').tap();
      await game.locator('[data-t=drop]').tap();
      await page.screenshot({path:path.join(out,name+'-'+palette+'-'+theme+'.png')});
      await game.locator('[data-t=mute]').tap();assert.equal(await game.locator('[data-t=mute]').getAttribute('aria-pressed'),'true');
      await page.waitForFunction(()=>window.tetrisAudioAudit.live===0);
      const mutedNotes=await page.evaluate(()=>window.tetrisAudioAudit.notes);
      await game.locator('[data-t=drop]').tap();
      assert.equal(await page.evaluate(()=>window.tetrisAudioAudit.notes),mutedNotes);
      await game.locator('[data-t=exit]').tap();await game.waitFor({state:'detached'});
      await page.waitForFunction(()=>window.tetrisAudioAudit.contexts.every(c=>c.state==='closed'));
      await open();assert.equal(await game.locator('.tc').isVisible(),true);assert.ok(Number(await game.locator('#tg-best').textContent())>=Number(best));
      assert.equal(await game.locator('[data-t=mute]').getAttribute('aria-pressed'),'true');
      await game.locator('[data-t=drop]').tap();
      const restartScore=await game.locator('#tg-score').textContent();
      page.once('dialog',d=>d.dismiss());
      await game.locator('[data-t=restart]').tap();
      assert.equal(await game.locator('#tg-score').textContent(),restartScore);
      page.once('dialog',d=>d.accept());
      await game.locator('[data-t=restart]').tap();assert.equal(await game.locator('#tg-score').textContent(),'0');
      await game.locator('[data-t=exit]').tap();await game.waitFor({state:'detached'});
      await page.evaluate(()=>navigator.serviceWorker.ready);
      await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
      await context.setOffline(true);
      await page.reload();await battery.waitFor();await open();
      assert.equal(await game.locator('[data-t=mute]').getAttribute('aria-pressed'),'true');
      assert.equal(await game.locator('.tc').isVisible(),true);
      await game.locator('[data-t=exit]').tap();await game.waitFor({state:'detached'});
      // Switch children through the real profile UI, not through game internals.
      await page.locator('#profile').tap();
      await page.locator('[data-action=child][data-value="1"]').tap();
      await page.locator('#profile').tap();await battery.waitFor();await open();
      assert.equal(await game.locator('#tg-best').textContent(),'0');
      assert.equal(await game.locator('[data-t=mute]').getAttribute('aria-pressed'),'false');
      assert.equal(await game.locator('.tc').isVisible(),false);
      await game.locator('[data-t=exit]').tap();await game.waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
      console.log(name,palette,theme,'PASS',layout.board.width,layout.board.height);
      await context.close();
    }
  }finally{await browser.close()}
}
(async()=>{await fs.mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port+'/';try{await check(chromium,'chromium',origin);await check(webkit,'webkit',origin)}finally{server.close()}})().catch(e=>{console.error(e);process.exitCode=1});

