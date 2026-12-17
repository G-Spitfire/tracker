process.chdir(__dirname)
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),M=require('./model'),data=require('./words.json'),extra=fs.readFileSync('school.txt','utf8'),words=M.catalog(data,extra)
assert.equal(words.length,1500)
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
const node=()=>({focus(){},innerHTML:'',value:'',hidden:false,close(){this.open=false},showModal(){this.open=true}})
const nodes={},events={},store={}
const ctx={confirm:()=>true,console,performance,embedded:[data,extra],Event:class{constructor(type){this.type=type}},setTimeout(){},clearTimeout(){},scrollTo(){},navigator:{},document:{querySelector:q=>nodes[q]??=node(),addEventListener:(k,f)=>events[k]=f},addEventListener:(k,f)=>events[k]=f,dispatchEvent:e=>events[e.type](),localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v}}
ctx.window=ctx
vm.createContext(ctx)
for(const name of ['memory','model','illustrations','journey','lab','app'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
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
assert(nodes['#reveal'].innerHTML.match(/drawing|artFrame|svg/))
click('reveal');click('no')
while(run('db.session')){
 if(run('db.session.queue[0].d===2'))click('next')
 else if(run('db.session.queue[0].options&&!db.session.queue[0].assisted')){
  click('answer:'+run('db.session.queue[0].id'));click('correctNext')
 }else{click('reveal');click('yes')}
}
assert(run('db.log[0].events.some(e=>e.hint&&!e.ok)'))
click('spell')
ctx.document.querySelector('#entry').value=run('words[db.dictation.ids[0]].en.toUpperCase()')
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
click('trip:0');click('tourStart')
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
click('journey');assert.equal(run('tourIds([...stages]).length'),100)
click('tourStart');assert.equal(run('db.session.ids.length'),100)
assert.equal(run('new Set(trail().map(w=>Journey.scene(w))).size'),100)
click('pause');click('paste');ctx.document.querySelector('#list').value='IT, March, milk, Milk, how much is it?'
click('parse');nodes['#match button'].onclick();assert.equal(run('db.picked.map(i=>words[i].en).join("|")'),'IT|March|milk|how much is it')
for(let w of words)assert(w.ru&&w.books&&w.theme)
console.log('PASS new routes, unique SVGs, case-sensitive import, 100 words')

// A legacy device keys every saved answer and every active lesson by numeric position.
assert.equal(run('key'),'wordscene2.v1')
const digest=n=>require('node:crypto').createHash('sha256').update(words.slice(0,n).map(w=>w.en).join('\n')).digest('hex')
assert.equal(digest(1453),'744ad9c1af3e0d7f4d1964555983bd69cbd159e5fc75383eed7558d5934ceae8')
assert.equal(digest(1368),'ac2e8f83aa926e55a62e12c4582b4ee1c283fb79ad7416e4ba83b1efdc68bf2e')
assert.equal(words.filter(w=>w.books.length).length,539)
assert.equal(new Set(words.map(w=>w.ru)).size,1500)
assert.equal(run('new Set(PaintIndex).size'),160)
assert.equal(digest(1500),'0e26168d9643915d3c02e85c5b451e98fe83c2cd403a34b9528cbd78543ac0a6')
assert.equal(run('words.filter(w=>preferredArt(w)).length'),1500)
assert.equal(run('new Set(words.map(w=>w.story||w.scene)).size'),1500)
assert.equal(run('new Set([...BookIndex.flat(),...PaintIndex,...Lab.painted]).size'),1500)
assert(run('BookIndex.length===37&&BookIndex.every(sheet=>sheet.length===36)'))
assert.equal(run('words.filter(w=>w.symbol).length'),930)
assert.equal(run("words.filter(w=>w.cue==='скинхед').length"),0)
for(const name of run('PaintIndex'))assert.equal(words.filter(w=>w.en===name).length,1,name)
for(const k of run('Object.keys(Memory)'))assert(words.some(w=>w.en===k),k)
const clean=()=>run("db={v:1,auto:false,known:[],picked:[],session:null,cards:{},log:[]};syncWords();clearFilters();save();modal.close();home()")
clean()
assert(!/галерея|7 способов|Уроки 6/i.test(nodes['#root'].innerHTML))
run(`for(const w of words){
  const html=picture(w)
  if(!(w.story||w.scene)||!html||/undefined|NaN|Представь это в своей жизни|Закрой перевод ладонью/.test(html))throw Error(w.en)
  if(w.example&&!w.translation)throw Error('Translation missing: '+w.en)
  if(w.plate>=0&&!illustration(w).includes('art/story'))throw Error('Picture missing: '+w.en)
  const hint=illustration(w,true)
  if(/<b|<h3|<svg|class="visual"/.test(hint))throw Error('Hint contains answer layer: '+w.en)
  if(w.tile>=0){
   const sheet=Math.floor(w.tile/36),slot=w.tile%36
   if(BookIndex[sheet][slot]!==w.en||!hint.includes('art/book'+sheet+'.webp')||
      !hint.includes('left:-'+slot%6*100+'%;top:-'+Math.floor(slot/6)*100+'%'))throw Error('Wrong tile: '+w.en)
   if(!!precisionCue(w)!==html.includes('class="mark"'))throw Error('Wrong mark: '+w.en)
  }else if(w.plate<0&&!Lab.painted.includes(w.en))throw Error('Missing picture: '+w.en)
  if(w.original&&!w.symbol&&w.plate<0&&!preferredArt(w)&&!illustration(w).includes('<svg'))throw Error('SVG missing: '+w.en)
 }`)
const cached=vm.runInNewContext(fs.readFileSync('sw.js','utf8')+';files',{self:{addEventListener(){}}})
for(const file of cached)assert(fs.existsSync(file),file)
for(let i=0;i<10;i++)assert(cached.includes('art/story'+i+'.webp'))
const images=new Set()
for(let i=0;i<37;i++){
 const file='art/book'+i+'.webp',bytes=fs.readFileSync(file)
 assert(cached.includes(file))
 assert.equal(bytes.toString('ascii',0,4),'RIFF')
 assert.equal(bytes.toString('ascii',8,12),'WEBP')
 const type=bytes.toString('ascii',12,16)
 assert.equal(type,'VP8 ')
 assert.deepEqual([bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383],[1254,1254],file)
 images.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'))
}
assert.equal(images.size,37)
assert(run('words.every(w=>[w.plate>=0,w.tile>=0,Lab.painted.includes(w.en)].filter(Boolean).length===1)'))
assert(run('words.filter(w=>w.example).every(w=>w.example.toLowerCase().includes(w.en.toLowerCase())&&w.translation)'))
assert(run('words.filter(w=>w.example).length>=352'))
assert(run('words.filter(w=>/^\\d+$/.test(w.ru)).every(w=>precisionCue(w))'))
assert(run('words.find(w=>w.en==="IT").tile!==words.find(w=>w.en==="it").tile'))
run('feedback.lake={paint:false}')
assert(run('illustration(words.find(w=>w.en==="lake")).includes("<svg")'))
run('delete feedback.lake')
for(const [a,b] of [['scared','afraid'],['aeroplane','plane'],['begin','start'],['bike','bicycle']]){
 const id=words.findIndex(w=>w.en===a),other=words.findIndex(w=>w.en===b)
 const options=M.alternatives(id,[id,other],run('words'))
 assert.equal(new Set(options).size,4)
 assert(!options.includes(other))
}
console.log('PASS all 1,500 saved IDs, unique assignments, hidden labels, synonym exclusions, atlas files and offline list')
for(const count of [5,10,15,25,50,75,100]){
 clean();click('choose');click('size:'+count);click('screen');click('skip');click('add');click('add')
 const draft=run('JSON.parse(localStorage.getItem(key))')
 assert(run('valid(db)'));assert.equal(draft.draft.ids.length,2)
 click('close');click('draft');assert.equal(run('chosen.length'),2)
 for(let j=2;j<count;j++)click('add')
 assert.equal(run('db.session.ids.length'),count)
 assert.equal(run('new Set(db.session.ids).size'),count)
 assert(run('db.session.ids.every(i=>preferredArt(words[i]))'))
 assert(run('!db.draft&&valid(db)'))
 click('next');click('pause');click('home')
 const saved=run('JSON.stringify(db.session)')
 run('db=JSON.parse(localStorage.getItem(key));syncWords();home()')
 click('resume');assert.equal(run('JSON.stringify(db.session)'),saved)
}
console.log('PASS selection through UI, saved draft, skip, reload and resume at all sizes')
clean();click('paste')
nodes['#list'].value='1. IT, it, march, March, mug, Magpie, mug, Good morning!'
click('parse');nodes['#ru0'].value='сорока';nodes['#tip0'].value='Птица украла четыре блестящие ложки.'
nodes['#match button'].onclick()
assert.equal(run('db.picked.map(i=>words[i].en).join("|")'),'IT|it|march|March|mug|Magpie|good morning')
assert(run('valid(db)&&db.custom.length===1&&words[1500].custom'))
assert(run('picture(words[1500]).includes("блестящие")'))
click('pickedSpell');assert.equal(run('db.dictation.ids.length'),7)
function typeNext(right=true){
 const w=run('words[db.dictation.ids[db.dictation.index]]')
 nodes['#entry'].value=right?w.en:'no_answer'
 nodes['#typing'].hidden=false;nodes['#typing'].onsubmit({preventDefault(){}})
}
typeNext(false);click('home');run('db=JSON.parse(localStorage.getItem(key));syncWords()')
assert(run('valid(db)&&db.dictation.index===1'))
click('continueSpell')
while(run('db.dictation')){typeNext();click('spellNext')}
assert.equal(run('db.writing.length'),7)
assert(run('valid(db)&&spellErrors.length===1'))
click('retrySpell');typeNext();click('spellNext')
assert(run('valid(db)&&db.writing.length===8&&db.writing.at(-1).ok'))
click('pickedListHome');click('picked');assert(run('valid(db)&&db.session.ids.includes(1500)'))
click('pause');click('home')
const custom=run('JSON.stringify(db)')
assert(!run('valid({...db,custom:[]})'))
clean()
ctx.clone=custom;run('db=JSON.parse(clone);syncWords()')
assert(run('valid(db)&&words[1500].ru==="сорока"'))
clean();click('paste');nodes['#list'].value=words.slice(0,101).map(x=>x.en).join('\n');click('parse')
assert(nodes['#match'].innerHTML.includes('до 100'))
run('spellStart(words.slice(0,100).map(w=>w.i))')
for(let i=0;i<100;i++){typeNext();click('spellNext')}
assert(run('!db.dictation&&valid(db)&&db.writing.length===100&&db.writing.every(w=>w.ok)'))
console.log('PASS custom homework, case-aware matches, 100-word dictation, retry errors, standalone spelling backup')
clean()
run(`{
  const s=Model.begin([1,2,3])
  while(s.queue.length)Model.act(s,true,100,false,500)
  Model.finish(db,s,500)
  for(const t of [501,503,507]){
   const q=Model.begin([1,2,3],true)
   while(q.queue.length){const a=q.queue[0];Model.act(q,true,100,t===501&&a.id===1&&a.d===0&&!q.tries['1:0'],t)}
   Model.finish(db,q,t)
  }
}`)
assert.equal(run('firstRecall(0).length'),3)
assert.equal(run('firstRecall(1).filter(e=>e.ok).length'),2)
assert.equal(run('firstRecall(7).filter(e=>e.ok).length'),3)
assert.equal(run('firstRecall(30).length'),0)
click('stats');assert(nodes['#root'].innerHTML.includes('2 из 3 · 67%'))
console.log('PASS delayed recall excludes hints, extra tries and missed days')

// A pasted school list must resolve to the same pictures as browsing the dictionary.
for(let start=0;start<words.length;start+=100){
 clean()
 const block=words.slice(start,start+100)
 click('paste');nodes['#list'].value=block.map((w,i)=>(i+1)+'. '+w.en).join('\n')
 click('parse')
 assert(nodes['#match'].innerHTML.includes('Нашлось '+block.length+' из '+block.length),start+' — '+nodes['#match'].innerHTML.slice(0,200))
 nodes['#match button'].onclick()
 assert.deepEqual(Array.from(run('db.picked')),block.map((w,i)=>start+i))
 assert(run('db.picked.every(i=>preferredArt(words[i]))'))
}
console.log('PASS all 1,500 built-in words and phrases via homework import')
clean()
run('begin([words.findIndex(w=>w.en==="sixteen")])')
assert(nodes['#reveal'].innerHTML.includes('class="mark">4 × 4<'))
click('next');click('help')
assert(nodes['#reveal'].innerHTML.includes('art/book12.webp'))
assert(!nodes['#reveal'].innerHTML.includes('class="mark"'))
click('reveal');click('no')
assert(run('db.session.events.at(-1).hint&&!db.session.events.at(-1).ok'))
console.log('PASS hint for number cards hides digits and cannot earn independent credit')
