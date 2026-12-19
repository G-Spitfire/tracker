process.chdir(__dirname)
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),M=require('./model'),data=require('./words.json'),extra=fs.readFileSync('school.txt','utf8'),words=M.catalog(data,extra)
assert.equal(words.length,1500)
assert.equal(new Set(words.map(w=>w.en)).size,words.length)
assert(words.every(w=>w.theme&&w.en&&w.ru&&[2,3,4].includes(w.grade)))
for(const n of [1,2,3,4,5,6,7,10,15,25,34,50,75,100]){
 for(const mode of ['success','failure','mixed']){
  let s=M.begin(Array.from({length:n},(_,i)=>i))
  let learned=new Set()
  while(s.queue.length){
   const {id,d}=s.queue[0]
   if(d===2)learned.add(id)
   assert(learned.has(id))
   M.act(s,mode==='success'||mode==='mixed'&&s.events.length%3===0,300,false,100)
   assert(s.events.length<=25*n,'bounded repair')
  }
  assert.equal(learned.size,n)
  if(mode==='success')assert.equal(s.events.length,n*7)
  const core=s.events.filter(e=>e.pass>=1&&e.pass<=3)
  assert.equal(core.length,6*n)
  assert.equal(new Set(core.map(e=>[e.id,e.d,e.pass].join('/'))).size,6*n)
  assert.equal(s.events.filter(e=>e.d===2).length,n)
  assert.equal(s.phase,'done')
  if(n>1)assert(!s.events.some((e,i,a)=>i&&e.id===a[i-1].id),'identical neighbours')
  for(const id of s.ids){
   const series=core.filter(e=>e.id===id)
   assert.deepEqual(series.map(e=>e.d),[0,1,0,1,0,1])
   assert.deepEqual(series.map(e=>e.pass),[1,1,2,2,3,3])
  }
  assert(s.events.slice(s.events.findIndex(e=>e.pass===3)).every(e=>e.pass>=3||e.bridge))
  if(mode==='failure'){
   assert.equal(s.events.length,n*13)
   assert.equal(s.remaining.length,n)
  }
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
for(const name of ['memory','model','illustrations','journey','lab','edition','app'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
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
click('pause');run('paste()');ctx.document.querySelector('#list').value='mug, cat, hello, good morning, unknownword'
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
assert.deepEqual(session.queue,[{id:0,d:0,pass:1}])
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
for(const n of [5,10,15,25,34,50,75,100]){
 run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
 run('begin(Array.from({length:'+n+'},(_,i)=>i))')
 let taps=0,last,consecutive=0
 while(run('db.session')){
  const q=run('db.session.queue[0]')
  if(q.id===last)consecutive++
  last=q.id
  if(q.d===2){click('next');taps++}
  else if(q.pass===3){
   assert(!q.options);assert(!nodes['#controls'].innerHTML.includes('recallOK'))
   click('reveal');click('yes');taps+=2
  }
  else if(!q.options){assert(nodes['#controls'].innerHTML.includes('recallOK'));click('recallOK');taps++}
  else{
   assert.equal(new Set(q.options.map(i=>run('words')[i].ru)).size,4)
   assert(q.options.includes(q.id))
   click('answer:'+q.id);taps++
   run('advance(true)') // equivalent to the automatic feedback timer
  }
 }
 assert.equal(taps,n*9)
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
click('pause');click('partial')
assert.equal(run('db.session.ids.length'),5)
assert.equal(run('Object.keys(db.cards).length'),0)
while(run('db.session')){
 const q=run('db.session.queue[0]')
 if(q.options){click('answer:'+q.id);click('correctNext')}
 else {click('reveal');click('yes')}
}
assert.equal(run('db.log[0].events.filter(e=>e.pass===3).length'),10)
assert.equal(run('Object.keys(db.cards).length'),5)
assert.equal(run('db.picked.length'),5)
assert(run('db.log[0].events.every(x=>db.cards[x.id])'))
assert(run('valid(db)'))
console.log('OK: adaptive groups, retry, partial completion and remaining selection')

run("db={v:1,auto:false,cards:{},known:[],log:[],picked:[],session:null};home()")
click('journey');assert.equal(run('stages.size'),0);click('allroutes');assert.equal(run('tourIds([...stages]).length'),100)
click('tourStart');assert.equal(run('db.session.ids.length'),100)
assert.equal(run('new Set(trail().map(w=>Journey.scene(w))).size'),100)
click('pause');run('paste()');ctx.document.querySelector('#list').value='IT, March, milk, Milk, how much is it?'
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
assert.equal(run('words.filter(w=>preferredArt(w)).length'),1608)
assert.equal(run('new Set(words.map(w=>w.story||w.scene)).size'),1608)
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
  if(w.artFile){
   const file='art/'+w.artFile+'.webp'
   if(!html.includes(file)||!illustration(w,true).includes(file)||!html.includes(cropPosition(w.artFile,w.artSlot,w.artSize)))throw Error(w.en)
   if(/<b|<h3|<svg/.test(illustration(w,true)))throw Error('Hint contains answer: '+w.en)
   continue
  }
  const fresh=CueAtlas.indexOf(w.en)
  if(fresh>=0){
   if(!html.includes('art/cues.png')||!html.includes('left:-'+(fresh%4)*100+'%;top:-'+Math.floor(fresh/4)*100+'%'))throw Error(w.en)
  }else if(w.plate>=0&&!illustration(w).includes('art/story'))throw Error('Picture missing: '+w.en)
  const hint=illustration(w,true)
  if(/<b|<h3|<svg|class="visual"/.test(hint))throw Error('Hint contains answer layer: '+w.en)
  if(w.en==='a hundred'){
   if(hint.split('<span>').length!==101||!html.includes('10 × 10'))throw Error('incorrect hundred')
  }else if(w.tile>=0&&fresh<0){
   const sheet=Math.floor(w.tile/36),slot=w.tile%36
   if(BookIndex[sheet][slot]!==w.en||!hint.includes('art/book'+sheet+'.webp')||
      !hint.includes(cropPosition('book'+sheet,slot,6)))throw Error('Wrong tile: '+w.en)
   if(!!precisionCue(w)!==html.includes('class="mark"'))throw Error('Wrong mark: '+w.en)
  }else if(fresh<0&&w.plate<0&&!Lab.painted.includes(w.en))throw Error('Missing picture: '+w.en)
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
assert(run('words.every(w=>[w.i>=1500&&!!w.artFile,w.plate>=0,w.tile>=0,Lab.painted.includes(w.en)].filter(Boolean).length===1)'))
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
clean();run('paste()')
nodes['#list'].value='1. IT, it, march, March, mug, Magpie, mug, Good morning!'
click('parse');nodes['#ru0'].value='сорока';nodes['#tip0'].value='Птица украла четыре блестящие ложки.'
nodes['#match button'].onclick()
assert.equal(run('db.picked.map(i=>words[i].en).join("|")'),'IT|it|march|March|mug|Magpie|good morning')
assert(run('valid(db)&&db.custom.length===1&&words[1608].custom'))
assert(run('picture(words[1608]).includes("блестящие")'))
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
click('pickedListHome');click('picked');assert(run('valid(db)&&db.session.ids.includes(1608)'))
click('pause');click('home')
const custom=run('JSON.stringify(db)')
assert(!run('valid({...db,custom:[]})'))
clean()
ctx.clone=custom;run('db=JSON.parse(clone);syncWords()')
assert(run('valid(db)&&words[1608].ru==="сорока"'))
clean();run('paste()');nodes['#list'].value=words.slice(0,101).map(x=>x.en).join('\n');click('parse')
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
const fullList=run('catalogue')
for(let start=0;start<fullList.length;start+=100){
 clean()
 const block=fullList.slice(start,start+100)
 run('paste()');nodes['#list'].value=block.map((w,i)=>(i+1)+'. '+w.en).join('\n')
 click('parse')
 assert(nodes['#match'].innerHTML.includes('Нашлось '+block.length+' из '+block.length),start+' — '+nodes['#match'].innerHTML.slice(0,200))
 nodes['#match button'].onclick()
 assert.deepEqual(Array.from(run('db.picked')),block.map((w,i)=>start+i))
 assert(run('db.picked.every(i=>preferredArt(words[i]))'))
}
console.log('PASS all 1,608 built-in words and phrases via homework import')
clean()
run('begin([words.findIndex(w=>w.en==="sixteen")])')
assert(nodes['#reveal'].innerHTML.includes('class="mark">4 × 4<'))
click('next');assert(run('db.session.queue[0].gap'));click('gap');click('help')
assert(nodes['#reveal'].innerHTML.includes('art/book12.webp'))
assert(!nodes['#reveal'].innerHTML.includes('class="mark"'))
click('reveal');click('no')
assert(run('db.session.events.at(-1).hint&&!db.session.events.at(-1).ok'))
console.log('PASS hint for number cards hides digits and cannot earn independent credit')

const priorities=["December","January","Japan","a hundred","adventure","afternoon","armchair","aunt","bath","beautiful","begin","believe","best friend","birthday","body","bone","bottle","brain","brave","breakfast","butterfly","cage","canteen","capital","cave","celebrate","chair","chicken","classmate","clever","climb","coffee shop","colourful","computer game","countryside","cream","cucumber","cupboard","daddy","desert","difficult","directions","dirty","dove","dry","duck","eleven","eraser","everyone","excited","expensive","fair","family tree","field","flower","fog","food","forget","free","friend","frog","funfair","gate","gloves","golden","greengrocer","hair","hairbrush","hall","ham","hamster","hare","healthy","hen","high","holiday","jug","juice","key","kite","laugh","lazy","learn","leg","lesson","lettuce","loaf","low","lunchtime","magician","make a snowman","map","market","meat","mirror","month","mosquito","mother","need","new","nice","noisy","noodles","nurse","nuts","oil","old","onion","orange colour","palace","paw","peacock","pencil","pepper","person","pineapple","playroom","polite","pork","postcard","postman","purple","queen","rain","rainbow","rainy","rhino","rice","rich","road","roof","rope","rug","safe","saucepan","school trip","school uniform","school year","science","scissors","seahorse","seaside","sentence","seven","sheep","sheet","ship","shopping list","shovel","silver","sky","so","soft","someone","special","squirrel","story","strawberry","suitcase","sunglasses","swan","swim","swimsuit","swing","table","team","test","thin","thirsty","thumb","thunder","today","toilet","tooth","toothbrush","toothpaste","toy","train set","tray","triangle","trip","trousers","trunk","turtle","twice","ugly","umbrella","understand","village","waiter","wardrobe","washing machine","watch","watermelon","wet","whale","white","window","woman","wonderful","word","work","world","worm","year","young","zoo"]
assert.equal(priorities.length,207)
for(const name of priorities){
 const word=run('words.find(w=>w.en==='+JSON.stringify(name)+')')
 assert(word&&word.cue&&word.story,name)
}
assert(cached.includes('art/cues.png'))
assert(fs.readFileSync('art/cues.png').length>1000)
assert.equal(run('new Set(CueAtlas).size'),16)
assert.equal(run('words.filter(w=>w.cue&&w.cue.length>22).length'),0)
assert(run("words.find(w=>w.en==='meat').story.includes('МИТя')"))
assert(run("words.find(w=>w.en==='meat').cue==='МИТя'"))
assert(run("words.find(w=>w.en==='watermelon').cue==='water + melon'"))
assert(run("Object.keys(StudyCues).every(en=>words.find(w=>w.en===en)?.story===(Edition.revisions[en]?.story||StudyCues[en][1]))"))
assert.equal(run("words.filter(w=>w.cue).length")>=663,true)
assert(run("illustration(words.find(w=>w.en==='go straight')).includes('<svg')"))
assert(run("words.filter(w=>w.example).length>=393"))
assert(run("new Set(words.flatMap(w=>w.books).filter(b=>b.includes('Модуль'))).size===21"))
console.log('PASS revised cues, hidden hint labels, 16 scene replacements, school modules')
clean()
run('begin([98,1,2,3,4,5,6,7,8,9])')
let restore=false
while(run('db.session')){
 const q=run('db.session.queue[0]')
 if(q.gap){click('gap');continue}
 if(q.d===2){click('next');continue}
 if(q.options){click('answer:'+q.id);click('correctNext');continue}
 if(q.id===98&&q.d===0&&q.pass===3){
  click('help');click('pause');click('home')
  run("db=JSON.parse(localStorage.getItem(key));syncWords()")
  click('resume');assert(run("hint"));click('reveal');click('no');restore=true
 }else{click('reveal');click('yes')}
}
assert(restore)
assert(run("!db.cards[98].pass && db.log[0].extra===1 && !db.log[0].remaining.length"))
assert(run("db.log[0].events.find(e=>e.id===98&&e.d===0&&e.pass===3).hint"))
assert(nodes['#root'].innerHTML.includes('9 из 10'))
click('stats');assert(nodes['#root'].innerHTML.includes('9 из 10'))
assert(run("valid(JSON.parse(localStorage.getItem(key)))"))
console.log('PASS independent final, assistance survives resume, successful correction preserves final miss')
for(const d of [0,1]){
 const q=M.begin([0,1,2,3,4,5,6,7,8,9])
 while(q.phase!=='final')M.act(q,true,100,false,100)
 const target=q.queue.filter(x=>x.d===d).at(-1)
 while(q.queue.length){const x=q.queue[0];M.act(q,x!==target,100,false,100)}
 const t=q.events.findIndex(x=>x.id===target.id&&x.pass===3&&x.d===d)
 const firstRetry=q.events.findIndex(x=>x.id===target.id&&x.pass===4)
 assert(firstRetry-t>=3)
 assert.equal(q.events.filter(x=>x.pass===4).length,2)
 assert.equal(q.extra,1)
}
const previous={ids:[1,2],review:false,edition:23,hits:{},tries:{},queue:[{id:1,d:0},{id:2,d:0},{id:1,d:1},{id:2,d:1}],left:[],events:[]}
while(previous.queue.length)M.act(previous,true,100,false,100)
assert.equal(previous.events.length,4)
console.log('PASS spaced last-position retries and a saved previous-version lesson')

function matrix(M){
let count=0,problems=[]
for(let n=1;n<=100;n++)for(let mode of ['success','failure','mixed','cue','last','cumulative']){
 let t=M.begin(Array.from({length:n},(_,i)=>i),false,null,100),prev,alerts=0
 while(t.queue.length&&t.events.length<=25*n){
  const q=t.queue[0]
  if(prev===q.id&&!q.gap)problems.push([n,mode,'unsafe'])
  if(prev===q.id&&n>1)alerts++
  let ok=mode==='success'||mode==='mixed'&&t.events.length%3===0||mode==='cue'||mode==='last'&&!(t.queue.length===1&&t.phase==='final')||mode==='cumulative'&&q.id%5===1
  prev=q.id
  M.act(t,ok,50,mode==='cue'&&q.id%2===0&&q.pass===3,100)
 }
 if(alerts||t.events.length>n*25||mode==='failure'&&t.events.length!==n*13)problems.push([n,mode,alerts,t.events.length])
 if(t.phase!=='done'||new Set(t.events.filter(e=>e.pass>=1&&e.pass<=3).map(e=>[e.id,e.d,e.pass].join())).size!==6*n)problems.push([n,mode,'didnt finish'])
 count++
}
if(problems.length)throw Error(JSON.stringify(problems.slice(0,6)))
return count
}
assert.equal(matrix(M),600)
console.log('PASS 600 synthetic lessons across every size from 1 to 100')
const topics={
 "Знакомство и семья": [
  "hello",
  "good morning",
  "nice to meet you",
  "family",
  "parents",
  "family tree",
  "brother",
  "best friend"
 ],
 "Праздники и подарки": [
  "birthday",
  "present",
  "Christmas",
  "New Year",
  "Victory Day",
  "Russia Day"
 ],
 "Еда и покупки": [
  "milk",
  "meat",
  "juice",
  "chicken",
  "fruit",
  "shopping list",
  "how much is it",
  "money",
  "price"
 ],
 "Обычный день и домашние дела": [
  "get up",
  "have breakfast",
  "go to school",
  "do homework",
  "clean your room",
  "wash the dishes",
  "go to bed"
 ],
 "Игры, животные и увлечения": [
  "toy",
  "doll",
  "pet",
  "cat",
  "rabbit",
  "draw",
  "ride a bike",
  "play the piano",
  "play football"
 ],
 "Школа и друзья": [
  "school",
  "friend",
  "classmate",
  "school uniform",
  "English",
  "maths",
  "PE",
  "IT",
  "break",
  "lesson"
 ],
 "Дом, комнаты и город": [
  "bedroom",
  "bathroom",
  "kitchen",
  "table",
  "village",
  "city",
  "bus stop",
  "museum"
 ],
 "Выходные и путешествия": [
  "weekend",
  "holiday",
  "train",
  "station",
  "airport",
  "go camping",
  "school trip",
  "return ticket"
 ],
 "Погода и времена года": [
  "weather",
  "wind",
  "rain",
  "snow",
  "winter",
  "summer",
  "January",
  "April",
  "October"
 ],
 "Страны и столицы": [
  "Russia",
  "Moscow",
  "the UK",
  "London",
  "the USA",
  "Washington DC",
  "Big Ben",
  "the Kremlin",
  "Red Square"
 ],
 "Сказки и фольклор": [
  "fairy tale",
  "story",
  "poem",
  "song",
  "riddle",
  "character",
  "king",
  "princess",
  "dragon"
 ]
}
for(const names of Object.values(topics))for(const word of names)assert(words.some(w=>w.en===word),word)
console.log('PASS school reference lists')

// Today's route, as used from the home screen. Keep the two manual selections
// separate from each other and from the automatically chosen new words.
clean()
assert(nodes['#root'].innerHTML.includes('Начать урок'))
assert.equal(run('course.length'),1608)
assert.equal(run('new Set(course.map(w=>w.i)).size'),1608)
assert.equal(run('planToday().ids.length'),10)
run('db.picked=[0];db.draft={size:10,ids:[16]};db.known=[98];save();home()')
const initialDaily=Array.from(run('planToday().ids'))
assert(!initialDaily.some(i=>[0,16,98].includes(i)))
click('daily')
assert.deepEqual(Array.from(run('db.session.ids')),initialDaily)
const firstNew=initialDaily[0]
click('known')
assert(run('db.session.ids.length===10&&db.session.daily.pace===10&&valid(db)'))
assert(run('db.known.includes('+firstNew+')&&!db.session.queue.some(q=>q.id==='+firstNew+')'))
const replacement=run('db.session.queue[0].id')
assert(!initialDaily.includes(replacement))
click('next');click('pause');click('home')
const savedDaily=run('JSON.stringify(db.session)')
run('db=decodeLocal(localStorage.getItem(key));syncWords();home()')
click('daily');assert.equal(run('JSON.stringify(db.session)'),savedDaily)
function finishUI(){
 for(let i=0;run('db.session');i++){
  assert(i<250)
  const q=run('db.session.queue[0]')
  if(q.gap){click('gap');continue}
  if(q.d===2)click('next')
  else if(q.options){click('answer:'+q.id);click('correctNext')}
  else{click('reveal');click('yes')}
 }
}
finishUI()
assert(run('db.log[0].events.filter(e=>e.id==='+replacement+'&&e.d!==2).length===6'))
assert(run('!db.cards['+firstNew+']&&db.known.length===2&&db.picked[0]===0&&db.draft.ids[0]===16'))
assert.equal(run('planToday().kind'),'done')
click('daily');assert(!run('db.session'))
click('stats');assert(nodes['#root'].innerHTML.includes('Осталось открыть · 1596'))
click('home');click('settings');nodes['#minutes'].onchange({target:{value:'30'}});click('close')
assert(run('db.minutes===30&&valid(db)&&!valid({...db,minutes:0})'))
// Cross a local midnight, with the old lesson still in storage.
run(`for(const c of Object.values(db.cards)){c.due--;c.start--;for(const x of c.tracks)x.due--}
 db.log[0].day--;for(const e of db.log[0].events)e.day--
 save();home()`)
click('daily')
assert(run("db.session.review&&db.session.scheduled&&db.session.queue.every(q=>q.d!==2)"))
finishUI()
assert(nodes['#root'].innerHTML.includes('Учить 10 новых слов'))
click('daily');assert(run('!db.session.review&&db.session.ids.every(i=>!db.cards[i])'))
for(let i=0;i<5;i++)click('next')
click('pause');click('partial');finishUI()
assert(run("db.log.at(-1).added.length===5&&db.picked.length===1&&planToday().kind==='done'"))
assert.equal(run('Model.dailyPlan(db,course,day()+1).pace'),5)
console.log('PASS daily home, replacement, manual sets, resume, next day, time setting and partial day')

// Exchanging all or part of the last available group cannot create phantom cards.
for(const total of [1,2,5,6,10,15,25])for(const keep of [0,1,2,4,5,6,total-1]){
 const lesson=M.begin(Array.from({length:total},(_,i)=>i))
 lesson.daily={pace:25,target:total}
 while(lesson.queue.length){
  const q=lesson.queue[0]
  if(q.d===2&&q.id>=keep)assert(M.exchange(lesson))
  else M.act(lesson,true,500,false,100)
 }
 assert.equal(lesson.ids.length,Math.min(keep,total))
 assert.equal(lesson.events.length,lesson.ids.length*7)
 assert(lesson.events.every(e=>lesson.ids.includes(e.id)))
}
clean()
run('db.known=course.slice(1).map(w=>w.i);save();home()')
click('daily');click('known')
assert(run("!db.session&&db.known.length===1608&&!db.log.length&&planToday().reason==='covered'&&valid(db)"))
console.log('PASS end of course, including the last known word')

const ordered=run('course')
const profile=()=>({v:1,catalogueSize:ordered.length,auto:false,log:[],cards:{},known:[],picked:[],session:null})
const plan=(db,t)=>M.dailyPlan(db,ordered,t)
function doBlock(db,t,options={}){
 const p=plan(db,t)
 assert.notEqual(p.kind,'done')
 const review=p.kind==='review'
 const s=M.begin(p.ids,review,review?db.cards:null,t)
 s.daily={pace:p.pace,target:p.ids.length}
 if(review)s.scheduled=true
 while(s.queue.length){
  const q=s.queue[0]
  const test=q.d===0&&q.pass===(review?1:3)
  const useHint=test&&p.ids.indexOf(q.id)<(options.hints||0)
  M.act(s,true,options.ms||2000,useHint,t)
  if(q.d!==2)s.events.at(-1).recallMs=950
 }
 M.finish(db,s,t)
 return s
}
for(const [hints,expected] of [[0,10],[2,10],[3,5],[5,0]]){
 const db=profile()
 doBlock(db,100)
 assert.equal(plan(db,101).kind,'review')
 doBlock(db,101,{hints})
 assert.equal(plan(db,101).ids.length,expected)
 if(!expected)assert.equal(plan(db,101).reason,'practice')
}
for(const scenario of ['normal','missed','hint','partial test']){
 const db=profile()
 doBlock(db,100,{hints:scenario==='hint'?1:0})
 const t=scenario==='missed'?102:101
 doBlock(db,t)
 if(scenario==='partial test')db.log.at(-1).events.find(e=>e.d===0).initialShown=true
 doBlock(db,t)
 doBlock(db,t+1)
 assert.equal(plan(db,t+1).ids.length,scenario==='normal'?15:10,scenario)
}
{
 const db=profile()
 db.minutes=10
 doBlock(db,100)
 doBlock(db,101,{ms:30000})
 assert.equal(plan(db,101).reason,'time')
 db.minutes=30
 assert.equal(plan(db,101).kind,'new')
 db.picked=ordered.slice(10,110).map(w=>w.i)
 assert(!plan(db,101).ids.some(id=>db.picked.includes(id)))
}
{
 const db=profile()
 db.minutes=10
 doBlock(db,100,{ms:30000})
 doBlock(db,101,{ms:30000})
 assert.equal(plan(db,101).reason,'time')
 assert.equal(plan(db,102).kind,'new')
 assert(plan(db,102).ids.length>0&&plan(db,102).ids.length<5)
}
{
 const db=profile()
 for(let i=0;i<58;i++)db.cards[i]={due:100-i,start:1,step:1,tracks:[{due:100-i,step:1},{due:110,step:1}]}
 for(const n of [25,25,8]){
  const p=plan(db,100)
  assert.equal(p.ids.length,n);assert.equal(p.kind,'review')
  assert.equal(p.ids[0],n===8?7:db.log.length?32:57)
  assert(doBlock(db,100).events.every(e=>e.d===0))
 }
 assert.equal(plan(db,100).kind,'new')
}
console.log('PASS first answers before corrections, incomplete days, slow responses and 58 overdue one-way reviews')

// A full simulation with a larger time allowance tests all automatic steps.
// Days in this synthetic schedule must not be presented as a learning guarantee.
{
 const db=profile(),steps=new Set(),introduced=new Set()
 db.minutes=60
 for(let t=100;t<180;t++){
  let newToday=false
  for(let turn=0;plan(db,t).kind!=='done';turn++){
   assert(turn<40)
   const p=plan(db,t)
   if(p.kind==='review'){
    assert(p.ids.length<=25&&p.ids.every(i=>db.cards[i].due<=t))
   }else{
    assert(!newToday&&!Object.values(db.cards).some(c=>c.due<=t))
    const cues=p.ids.map(i=>ordered.find(w=>w.i===i).cue?.toLowerCase().trim()).filter(Boolean)
    assert.equal(new Set(cues).size,cues.length)
    for(const i of p.ids){assert(!introduced.has(i));introduced.add(i)}
    newToday=true;steps.add(p.pace)
    if(t<109)assert(p.pace<=15)
    if(t<116)assert(p.pace<=25)
    if(t<123)assert(p.pace<=50)
    if(t<130)assert(p.pace<=75)
   }
   doBlock(db,t)
  }
 }
 assert.equal(introduced.size,1608)
 assert.deepEqual([...steps],[10,15,25,50,75,100])
 assert(Object.values(db.cards).every(c=>c.step>=3))
 ctx.courseData=db
 assert(run('valid(decodeLocal(encodeLocal(courseData)))'))
 assert(run('JSON.stringify(courseData)===JSON.stringify(decodeLocal(encodeLocal(courseData)))'))
 assert(run('encodeLocal(courseData).length<JSON.stringify(courseData).length*.65'))
}
console.log('PASS full 1,608-card route, all six growth levels, delayed reviews and lossless local history')

// App-level checks. Base 'words' above is intentionally frozen at 1500.
clean()
{
 const entries=run('catalogue'),modules=run('Edition.modules'),byName=en=>entries.find(w=>w.en===en)
 const position=new Map(ordered.map((w,i)=>[w.i,i]))
 assert.equal(new Set(entries.map(w=>w.ru)).size,entries.length)
 assert.equal(new Set(entries.map(w=>w.en)).size,entries.length)
 assert.equal(entries.filter(w=>w.books.length).length,729)
 assert.equal(entries.filter(w=>w.en.includes(' ')).length,239)
 assert.equal(entries.filter(w=>w.example).length,674)
 for(const w of entries){
  if(w.i>=1500||w.en.includes(' '))assert(w.example&&w.translation,w.en)
  if(w.baseId!==undefined)assert(position.get(w.baseId)<position.get(w.i),w.en)
 }
 const ids=new Set()
 for(const [g,m,group] of modules){
  const tag='Spotlight '+g+' · '+(m?'Модуль '+m:'Вводный раздел')
  for(const id of group){
   ids.add(id)
   assert(entries[id].books.includes(tag),entries[id].en+' '+tag)
  }
 }
 assert.equal(modules.reduce((n,[,,group])=>n+group.length,0),588)
 assert.equal(ids.size,546)
 for(const en of ['minus','equals','calendar','throat','soldier','cereal','yoghurt'])assert(byName(en))
 const tiles=new Set()
 for(const w of entries.filter(w=>w.artFile)){
  const path='art/'+w.artFile+'.webp'
  assert(cached.includes(path)&&w.artSlot<w.artSize**2)
  tiles.add(w.artFile+':'+w.artSlot)
 }
 assert.equal(tiles.size,230)
 assert.equal(Object.keys(run('Edition.batch53')).length,100)
 for(const [name,base] of Object.entries(run('Edition.derived52'))){
  const w=byName(name),b=byName(base),p=profile()
  assert.equal(w.baseId,b.i)
  const pick=()=>M.nextWords(p,[b,w],2)
  assert.deepEqual(pick(),[b.i])
  p.cards[b.i]={pass:false}
  const e={id:b.i,d:0,ok:false,pass:3}
  p.log.push({edition:40,events:[e]})
  assert.deepEqual(pick(),[])
  e.ok=true;e.hint=true
  assert.deepEqual(pick(),[])
  e.hint=false
  assert.deepEqual(pick(),[w.i])
  p.log=[];p.cards={};p.known.push(b.i)
  assert.deepEqual(pick(),[w.i])
 }
 assert(cached.includes('edition.js'))
 for(const name of ['bowl','piece','slice','glass','cup','bottle','pair']){
  const w=byName(name),phrase=byName('a '+name+' of')
  assert.equal(phrase.baseId,w.i)
  assert(!M.alternatives(w.i,[w.i,phrase.i],entries).includes(phrase.i))
  const p=profile()
  p.known=entries.map(w=>w.i).filter(i=>i!==w.i&&i!==phrase.i)
  assert.deepEqual(M.nextWords(p,ordered,10),[w.i])
  p.known.push(w.i)
  assert.deepEqual(M.nextWords(p,ordered,10),[phrase.i])
 }
 click('book')
 function search(value){
  nodes['#q'].oninput({target:{value}})
  return Array.from(run('filtered.map(w=>w.en)'))
 }
 assert.deepEqual(search('Bowl'),['bowl','a bowl of'])
 assert.equal(search('МИСКА')[0],'bowl')
 assert.equal(search('БОУЛинг')[0],'bowl')
 assert.equal(search('Yogurt')[0],'yoghurt')
 assert.equal(search('March')[0],'March')
 assert.equal(search('IT')[0],'IT')
 assert.equal(search('it')[0],'it')
 click('detail:1500')
 assert(nodes.dialog.innerHTML.includes('БОУЛинг')&&nodes.dialog.innerHTML.includes('detail:1162'))
 click('detail:1162')
 assert(nodes.dialog.innerHTML.includes('detail:1500')&&nodes.dialog.innerHTML.includes('Миска хлопьев.')&&!nodes.dialog.innerHTML.includes('soup'))
 click('close')
 run('paste()')
 nodes['#list'].value='Bowl, a bowl of, piece, slice, yogurt, yoghurt, fine, thanks, UK'
 click('parse');nodes['#match button'].onclick()
 assert.equal(run("db.picked.map(i=>words[i].en).join('|')"),'bowl|a bowl of|piece|slice|yoghurt|fine, thanks|the UK')
 const type=(en,input,ok)=>{
  run('spellStart(['+byName(en).i+'])')
  nodes['#entry'].value=input;nodes['#typing'].hidden=false
  nodes['#typing'].onsubmit({preventDefault(){}})
  assert.equal(run('db.writing.at(-1).ok'),ok,en+' = '+input)
  click('spellNext')
 }
 type('bowl','Bowl',true)
 type('a bowl of','bowl',false)
 assert(nodes['#result'].innerHTML.includes('фраза целиком'))
 type('a bowl of','a   bowl of',true)
 type('bowl','a bowl of',false)
 type('read','reed',false)
 type('yoghurt','yogurt',true)
 type('fine, thanks','fine thanks',true)
 type('it','IT',false)
 type('March','march',false)
 const utterances=[]
 ctx.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}
 ctx.speechSynthesis={cancel(){},getVoices:()=>[{lang:'en-GB',localService:true}],speak:u=>utterances.push(u)}
 run('for(const w of catalogue){speak(w.i);if(w.example)speak(w.i,false,w.example)}')
 assert.equal(utterances.length,entries.length+674)
 assert(utterances.every(u=>u.text.trim()&&u.lang==='en-GB'&&u.voice.localService&&u.rate===.85))
 for(const t of ['bowl','a bowl of','A bowl of cereal.','reed','cloze','I T','P E','the U S A','it'])assert(utterances.some(u=>u.text===t),t)
 const echoed=entries.filter(w=>w.echo)
 assert.equal(echoed.length,86)
 for(const w of echoed){
  assert(run('picture(words['+w.i+'])').includes('data-a="echo:'+w.i+'"'))
  assert(!run('illustration(words['+w.i+'],true)').includes('echo:'))
  const prev=utterances.length
  click('echo:'+w.i)
  assert.equal(utterances.length,prev+1,w.en)
  assert.equal(utterances.at(-1).text,run('speechText(words['+w.i+'].echo)'))
 }
 console.log('PASS 5.3',echoed.length,'spoken memory cues')
 delete ctx.speechSynthesis;delete ctx.SpeechSynthesisUtterance
 console.log('PASS reference coverage, 230 drawings, standalone and phrase targets, dictation and 2282 speech requests')
}
// Simulate the same child opening the app at each scheduled checkpoint.
clean()
{
 const ids=[1500,1162,1501,1157,1502,1158]
 run('db.picked='+JSON.stringify(ids)+';save();dictionary()')
 click('picked')
 function complete(){
  let count=0
  while(run('db.session')){
   assert(++count<150)
   const q=run('db.session.queue[0]')
   if(q.gap){click('gap');continue}
   if(q.d===2)click('next')
   else if(q.options){click('answer:'+q.id);click('correctNext')}
   else{click('reveal');click('yes')}
  }
 }
 complete()
 assert.equal(run('db.log[0].events.length'),ids.length*7)
 for(const [d,next] of [[1,3],[3,7],[7,14]]){
  run('db=decodeLocal(localStorage.getItem(key));syncWords()')
  // Shift only stored dates so today's real UI schedules the simulated day.
  ctx.shift=run('Math.min(...Object.values(db.cards).map(c=>c.due))-day()')
  run(`for(const c of Object.values(db.cards)){c.due-=shift;c.start-=shift;for(const t of c.tracks)t.due-=shift}
       for(const l of db.log){l.day-=shift;for(const e of l.events)e.day-=shift}save();home()`)
  assert.equal(run('day()-db.cards[1500].start'),d)
  click('daily');assert(run('db.session.review&&db.session.queue.length===12&&db.session.queue[0].d===0'))
  complete()
  assert(run('Object.values(db.cards).every(c=>c.due===day()+'+(next-d)+')'))
  assert.equal(run('firstRecall('+d+').filter(e=>e.ok).length'),ids.length)
  click('stats');assert(nodes['#root'].innerHTML.includes('6 из 6 · 100%'))
 }
 assert(run('db.cards[1500].step===3&&db.cards[1162].step===3&&valid(db)'))
 console.log('PASS headword and phrase lessons, D1 D3 D7 daily review, two directions and saved statistics')
}
clean()
{
 // An existing personal 'bowl' remains the child's card. Never assign its
 // previous answers to the new, similarly named entry at 1500.
 const old={v:1,auto:false,known:[1501],picked:[1500,98],log:[],cards:{},
  custom:[{en:'bowl',ru:'миска',tip:'Моя миска'},{en:'owl',ru:'сова'}],
  writing:[{day:1500,id:1500,ok:true}],dictation:{ids:[1500,1501],index:1,missed:[1500]},
  draft:{size:5,ids:[1501],pool:[98,1501]}}
 const s=M.begin([98,1500,1501])
 while(s.queue.length)M.act(s,true,1500,false,1500)
 M.finish(old,s,1500)
 old.session=M.begin([1500,1501,98],true,old.cards,1501)
 M.act(old.session,true,1500,false,1501)
 old.session.queue[0].options=[1500,98,1501]
 old.log[0].remaining=[1501];old.log[0].added=[1500]
 for(let j=1;j<20;j++)old.log.push(structuredClone(old.log[0]))
 ctx.oldData=old
 for(const value of ['JSON.stringify(oldData)','encodeLocal(oldData)']){
  run('db=decodeLocal('+value+');syncWords()')
  assert(run('valid(db)&&db.catalogueSize===1608&&words[1608].custom&&words[1608].story==="Моя миска"'))
  assert(run('!db.cards[1500]&&db.cards[1608].start===1500&&db.cards[98].due===1501'))
  assert(run('db.log[0].remaining[0]===1609&&db.log[19].added[0]===1608&&db.log[1].events.some(e=>e.id===1608&&e.ms===1500)'))
  assert(run('db.picked.join()==="1608,98"&&db.known[0]===1609&&db.writing[0].id===1608&&db.writing[0].day===1500'))
  assert(run('db.draft.pool[1]===1609&&db.draft.ids[0]===1609&&db.dictation.missed[0]===1608'))
  assert(run('db.session.active.every(a=>a.includes(1608)&&a.includes(1609))&&db.session.queue[0].options.join()==="1608,98,1609"'))
  assert(run('db.session.tries[db.session.events[0].id+":0"]===1&&db.session.hits[db.session.events[0].id+":0"]===1'))
  assert(run('!ambiguous(words[1500])&&JSON.stringify(decodeLocal(encodeLocal(db)))===JSON.stringify(db)'))
 }
 assert.throws(()=>run('decodeLocal(JSON.stringify({...oldData,picked:[1502]}))'))
 assert.throws(()=>run('decodeLocal(JSON.stringify({...oldData,catalogueSize:2000}))'))
 console.log('PASS private word migration, compressed and plain backups, drafts, dictation and paused review')
}

// The walkthrough never changes an existing lesson, including a paused one.
{
 clean()
 click('stats')
 assert(nodes['#root'].innerHTML.includes('Всё впереди'))
 assert(!nodes['#root'].innerHTML.includes('chartCard'))
 click('home');click('daily');click('next');click('pause');click('home')
 const saved=run('localStorage.getItem(key)')
 const state=run('JSON.stringify(db)')
 click('settings');click('how');click('mini')
 let tasks=0
 while(run('sampleSession')){
  const q=run('sampleSession.queue[0]')
  assert(!q.gap&&++tasks<10&&!nodes['#root'].innerHTML.includes('Передышка'))
  if(q.d===2)click('next')
  else if(q.options){click('answer:'+q.id);click('correctNext')}
  else {click('reveal');click('yes')}
 }
 assert.equal(tasks,7)
 assert(nodes['#root'].innerHTML.includes('Пример пройден'))
 assert.equal(run('JSON.stringify(db)'),state)
 assert.equal(run('localStorage.getItem(key)'),saved)
 click('home');click('resume')
 assert.equal(run('db.session.events.length'),1)
}
console.log('PASS isolated one-word walkthrough, all three rounds, no intermissions, resume real lesson')

{
 clean()
 const t=M.day(),profile5=run('db')
 const study=(ids,day,review=false)=>{
  const s=M.begin(ids,review,null,day)
  while(s.queue.length){
   const q=s.queue[0]
   M.act(s,!(q.id===2&&q.d===1&&q.pass===3),1000,false,day)
  }
  M.finish(profile5,s,day)
 }
 study([0,1,2],t-1)
 study([3,4],t-1)
 run('save()')
 click('stats')
 assert(run('currentSet()===db.log[1]'))
 click('sets');click('set:1')
 assert(run('currentSet()===db.log[0]'))
 assert.equal(run('retention(currentSet())[0].data[1].right'),2)
 assert.equal(run('retention(currentSet())[1].data[0].n'),0)
 click('lines');assert(run("rateMode==='lines'"))
 click('point:3');assert(nodes.dialog.innerHTML.includes('впереди'))
 click('close');click('bars')
 const unmodified=run('JSON.stringify(db)')
 click('growth');click('close')
 assert.equal(run('JSON.stringify(db)'),unmodified)
 click('book');nodes['#q'].oninput({target:{value:'mug'}})
 assert(nodes['#results'].innerHTML.includes('Пора повторить'))
 assert(!nodes['#results'].innerHTML.includes('кружка'))
 click('detail:0');assert(!nodes.dialog.innerHTML.includes('кружка'))
 click('preview:0');assert(nodes.dialog.innerHTML.includes('кружка'))
 click('close')
 run('db=decodeLocal(localStorage.getItem(key));syncWords()')
 assert(run('previewed(0)&&valid(db)'))
 click('home');click('daily');finishUI()
 assert(run('db.cards[0].due===day()+1&&db.cards[0].step===0&&db.cards[1].step===1'))
 for(const d of [0,1]){
  assert(run('!Model.firstRecall(db,1,'+d+').some(e=>e.id===0)'))
  assert.equal(run('retention(db.log[0])[1].data['+d+'].n'),2)
  assert.equal(run('retention(db.log[0])[1].data['+d+'].right'),2)
 }
 assert(run('valid(decodeLocal(encodeLocal(db)))'))
 assert(!run('valid({...db,preview:{ids:[-1],day:day()}})'))
}
console.log('PASS changing sets, both directions, missing vs zero, preview exclusion across reload, streaks and dates')

{
 clean()
 run(`db.custom=[{en:'example word',ru:'своё слово'}];syncWords()
 for(const k of [0,1,3,7]){
  const t=day()-7+k,s=Model.begin([0,catalogue.length],k>0,null,t)
  while(s.queue.length)Model.act(s,true,1000,false,t)
  Model.finish(db,s,t)
 }
 save()`)
 assert.equal(run('growthSeries()[29]'),1)
 assert.equal(run('growthSeries()[22]'),0)
 assert.equal(run('mastered(db.cards)'),1)
 assert.equal(run('retention(db.log[0])[2].data[0].right'),2)
 click('stats')
 assert(!/NaN|undefined|Infinity/.test(nodes['#root'].innerHTML))
 assert(nodes['#root'].innerHTML.includes('+1 за неделю'))
}
console.log('PASS course-only growth excludes private cards, retention includes them')

{
 clean()
 click('book');click('journey')
 assert.equal(run('stages.size'),0)
 click('route:3');click('browse')
 assert.equal(run('filtered.length'),10)
 click('removeFilter:4')
 assert.equal(run('filtered.length'),1608)
 assert.equal(run('topicNames().length'),31)
 run("pool=[10,138,16];pos=0;chosen=[];size=3;screening()")
 click('add')
 assert.equal(run('pool[pos]'),16)
 clean()
 run('begin([0,1399,16])')
 assert.equal(run('db.session.group.join()'),'0,16,1399')
 assert.equal(run('db.session.ids.join()'),'0,1399,16')
 click('pause');click('home');click('book')
 const snapshot=run('JSON.stringify(db.session)')
 click('journey');click('route:0');click('tourStart')
 assert.equal(run('JSON.stringify(db.session)'),snapshot)
 click('close');clean()
 run(`{
  const s=Model.begin([0,16,483])
  while(s.queue.length){
   const q=s.queue[0]
   Model.act(s,true,100,q.pass===3&&q.d===1&&q.id===16)
  }
  Model.finish(db,s);save()
 }`)
 click('stats')
 assert(run("lastCheck(db.log[0]).difficult.join()==='16'"))
 assert(nodes['#root'].innerHTML.split('moreStats')[0].includes('2 из 3'))
 click('hardPractice')
 assert(run("db.session.review&&db.session.ids.join()==='16'"))
}
console.log('PASS 5.1 collections, cue spacing, paused lesson, difficult words in both directions')
