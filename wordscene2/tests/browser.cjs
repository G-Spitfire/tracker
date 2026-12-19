'use strict'
// A local throwaway profile, no dependency install, no live child or network data.
// The server serves only this application's static files on a random loopback port.
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http')
const chrome=['/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(x=>fs.existsSync(x))
const rootDir=path.join(__dirname,'..')
async function inBrowser(){
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const check=(flag,label)=>{if(!flag)throw Error(label)}
 const clickButton=name=>{
  const selector='[data-a="'+name+'"]'
  const node=document.querySelector('dialog[open] '+selector)||document.querySelector('main '+selector)||document.querySelector('nav '+selector)
  check(node&&!node.disabled,'missing '+name)
  node.click()
 }
 for(let i=0;i<200&&!document.querySelector('[data-a="daily"]');i++)await delay(30)
 check(words.length===1385,'catalog')
 db.auto=false
 const sizes=[[320,568],[375,667],[393,852]]
 const layout=async name=>{
  for(const [w,h] of sizes){
   frameElement.width=w;frameElement.height=h
   await delay(35)
   check(innerWidth===w&&document.documentElement.scrollWidth<=w+1,name+' overflow '+w)
   const action=document.querySelector('main .primary')
   if(action){
    const rect=action.getBoundingClientRect()
    check(rect.width>15,name+' invisible')
    if(name==='home'||name==='study'||name==='final')check(rect.bottom<=h+1,name+' action below screen '+w)
   }
   for(const selector of ['.page','.wordlist','.hometext','.chartCard','.cardContent','dialog[open]']){
    const el=document.querySelector(selector)
    if(el)check(el.scrollWidth<=el.clientWidth+2,name+' '+selector+' clipped '+w)
   }
  }
 }
 await layout('home')
 check(document.querySelector('.home [data-a="daily"]')?.textContent.includes('Начать урок'),'daily action')
 check(!document.querySelector('main [data-a="paste"],main [data-a="choose"]'),'home clutter')
 check(document.querySelector('nav [aria-current="page"]').dataset.a==='home','selected tab')
 clickButton('settings');clickButton('how');clickButton('mini');clickButton('next')
 check(!document.querySelector('[data-a="gap"]')&&!db.session,'walkthrough isolation')
 clickButton('endMini');clickButton('stats')
 check(document.querySelector('.empty')&&!document.querySelector('.overview'),'no invented history')
 clickButton('home')
 // Test the exact dictionary result on an empty profile without altering the lesson.
 clickButton('book')
 await layout('dictionary')
 check(document.querySelector('.wordrow .drawing').clientHeight>=50,'illustration in word list')
 check(document.querySelector('#pick').hidden,'empty tray')
 clickButton('journey')
 check(!stages.size,'no automatic 100')
 clickButton('route:0')
 await layout('collection')
 clickButton('browse')
 check(filtered.length===10,'ten words')
 clickButton('removeFilter:4')
 clickButton('journey');clickButton('topics')
 await layout('topics')
 clickButton('topic:0')
 check(filtered.length>0&&filtered.every(w=>w.theme===theme),'topic')
 clickButton('removeFilter:1')
 clickButton('filters')
 await layout('filters')
 clickButton('grade:3')
 clickButton('apply')
 check(grade==='3'&&filtered.length>0&&filtered.length<1385,'grade filter')
 clickButton('filters');clickButton('resetFilters')
 const search=document.querySelector('#q')
 search.value='Bowl';search.dispatchEvent(new Event('input',{bubbles:true}))
 check(filtered.map(x=>x.en).join('|')==='bowl','exact noun first')
 search.value='Pencil';search.dispatchEvent(new Event('input',{bubbles:true}))
 check(filtered.map(x=>x.en).join('|')==='pencil|pencil case','exact noun before phrase')
 clickButton('select')
 check(!document.querySelector('#pick').hidden&&db.picked.length===2,'select both')
 clickButton('unpick')
 detail(words.find(w=>w.en==='bowl').i)
 const dialog=document.querySelector('dialog[open]')
 const bowl=dialog.querySelector('.drawing img')
 await bowl.decode()
 check(bowl.naturalWidth>=1200&&bowl.src.includes('lessonA.webp')&&dialog.textContent.includes('БОУЛинг'),'bowl drawing')
 await layout('bowl')
 detail(words.find(w=>w.en==='pencil case').i)
 check(dialog.querySelector('details[open]')?.textContent.includes('Открой пенал.'),'phrase context')
 check(dialog.querySelector('img')?.src.includes('/art/book'),'pencil case drawing')
 await layout('phrase')
 const sample=words.find(w=>w.en==='look after')
 detail(sample.i)
 const echo=dialog.querySelector('.echo')
 check(echo&&echo.textContent.includes(sample.echo),'phrase button')
 const memoryArt=dialog.querySelector('.drawing img')
 await memoryArt.decode()
 check(memoryArt.naturalWidth>=1000&&memoryArt.src.includes('lessonL.webp'),'new mnemonic art')
 await layout('memory cue')
 clickButton('close')
 clickButton('clearQuery')
 document.querySelector('#q').onpaste({clipboardData:{getData:()=> 'meat, frog'},preventDefault(){}})
 check(document.querySelector('#match').textContent.includes('2 из 2'),'paste in search')
 document.querySelector('#list').dispatchEvent(new Event('input'))
 document.querySelector('#list').value='meat, frog, cloud, new, birthday, jump, rice, twice, turn left, little'
 clickButton('parse')
 document.querySelector('#match button').click()
 clickButton('picked')
 check(db.session.ids.length===10&&db.session.queue[0].id===98,'list')
 check(document.querySelector('main').textContent.includes('МИТя'),'memory cue')
 const im=document.querySelector('.drawing img')
 await im.decode()
 check(im.naturalWidth>1000&&im.src.includes('cues.png'),'replacement art')
 await layout('study')
 clickButton('next');clickButton('pause');clickButton('home')
 const old=JSON.stringify(db.session)
 clickButton('resume')
 check(old===JSON.stringify(db.session),'resume moved')
 let actions=0,miss=false,layoutDone=false
 while(db.session&&actions++<180){
  const q=db.session.queue[0]
  if(q.d===2){clickButton('next');continue}
  if(q.options){
   if(!layoutDone){await layout('choice');layoutDone=true}
   clickButton('answer:'+q.id);clickButton('correctNext')
  }else if(q.pass<3&&q.pass>0){
   clickButton('recallOK')
  }else{
   if(q.pass===3&&q.d===0&&!miss){
    await layout('final')
    clickButton('help');clickButton('reveal');clickButton('no')
    miss=true
   }else{clickButton('reveal');clickButton('yes')}
  }
 }
 check(miss&&!db.session&&db.log[0].extra===1&&document.querySelector('main').textContent.includes('9 из 10'),'result')
 await layout('result')
 clickButton('stats')
 await layout('progress')
 check(document.querySelector('.lastScore').textContent.includes('9 из 10')&&!document.querySelector('.moreStats').open,'child score')
 document.querySelector('.moreStats summary').click()
 await layout('details')
 const bars=document.querySelectorAll('.hitarea:first-of-type rect')
 check(bars.length===3&&getComputedStyle(bars[0]).fill==='rgb(8, 102, 85)','bar visibility')
 check(document.querySelector('.calendar-grid .today')&&document.querySelector('.ring b').textContent==='0%','actual calendar and course')
 clickButton('lines')
 check(document.querySelectorAll('.hitarea circle').length===2,'no invented future checks')
 document.querySelector('[data-a="point:0"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))
 check(document.querySelector('dialog').textContent.includes('9 из 10'),'open final results')
 clickButton('close');clickButton('bars')
 clickButton('growth')
 check(document.querySelector('dialog .svgchart'),'inspect trend')
 clickButton('close')
 check(valid(JSON.parse(localStorage.getItem(key))),'storage')
 // Move only this temporary profile one day forward. The same home button now
 // starts with recall, then hands off to a new set without a size picker.
 for(const card of Object.values(db.cards)){
  card.due--;card.start--;for(const x of card.tracks)x.due--
 }
 db.log[0].day--
 for(const e of db.log[0].events)e.day--
 save()
 clickButton('home')
 await layout('daily home')
 clickButton('daily')
 check(db.session.review&&db.session.queue.length===20&&db.session.queue[0].d===0,'review first')
 for(let i=0;i<20;i++){clickButton('reveal');clickButton('yes')}
 check(!db.session&&db.log.length===2,'review completed')
 await layout('daily handoff')
 clickButton('daily')
 check(!db.session.review&&db.session.daily.pace===10&&db.session.ids.length===10,'automatic set')
 const skipped=db.session.queue[0].id
 clickButton('known')
 check(db.known.includes(skipped)&&!db.session.ids.includes(skipped)&&db.session.ids.length===10,'replacement')
 await layout('automatic new words')
 clickButton('next');clickButton('pause');clickButton('home')
 const saved=JSON.stringify(db.session)
 clickButton('resume')
 check(JSON.stringify(db.session)===saved&&valid(decodeLocal(localStorage.getItem(key))),'daily resume')
 await navigator.serviceWorker.ready
 for(let i=0;i<100&&!navigator.serviceWorker.controller;i++)await delay(40)
 check(navigator.serviceWorker.controller,'no service worker')
 await fetch('/disable-files',{method:'POST'})
 for(const source of ['index.html','model.js','edition.js','art/lessonA.webp','art/lessonE.webp','font-400.woff','font-700.woff','app.js','words.json','art/cues.png','art/book24.webp']){
  const reply=await fetch('./'+source+'?qa=offline',{cache:'reload'})
  check(reply.ok&&(await reply.arrayBuffer()).byteLength>100,source+' offline')
 }
 return 'PASS Chrome 320/375/393, mini, filters, bowl, phrase, list, hint, corrections, charts, daily review, replacement, resume and offline assets'
}
async function smoke(){
 if(!chrome){console.log('SKIP Chrome is not installed');return}
 let offline=false,finish,fail
 const result=new Promise((resolve,reject)=>{finish=resolve;fail=reject})
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ws-qa-'))
 const server=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://127.0.0.1').pathname
  const send=(type,body,code=200)=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body)}
  if(p==='/')return send('text/html','<!doctype html><iframe width="375" height="667" src="/app/?run"></iframe>')
  if(p==='/result'&&req.method==='POST'){
   let body=''
   req.on('data',d=>{if(body.length<500)body+=d})
   req.on('end',()=>{send('text/plain','ok');body.startsWith('PASS ')?finish(body):fail(Error(body))})
   return
  }
  if(p==='/disable-files'&&req.method==='POST'){offline=true;return send('text/plain','ok')}
  if(!/^\/app\/(?:art\/)?[A-Za-z0-9._-]*$/.test(p)||offline)return send('text/plain','unavailable',503)
  const name=p.slice(5)||'index.html'
  const mime={woff:'font/woff',html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',png:'image/png',webp:'image/webp',svg:'image/svg+xml',webmanifest:'application/manifest+json',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8'}[name.split('.').pop()]
  const src=path.join(rootDir,name)
  if(!mime||!fs.existsSync(src))return send('text/plain','missing',404)
  let data=fs.readFileSync(src)
  if(req.url==='/app/?run')data=data.toString().replace('</body>','<script>('+inBrowser.toString()+')().catch(e=>"FAIL "+e.message).then(body=>fetch("/result",{method:"POST",body}))</script></body>')
  return send(mime,data)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const proc=spawn(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--disable-dev-shm-usage','--user-data-dir='+dir,url],{stdio:'ignore'})
 proc.on('error',fail);proc.on('exit',code=>fail(Error('Chrome exited '+code)))
 const timer=setTimeout(()=>fail(Error('Timed out running browser test')),55000)
 try{console.log(await result)}
 finally{
  clearTimeout(timer)
  server.closeAllConnections();server.close()
  if(proc.exitCode===null){proc.kill();await new Promise(r=>setTimeout(r,300))}
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
 }
}
if(require.main===module)smoke().catch(e=>{console.error(e.message);process.exitCode=1})
module.exports=smoke
