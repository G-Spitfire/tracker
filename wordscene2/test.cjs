process.chdir(__dirname)
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),M=require('./model'),data=require('./words.json'),extra=fs.readFileSync('school.txt','utf8'),words=M.catalog(data,extra)
assert.equal(words.length,1368)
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
  if(mode==='success')assert.equal(s.events.length,n*4)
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
for(const name of ['tips','model','illustrations','journey','app'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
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
 else{click('reveal');click('yes')}
}
assert(run('valid(JSON.parse(localStorage.getItem(key)))'))
click('stats');assert(nodes['#root'].innerHTML.includes('100%'))
click('book');click('pick:5');click('pick:6');click('picked');assert(run('db.session.ids.length===2'))
click('pause');click('paste');ctx.document.querySelector('#list').value='mug, cat, hello, good morning, unknownword'
click('parse');assert(nodes['#match'].innerHTML.includes('unknownword'));nodes['#match button'].onclick();assert(run('db.picked.length===4'))
assert(!run('valid({v:1})'))
console.log('OK: 502 SVGs, screen + skip, lesson + pause, save, stats, multi-select, paste')
assert.equal(run('trail().length'),50)
assert.equal(run('new Set(trail().map(w=>w.i)).size'),50)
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
 else{click('reveal');click('yes')}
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
console.log('OK: 50 journey scenes, route, hidden answer hints, typed answers, backup, 2.0 migration, independent directions')
const other=run('JSON.parse(localStorage.getItem(key))')
other.auto=!other.auto;store['wordscene2.v1']=JSON.stringify(other)
assert.equal(run('save()'),false)
assert.equal(run('db.auto'),other.auto)
console.log('OK: stale tab cannot replace newer progress')
