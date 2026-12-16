process.chdir(__dirname)
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),M=require('./model'),data=require('./words.json'),extra=fs.readFileSync('school.txt','utf8'),words=M.catalog(data,extra)
assert.equal(words.length,1453)
assert.equal(new Set(words.map(w=>w.en)).size,words.length)
assert(words.every(w=>w.theme&&w.en&&w.ru&&[2,3,4].includes(w.grade)))
for(const n of [1,5,10,15,25,50,75,100]){
 for(const mode of ['success','failure','mixed']){
  let s=M.begin(Array.from({length:n},(_,i)=>i))
  let learned=new Set()
  while(s.queue.length){
   const {id,d}=s.queue[0]
   if(d===2)learned.add(id)
   assert(learned.has(id))
   M.act(s,mode==='success'||mode==='mixed'&&s.events.length%3===0,300,false,100)
   assert(s.events.length<=9*n)
  }
  assert.equal(learned.size,n)
  if(mode==='success')assert.equal(s.events.length,n*3)
  if(mode==='failure')assert.equal(s.events.length,n*9)
  const db={cards:{},log:[]}
  M.finish(db,s,100)
  for(const t of [101,103,107,114,130]){
   assert(Object.values(db.cards).every(x=>x.due===t))
   s=M.begin(s.ids,true);while(s.queue.length)M.act(s,true,400,false,t)
   M.finish(db,s,t)
  }
  s=M.begin([0],true);M.act(s,true,500,true,160);while(s.queue.length)M.act(s,true,500,false,160)
  M.finish(db,s,160);assert.equal(db.cards[0].due,161)
 }
}
console.log('OK: catalog, bounded queues, exposure order, D1/3/7/14/30, hint reset')
const node=()=>({focus(){},innerHTML:'',value:'',close(){this.open=false},showModal(){this.open=true}})
const nodes={},events={},store={}
const ctx={console,performance,embedded:[data,extra],Event:class{constructor(type){this.type=type}},setTimeout(){},clearTimeout(){},scrollTo(){},navigator:{},document:{querySelector:q=>nodes[q]??=node(),addEventListener:(k,f)=>events[k]=f},addEventListener:(k,f)=>events[k]=f,dispatchEvent:e=>events[e.type](),localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v}}
ctx.window=ctx
vm.createContext(ctx)
for(const name of ['tips','model','illustrations','journey','lab','app'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
function run(s){return vm.runInContext(s,ctx)}
for(let w of data.words){const svg=ctx.WordSceneIllustrations.render(w);assert(svg.includes('<svg')&&!/undefined|NaN/.test(svg),w.en)}
const click=a=>events.click({target:{closest:()=>({dataset:{a}})}})
assert(nodes['#root'].innerHTML.includes('Начать'))
click('choose');click('screen');click('skip')
for(let i=0;i<10;i++)click('add')
assert(run('db.session.ids.length===10'))
click('next');click('pause');click('resume')
while(run('db.session')){
 if(run('db.session.queue[0].d===2'))click('next')
 else if(run('db.session.queue[0].options&&!db.session.queue[0].assisted')){
  click('answer:'+run('db.session.queue[0].id'));click('correctNext')
 }else{click('reveal');click('yes')}
}
assert(run('valid(JSON.parse(localStorage.getItem(key)))'))
click('stats');assert(nodes['#root'].innerHTML.includes('100%'))
click('book');click('pick:5');click('pick:6');click('picked');assert(run('db.session.ids.length===2'))
click('pause');click('paste');ctx.document.querySelector('#list').value='mug, cat, hello, good morning, unknownword'
click('parse');assert(nodes['#match'].innerHTML.includes('unknownword'));nodes['#match button'].onclick();assert(run('db.picked.length===4'))
assert(!run('valid({v:1})'))
console.log('OK: 502 SVGs, screen + skip, lesson + pause, save, stats, multi-select, paste')
assert.equal(run('trail().length'),100)
assert.equal(run('new Set(trail().map(w=>w.i)).size'),100)
for(const card of run('trail()')){
 assert(card.story&&card.example&&card.translation)
 assert(!/undefined|NaN/.test(run('picture(words['+card.i+'])')))
}
run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
click('trip:0');click('tourStart')
assert.equal(run('db.session.ids.length'),10)
for(let i=0;i<5;i++)click('next')
click('help')
assert(!nodes['#reveal'].innerHTML.includes('<h3>'))
assert(nodes['#reveal'].innerHTML.includes('svg'))
click('reveal');click('no')
while(run('db.session')){
 if(run('db.session.queue[0].d===2'))click('next')
 else if(run('db.session.queue[0].options&&!db.session.queue[0].assisted')){
  click('answer:'+run('db.session.queue[0].id'));click('correctNext')
 }else{click('reveal');click('yes')}
}
assert(run('db.log[0].events.some(e=>e.hint&&!e.ok)'))
click('spell')
ctx.document.querySelector('#entry').value=run('words[typed.ids[0]].en.toUpperCase()')
ctx.document.querySelector('#typing').onsubmit({preventDefault(){}})
assert(run('db.writing[0].ok'))
click('spellNext')
ctx.document.querySelector('#typing').hidden=false
ctx.document.querySelector('#entry').value='xxxx'
ctx.document.querySelector('#typing').onsubmit({preventDefault(){}})
assert(!run('db.writing[1].ok'))
assert(run('valid(JSON.parse(localStorage.getItem(key)))'))
const legacy={cards:{0:{start:0,step:2,due:7}},log:[]}
let session=M.begin([0],true,legacy.cards,7)
while(session.queue.length)M.act(session,session.events.length>0,200,false,7)
M.finish(legacy,session,7)
assert.deepEqual(legacy.cards[0].tracks.map(x=>x.due),[8,14])
session=M.begin([0],true,legacy.cards,8)
assert.deepEqual(session.queue,[{id:0,d:0}])
M.act(session,true,200,false,8);M.finish(legacy,session,8)
assert.deepEqual(legacy.cards[0].tracks.map(x=>x.due),[10,14])
console.log('OK: 100 journey scenes, route, hidden answer hints, typed answers, backup, 2.0 migration, independent directions')
const other=run('JSON.parse(localStorage.getItem(key))')
other.auto=!other.auto;store['wordscene2.v1']=JSON.stringify(other)
assert.equal(run('save()'),false)
assert.equal(run('db.auto'),other.auto)
console.log('OK: stale tab cannot replace newer progress')
function nextGroup(okCount){
 const s=M.begin(Array.from({length:25},(_,i)=>i))
 while(s.round===1){
  const q=s.queue[0]
  M.act(s,q.d!==0||q.id<okCount||!!s.tries[q.id+':0'],400)
 }
 return s.group.length
}
assert.equal(nextGroup(0),3)
assert.equal(nextGroup(4),5)
assert.equal(nextGroup(5),7)
for(const n of [10,50,100]){
 run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
 run('begin(Array.from({length:'+n+'},(_,i)=>i))')
 let taps=0,last,consecutive=0
 while(run('db.session')){
  const q=run('db.session.queue[0]')
  if(q.id===last)consecutive++
  last=q.id
  if(q.d===2){click('next');taps++}
  else if(q.d===0){click('reveal');click('yes');taps+=2}
  else{
   assert.equal(new Set(q.options.map(i=>words[i].ru)).size,4)
   assert(q.options.includes(q.id))
   click('answer:'+q.id);taps++
   run('advance(true)') // equivalent to the automatic feedback timer
  }
 }
 assert.equal(taps,n*4)
 assert.equal(consecutive,0)
 assert.equal(run("db.log[0].events.filter(x=>x.mode==='choice').length"),n)
 console.log(n+' words, no misses: '+taps+' presses, no immediate repeats')
}
run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
click('quick:0')
for(let i=0;i<5;i++)click('next')
for(let i=0;i<5;i++){click('reveal');click('yes')}
click('answer:-1');click('no')
assert(run("db.session.events.at(-1).mode==='choice'&&!db.session.events.at(-1).ok"))
while(run('db.session.round===1')){
 const q=run('db.session.queue[0]')
 if(q.options){click('answer:'+q.id);click('correctNext')}
 else {click('reveal');click('yes')}
}
click('pause');click('partial')
assert.equal(run('Object.keys(db.cards).length'),5)
assert.equal(run('db.picked.length'),5)
assert(run('db.log[0].events.every(x=>db.cards[x.id])'))
assert(run('valid(db)'))
console.log('OK: adaptive groups, retry, partial completion and remaining selection')

run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
click('preview');assert.equal(run('tourIds([...stages]).length'),50)
click('allroutes');assert.equal(run('tourIds([...stages]).length'),100)
click('tourStart');assert.equal(run('db.session.ids.length'),100)
assert.equal(run('new Set(trail().map(w=>Journey.scene(w))).size'),100)
click('pause');click('paste');ctx.document.querySelector('#list').value='IT, March, milk, Milk, how much is it?'
click('parse');nodes['#match button'].onclick();assert.equal(run('db.picked.map(i=>words[i].en).join("|")'),'IT|March|milk|how much is it')
for(let w of words)assert(w.ru&&w.books&&w.theme)
console.log('PASS new routes, unique SVGs, case-sensitive import, 100 words')
for(let j=0;j<10;j++){
 click('gallery:'+j)
 assert.equal((nodes['dialog'].innerHTML.match(/<svg class="stage"/g)||[]).length,10)
}
// Stable 2.3 storage key and ordered English headwords protect existing saved IDs.
assert.equal(run('key'),'wordscene2.v1')
assert.equal(require('node:crypto').createHash('sha256').update(words.slice(0,1368).map(w=>w.en).join('\n')).digest('hex'),'ac2e8f83aa926e55a62e12c4582b4ee1c283fb79ad7416e4ba83b1efdc68bf2e')
assert.equal(words.filter(w=>w.books.length).length,539)
console.log('PASS gallery, tags and original IDs')
const beforeLab=run('JSON.stringify(db)')
click('trials')
assert.equal(run('new Set(reviewWords().map(w=>w.i)).size'),70)
assert(run('Lab.groups.every(x=>x.length===10)'))
for(let i=0;i<70;i++){
 click('cardLab:'+i)
 assert(nodes.dialog.innerHTML.includes('class="stage"'))
 assert(!/undefined|NaN/.test(nodes.dialog.innerHTML))
}
for(let j=0;j<8;j++){
 click('compareArt:'+j);click('paint:1')
 assert(nodes.dialog.innerHTML.includes('artFrame'))
 click('usePaint')
 assert(run('preferredArt(lastReview.w)'))
 click('paint:0');click('usePaint')
}
click('rateLab:2');click('issues:0');assert(run('flagged().length===1'))
click('rateLab:0');assert(run('flagged().length===0'))
assert.equal(run('JSON.stringify(db)'),beforeLab)
run('db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()')
click('mixLab')
assert.equal(run('new Set(pool.slice(0,7).map(i=>Lab.groups.findIndex(g=>g.includes(words[i].en)))).size'),7)
for(let i=0;i<10;i++)click('add')
let left=100
while(run('db.session')&&left-->0){
 const q=run('db.session.queue[0]')
 if(q.d===2)click('next')
 else if(q.options){click('answer:'+q.id);click('correctNext')}
 else {click('reveal');click('yes')}
}
assert(left>0)
assert(run("labScores().every(row=>row[0]!=='—'&&row[1]==='—'&&row[2]==='—')"))
run("let ev0=db.log[0].events.find(e=>e.d===0);db.log.push({events:[{...ev0,day:ev0.day+1,hint:true},{...ev0,day:ev0.day+1},{...ev0,day:ev0.day+7}]})")
assert(run("labScores().some(row=>row[1]==='0/1'&&row[2]==='1/1')"))
click('labResults');assert(nodes.dialog.innerHTML.includes('Что запомнилось'))
console.log('PASS 70 cards, 8 graphics pairs, isolated ratings, mixed lesson, day 1/7 scoring')
assert(run("reviewWords().every(w=>!words.some(x=>x.i!==w.i&&x.ru===w.ru))"))
