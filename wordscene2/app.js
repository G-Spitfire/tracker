'use strict'
const $=q=>document.querySelector(q), root=$('#root'),nav=$('nav'),modal=$('dialog')
const icons={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 book:'<path d="M12 6C9 3.8 5 3.5 2 4.5v15c3-1 7-.6 10 1.1 3-1.7 7-2.1 10-1.1v-15C19 3.5 15 3.8 12 6Zm0 0v14.6"/>',
 stats:'<path d="M5 20V10m7 10V4m7 16v-7" stroke-width="2.8"/>',
 reset:'<path d="M3 4v6h6M3.3 10a9 9 0 1 1 1.6 7"/>',
 play:'<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',
 gear:'<circle cx="12" cy="12" r="3.1"/><path d="M9.8 3.2 10.3 2h3.4l.6 2 2.4 1.2 2-.4 2.1 2.7-1 1.8.6 2.6 1.4 1.4-1 3.3-2.1.3-1.6 2.1-.1 2-3.1 1.1-1.5-1.5H10L8.3 22l-3-1.5.1-2.2-1.7-2.1-1.9-.5-.5-3.3L3 11l.7-2.4-.8-1.8 2.3-2.5 2 .7Z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 filters:'<path d="M3 7h12m4 0h2M3 17h3m4 0h11"/><circle cx="17" cy="7" r="2.4"/><circle cx="8" cy="17" r="2.4"/>',
 stack:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 list:'<path d="M9 5h11v16H4V5h4M8 3h8v4H8zM8 12h8m-8 4h6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 ok:'<path d="m4 12 5 5L20 6"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 bars:'<path d="M5 18V7m7 11V4m7 14v-7" stroke-width="3"/>',
 line:'<path d="m3 17 6-7 5 4 7-9"/>',
 speaker:'<path d="M11 4 6 8H2v8h4l5 4Zm4 5q3 3 0 6m3-10q7 7 0 14"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
}
Object.assign(icons,{x:icons.close,check:icons.ok,sound:icons.speaker,again:icons.reset,
 go:'<path d="M4 12H20M13 5L20 12 13 19"/>',back:'<path d="M20 12H4M11 5L4 12 11 19"/>',
 star:'<path d="M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z"/>'})
const ic=(k,n=22)=>'<svg class="i" width="'+n+'" height="'+n+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+icons[k]+'</svg>'

const h=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const btn=(a,t,c='',label='',dis=false,attrs='')=>'<button type="button" '+attrs+' data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+(dis?' disabled':'')+'>'+t+'</button>'
const close=btn('close',ic('x'),'icon','Закрыть'),gear=btn('settings',ic('gear',24),'icon gear','Настройки')
const ib=(a,k,label,c='',n=22)=>btn(a,ic(k,n),'icon '+c,label)
const mainBtn=(a,t,c='')=>btn(a,t,'full primary '+c)
function track(a,n,orange=false){return '<div class="track" role="progressbar" aria-label="Прогресс" aria-valuenow="'+Math.round(Math.min(100,a/Math.max(1,n)*100))+'"><i class="'+(orange?'orange':'')+'" style="width:'+Math.min(100,a/Math.max(1,n)*100)+'%"></i></div>'}

const fmt=n=>n+' '+(n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов')
const norm=s=>s.toLowerCase().replace(/é/g,'e').replace(/ё/g,'е').replace(/[’‘]/g,"'").trim()
const key='wordscene2.v1', day=Model.day
let recallMs=null
let db={v:1,auto:true,cards:{},known:[],log:[],picked:[],session:null},words=[],page='home',size=10,query='',theme='',grade='',book='',statusFilter='',limit=40,toastTimer,answer=false,hint=false,start=0,elapsed=0,paused=false,blocked=false
function note(t){if(modal.open){const el=document.createElement('p');el.textContent=t;modal.append(el);el.scrollIntoView({block:'nearest'});return}$('#note').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#note').textContent='',4200)}
let savedValue=null
// Thousands of answers repeat the same field names. Keep the in-memory data
// and exported backups unchanged. Only compact completed, immutable lessons.
const packed=new WeakMap()
function packLesson(l){
 if(packed.has(l))return packed.get(l)
 const layouts=[],index=new Map()
 const events=l.events.map(e=>{
  const keys=Object.keys(e),signature=JSON.stringify(keys)
  if(!index.has(signature)){index.set(signature,layouts.length);layouts.push(keys)}
  return [index.get(signature),...Object.values(e)]
 })
 const value={...l,layouts,events}
 packed.set(l,value)
 return value
}
function encodeLocal(x){
 return JSON.stringify(x.log.length<20?x:{...x,log:x.log.map(packLesson)})
}
// A private word used to start at ID 1500. Move only references to private
// words, including unfinished exercises. Dates, scores and durations are not IDs.
function restoreCatalogue(x){
 const start=x.catalogueSize??1500,offset=catalogue.length-start
 if(!Number.isInteger(start)||start<1500||offset<0)throw Error('catalogue size')
 if(!offset)return x
 const id=i=>{
  if(!Number.isInteger(i)||i<0||i>=start+(x.custom?.length||0))throw Error('invalid id')
  return i>=start?i+offset:i
 }
 function lists(parent,keys){
  for(const k of keys)if(parent?.[k])parent[k]=parent[k].map(id)
 }
 function items(events){
  for(const e of events||[]){e.id=id(e.id);lists(e,['options'])}
 }
 function keys(object){
  return Object.fromEntries(Object.entries(object).map(([k,v])=>{
   const m=/^(0|[1-9]\d*)(:[01])?$/.exec(k)
   if(!m)throw Error('invalid card key')
   return [id(+m[1])+(m[2]||''),v]
  }))
 }
 x.cards=keys(x.cards)
 lists(x,['known','picked']);lists(x.preview,['ids']);lists(x.draft,['ids','pool']);lists(x.dictation,['ids','missed'])
 items(x.writing)
 for(const l of x.log){items(l.events);lists(l,['added','remaining'])}
 const s=x.session
 if(s){
  lists(s,['ids','left','group','remaining'])
  if(s.active)s.active=s.active.map(group=>group.map(id))
  items(s.events);items(s.queue)
  s.hits=keys(s.hits);s.tries=keys(s.tries)
 }
 x.catalogueSize=catalogue.length
 return x
}
function decodeLocal(text){
 const x=JSON.parse(text)
 for(const l of x?.log||[]){
  if(!l.layouts)continue
  l.events=l.events.map(([index,...values])=>Object.fromEntries(l.layouts[index].map((k,j)=>[k,values[j]])))
  delete l.layouts
 }
 return restoreCatalogue(x)
}
function save(){
 try{
  if(blocked)throw Error()
  const current=localStorage.getItem(key)??null
  if(current!==savedValue){
   const newer=decodeLocal(current)
   if(!valid(newer))throw Error()
   db=newer;syncWords();savedValue=current;modal.close();home()
   note('Прогресс изменился в другой вкладке. Загружена свежая версия.')
   throw new Error('conflict')
  }
  db.catalogueSize=catalogue.length
  const value=encodeLocal(db)
  localStorage.setItem(key,value);savedValue=value
 }catch(err){if(err.message==='conflict')return false;blocked=true;note('Прогресс не сохраняется. Скачай копию в настройках.')}return true}
function popup(html){
 const title=html.match(/^<h2>(.*?)<\/h2>/)
 modal.innerHTML='<header class="sheetHead"><h2 id="sheetTitle">'+(title?title[1]:'WordScene')+'</h2>'+close+'</header><div class="stack">'+html.slice(title?.[0].length||0)+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
const due=()=>Object.keys(db.cards).map(Number).filter(i=>db.cards[i].due<=day()).sort((a,b)=>db.cards[a].due-db.cards[b].due)
const fresh=i=>!db.cards[i]&&!db.known.includes(i)
function speechText(text){
 // The school cards use present-tense verbs. Some system voices switch to
 // /red/, /laɪv/ or /kləʊs/ when they cannot infer tense or part of speech.
 // These homophones are for audio ONLY. Spelling and search use real words.
 return text.replace(/\b(IT|PE|TV|UK|USA|CD|DC)\b/g,a=>a.split('').join(' '))
  .replace(/\bread\b/gi,'reed').replace(/\blive\b/gi,'Liv').replace(/^close$/i,'cloze')
}
function speak(i,auto=false,text=words[i].en){
 if(!window.speechSynthesis){if(!auto)note('Озвучивание недоступно');return}
 speechSynthesis.cancel()
 const pronounced=words[i].custom?text:speechText(text)
 const u=new SpeechSynthesisUtterance(pronounced)
 u.lang='en-GB';u.rate=.85
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'))
 u.voice=voices.find(v=>v.localService&&v.lang==='en-GB')||voices.find(v=>v.lang==='en-GB')||voices.find(v=>v.localService)||null
 u.onerror=e=>{if(!auto&&!['canceled','interrupted'].includes(e.error))note('Проверь, установлен ли английский голос')}
 speechSynthesis.speak(u)
}
function head(title){return '<header class="top"><h1>'+title+'</h1></header>'}
function show(p,html){
 page=p
 root.className='page '+(p==='home'?'homePage':p)+(['stats','spell'].includes(p)?' padded':'')
 root.innerHTML=html;root.scrollTop=0
 nav.hidden=['lesson','spell','done'].includes(p)
 nav.innerHTML=[['home','Главная'],['book','Словарь'],['stats','Прогресс']].map(([a,t])=>
  btn(a,ic(a,23)+t,p===a?'on':'','',false,p===a?'aria-current="page"':'')).join('')
}
const trail=()=>Object.values(Journey.cards).map(c=>words.find(w=>w.en===c.en))
const tourIds=r=>trail().filter(w=>r.includes(w.route)).map(w=>w.i)
const routeArt=['tree','mug','shark','star','train','plum','ball','castle','money','between']
let stages=new Set()
const planToday=()=>Model.dailyPlan(db,course)
const newWords=n=>n+' '+(n%100!==11&&n%10===1?'новое слово':n%100>=12&&n%100<=14?'новых слов':n%10>=2&&n%10<=4?'новых слова':'новых слов')

function startDaily(){
 if(db.session){modal.close();learn();return}
 const p=planToday() // The date or the results may have changed since rendering.
 if(p.kind==='done'){modal.close();home();return}
 const review=p.kind==='review'
 begin(p.ids,review,review,{pace:p.pace,target:p.ids.length})
}
function home(){
 const s=db.session,p=s?null:planToday(),dict=db.dictation
 let label='Сегодня',heading='',sub='',extra='',action='',done=''
 if(s){
  const ratio=Math.floor(progressOf(s)*100)
  label='Урок на паузе';heading=phaseName(s)
  sub=fmt(s.ids.length)+' · '+ratio+'%'
  extra=track(ratio,100);action=mainBtn('resume','Продолжить','start')
 }else if(dict){
  label='Диктант';heading=dict.index+' из '+dict.ids.length
  extra=track(dict.index,dict.ids.length);action=mainBtn('continueSpell','Продолжить диктант','start')
 }else if(p.kind==='review'){
  label='Пора повторить';heading=fmt(p.ids.length);action=mainBtn('daily','Повторить','start')
 }else if(p.kind==='new'){
  heading=newWords(p.ids.length);action=mainBtn('daily','Начать урок','start')
 }else{
  done=' done';label='';heading='На сегодня всё!'
  const last=db.log[db.log.length-1],waiting=due().length
  if(last?.day===day()){
   const scores=[0,1].map(d=>{
    const answers=last.events.filter(e=>e.d===d&&!e.bridge&&!e.initialShown&&!e.previewed&&!e.previewed&&(last.edition!==40||e.pass===(last.review?1:3)))
    return answers.length?['На английский','На русский'][d]+' · <b>'+answers.filter(e=>e.ok&&!e.hint).length+' из '+answers.length+'</b>':''
   })
   sub=scores.filter(Boolean).join('<br>')
  }
  if(waiting){
   heading='План выполнен!'
   extra=btn('review','Повторить ещё · '+Math.min(waiting,25),'quiet')
  }
  else if(p.reason==='reserved'){heading='Слова уже выбраны';extra=mainBtn('book','В словарь')}
  else if(p.reason==='covered'&&!last){heading='Все слова отмечены';extra=mainBtn('book','В словарь')}
  else{
   const next=Math.min(...Object.values(db.cards).map(c=>c.due))
   extra='<p>'+(next===day()+1?'Завтра повторим '+fmt(Object.values(db.cards).filter(c=>c.due===next).length)+'.':Number.isFinite(next)?'Следующее повторение — '+date(next)+'.':'До завтра!')+'</p>'
  }
 }
 show('home','<div class="home'+done+'">'+gear+'<div class="hero" role="img" aria-label="Лисёнок читает книгу"></div><div class="hometext">'+
  (label?'<div class="over">'+label+'</div>':'')+'<h1>'+heading+'</h1>'+(sub?'<p>'+sub+'</p>':'')+extra+
  (blocked?'<p role="alert">Прогресс не сохраняется. Проверь настройки браузера.</p>':'')+'</div>'+
  (action?'<div class="homeAction">'+action+'</div>':'')+'</div>')
}

// A chosen route is a temporary selection. Browsing a topic or dismissing
// this sheet never edits the saved set, paused lesson or an active filter.
const topicNames=()=>[...new Set(words.map(w=>w.theme))].sort((a,b)=>a.localeCompare(b,'ru'))
function collectionTabs(topics){
 return '<div class="collectionTabs">'+
  btn('shortSets','По 10 слов','','',false,'aria-pressed="'+!topics+'"')+
  btn('topics','Все темы','','',false,'aria-pressed="'+topics+'"')+'</div>'
}
function topics(){
 const groups=new Map()
 for(const w of words){
  if(!groups.has(w.theme))groups.set(w.theme,[])
  groups.get(w.theme).push(w)
 }
 popup('<h2>Подборки</h2>'+collectionTabs(true)+'<div class="routeList">'+topicNames().map((t,j)=>{
  const group=groups.get(t)
  return btn('topic:'+j,'<span>'+h(t)+'<small>'+fmt(group.length)+'</small></span>'+ic('go',20),'route topicRow')
 }).join('')+'</div>')
}
function routeActions(){
 const ids=tourIds([...stages])
 if(!ids.length)return ''
 return btn('browse','Список слов','quiet')+mainBtn('tourStart','Учить · '+ids.length)+
  ib('routeOptions','filters','Варианты занятия')
}
function tour(){
 popup('<h2>Подборки</h2>'+collectionTabs(false)+
  '<div class="routeTools"><span class="sm">Выбери подборки</span>'+btn('allroutes',stages.size===Journey.routes.length?'Снять выбор':'Выбрать все','link')+'</div>'+
  '<div class="routeList">'+Journey.routes.map((r,j)=>{
   const n=tourIds([j]).filter(fresh).length
   const art=illustration(words.find(w=>w.en===routeArt[j]))
   return btn('route:'+j,art+'<span>'+h(r)+'<small>'+(!n?'Все знакомы':newWords(n))+'</small></span><i class="routeMark">'+ic(stages.has(j)?'check':'plus',20)+'</i>','route','',false,'aria-pressed="'+stages.has(j)+'"')
  }).join('')+'</div><div class="routeActions">'+routeActions()+'</div>')
}
function updateRoutes(){
 const buttons=modal.querySelectorAll?.('.routeList .route')
 if(!buttons)return
 buttons.forEach((b,j)=>{
  b.setAttribute('aria-pressed',String(stages.has(j)))
  b.querySelector('.routeMark').innerHTML=ic(stages.has(j)?'check':'plus',20)
 })
 modal.querySelector('[data-a="allroutes"]').textContent=stages.size===Journey.routes.length?'Снять выбор':'Выбрать все'
 modal.querySelector('.routeActions').innerHTML=routeActions()
 document.activeElement?.closest?.('.route')?.scrollIntoView?.({block:'nearest'})
}
function routeOptions(){
 const ids=tourIds([...stages]),n=ids.filter(fresh).length
 popup('<h2>Варианты занятия</h2><p>'+fmt(ids.length)+' в подборке. '+(n?newWords(n)+'.':'Все слова уже знакомы.')+'</p>'+
  mainBtn('tourStart','Учить все · '+ids.length)+
  (n&&n!==ids.length?btn('onlyNew','Только новые · '+n,'soft wide'):'')+
  (n?btn('tourSelect','Отметить знакомые','soft wide'):'')+
  btn('shortSets','К подборкам','link wide'))
}
let sampleSession=null
const activeLesson=()=>sampleSession||db.session
function how(){
 popup('<h2>Как учить слова?</h2>'+
  '<p>На главной нажми «Начать урок» или «Повторить». В словаре можно выбрать подборку, найти тему или вставить список слов прямо в поиск.</p>'+
  '<ol class="guide"><li>Послушай слово, повтори вслух и представь сцену.</li><li>Переведи в обе стороны. Если сомневаешься, нажми «Сверить».</li><li>В финале сравни свой ответ с карточкой. Отмечай «Верно», только если ответы совпали.</li></ol>'+
  '<p class="sm">Микрофон не нужен. Когда пора повторять, задание появится на главной.</p>'+
  mainBtn('mini',ic('play',17)+'Урок на одно слово')+'<p class="sm center">Пример без записи в прогресс</p>')
}
// The walkthrough uses the real rounds in memory. It never writes to the
// learner’s session, daily budget, selection, or history.
function mini(){
 const w=course.find(w=>!currentWord(w.i)&&!waiting(w.i))
 if(!w)return note('Сначала закончи повторение.')
 modal.close()
 sampleSession=Model.begin([w.i])
 learn()
}
function endMini(){
 clearFeedback();sampleSession=null
 window.speechSynthesis?.cancel()
 home()
}
function sampleResult(){
 const s=sampleSession
 sampleSession=null
 show('done','<div class="drill">'+statusBar('Итоги','1 слово','home')+
  '<div class="cardContent"><img src="fox.svg" class="celebrate" alt=""><h1>Пример пройден</h1>'+
  '<p class="muted">В финале без подсказок</p><div class="scores">'+
  directions.map((name,d)=>scoreLine(name,[Model.measured(s,s.ids[0],d)],!!d)).join('')+
  '</div><p class="sm">Этот пример не меняет твой прогресс.</p></div>'+mainBtn('home','На главную')+'</div>')
}

function choose(){
 if(![5,10,15,25,50,75,100].includes(size))size=10
 popup('<h2>Сколько слов?</h2><p>Начни с 10 незнакомых слов. Сначала по несколько слов, затем повтор и общий финал.</p><div class="sizes">'+[5,10,15,25,50,75,100].map(n=>btn('size:'+n,n,size===n?'selected':'')).join('')+'</div>'+
 btn('screen','Подобрать '+fmt(size),'primary wide') +
 (db.draft?.ids.length?btn('draft','Вернуться к подбору','link wide'):''))
}
let pool=[],chosen=[],pos=0,routePool=null
function startPicking(draft=null){
 if(pauseFirst())return
 if(draft)size=draft.size
 chosen=draft?draft.ids.filter(fresh):[]
 routePool=draft?.pool||null
 if(routePool){
  pool=routePool.filter(i=>fresh(i)&&!chosen.includes(i));pos=0;screening();return
 }
 const unseen=words.filter(w=>fresh(w.i)&&!chosen.includes(w.i))
 // Start with concrete scenes, short actions and contrasts. Save function words,
 // long phrases and ordinals for later. This priority never affects assigned lists.
 const groups=[[],[],[],[],[]],rest=[]
 const later=['Местоимения','Числа','Полезные слова','Время и даты']
 for(const w of unseen){
  const featured=w.route!==undefined||w.group!==undefined
  if(!preferredArt(w)||w.en.includes(' ')||(!featured&&(w.grade>3||later.includes(w.theme)))){
   rest.push(w.i);continue
  }
  if(w.group===5||w.group===6)groups[4].push(w.i)
  else if(w.group===2||w.theme==='Действия и общение')groups[1].push(w.i)
  else if(w.group===3||w.theme==='Признаки и чувства'||w.theme==='Цвета')groups[2].push(w.i)
  else groups[w.cue?0:3].push(w.i)
 }
 const queues=groups.map(Model.mix)
 pool=[]
 while(queues.some(q=>q.length))for(const q of queues)if(q.length)pool.push(q.pop())
 pool.push(...Model.mix(rest))
 pos=0;screening()
}
function screening(){
 const used=new Set(chosen.map(i=>Model.cueKey(words[i])).filter(Boolean))
 while(pos<pool.length&&used.has(Model.cueKey(words[pool[pos]])))pos++
 if(chosen.length>=size||pos>=pool.length){
  if(chosen.length)return begin(chosen)
  return popup('<h2>Новых слов нет</h2><p>Знакомые слова доступны в словаре.</p>'+btn('book','В словарь','primary wide'))
 }
 const i=pool[pos]
 popup('<small>Выбрано '+chosen.length+' из '+size+'</small><div class="center"><h2 lang="en">'+h(words[i].en)+'</h2>'+audio(i)+'<details><summary>Посмотреть перевод</summary>'+h(words[i].ru)+'</details></div><div class="pair">'+btn('skip','Уже знаю','soft')+btn('add','Хочу учить','primary')+'</div>'+(chosen.length?btn('early','Начать с выбранными','link wide')+btn('resetDraft','Изменить набор','link wide'):''))
}
function pickNew(known){
 const id=pool[pos++]
 if(!fresh(id))return
 if(known)db.known.push(id)
 else chosen.push(id)
 db.draft={size,ids:chosen.slice(),...(routePool?{pool:routePool}:{})}
 if(save()){if(chosen.length===1&&!known)dictionary();screening()}
}
function pauseFirst(){
 if(!db.session)return false
 popup('<h2>Есть занятие на паузе</h2><p>Продолжи его или заверши без записи результата. Выбор в словаре сохранится.</p>'+btn('resume','Продолжить','primary wide')+btn('drop','Удалить незавершённое занятие','soft wide'))
 return true
}
function begin(ids,review=false,scheduled=false,daily=null){
 if(pauseFirst())return
 if(!ids.length)return note('Выбери хотя бы одно слово')
 ids=[...new Set(ids)].slice(0,100)
 db.session=Model.begin(ids,review,scheduled?db.cards:null)
 if(daily)db.session.daily=daily
 if(scheduled)db.session.scheduled=true
 if(db.draft)db.draft.ids=db.draft.ids.filter(i=>!ids.includes(i))
 if(db.draft&&!db.draft.ids.length)delete db.draft
 if(!daily&&!scheduled)db.picked=db.picked.filter(i=>!ids.includes(i))
 if(!db.picked.length&&statusFilter==='Выбрано')clearFilters()
 db.known=db.known.filter(i=>!ids.includes(i))
 modal.close();if(save())learn()
}
function replaceKnown(){
 const s=db.session
 if(!s?.daily||s.review||s.queue[0]?.d!==2)return
 const old=s.queue[0].id
 const [next]=Model.nextWords(db,course,1,s.ids)
 if(!Model.exchange(s,next))return
 db.known.push(old)
 if(!s.ids.length)db.session=null
 if(save())db.session?learn():home()
}
const audio=i=>btn('say:'+i,ic('sound'),'icon audio tint','Послушать слово')
function highlightedStory(w){
 const story=w.story||w.scene||''
 if(!w.cue||w.custom)return h(story)
 const i=story.toLowerCase().indexOf(w.cue.toLowerCase())
 if(i<0)return h(story)
 return h(story.slice(0,i))+'<strong class="storyKey">'+h(story.slice(i,i+w.cue.length))+'</strong>'+h(story.slice(i+w.cue.length))
}
function ambiguous(w){
 return words.some(x=>x.en!==w.en&&x.ru===w.ru)
}
function recallLabel(w){
 return w.baseId!==undefined?w.ru.replace(' (начало фразы)',''):w.ru
}
function targetForm(w){
 if(w.custom)return ''
 if(w.en.endsWith(' of')&&w.baseId!==undefined)return 'Начало фразы · '+fmt(w.en.split(' ').length)
 if(w.baseId!==undefined&&w.en.includes(' '))return 'Вся фраза · '+fmt(w.en.split(' ').length)
 if(w.related?.length&&!w.en.includes(' ')&&!w.ru.includes('одно слово'))return 'Одно слово'
 return ''
}
function relatedCards(w){
 if(!w.related?.length)return ''
 return '<div class="related">'+w.related.map(i=>btn('detail:'+i,'<span lang="en">'+h(words[i].en)+'</span> '+ic('go'),'link','Открыть '+h(words[i].en))).join('')+'</div>'
}
function picture(w){
 const phrase=w.example||w.sample
 const sample=phrase?'<details class="usage phrase"'+(w.baseId!==undefined?' open':'')+'><summary>Пример</summary><div class="example row">'+btn('phrase:'+w.i,ic('sound'),'icon audio tint','Послушать пример')+'<span lang="en">'+exampleLine({...w,example:phrase})+(w.translation?'<small lang="ru">'+h(w.translation)+'</small>':'')+'</span></div></details>':''
 const echo=w.echo&&!w.custom?btn('echo:'+w.i,ic('sound',18)+'<span lang="en">'+h(w.echo)+'</span>','echo','Послушать фразу '+h(w.echo)):''
 const story=highlightedStory(w)
 const cue=w.cue&&!w.custom&&!story.includes('storyKey')?'<strong>'+h(w.cue)+'</strong> · ':''
 return illustration(w)+(story?'<div class="story">'+cue+story+'</div>':'')+echo+sample
}
// A failed first download must not leave a blank study card or reveal an answer.
document.addEventListener('error',e=>{
 const img=e.target
 if(img?.dataset?.art===undefined)return
 const w=words[Number(img.dataset.art)],frame=img.closest('.drawing')
 if(!w||!frame)return
 if(img.dataset.hint==='1'){
  frame.outerHTML='<p>Рисунок не загрузился. Вспомни сцену из урока.</p>'
 }else frame.outerHTML=fallbackPicture(w)
},true)
let feedbackTimer=null
function clearFeedback(){clearTimeout(feedbackTimer);feedbackTimer=null}
function pictureHint(w){
 // Older vector artwork contains labels. A first letter is safer on those cards.
 return preferredArt(w)||w.route!==undefined||w.group!==undefined
}
function progressOf(s){
 if(s.edition===40){
  if(s.phase==='repair')return s.events.length/(s.events.length+s.queue.length)
  return Math.min(1,s.events.length/Math.max(1,s.total))
 }
 const pending=s.queue.length+s.left.length*3
 return s.events.length/Math.max(1,s.events.length+pending)
}
function phaseName(s){
 if(s.edition!==40)return s.review?'Повторение':'Твой урок'
 if(s.phase==='repair')return 'Трудные слова'
 if(s.review)return 'Повторение'
 if(s.phase==='final')return 'Общий финал'
 return s.queue[0]?.d===2?'Запоминаем':s.queue[0]?.pass===1?'Первый круг':'Второй круг'
}
const statusBar=(title,counter,action='pause')=>'<header class="split step">'+ib(action,action==='pause'?'pause':'close',action==='pause'?'Пауза':'Закрыть')+'<span>'+title+'</span><span class="sm">'+counter+'</span></header>'

function pauseForGap(item){
 const tasks=['Посмотри вокруг и назови три цвета.','Загни по очереди пальцы от пяти до одного.','Назови три предмета вокруг себя.']
 window.speechSynthesis?.cancel()
 show('lesson','<div class="drill">'+statusBar('Передышка','')+'<section class="cardContent"><h2>Отвлекись на миг</h2><p>'+tasks[db.session.events.length%3]+'</p></section><div class="controls" id="controls">'+mainBtn('gap','Продолжить')+'</div></div>')
}
function learn(){
 clearFeedback()
 const s=activeLesson(),item=s.queue[0],{id,d}=item,w=words[id],study=d===2
 if(sampleSession)delete item.gap
 else if(item.gap)return pauseForGap(item)
 const similar=d===0&&ambiguous(w)
 const prompt=recallLabel(w)+(similar?' ('+w.en[0]+'…)':'')
 answer=false;hint=!!item.assisted;recallMs=null
 const modern=s.edition===40
 const recognition=d===1&&!s.review&&(modern?item.pass===1:s.edition===23)&&!db.oral&&!hint&&!s.tries[id+':1']
 const done=s.events.filter(e=>e.pass===item.pass&&e.d===d).length
 const left=s.queue.filter(q=>q.pass===item.pass&&q.d===d).length
 const all=s.review||s.phase==='repair'||!modern?done+left:s.ids.length
 const counter=s.phase==='repair'?s.extra+' из 3':(done+1)+' из '+all
 const title=item.bridge?'Вспомни другое слово':recognition?'Выбери перевод':d?'Переведи на русский':'Скажи по-английски'
 show('lesson','<div class="drill">'+statusBar(item.bridge?'Разминка':phaseName(s),counter,sampleSession?'endMini':'pause')+
  (s.phase==='repair'?'':track(progressOf(s),1))+'<section class="cardContent '+(study?'study':recognition?'recognition':'recall')+'">'+
  (study?'':'<p class="prompt">'+title+'</p>')+'<div class="bigword"><span lang="'+(d?'en':'ru')+'">'+h(d?w.en:prompt)+'</span>'+(d?audio(id):'')+'</div>'+
  (!d&&targetForm(w)?'<span class="sm">'+h(targetForm(w))+'</span>':'')+'<div id="reveal"></div></section><div class="controls" id="controls"></div></div>')
 if(study){
  $('#reveal').innerHTML='<div class="translation">'+h(w.ru)+'</div>'+picture(w)
  const next=s.queue[1]?.d===2?'Дальше':'Проверить себя'
  $('#controls').innerHTML=((sampleSession||!db.log.length)&&!done&&w.baseId==null?'<p class="prompt">Послушай и повтори вслух. Представь эту сцену.</p>':'')+
   (s.daily?'<div class="pair">'+btn('known','Уже знаю','quiet')+mainBtn('next',next)+'</div>':mainBtn('next',next))
 }else if(recognition){
  if(!item.options)item.options=Model.alternatives(id,s.group||s.ids,words)
  $('#reveal').innerHTML='<div class="answers">'+item.options.map(i=>btn('answer:'+i,h(words[i].ru),'option')).join('')+'</div>'
  $('#controls').innerHTML=btn('answer:-1','Пока не знаю','link wide')
 }else{
  $('#reveal').innerHTML=hint?'<p class="sm">Ответ уже открывался</p>':btn('help',pictureHint(w)?'Вспомнить по картинке':'Показать первую букву','link')
  $('#controls').innerHTML=modern&&!hint&&!s.review&&[1,2].includes(item.pass)?
     '<div class="pair">'+btn('reveal','Сверить','quiet')+btn('recallOK','Вспомнил','primary')+'</div>':
     (hint?'<p class="prompt">Вспомни слово с подсказкой</p>':'')+mainBtn('reveal',hint?'Показать ответ':'Сверить ответ')
 }
 if(d&&db.auto)speak(id,true);else window.speechSynthesis?.cancel()
 start=performance.now();elapsed=0;paused=false
}

function choice(i){
 const item=activeLesson().queue[0],w=words[item.id]
 if(answer||!item.options||!(i===-1||item.options.includes(i)))return
 answer=true;recallMs=Math.round(elapsed+performance.now()-start)
 item.assisted=true;item.choice=true
 if(!sampleSession&&!save())return
 if(i===item.id){
  $('#reveal').innerHTML='<div class="correct">'+ic('check')+' Верно</div><h3>'+h(w.ru)+'</h3>'
  $('#controls').innerHTML=btn('correctNext','Дальше','primary wide')
  feedbackTimer=setTimeout(()=>{if(page==='lesson'&&activeLesson()?.queue[0]===item&&!document.hidden)advance(true)},800)
 }else{
  $('#reveal').innerHTML='<small>Правильный перевод</small><h3>'+h(w.ru)+'</h3>'+illustration(w)
  $('#controls').innerHTML='<p class="center">Попробуем ещё раз чуть позже</p>'+btn('no','Дальше','primary wide')
 }
}
function reveal(help){
 const {id,d}=activeLesson().queue[0],w=words[id]
 hint=hint||help
 if(recallMs===null)recallMs=Math.round(elapsed+performance.now()-start)
 activeLesson().queue[0].assisted=true;if(!sampleSession&&!save())return
 if(help){
  $('#reveal').innerHTML=pictureHint(w)?illustration(w,true):'<h3>'+h((d?w.ru:w.en)[0])+'…</h3>'
  $('#controls').innerHTML='<p class="center">Попробуй ещё раз с подсказкой</p>'+btn('reveal','Показать ответ','primary wide')
  return
 }
 answer=true
 $('#reveal').innerHTML='<div class="solution"><small>Ответ</small><div class="sayline"><h3>'+h(d?w.ru:w.en)+'</h3>'+(!d?audio(id):'')+'</div></div>'+(hint?picture(w):'')
 $('#controls').innerHTML=hint?btn('no','Дальше','primary wide'):'<p class="center">Ответ совпал?</p><div class="pair">'+btn('no',ic('again')+'Пока нет','soft')+btn('yes',ic('check')+'Верно','primary')+'</div>'
 if(!d&&db.auto)speak(id,true)
}
function pauseLesson(){
 clearFeedback()
 window.speechSynthesis?.cancel()
 if(!save())return
 const s=db.session
 if(s.edition===40){
  const canTrim=s.phase==='learn'&&s.left.length>0&&s.queue.every(q=>q.d!==2)
  const n=s.ids.length-s.left.length-s.queue.filter(q=>q.d===2).length
  const label=s.review?'Повторение · '+fmt(s.ids.length):'Посмотрели '+n+' из '+s.ids.length
  popup('<h2>Пауза</h2><p>'+label+' · '+phaseName(s).toLowerCase()+'</p><p>Продолжишь с этого места.</p>'+
    btn('resume','Продолжить','primary wide')+btn('home','На главную','soft wide')+
    (canTrim?btn('partial','Оставить в уроке '+fmt(n),'link wide')+'<small>Закончим все круги для этих слов. Остальные '+(s.daily?'оставим на другой день.':'вернутся в подборку.')+'</small>':''))
  return
 }

 const ready=s.ids.filter(id=>s.events.some(e=>e.id===id)&&!s.left.includes(id)&&!s.queue.some(x=>x.id===id))
 popup('<h2>Пауза</h2><p>Завершено '+ready.length+' из '+s.ids.length+'. Место сохранено.</p>'+btn('resume','Продолжить','primary wide')+btn('home','На главную','soft wide')+
 (ready.length&&!s.review?btn('partial','Завершить с результатом · '+ready.length,'link wide')+'<small>Только полностью пройденные слова попадут в статистику. Остальные останутся в выбранных.</small>':''))
}
function partial(){
 if(db.session.edition===40){
  const s=db.session
  if(!s.daily&&new Set([...s.left,...db.picked]).size>100)return note('В подборке нет места. Сохрани урок на паузе.')
  const rest=Model.finishSelection(s)
  if(!rest.length)return
  if(!s.daily)db.picked=[...new Set([...rest,...db.picked])]
  modal.close();if(save())learn()
  return
 }
 const s=db.session,ids=s.ids.filter(id=>!s.left.includes(id)&&!s.queue.some(q=>q.id===id)&&s.events.some(x=>x.id===id))
 if(!ids.length||s.review)return
 const rest=s.ids.filter(id=>!ids.includes(id))
 if(new Set([...rest,...db.picked]).size>100){note('В подборке нет места для остатка. Можно сохранить занятие на паузе.');return}
 db.picked=[...new Set([...rest,...db.picked])]
 s.ids=ids;s.events=s.events.filter(e=>ids.includes(e.id))
 modal.close();summary(s)
}
function advance(ok){
 clearFeedback()
 const s=activeLesson(),ms=Math.max(0,Math.round(elapsed+performance.now()-start))
 const item=s.queue[0]
 Model.act(s,ok,ms,hint)
 const ev=s.events[s.events.length-1]
 if(ev.d===2){const w=words[ev.id],j=Lab.groups.findIndex(g=>g.includes(w.en));if(j>=0){ev.lab=j;ev.paint=preferredArt(w)}}
 if(item.choice)ev.mode='choice'
 if(recallMs!==null)ev.recallMs=recallMs
 if(ev.d===0&&ambiguous(words[ev.id]))ev.initialShown=true
 if(ev.d!==2&&previewed(ev.id))ev.previewed=true
 if(s.queue.length){if(sampleSession||save())learn();return}
 if(sampleSession)return sampleResult()
 summary(s)
}
function bar(label,a,n,warm=false){
 return '<div><div class="split"><span>'+label+'</span><b>'+a+' из '+n+'</b></div>'+track(a,n,warm)+'</div>'
}
function scoreLine(title,events,warm=false){
 const eligible=events.filter(e=>!e.initialShown&&!e.previewed)
 return eligible.length?bar(title,eligible.filter(e=>e.ok&&!e.hint).length,eligible.length,warm):''
}
function nextStep(s){
 const back=btn('home','На главную','primary wide')
 if(!s.daily)return back
 const p=planToday()
 if(p.kind==='done')return back
 const text=p.kind==='review'?'Повторить ещё · '+p.ids.length:'Учить '+newWords(p.ids.length)
 return mainBtn('daily',text)+btn('home','На главную','link wide')
}
function result40(s){
 const results=s.ids.map(id=>[Model.measured(s,id,0),Model.measured(s,id,1)])
 const en=results.map(pair=>pair[0]).filter(Boolean)
 const ru=results.map(pair=>pair[1]).filter(Boolean)
 const excluded=results.filter(pair=>pair.some(e=>e?.previewed)).length
 const hidden=en.filter(e=>e.initialShown&&!e.previewed).length
 const pairs=results.filter(pair=>pair.every(e=>e&&!e.initialShown&&!e.previewed)).map(pair=>({ok:pair.every(e=>e.ok&&!e.hint)}))
 const missed=Model.wrong(s,s.review?1:3)
 const remaining=s.remaining||[]
 const next=Math.min(...s.ids.map(i=>db.cards[i].due))
 const early=s.events.filter(e=>e.pass===1&&e.d===0)
 const heading=s.review?'Повторение пройдено':missed.length||excluded||hidden?'Урок завершён':'Отлично!'
 const wordsLine=ids=>ids.map(i=>h(words[i].en)).join(', ')
 const details='<details class="resultDetails"><summary>Как прошёл урок · '+duration(s.events)+'</summary>'+
    scoreLine('В обе стороны',pairs)+(!s.review?scoreLine('Первый круг на английский',early):'')+
    (missed.length?'<p>Повторили ещё раз · '+wordsLine(missed)+'. Исправления не меняют результат проверки.</p>':'')+'</details>'
 show('done','<div class="drill">'+statusBar('Итоги',fmt(s.ids.length),'home')+
  '<div class="cardContent"><img class="celebrate" src="fox.svg" alt=""><h1>'+heading+'</h1><p class="muted">'+(s.review?'С первой попытки':'В финале без подсказок')+'</p>'+
  '<div class="scores">'+scoreLine('На английский',en)+scoreLine('На русский',ru,true)+'</div>'+
  (excluded?'<p class="sm">Открывали в словаре · '+excluded+'. Проверим завтра.</p>':'')+
  (hidden?'<p class="sm">С первой буквой · '+hidden+'. Отдельно от самостоятельных ответов.</p>':'')+
  (remaining.length?'<p>Ещё потренируем · '+wordsLine(remaining)+'</p>':missed.length?'<p class="sm">Все ошибки исправлены.</p>':'')+
  '<p class="muted">Следующее повторение — '+date(next)+'.</p>'+details+'</div><div class="controls">'+nextStep(s)+
  '<div class="pair">'+btn('spell','Диктант','link')+btn('stats','Мой прогресс','link')+'</div></div></div>')
}

function summary(s){
 Model.finish(db,s);if(!save())return
 if(s.edition===40)return result40(s)
 const missed=s.ids.filter(i=>!db.cards[i].pass)
 const first=independent(s)
 const record=Math.max(0,...db.log.slice(0,-1).map(l=>independent(l).filter(e=>e.ok).length))
 const score=first.filter(e=>e.ok).length
 const next=Math.min(...s.ids.map(i=>db.cards[i].due))
 const line=(t,events)=>events.length?'<div class="scoreline"><span>'+t+'</span><b>'+events.filter(e=>e.ok).length+' из '+events.length+'</b></div>':''
 const ru=s.ids.map(id=>s.events.find(e=>e.id===id&&e.d===1)).filter(Boolean)
 const stats=line('Назвал по-английски',first)+line('С первой буквой',s.events.filter(e=>e.initialShown&&s.events.find(q=>q.id===e.id&&q.d===0)===e))+line('Выбрал перевод',ru.filter(x=>x.mode==='choice'))+line('Назвал по-русски',ru.filter(x=>x.mode!=='choice'))
 show('done',head('Итоги')+'<section class="summary"><h2>'+(score>record&&record?'Новый рекорд!':'Готово!')+'</h2><p>'+fmt(s.ids.length)+' · '+duration(s.events)+'</p></section><section class="box"><h2>С первой попытки</h2>'+stats+'<p>Ближайшее повторение — '+date(next)+'</p>'+(missed.length?'<details><summary>Ещё потренируем · '+missed.length+'</summary>'+missed.map(i=>h(words[i].en)).join(', ')+'</details>':'')+'</section>'+btn('home','На главную','primary wide')+btn('spell','Диктант по этому набору','soft wide')+btn('stats','Мой прогресс','link wide'))
}
function independent(l){
 const seen=new Set()
 return l.events.filter(e=>{
  if(e.d!==0||seen.has(e.id))return false
  seen.add(e.id);return !e.initialShown&&!e.previewed
 })
}
function spellStart(selected){
 const last=db.log[db.log.length-1]
 const ids=selected||[...new Set((last?.events||[]).map(x=>x.id))]
 if(!ids.length)return note('Выбери слова для диктанта в словаре')
 if(db.dictation?.ids.length)return showDictationChoice(ids)
 db.dictation={ids:Model.mix(ids).slice(0,100),index:0,missed:[]}
 if(save())spell()
}
function showDictationChoice(ids){
 popup('<h2>Диктант на паузе</h2><p>Готово '+db.dictation.index+' из '+db.dictation.ids.length+'.</p>'+btn('continueSpell','Продолжить','primary wide')+btn('replaceSpell','Начать новый диктант','soft wide'))
 const b=modal.querySelector?.('[data-a="replaceSpell"]')
 if(b)b.onclick=()=>{if(confirm('Завершить прошлый диктант и начать новый?')){delete db.dictation;modal.close();spellStart(ids)}}
}
function spell(){
 modal.close()
 const t=db.dictation
 if(!t)return home()
 const {ids,index,missed}=t
 if(index===ids.length){
  spellErrors=missed.slice()
  delete db.dictation
  if(!save())return
  show('done','<div class="drill">'+statusBar('Итоги',fmt(ids.length),'home')+
    '<div class="cardContent"><img src="fox.svg" class="celebrate" alt=""><h1>Диктант завершён</h1><div class="scores">'+bar('Написано верно',ids.length-missed.length,ids.length)+'</div>'+
    (missed.length?'<p class="muted">'+missed.map(i=>h(words[i].en)).join(' · ')+'</p>':'')+'</div><div class="controls">'+
    (missed.length?mainBtn('retrySpell','Повторить ошибки · '+missed.length)+btn('home','На главную','link wide'):mainBtn('home','На главную'))+'</div></div>')
  return
 }
 const w=words[ids[index]]
 const same=ambiguous(w)
 show('spell',statusBar('Диктант',(index+1)+' из '+ids.length,'home')+track(index,ids.length)+'<section class="face center"><h2>'+h(recallLabel(w))+'</h2>'+btn('say:'+w.i,ic('sound')+'Послушать','soft listen')+'<p>Напиши по-английски'+(targetForm(w)?' · '+targetForm(w):'')+(same?' · первая буква '+h(w.en[0]):'')+'</p><form id="typing"><input id="entry" type="text" lang="en" aria-label="Напиши по-английски" placeholder="Слово или фраза" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button class="primary wide">Проверить</button></form><div id="result"></div></section>')
 if(db.auto)speak(w.i,true)
 $('#typing').onsubmit=e=>{
  e.preventDefault()
  const v=$('#entry').value.trim().replace(/[.!?]+$/,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ')
  if(!v||$('#typing').hidden)return
  const ok=(['March','march','IT','it'].includes(w.en)?v===w.en:matchesHead(w,v,true))
  if(!ok)t.missed.push(w.i)
  t.index++
  if(!db.writing)db.writing=[]
  db.writing.push({day:day(),id:w.i,ok})
  if(!save())return
  $('#typing').hidden=true
  const rootOnly=!ok&&w.baseId!==undefined&&w.en.includes(' ')&&matchesHead(words[w.baseId],v,true)
  $('#result').innerHTML='<h3>'+(ok?'Верно!':rootOnly?'Слово верное! Здесь нужна фраза целиком.':'Сравни написание')+'</h3>'+(ok?'':'<p>'+h(v)+'</p>')+'<h2 lang="en">'+h(w.en)+'</h2>'+btn('spellNext',t.index===ids.length?'Результат':'Дальше','primary wide')
  if(db.auto&&!ok)speak(w.i,true)
 }
 $('#entry').focus()
}
let spellErrors=[]
function options(arr,v,t){return '<option value="">'+t+'</option>'+[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru')).map(x=>'<option '+(x===v?'selected':'')+'>'+h(x)+'</option>').join('')}
function matchesHead(w,text,spelling=false){
 const value=norm(text)
 return norm(w.en)===value||(spelling?w.variants:w.lookups)?.some(a=>norm(a)===value)||false
}
const warmup=['bowl','mug','fox','tree','apple','frog','book','cake','dog','under','a bowl of','red','key','meat','smile']
let routeFilter=[]
const activeFilters=()=>[grade&&grade+' класс',theme,book,statusFilter,
 routeFilter.length===1?Journey.routes[routeFilter[0]]:routeFilter.length?'Подборки · '+routeFilter.length:'']
const hasFilters=()=>activeFilters().some(Boolean)
function dictionary(){
 if(statusFilter==='Выбрано'&&!db.picked.length)statusFilter=''
 const active=activeFilters(),count=active.filter(Boolean).length
 const chips=active.map((name,i)=>name?btn('removeFilter:'+i,'<span>'+h(name)+'</span>'+ic('x',16),'filterTag','Убрать фильтр '+h(name)):'').join('')
 show('book','<div class="booktop"><div class="top"><h1>Словарь</h1>'+
  btn('filters',ic('filters',19)+'Фильтры'+(count?' · '+count:''),'filterToggle '+(count?'primary':'tint'))+
  '</div><div class="find">'+ic('search',21)+'<input id="q" type="search" aria-label="Поиск по словарю" placeholder="Слово или перевод" autocomplete="off" value="'+h(query)+'">'+
  ib('clearQuery','close','Очистить поиск','',18)+'</div><div class="quick"></div>'+
  (count?'<div class="activeFilters">'+chips+(count>1?btn('resetFilters','Сбросить','link'):'')+'</div>':'')+
  '</div><div id="results" class="page wordlist"></div><div id="pick" class="tray" hidden></div>')
 const input=$('#q')
 input.onpaste=e=>{
  const text=e.clipboardData?.getData('text/plain')?.trim()
  if(!text||!/[;,\n]/.test(text)||words.some(w=>matchesHead(w,text)))return
  e.preventDefault()
  paste(text,true)
 }
 input.oninput=e=>{query=e.target.value;limit=40;results()}
 results()
}
const queryText=()=>norm(query).replace(/[.!?]+$/,'').replace(/\s+/g,' ')
function matching({g=grade,t=theme,b=book,status=statusFilter,routes=routeFilter}={}){
 const q=queryText()
 const check={
  'Мои слова':w=>w.custom,'Новые':w=>fresh(w.i),'Выбрано':w=>db.picked.includes(w.i),
  'Уже знаю':w=>db.known.includes(w.i),'В работе':w=>db.cards[w.i],'На повторение':w=>db.cards[w.i]?.due<=day()
 }[status]
 return words.filter(w=>(!g||w.grade==g||w.books.some(x=>x.startsWith('Spotlight '+g+' ')))&&
  (!t||w.theme===t)&&(!b||w.books.includes(b))&&(!check||check(w))&&
  (!routes.length||routes.includes(w.route))&&(!q||norm([w.en,w.ru,w.cue,...(w.lookups||[])].join(' ')).includes(q)))
}
let filterGrade=''
const selectedFilters=()=>({g:filterGrade,t:$('#theme').value,b:$('#book').value,status:$('#statusFilter').value})
function filterBooks(){
 const list=words.flatMap(w=>w.books).filter(x=>!filterGrade||x.startsWith('Spotlight '+filterGrade+' '))
 const field=$('#book'),before=field.value
 field.innerHTML=options(list,list.includes(before)?before:'','Все разделы')
}
function filterCount(){
 const count=matching(selectedFilters()).length
 const b=modal.querySelector?.('[data-a="apply"]')
 if(b){
  b.disabled=!count
  b.textContent=count?'Показать '+fmt(count):'Ничего не найдено'
  $('#filterHelp').hidden=!!count
 }
}
function selectGrade(g){
 filterGrade=g
 modal.querySelectorAll?.('#grade button').forEach(b=>b.setAttribute('aria-pressed',String(b.value===g)))
 filterBooks()
 filterCount()
}
function filters(){
 filterGrade=grade
 const field=(id,label,arr,v,t)=>'<label class="labels">'+label+'<span class="select"><select id="'+id+'">'+options(arr,v,t)+'</select>'+ic('down')+'</span></label>'
 const statuses=['Новые','В работе','На повторение','Уже знаю',...(db.picked.length?['Выбрано']:[]),...(db.custom?.length?['Мои слова']:[])]
 const route=activeFilters()[4]
 popup('<h2>Фильтры</h2>'+
  (query||route?'<p class="sm">Ищем в '+[query?'«'+h(query)+'»':'',h(route)].filter(Boolean).join(' · ')+'</p>':'')+
  '<div class="filterFields">'+field('theme','Тема',topicNames(),theme,'Все темы')+
  field('statusFilter','Какие слова',statuses,statusFilter,'Все слова')+
  '<div><b>Класс</b><div class="grades" role="group" id="grade" aria-label="Класс">'+['','2','3','4'].map(x=>
   btn('grade:'+x,x||'Все','','',false,'value="'+x+'" aria-pressed="'+(x===grade)+'"')).join('')+'</div></div>'+
  field('book','Spotlight',words.flatMap(w=>w.books),book,'Все разделы')+'</div>'+
  '<small id="filterHelp" hidden>Измени условия или сбрось фильтры.</small>'+
  mainBtn('apply','Показать слова')+btn('resetFilters','Сбросить фильтры','link wide'))
 for(const id of ['#theme','#book','#statusFilter'])$(id).onchange=filterCount
 filterBooks()
 filterCount()
}
const currentWord=i=>db.session?.ids.includes(i)||db.dictation?.ids.includes(i)
const previewed=i=>db.preview?.day===day()&&db.preview.ids.includes(i)
const waiting=i=>db.cards[i]?.due<=day()&&!previewed(i)
function openWord(i,reveal=false){
 if(currentWord(i)){
  popup('<h2>Слово в задании</h2><p>Проверь себя, а потом открой карточку.</p>'+
   (db.session?.ids.includes(i)?mainBtn('resume','Продолжить урок'):mainBtn('continueSpell','Продолжить диктант')))
  return
 }
 if(waiting(i)){
  if(!reveal){
   const ids=planToday().ids
   popup('<h2>Пора повторить</h2><p>Если посмотреть ответ сейчас, сегодняшняя проверка этого слова не попадёт в результат. Повторим его завтра.</p>'+
    (ids.includes(i)&&!db.session?mainBtn('daily','Проверить себя'):mainBtn('checkWord:'+i,'Проверить себя'))+
    btn('preview:'+i,'Посмотреть ответ','link'))
   return
  }
  if(db.preview?.day!==day())db.preview={day:day(),ids:[]}
  db.preview.ids.push(i)
  if(!save())return
  results(true)
 }
 detail(i)
}
function toggleWord(i){
 if(db.picked.includes(i))db.picked=db.picked.filter(x=>x!==i)
 else if(db.picked.length<100)db.picked.push(i)
 else return note('В наборе уже 100 слов')
 if(!save())return
 if(page!=='book'||!db.picked.length&&statusFilter==='Выбрано')dictionary()
 else results(true)
}
let filtered=[]
function results(stay=false){
 if(page!=='book')return
 const q=queryText()
 const browse=!q&&!hasFilters()
 filtered=matching().sort((a,b)=>Number(matchesHead(b,q))-Number(matchesHead(a,q))||Number(b.en===query.trim())-Number(a.en===query.trim())||Number(norm(b.ru)===q)-Number(norm(a.ru)===q)||Number(norm(b.en).startsWith(q))-Number(norm(a.en).startsWith(q))||Number(!!a.custom)-Number(!!b.custom)||a.en.localeCompare(b.en))
 if(browse){
  const rank=w=>warmup.includes(w.en)?warmup.indexOf(w.en):warmup.length
  filtered.sort((a,b)=>rank(a)-rank(b))
 }
 if(statusFilter==='Выбрано'&&!q)filtered.sort((a,b)=>db.picked.indexOf(a.i)-db.picked.indexOf(b.i))
 const list=$('#results'),prev=list.scrollTop,selected=new Set(db.picked),draft=db.draft?.ids.length
 $('.find .icon').hidden=!query
 $('.quick').innerHTML=browse?'<div class="tools">'+
  btn('journey',ic('stack')+'<span>Подборки</span>')+
  btn(draft?'draft':'choose',ic('list')+'<span>'+(draft?'Продолжить подбор':'Собрать урок')+'</span>')+'</div>':''
 const count=Math.min(100-selected.size,filtered.filter(w=>!selected.has(w.i)).length)
 const group=filtered.length<2||!count?'':btn('select',filtered.length===2&&count===2?'Выбрать оба':count===100?'Первые 100':'Выбрать '+count,'link')
 const header=browse?'':'<div class="found split"><span>Найдено '+filtered.length+'</span>'+group+'</div>'
 list.innerHTML=header+filtered.slice(0,limit).map(w=>{
  const active=currentWord(w.i),due=waiting(w.i),picked=selected.has(w.i)
  const art=active||due?'<div class="ownPic">'+ic('clock')+'</div>':illustration(w)||'<div class="ownPic">'+ic('book')+'</div>'
  const body=art+'<span><strong lang="en">'+h(w.en)+'</strong><small>'+(active?'Сейчас в задании':due?'Пора повторить':h(w.ru))+'</small></span>'
  return '<div class="wordrow">'+btn('detail:'+w.i,body,'entry')+
   ib('pick:'+w.i,picked?'ok':'plus',(picked?'Убрать ':'Добавить ')+h(w.en),picked?'picked':'',21)+'</div>'
 }).join('')+(filtered.length>limit?btn('more','Показать ещё','link full'):'')+
 (!filtered.length?'<div class="empty"><h2>Слово не найдено</h2>'+(hasFilters()?btn('resetFilters','Сбросить фильтры','quiet'):btn('pasteFrom','Добавить своё слово','quiet'))+'</div>':'')
 list.scrollTop=stay?prev:0
 const tray=$('#pick')
 tray.hidden=!selected.size
 tray.innerHTML=!selected.size?'':ib('unpick','close','Снять выбор')+btn('pickedSpell','Диктант','quiet')+mainBtn('picked','Учить · '+selected.size)
}

function paste(text='',match=false){
 popup('<h2>'+(match||!text?'Слова из списка':'Своё слово')+'</h2><p>Впиши слово или вставь до 100 слов через запятую или с новой строки.</p><textarea id="list" aria-label="Список слов" placeholder="mug, cat, good morning"></textarea><div id="match" role="status"></div>'+btn('parse','Найти слова','primary wide'))
 $('#list').value=text
 if(text)parse()
 $('#list').oninput=()=>{$('#match').innerHTML='';const parseButton=modal.querySelector?.('[data-a="parse"]');if(parseButton)parseButton.hidden=false}
}
const validText=(t,len)=>typeof t==='string'&&!!t.trim()&&t.length<=len&&!/[<>\x00-\x1f]/.test(t)
const personalWord=w=>w&&validText(w.en,80)&&/[a-z]/i.test(w.en)&&validText(w.ru,120)&&(!w.tip||validText(w.tip,180))
function parse(){
 const raw=$('#list').value.replace(/(^|[,;\n])([ \t]*(?:\d+[.)][ \t]*)?)fine,[ \t]*thanks(?=[.!? \t]*(?:$|[,;\n]))/gi,'$1$2fine thanks').replace(/[’‘]/g,"'").split(/[,;\n]+/).map(x=>x.trim().replace(/^\s*(?:\d+[.)]|[-•])\s*/,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ')).filter(Boolean)
 const unknown=[],ids=[],used=new Set(),parts=[]
 for(const line of raw){
  const [t,meaning]=line.split(/\s+[—–-]\s+|\s*[:=]\s*/,2).map(v=>v.trim())
  if(!t)continue
  const choices=words.filter(w=>matchesHead(w,t))
  const found=choices.find(w=>w.en===t&&!w.custom)||choices.find(w=>!w.custom)||choices[0]
  const k=found?'id'+found.i:'new'+norm(t)
  if(used.has(k))continue
  used.add(k)
  if(found){ids.push(found.i);parts.push({id:found.i})}
  else{parts.push({index:unknown.length});unknown.push({en:t,ru:meaning||''})}
 }
 if(!parts.length||parts.length>100||unknown.some(w=>!validText(w.en,80)||!/[a-z]/i.test(w.en))){
  $('#match').innerHTML='<p>Проверь список. Нужны английские слова или фразы, до 100 за раз.</p>';return
 }
 const form=unknown.map((w,i)=>'<div class="personal"><b lang="en">'+h(w.en)+'</b><input id="ru'+i+'" aria-label="Перевод '+h(w.en)+'" placeholder="Перевод" maxlength="120" value="'+h(w.ru)+'"><input id="tip'+i+'" aria-label="Подсказка '+h(w.en)+'" placeholder="Своя ассоциация, если хочешь" maxlength="180"></div>').join('')
 $('#match').innerHTML='<p>Нашлось '+ids.length+' из '+parts.length+'.</p>'+(unknown.length?'<p>Для новых слов впиши перевод. Пустые строки пропустим.</p>'+form:'')+btn('pickedList','Посмотреть подборку','primary wide')+'<p id="listError"></p>'
 const parseButton=modal.querySelector?.('[data-a="parse"]')
 if(parseButton)parseButton.hidden=true
 $('#match button').onclick=()=>{
  const fresh=[],chosenIds=[]
  for(const p of parts){
   if(p.id!==undefined){chosenIds.push(p.id);continue}
   const w={en:unknown[p.index].en,ru:$('#ru'+p.index).value.trim(),tip:$('#tip'+p.index).value.trim()}
   if(!w.ru)continue
   if(!personalWord(w)){$('#listError').textContent='Проверь перевод слова '+w.en;return}
   chosenIds.push(words.length+fresh.length);fresh.push(w)
  }
  if(!chosenIds.length){$('#listError').textContent='Добавь хотя бы один перевод.';return}
  if(db.picked.some(i=>!chosenIds.includes(i))&&!confirm('Заменить текущую подборку? Слова и результаты останутся в словаре.'))return
  db.custom=[...(db.custom||[]),...fresh];db.picked=chosenIds
  syncWords()
  if(!save())return
  clearFilters();statusFilter='Выбрано';modal.close();dictionary()
 }
 $('#match').scrollIntoView?.({block:'nearest'})
}
function clearFilters(){routeFilter=[];theme=grade=book=statusFilter=query='';limit=40}
function detail(i){
 let w=words[i],r=db.cards[i],all=db.log.flatMap(l=>l.events.filter(x=>x.id===i))
 popup('<h2>'+(w.baseId!=null&&w.en.includes(' ')?'Выражение':'Карточка')+'</h2><div class="center stack"><div class="bigword"><span lang="en">'+h(w.en)+'</span>'+audio(i)+'</div><div class="translation">'+h(w.ru)+'</div>'+picture(w)+(w.variants?.length?'<p>Ещё можно написать <b lang="en">'+h(w.variants.join(', '))+'</b></p>':'')+(w.context?'<p>'+h(w.context)+'</p>':'')+(r?'<p>Ответов '+all.filter(x=>x.d!==2).length+' · ошибок '+all.filter(x=>!x.ok).length+' · подсказок '+all.filter(x=>x.hint).length+'</p><p>Повторить '+date(r.due)+'</p>':'')+(db.known.includes(i)?btn('unknown:'+i,'Вернуть в новые','link'):'')+relatedCards(w)+'</div>'+
  mainBtn('toggleDetail:'+i,db.picked.includes(i)?'Убрать из набора':'В набор')+btn('one:'+i,'Потренироваться','quiet')+
  '<details><summary>О слове</summary><p>'+h(w.books.join(' • ')||(w.custom?'Мои слова':w.theme+' · '+w.grade+' класс (ориентир)'))+'</p></details>')
}
const date=t=>new Date(t*86400000).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'})
const duration=e=>{let s=Math.round(e.reduce((a,x)=>a+x.ms,0)/1000);return Math.floor(s/60)+' мин '+s%60+' с'}
const pct=events=>events.length?Math.round(events.filter(x=>x.ok).length*100/events.length)+'%':'—'
function metrics(){
 const cards=Object.values(db.cards)
 const metric=(n,t)=>'<div><strong>'+n+'</strong><small>'+t+'</small></div>'
 return '<section class="metrics">'+metric(cards.length,'в работе')+metric(cards.filter(c=>c.step>=3).length,'закреплено')+metric(due().length,'повторить')+'</section>'
}
const firstRecall=delay=>Model.firstRecall(db,delay)
// Day 0 first try and end-of-lesson recall are different observations.
// Link delayed scores to the actual newcomers, even after another set or a dictation.
function setDetails(l){
 const ids=l.added
 const pool=new Set(ids)
 const picked=ev=>ev.filter(e=>pool.has(e.id))
 const en=picked(l.events).filter(e=>e.d===0&&e.pass===3)
 const row=(name,a)=>{
  const checked=a.filter(e=>!e.initialShown&&!e.previewed)
  const n=checked.filter(e=>e.ok&&!e.hint).length
  return '<div class="scoreline"><span>'+name+'</span><b>'+(checked.length?n+' из '+checked.length:'—')+'</b></div>'+
   (checked.length!==ids.length?'<small>Проверено '+checked.length+' из '+ids.length+'</small>':'')
 }
 const next=d=>day()<l.day+d?'<div class="scoreline"><span>'+date(l.day+d)+'</span><small>Впереди</small></div>':row(date(l.day+d),picked(firstRecall(d)))
 const week=picked(firstRecall(7))
 const elapsed=l.events.reduce((sum,e)=>sum+e.ms,0)
 const speed=week.length===ids.length&&elapsed>=60000&&l.events.filter(e=>e.d===2).length===ids.length?
   '<p>Через неделю · '+Math.round(week.filter(e=>e.ok).length*3600000/elapsed)+' слов на час первого занятия.</p>':''
 return '<section class="box"><h2>Мой набор · '+date(l.day)+'</h2><p>'+fmt(ids.length)+' впервые в уроке. Сколько получилось назвать по-английски?</p>'+
  row('Финал',en)+next(1)+next(7)+next(30)+speed+
  '<details><summary>Слова набора</summary><p>'+ids.map(id=>waiting(id)||currentWord(id)?'•••':h(words[id].en)).join(', ')+'</p></details></section>'
}
function courseProgress(){
 const total=catalogue.length
 const studied=catalogue.filter(w=>db.cards[w.i]).length
 const known=new Set(db.known.filter(i=>i<total&&!db.cards[i])).size
 const left=total-studied-known
 const next=Object.values(db.cards).reduce((min,c)=>Math.min(c.due,min),Infinity)
 const text=next===Infinity?'':next<=day()?'Есть слова на повторение.':'Ближайшее повторение — '+date(next)+'.'
 return '<section class="box course"><h2>Словарь · '+fmt(total)+'</h2>'+
  '<p>В работе · '+studied+'<br>Уже знаю · '+known+'</p>'+
  '<progress aria-label="Слов встретилось" value="'+(studied+known)+'" max="'+total+'"></progress>'+
  '<p>Осталось открыть · '+left+'</p><small>'+text+'</small>'+
  '<details><summary>Как меняется план</summary><p>Знакомые слова считаем отдельно. Свои слова тоже входят в результаты уроков.</p>'+
  '<p>Начинаем с 10 новых слов. Чтобы взять больше, нужно пройти два полных набора подряд. В каждом назови по-английски без помощи хотя бы 95% слов в финале и 80% на следующий день. Чтобы перейти к 25 словам и дальше, вспомни ещё и через неделю хотя бы 70% слов из набора текущего размера.</p>'+
  '<p>Если ошибок много, новых слов будет меньше. Сначала идёт повторение. Ориентир на день — '+(db.minutes||20)+' мин. Его можно изменить в настройках. Таймера нет.</p></details></section>'
}
const svgStart=(w,y,desc)=>'<svg role="img" aria-label="'+h(desc)+'" viewBox="0 0 '+w+' '+y+'" class="svgchart">'
const svtext=(x,y,t,anch='middle',z=13,b=false,c='#465e57')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anch+'" font-size="'+z+'" font-weight="'+(b?700:400)+'" fill="'+c+'">'+h(t)+'</text>'
// The vocabulary ring counts only course cards. Reconstruct the trend from
// finished lessons in a separate object so earlier backups need no migration.
const mastered=cards=>catalogue.reduce((n,w)=>n+Number(cards[w.i]?.step>=3),0)
function growthSeries(){
 const now=day(),history={cards:{},log:[]},daily=new Map()
 let total=0
 for(const l of db.log){
  const ids=[...new Set(l.events.filter(e=>!e.bridge).map(e=>e.id))]
  const count=()=>ids.filter(i=>i<catalogue.length&&history.cards[i]?.step>=3).length
  total-=count()
  Model.finish(history,{...l,ids},l.day)
  total+=count()
  daily.set(l.day,total)
 }
 // Imported profiles can have incomplete history. Never invent earlier totals.
 if(total!==mastered(db.cards)||Object.keys(history.cards).length!==Object.keys(db.cards).length)return []
 let value=0
 for(const [t,n] of daily)if(t<now-29)value=n
 return Array.from({length:30},(_,k)=>value=daily.get(now-29+k)??value)
}
function spark(values,big=false){
 if(!values.length)return ''
 const min=Math.max(0,Math.min(...values)-1),max=Math.max(min+1,...values)
 const x=k=>big?42+252*k/29:2+k*146/29
 const y=v=>big?158-(v-min)*132/(max-min):34-(v-min)*31/(max-min)
 const pts=values.map((v,k)=>x(k).toFixed(2)+','+y(v).toFixed(2)).join(' ')
 if(!big)return '<svg class="spark" viewBox="0 0 152 39" preserveAspectRatio="none" aria-hidden="true"><polygon points="2,38 '+pts+' 148,38" fill="#b7e5cd"/><polyline points="'+pts+'" fill="none" stroke="#086655" stroke-width="2.8" stroke-linejoin="round"/></svg>'
 let graph=svgStart(320,196,'Закреплено за 30 дней. В начале '+values[0]+', сейчас '+values[29]+'.')
 for(const n of new Set([min,Math.round((min+max)/2),max]))graph+='<path d="M39 '+y(n)+'H306" stroke="#d4dfd9"/>'+svtext(34,y(n)+4,n,'end',12)
 graph+='<polyline points="'+pts+'" fill="none" stroke="#086655" stroke-width="2.7" stroke-linejoin="round"/>'
 for(const k of [0,10,20,29])graph+='<circle cx="'+x(k)+'" cy="'+y(values[k])+'" r="3.5" fill="#076652"/>'+svtext(x(k),183,date(day()-29+k),'middle',11)
 return graph+'</svg>'
}
function overview(){
 const n=mastered(db.cards),total=catalogue.length,values=growthSeries(),gain=values.length?n-values[22]:0
 const trend=values.length?(gain>0?'+':'')+gain+' за неделю':''
 const ring='<div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="49" stroke-width="12" stroke="#c3e2d2" fill="none"/>'+
  (n?'<circle cx="60" cy="60" r="49" stroke-width="12" pathLength="'+total+'" stroke-dasharray="'+n+' '+total+'" transform="rotate(-90 60 60)" stroke="#066a55" stroke-linecap="round" fill="none"/>':'')+
  '</svg><b>'+Math.round(n*100/total)+'%</b></div>'
 return btn('growth',ring+'<span class="growth"><b>Закреплено</b><strong>'+n+' <span>из '+total.toLocaleString('ru')+'</span></strong>'+spark(values)+'<small>'+trend+'</small></span>','chartCard overview','Закреплено '+n+' из '+total+'. '+trend+'. Подробнее')
}
const periods=[0,1,7,30],directions=['На английский','На русский']
let rateMode='bars',selectedSet=null
function cohorts(){return db.log.filter(l=>!l.review&&l.edition===40&&l.added?.length).reverse()}
function currentSet(){
 const sets=cohorts()
 return sets.includes(selectedSet)?selectedSet:sets[0]
}
// Compare the final test with the first independent check on each exact day.
// A skipped day or a direction which was not due is missing, never a zero.
function retention(l){
 const ids=new Set(l.added)
 return periods.map((d,k)=>{
  const data=[0,1].map(dir=>{
   const events=d?Model.firstRecall(db,d,dir):l.events.filter(e=>e.pass===3&&e.d===dir&&!e.previewed&&!e.initialShown)
   const tested=events.filter(e=>ids.has(e.id))
   return {n:tested.length,right:tested.filter(e=>e.ok&&!e.hint).length}
  })
  return {caption:['Сразу','1 день','7 дней','30 дней'][k],data}
 })
}
function memoryChart(l){
 const timeline=retention(l),total=l.added.length,sizes=rateMode==='bars'
 let chart='<svg role="group" aria-label="Результаты четырёх проверок" viewBox="0 0 306 175" class="svgchart">'
 const x=(k,d)=>38+76*k+(d?1:-1)*(timeline[k].data.some(v=>v.n&&v.n!==total)?17:12),y=v=>150-v.right*124/Math.max(1,v.n)
 for(const line of [26,88,150])chart+='<path d="M5 '+line+'H301" stroke="#e1eae4" stroke-dasharray="'+(line===150?'0':'3 3')+'"/>'
 const colors=['#086655','#e98e44']
 if(!sizes)for(let k=1;k<4;k++)for(const d of [0,1]){
  const a=timeline[k-1].data[d],b=timeline[k].data[d]
  if(a.n&&b.n)chart+='<line x1="'+x(k-1,d)+'" y1="'+y(a)+'" x2="'+x(k,d)+'" y2="'+y(b)+'" stroke="'+colors[d]+'" stroke-width="2.5"/>'
 }
 timeline.forEach(({caption,data},k)=>{
  const cx=38+76*k
  const label=caption+'. '+data.map((v,d)=>directions[d]+' '+(v.n?v.right+' из '+v.n:'нет проверки')).join('. ')
  chart+='<g role="button" class="hitarea" tabindex="0" data-a="point:'+k+'" aria-label="'+label+'">'
  if(!data.some(v=>v.n))chart+=svtext(cx,138,'—')
  else data.forEach((v,d)=>{
   const xx=x(k,d),yy=y(v)
   if(!v.n){chart+=svtext(xx,138,'—');return}
   if(sizes){
    if(v.right)chart+='<rect x="'+(xx-10)+'" y="'+yy+'" width="20" height="'+(150-yy)+'" rx="4" fill="'+colors[d]+'"/>'
   }else chart+='<circle cx="'+xx+'" cy="'+yy+'" r="4.8" fill="'+colors[d]+'" stroke="white" stroke-width="1.5"/>'
   const partial=v.n!==total
   chart+=svtext(xx,yy-8,partial?v.right+'/'+v.n:v.right,'middle',partial?10:13,true,d?'#8c410e':'#05624e')
  })
  chart+=svtext(cx,170,caption,'middle',13)+'<rect x="'+(cx-35)+'" y="0" width="70" height="174" rx="9"/></g>'
 })
 const toggles='<div class="switch">'+btn('bars',ic('bars',19),sizes?'on':'','Столбцы',false,'aria-pressed="'+sizes+'"')+btn('lines',ic('line',20),!sizes?'on':'','Линии',false,'aria-pressed="'+!sizes+'"')+'</div>'
 const subtitle='Набор · '+fmt(total)+' · '+date(l.day)
 const select=cohorts().length>1?btn('sets',subtitle+ic('down',16),'link setChoice','Выбрать набор. '+subtitle):'<p class="sm">'+subtitle+'</p>'
 return '<section class="chartCard memory"><div class="split chartTitle"><div><h2>Сколько помню</h2>'+select+'</div>'+toggles+'</div><div class="legend"><span><i class="dot"></i>На английский</span><span><i class="dot orange"></i>На русский</span></div><div class="columns">'+chart+'</svg></div></section>'
}
function pickSet(){
 popup('<h2>Выбери набор</h2>'+cohorts().map((l,k)=>btn('set:'+k,'<span>'+date(l.day)+' · '+fmt(l.added.length)+'<small>'+l.added.slice(0,3).map(i=>waiting(i)||currentWord(i)?'•••':h(words[i].en)).join(', ')+(l.added.length>3?'…':'')+'</small></span>'+(l===currentSet()?ic('ok'):''),'setRow')).join(''))
}
function point(j){
 const l=currentSet(),{data}=retention(l)[j],due=l.day+periods[j]
 const rows=data.map(({right,n},d)=>n?bar(directions[d],right,n,d):'<p class="sm">'+directions[d]+' · нет проверки</p>').join('')
 const explanation=j?'Первый ответ в этот день. Повторные попытки результат не меняют.':'Весь набор в финале. Исправления результат не меняют.'
 popup('<h2>'+['В финале урока','Через день','Через неделю','Через 30 дней'][j]+'</h2><p class="muted">'+date(due)+' · '+fmt(l.added.length)+'</p>'+
  (due>day()?'<p>Эта проверка ещё впереди.</p>':'<div class="scores">'+rows+'</div><p>'+explanation+'</p><p class="sm">Считаем верные ответы без помощи. Слова с открытой первой буквой или заранее просмотренным ответом пропускаем.</p>'))
}
function heat(){
 const now=day(),today=new Date(now*86400000),year=today.getUTCFullYear(),m=today.getUTCMonth()
 const start=Date.UTC(year,m,1)/86400000,end=Date.UTC(year,m+1,1)/86400000
 const offset=(new Date(start*86400000).getUTCDay()+6)%7
 const month=today.toLocaleDateString('ru',{month:'long',timeZone:'UTC'})
 const totals=new Map()
 for(const l of db.log)for(const e of l.events)totals.set(e.day,(totals.get(e.day)||0)+e.ms)
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
 let grid=days.map(x=>'<span>'+x+'</span>').join('')+'<span></span>'.repeat(offset)
 for(let t=start;t<end;t++){
  const ms=totals.get(t)||0,level=ms>=1200000?3:ms>=600000?2:totals.has(t)?1:0
  const desc=date(t)+(t>now?'':level?' · '+Math.max(1,Math.round(ms/60000))+' мин':' · Без занятий')
  grid+='<span class="'+(t>now?'future':'lv'+level)+(t===now?' today':'')+'" title="'+desc+'" aria-label="'+desc+'">'+(t-start+1)+'</span>'
 }
 return '<section class="chartCard calendar"><div class="split"><h2>Занятия</h2><span class="sm">'+month[0].toUpperCase()+month.slice(1)+'</span></div><div class="calendar-grid">'+grid+'</div><div class="scale"><span>0 мин</span><i style="background:#f1f3ee"></i><i style="background:#d7efe2"></i><i style="background:#93d0b1"></i><i style="background:#086655"></i><span>20+ мин</span></div></section>'
}
function refreshChart(){
 const top=root.scrollTop,open=$('.moreStats')?.open
 stats()
 if(open)$('.moreStats').open=true
 root.scrollTop=top
}
// Use exactly the first scored answer in each direction, as on the
// lesson result screen. Repairs and a preview must never inflate a score.
function lastCheck(l){
 const ids=[...new Set(l.events.filter(e=>!e.bridge&&e.d!==2).map(e=>e.id))]
 const answers=[0,1].map(d=>ids.map(id=>Model.measured(l,id,d)).filter(e=>e&&!e.bridge&&!e.previewed&&!e.initialShown))
 const difficult=[...new Set(answers.flat().filter(e=>!e.ok||e.hint).map(e=>e.id))]
 return {answers,difficult}
}
function progressResult(recent,writing){
 let title='',subtitle='',scores='',extra=''
 if(recent){
  const {answers,difficult}=lastCheck(recent)
  title=recent.review?'Повторение':'Последний урок'
  const when=recent.day===day()?'Сегодня':recent.day===day()-1?'Вчера':date(recent.day)
  subtitle=when+' · '+(recent.review||recent.edition!==40?'С первой попытки':'Финал урока')
  scores=scoreLine('Называю по-английски',answers[0])+scoreLine('Перевожу на русский',answers[1],true)
  if(!scores)scores='<p>В этот раз самостоятельной проверки не было.</p>'
  else scores='<p class="sm">Верно без подсказок</p>'+scores
  // Do not reveal upcoming answers or interrupt a paused activity.
  if(difficult.length&&!db.session&&!db.dictation&&!due().length){
   extra='<div class="practice"><p>'+difficult.slice(0,4).map(i=>'<b lang="en">'+h(words[i].en)+'</b>').join(' · ')+
    (difficult.length>4?' и ещё '+(difficult.length-4):'')+'</p>'+
    btn('hardPractice','Повторить трудные · '+difficult.length,'link')+'</div>'
  }
 }else if(writing.length){
  title='Диктант'
  subtitle='За всё время'
  const eligible=writing.filter(e=>!e.previewed)
  scores=eligible.length?bar('Написано верно',eligible.filter(e=>e.ok).length,eligible.length):''
 }else return ''
 return '<section class="lastScore"><div class="split"><div><h2>'+title+'</h2><p class="sm">'+subtitle+'</p></div><img src="fox.svg" alt="" width="68" height="68"></div><div class="scores">'+scores+'</div>'+extra+'</section>'
}
function nextLesson(){
 if(db.session)return mainBtn('resume','Продолжить урок')
 if(db.dictation)return mainBtn('continueSpell','Продолжить диктант')
 const p=planToday()
 if(p.kind==='review')return mainBtn('daily','Повторить '+fmt(p.ids.length))
 if(p.kind==='new')return mainBtn('daily','Учить '+newWords(p.ids.length))
 if(p.reason==='reserved')return mainBtn('book','К выбранным словам')
 const cards=Object.values(db.cards)
 const next=Math.min(...cards.map(c=>c.due))
 let label='На сегодня всё!'
 if(next===day()+1)label='Завтра повторим '+fmt(cards.filter(c=>c.due===next).length)
 else if(next>day()&&Number.isFinite(next))label='Повторим слова '+date(next)
 else if(next<=day())return '<p class="sm">План на сегодня выполнен.</p>'+btn('review','Повторить ещё · '+Math.min(due().length,25),'quiet full')
 else if(!db.log.length)return btn('book','Открыть словарь','quiet full')
 return '<div class="nextReview">'+ic('clock',21)+'<b>'+label+'</b></div>'
}
function progressWords(){
 const cards=Object.values(db.cards),strong=cards.filter(c=>c.step>=3).length
 const today=cards.filter(c=>c.start===day()).length
 const row=(name,n)=>'<div class="split"><span>'+name+'</span><b>'+fmt(n)+'</b></div>'
 const rows=(today?row('Новые сегодня',today):'')+
   (cards.length?row('Всего в уроках',cards.length):'')+
   (strong?row('Из них хорошо помню',strong):'')+
   (db.known.length?row('Уже знаю',db.known.length):'')
 return rows?'<section class="myWords"><h2>Мои слова</h2>'+rows+'</section>':''
}
function stats(){
 const l=currentSet()
 if(!db.log.length&&!db.writing?.length&&!db.known.length&&!Object.keys(db.cards).length){
  show('stats',head('Прогресс')+'<div class="empty"><img src="fox.svg" class="celebrate" alt=""><h2>Всё впереди</h2><p class="muted">После первого урока здесь появится твой результат.</p>'+nextLesson()+'</div>')
  return
 }
 const events=db.log.flatMap(x=>x.events),answers=events.filter(e=>e.d!==2&&!e.bridge)
 const line=(t,n)=>'<div class="scoreline"><span>'+t+'</span><b>'+n+'</b></div>'
 const dates=['Первый круг','Через день','Через неделю','Через 30 дней']
 const rows=[0,1,7,30].map((d,j)=>{
  const a=firstRecall(d),right=a.filter(e=>e.ok).length
  return '<div class="recap">'+line(dates[j],a.length?right+' из '+a.length+' · '+pct(a):'Нет проверки')+(a.length?'<progress value="'+right+'" max="'+a.length+'" aria-label="'+dates[j]+'"></progress>':'')+'</div>'
 }).join('')
 const missed=new Set()
 for(const l of db.log)for(const e of (l.edition===40?l.events.filter(e=>e.d===0&&e.pass===(l.review?1:3)&&!e.initialShown&&!e.previewed):independent(l))){
  if(e.ok&&!e.hint)missed.delete(e.id)
  else missed.add(e.id)
 }
 const writing=db.writing||[]
 const recent=db.log[db.log.length-1]
 const ratio=a=>{const b=a.filter(e=>!e.previewed);return b.length?b.filter(e=>e.ok&&!e.hint).length+' из '+b.length:'—'}
 const main=recent?'<section class="box"><h2>Вспоминаю без подсказки</h2><p>Сколько слов получилось назвать по-английски с первой попытки.</p>'+rows+'<details><summary>Как считаем</summary><p>Берём первый ответ по твоей отметке в день знакомства и в указанные дни после него. С подсказкой ответ не засчитывается. Пропущенные дни, заранее просмотренные ответы и задания с открытой первой буквой исключены. Если в этот день ты сначала заново учил слово, его проверка не входит в результат повторения.</p></details></section>':''
 show('stats',head('Прогресс')+progressResult(recent,writing)+'<div class="nextLesson">'+nextLesson()+'</div>'+progressWords()+
 '<details class="moreStats"><summary>Подробнее</summary>'+
 (recent||Object.keys(db.cards).length?overview()+(l?memoryChart(l):'')+heat():'')+metrics()+'<p class="definition">Слово закреплено после трёх успешных повторений подряд в обе стороны.</p>'+courseProgress()+(l?setDetails(l):'')+main+
 ([...missed].some(i=>!waiting(i)&&!currentWord(i))?'<section class="box"><h2>Пока трудно</h2><p>На последней проверке понадобилась помощь или в ответе была ошибка.</p><div class="hard">'+[...missed].filter(i=>!waiting(i)&&!currentWord(i)).slice(-8).map(i=>btn('detail:'+i,h(words[i].en),'soft')).join('')+'</div></section>':'')+
 (recent?'<section class="box"><h2>Последнее занятие</h2>'+line('Проверено',fmt(new Set(recent.events.map(x=>x.id)).size))+line('Первая попытка',ratio(independent(recent)))+line('Время',duration(recent.events))+btn('spell','Диктант по этим словам','soft wide')+'</section>':'')+
 (writing.length||recent?'<details class="box"><summary>Все занятия</summary>'+line('Занятий',db.log.length)+line('Время',duration(events))+line('Выбор перевода',ratio(answers.filter(x=>x.mode==='choice')))+line('Написано верно',ratio(writing))+line('Уже знаю',db.known.length)+btn('export','Скачать отчёт','link wide')+'</details>':'')+'</details>')
}
function settings(){
 popup('<h2>Настройки</h2><label for="minutes">План на день</label><select id="minutes">'+
  Model.minutes.map(m=>'<option value="'+m+'" '+(m===(db.minutes||20)?'selected':'')+'>'+m+' минут</option>').join('')+
  '</select><p>По времени прошлых ответов подберём объём. Это ориентир, урок не прервётся.</p><label><input id="auto" type="checkbox" '+(db.auto?'checked':'')+'> Произносить автоматически</label><p>Для работы без сети нужен английский голос на устройстве.</p><label><input id="oral" type="checkbox" '+(db.oral?'checked':'')+'> Оба перевода вслух</label><p>Убирает выбор перевода из первого круга. Во втором круге, в финале и на повторении ответ всегда устный. Микрофон не используется.</p>'+btn('how','Как учить слова?','quiet wide')+'<div class="line"></div><h3>Мои данные</h3><p>Прогресс и свои слова хранятся в этом браузере. Скачай копию перед очисткой данных или сменой устройства.</p>'+btn('backup','Скачать копию','soft wide')+btn('restore','Восстановить из файла','soft wide')+'<input hidden type="file" id="file" accept=".json"><p>Класс и подборки Spotlight помогают искать слова. Состав учебников может отличаться.</p><small>WordScene 5.3 · '+catalogue.length+' слов и выражений</small><p><a href="ATTRIBUTION.md">Источники</a> · <a href="OFL.txt">Шрифт Manrope</a></p>')
 $('#minutes').onchange=e=>{
  db.minutes=Number(e.target.value)
  if(save()&&page==='home')home()
  else if(page==='stats')stats()
 }
 $('#oral').onchange=e=>{db.oral=e.target.checked;save()}
 $('#auto').onchange=e=>{db.auto=e.target.checked;save()}
 $('#file').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   const x=decodeLocal(await f.text())
   if(!valid(x))throw Error()
   if(confirm('Заменить текущий прогресс данными из копии?')){const old=db
    db=x;syncWords();blocked=false
    if(save()&&!blocked){clearFilters();modal.close();home()}
    else if(blocked){db=old;syncWords()}}
  }catch{note('Не удалось открыть копию WordScene');modal.close()}
 }
}
function validFlow(s,id){
 const members=a=>Array.isArray(a)&&a.every(i=>id(i)&&s.ids.includes(i))
 const item=q=>q&&s.ids.includes(q.id)&&Number.isInteger(q.pass)&&q.pass>=-1&&q.pass<=6&&(!q.options||Array.isArray(q.options)&&q.options.every(id))
 return Array.isArray(s.ids)&&new Set(s.ids).size===s.ids.length&&members(s.left)&&
   (s.review?Array.isArray(s.active)&&s.active.length===2&&s.active.every(members):members(s.group))&&
   ['learn','final','repair','review'].includes(s.phase)&&Number.isInteger(s.total)&&s.total>0&&
   Number.isInteger(s.extra)&&s.extra>=0&&s.extra<=3&&Array.isArray(s.events)&&s.events.every(item)&&Array.isArray(s.queue)&&s.queue.every(item)
}
function valid(x){
 if(!x||x.catalogueSize!==undefined&&x.catalogueSize!==catalogue.length||x.custom!==undefined&&(!Array.isArray(x.custom)||!x.custom.every(personalWord)))return false
 const planOK=l=>l.daily===undefined||l.edition===40&&l.daily&&Model.paces.includes(l.daily.pace)&&
  Number.isInteger(l.daily.target)&&l.daily.target>=1&&l.daily.target<=100
 if(x.minutes!==undefined&&!Model.minutes.includes(x.minutes))return false
 const id=n=>Number.isInteger(n)&&n>=0&&n<catalogue.length+(x.custom?.length||0),ids=a=>Array.isArray(a)&&a.every(id)
 if(x.preview&&(!Number.isInteger(x.preview.day)||!ids(x.preview.ids)))return false
 if(x.draft&&(!Number.isInteger(x.draft.size)||x.draft.size<1||x.draft.size>100||(x.draft.pool&&!ids(x.draft.pool))||!ids(x.draft.ids)||x.draft.ids.length>x.draft.size))return false
 const t=x.dictation
 if(t&&(!ids(t.ids)||!t.ids.length||t.ids.length>100||!ids(t.missed)||!Number.isInteger(t.index)||t.index<0||t.index>t.ids.length||t.missed.length>t.index||!t.missed.every(i=>t.ids.includes(i))))return false
 const ev=e=>id(e.id)&&[0,1,2].includes(e.d)
 const log=l=>planOK(l)&&Array.isArray(l.events)&&l.events.every(e=>ev(e)&&Number.isFinite(e.ms)&&Number.isInteger(e.day))
 const s=x?.session
 const track=v=>v&&Number.isInteger(v.due)&&Number.isInteger(v.step)&&v.step>=0&&v.step<=5
 return x?.v===1&&(!x.writing||Array.isArray(x.writing)&&x.writing.every(a=>id(a.id)&&typeof a.ok==='boolean'))&&typeof x.auto==='boolean'&&ids(x.known)&&ids(x.picked)&&x.cards&&Object.entries(x.cards).every(([i,v])=>(!v.tracks||Array.isArray(v.tracks)&&v.tracks.length===2&&v.tracks.every(track))&&id(+i)&&String(+i)===i&&Number.isInteger(v.start)&&Number.isInteger(v.due)&&[0,1,2,3,4,5].includes(v.step))&&Array.isArray(x.log)&&x.log.every(l=>log(l)&&l.events.every(e=>x.cards[e.id])&&(!l.added||ids(l.added))&&(!l.remaining||ids(l.remaining)))&&(!s||((s.edition!==40||validFlow(s,id))&&ids(s.ids)&&ids(s.left)&&(!s.group||ids(s.group))&&(!s.round||Number.isInteger(s.round))&&s.ids.length>0&&s.ids.length<=100&&Array.isArray(s.queue)&&s.queue.length&&s.queue.every(ev)&&s.hits&&s.tries&&log(s)))
}
function download(backup){
 const data=backup?db:db.log.map(l=>({type:l.review?'review':'practice',events:l.events.map(e=>({...e,word:words[e.id].en,cue:words[e.id].cue||null,day:e.day-db.cards[e.id].start,d:['ru-en','en-ru','learn'][e.d]}))}))
 if(!backup&&db.writing?.length)data.push({type:'spelling',events:db.writing.map(x=>({word:words[x.id].en,ok:x.ok,day:db.cards[x.id]?x.day-db.cards[x.id].start:null}))})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='wordscene2-'+(backup?'backup':'report')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-a]')
 if(!button||button.disabled)return
 const [a,n]=button.dataset.a.split(':'),i=+n
 if(['home','book','stats','close'].includes(a))window.speechSynthesis?.cancel()
 if(['home','stats','book'].includes(a))modal.close()
 switch(a){
 case 'close':modal.close();if(page==='lesson')learn();break
 case 'home':home();break
 case 'book':dictionary();break
 case 'stats':selectedSet=null;stats();break
 case 'hardPractice':{
  if(!db.log.length||db.session||db.dictation||due().length){stats();break}
  const {difficult}=lastCheck(db.log[db.log.length-1])
  if(difficult.length)begin(difficult,true)
  break
 }
 case 'bars':case 'lines':{
  rateMode=a
  const chart=$('.chartCard.memory')
  if(chart?.outerHTML)chart.outerHTML=memoryChart(currentSet())
  else refreshChart()
  $('.switch .on').focus?.({preventScroll:true});break
 }
 case 'point':point(i);break
 case 'sets':pickSet();break
 case 'set':selectedSet=cohorts()[i];modal.close();refreshChart();break
 case 'growth':popup('<h2>Закреплено за 30 дней</h2>'+spark(growthSeries(),true)+'<p>Слово закреплено после трёх успешных повторений подряд в обе стороны. Считаем слова из основного словаря.</p>'+courseProgress());break
 case 'settings':settings();break
 case 'backup':download(true);break
 case 'export':download(false);break
 case 'restore':$('#file').click();break
 case 'how':how();break
 case 'mini':mini();break
 case 'endMini':endMini();break
 case 'echo':if(words[i]?.echo&&!words[i].custom)speak(i,false,words[i].echo);break
 case 'phrase':speak(i,false,words[i].example||words[i].sample);break

 case 'trip':case 'journey':stages=new Set(a==='trip'?[i]:[]);tour();break
 case 'shortSets':tour();break
 case 'topics':topics();break
 case 'topic':clearFilters();theme=topicNames()[i];modal.close();dictionary();break
 case 'route':if(stages.has(i))stages.delete(i);else stages.add(i);updateRoutes();break
 case 'allroutes':stages=stages.size===Journey.routes.length?new Set():new Set(Journey.routes.map((_,j)=>j));updateRoutes();break
 case 'routeOptions':routeOptions();break
 case 'browse':clearFilters();routeFilter=[...stages];modal.close();dictionary();break
 case 'tourStart':begin(tourIds([...stages]));break
 case 'onlyNew':begin(tourIds([...stages]).filter(fresh));break
 case 'tourSelect':if(!pauseFirst()){pool=tourIds([...stages]).filter(fresh);routePool=pool.slice();chosen=[];pos=0;size=pool.length;screening()}break
 case 'spell':spellStart();break
 case 'spellNext':case 'continueSpell':spell();break
 case 'pickedSpell':spellStart(db.picked);break
 case 'retrySpell':spellStart(spellErrors);break
 case 'daily':startDaily();break
 case 'known':replaceKnown();break
 case 'choose':if(!pauseFirst())choose();break
 case 'size':size=i;choose();break
 case 'screen':startPicking();break
 case 'draft':if(!pauseFirst())startPicking(db.draft);break
 case 'resetDraft':if(confirm('Начать подбор заново? Уже знакомые слова останутся отмечены.')){delete db.draft;if(save()){dictionary();choose()}}break
 case 'add':pickNew(false);break
 case 'skip':pickNew(true);break
 case 'early':begin(chosen);break
 case 'review':begin(due().slice(0,25),true,true);break
 case 'say':speak(i);break
 case 'gap':if(db.session?.queue[0]?.gap){delete db.session.queue[0].gap;if(save())learn()}break
 case 'recallOK':{
  const s=activeLesson(),q=s?.queue[0]
  if(!s||s.review||!q||q.gap||hint||q.assisted||s.edition!==40||q.d===2||![1,2].includes(q.pass))break
  recallMs=Math.round(elapsed+performance.now()-start)
  advance(true);break
 }
 case 'pause':pauseLesson();break
 case 'partial':partial();break

 case 'answer':choice(i);break
 case 'correctNext':advance(true);break
 case 'resume':modal.close();learn();break
 case 'drop':if(confirm('Удалить занятие на паузе?')){db.session=null;save();modal.close();home()}break
 case 'next':if(activeLesson()?.queue[0]?.d===2)advance(true);break
 case 'yes':case 'no':if(answer&&activeLesson())advance(a!=='no');break
 case 'reveal':reveal(false);break
 case 'help':reveal(true);break
 case 'parse':parse();break
 case 'clear':clearFilters();modal.close();dictionary();break
 case 'clearQuery':query='';limit=40;$('#q').value='';results();$('#q').focus();break
 case 'filters':filters();break
 case 'grade':selectGrade(n);break
 case 'removeFilter':
  if(i===0)grade=''
  if(i===1)theme=''
  if(i===2)book=''
  if(i===3)statusFilter=''
  if(i===4)routeFilter=[]
  limit=40;dictionary();break
 case 'resetFilters':routeFilter=[];grade=theme=book=statusFilter='';limit=40;modal.close();dictionary();break
 case 'apply':
  grade=filterGrade;theme=$('#theme').value;book=$('#book').value;statusFilter=$('#statusFilter').value
  limit=40;modal.close();dictionary();break
 case 'pasteFrom':paste(query.trim());break
 case 'more':limit+=40;results(true);break
 case 'detail':openWord(i);break
 case 'preview':openWord(i,true);break
 case 'checkWord':begin([i],true,true);break
 case 'toggleDetail':modal.close();toggleWord(i);break
 case 'unknown':db.known=db.known.filter(x=>x!==i);save();modal.close();dictionary();break
 case 'one':begin([i],!!db.cards[i]);break
 case 'pick':toggleWord(i);break
 case 'select':db.picked=[...new Set([...db.picked,...filtered.map(w=>w.i)])].slice(0,100);save();results(true);break
 case 'unpick':db.picked=[];save();dictionary();break
 case 'picked':begin(db.picked);break
 }
})
document.addEventListener('keydown',e=>{
 if(e.target.matches?.('.hitarea')&&['Enter',' '].includes(e.key)){e.preventDefault();point(Number(e.target.dataset.a.split(':')[1]))}
})
modal.oncancel=e=>{if(page==='lesson'){e.preventDefault();modal.close();learn()}}
document.addEventListener('visibilitychange',()=>{
 if(page==='home'&&!document.hidden)home()
 if(page!=='lesson')return
 if(document.hidden){clearFeedback();elapsed+=performance.now()-start;paused=true}
 else if(paused){start=performance.now();paused=false}
})
let catalogue=[],course=[]
function syncWords(){
 // Private IDs follow this edition's built-in block.
 words=catalogue.concat((db.custom||[]).map(({en,ru,tip},i)=>({
  en,ru,custom:true,books:[],theme:'Мои слова',i:catalogue.length+i,plate:-1,
  symbol:'✍️',story:tip||'Закрой слово и напиши его пальцем в воздухе. Сверь начало «'+en[0]+'» и последнюю букву «'+en.slice(-1)+'».'
 })))
}
function prepare(base,extra){
 const tiles=new Map(BookIndex.flat().map((en,i)=>[en,i]))
 const plates=new Map(PaintIndex.map((en,i)=>[en,i]))
 const original=Model.catalog(base,extra).map((w,i)=>{
  Object.assign(w,Journey.cards[w.en]||Lab.extra[w.en]||{},{i,plate:plates.get(w.en)??-1,tile:tiles.get(w.en)??-1})
  const tip=Memory[w.en]
  if(tip){
   const [symbol,story,example,translation]=tip
   Object.assign(w,{symbol,story,example,translation})
  }
  const usage=ShortExamples[w.en]
  if(!w.example&&Array.isArray(usage))[w.example,w.translation]=usage
  const edited=StudyCues[w.en]
  if(Array.isArray(edited)){
   w.cue=edited[0];w.story=edited[1]
  }
  return w
 })
 return Edition.extend(original)
}
async function init(){
 const [base,extra]=window.embedded||await Promise.all([fetch('words.json').then(r=>r.json()),fetch('school.txt').then(r=>r.text())])
 catalogue=prepare(base,extra);Model.indexCues(catalogue);course=Model.course(catalogue);db.catalogueSize=catalogue.length;syncWords()
 window.WordSceneCatalog={words:base.words}
 window.dispatchEvent(new Event('wordscene-catalog-ready'))
 try{
  const v=localStorage.getItem(key);savedValue=v??null
  if(v){const x=decodeLocal(v);if(!valid(x))throw Error();db=x;syncWords()}
 }catch{blocked=true;note('Прогресс недоступен. Проверь настройки хранилища.')}
 home()
 if('serviceWorker' in navigator&&location.protocol!=='file:'){
  const controlled=!!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(controlled&&page==='home'&&!modal.open)location.reload()
  },{once:true})
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>note('Офлайн-режим недоступен'))
 }
}
init().catch(err=>{root.textContent='Не удалось открыть словарь. Подключись к интернету и обнови страницу.';console.error(err)})
