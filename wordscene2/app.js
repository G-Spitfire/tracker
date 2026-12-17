'use strict'
const $=q=>document.querySelector(q), root=$('#root'),nav=$('nav'),modal=$('dialog')
const paths={
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',stats:'M5 20V13M12 20V4M19 20V9',gear:'M4 6H14M18 6H21M4 18H7M11 18H21M14 3H18V9H14ZM7 15H11V21H7Z',go:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',plus:'M5 12H19M12 5V19',check:'M4 12L9 17 20 6',again:'M3 10A9 9 0 1 1 5 18M3 4V10H9',x:'M5 5L19 19M19 5L5 19',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',list:'M8 5H21M8 12H21M8 19H21M3 5H3.2M3 12H3.2M3 19H3.2',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L16 14'}
const ic=n=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const h=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const btn=(a,t,c='',label='',dis=false)=>'<button data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+(dis?' disabled':'')+'>'+t+'</button>'
const close=btn('close',ic('x'),'icon','Закрыть'),gear=btn('settings',ic('gear'),'icon','Настройки')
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
 lists(x,['known','picked']);lists(x.draft,['ids','pool']);lists(x.dictation,['ids','missed'])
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
function popup(html){modal.innerHTML='<header><b>WordScene</b>'+close+'</header>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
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
function head(title){return '<header><h1>'+title+'</h1>'+gear+'</header>'}
function show(p,html){
 page=p;root.className=p==='lesson'?'lessonPage':'';root.innerHTML=html;nav.hidden=p==='lesson'||p==='spell'
 nav.innerHTML=[['home','Главная'],['book','Словарь'],['stats','Прогресс']].map(([a,t])=>btn(a,ic(a)+t,p===a?'active':'')).join('')
 window.scrollTo(0,0)
}
const trail=()=>Object.values(Journey.cards).map(c=>words.find(w=>w.en===c.en))
const tourIds=r=>trail().filter(w=>r.includes(w.route)).map(w=>w.i)
const routeArt=['tree','mug','shark','star','train','plum','ball','castle','money','between']
let stages=new Set()
const planToday=()=>Model.dailyPlan(db,course)
const newWords=n=>n+' '+(n%100!==11&&n%10===1?'новое слово':n%100>=12&&n%100<=14?'новых слов':n%10>=2&&n%10<=4?'новых слова':'новых слов')
function planNote(p){
 if(p.kind==='review')return p.waiting?'Всего к повторению · '+fmt(p.ids.length+p.waiting)+'. Пройдём по частям.':'Сначала повторим. По ответам подберём новые слова.'
 return {
  first:'Слова уже подобраны. Знакомые можно заменить.',
  grow:'Ты хорошо помнишь прошлые слова. Попробуем больше!',
  lighter:'Сегодня возьмём поменьше, чтобы было легче.',
  steady:'Знакомые слова можно заменить прямо в уроке.',
  short:'Чтобы уложиться по времени, возьмём короткий набор.',
  tail:'Здесь оставшиеся слова, которые можно взять вместе.',
  practice:'Сегодня сосредоточимся на повторении. Новые слова подождут до завтра.',
  time:'Сегодня уже много практики. Продолжим завтра.',
  covered:'Все слова словаря уже встречались. Знакомые слова можно вернуть в новые через словарь.',
  reserved:'Оставшиеся слова ждут тебя в ручном подборе.',
  complete:'Завтра здесь появится новый план.'
 }[p.reason]
}
function startDaily(){
 if(db.session){modal.close();learn();return}
 const p=planToday() // The date or the results may have changed since rendering.
 if(p.kind==='done'){home();return}
 const review=p.kind==='review'
 begin(p.ids,review,review,{pace:p.pace,target:p.ids.length})
}
function home(){
 const n=due().length,s=db.session,p=s?null:planToday()
 const row=(a,i,title,sub)=>btn(a,'<i>'+ic(i)+'</i><span>'+title+'<small>'+sub+'</small></span>'+ic('go'),'row')
 const pending=!!db.draft?.ids.length
 const done=p?.kind==='done',review=p?.kind==='review'
 const label=s?phaseName(s):done?'На сегодня всё!':'План на день'
 const sub=s?fmt(s.ids.length)+' · '+Math.floor(progressOf(s)*100)+'% пройдено':
  done?(n?'На повторение · '+n:p.reason==='covered'?'Новых слов нет':'До завтра!'):
  review?'Повторить '+fmt(p.ids.length):newWords(p.ids.length)
 const action=s?'resume':done?'stats':'daily'
 const cta=s?'Продолжить':done?'Мой прогресс':'Начать занятие'
 const noteText=s?(n&&!s.review?'После урока вернись к повторению.':'Место сохранено. Продолжим с той же карточки.'):planNote(p)
 show('home',head('<img src="fox.svg" alt="">WordScene')+
  '<section class="hero"><div><h2>'+label+'</h2><p>'+sub+'</p>'+btn(action,cta+ic('go'),'primary')+'</div></section>'+
  '<div class="reminder planNote">'+ic(review?'again':done?'check':'star')+'<span>'+noteText+'</span></div>'+
  '<div class="section"><h2>Мои занятия</h2>'+btn('how','Как учить?','link')+'</div>'+
  (done&&n?row('review','again','Повторить ещё',fmt(Math.min(n,25))+' по желанию'):'')+
  (!s?row(pending?'draft':'choose','list',pending?'Продолжить подбор':'Выбрать самому',pending?fmt(db.draft.ids.length)+' уже в наборе':'От 5 до 100 слов'):'')+
  (db.dictation?row('continueSpell','list','Продолжить диктант','Готово '+db.dictation.index+' из '+db.dictation.ids.length):'')+
  (db.picked.length?row('pickedListHome','check','Моя подборка',fmt(db.picked.length)+' · учить или писать'):'')+
  row('paste','list','Домашнее задание','Вставь список из учебника')+
  '<div class="section"><h2>Мой прогресс</h2>'+btn('stats','Подробнее '+ic('go'),'link')+'</div>'+metrics()+
  (blocked?'<p role="alert">Сейчас прогресс не сохраняется. Проверь настройки браузера.</p>':''))
}

function tour(){
 const ids=tourIds([...stages]),newIds=ids.filter(fresh)
 popup('<h2>Тематические подборки</h2><p>Выбрано подборок · '+stages.size+'. В каждой по 10 слов.</p>'+
 Journey.routes.map((r,j)=>btn('route:'+j,illustration(words.find(w=>w.en===routeArt[j]))+'<span>'+r+'<small>'+fmt(tourIds([j]).filter(fresh).length)+' без отметок</small></span>'+ic(stages.has(j)?'check':'plus'),'route '+(stages.has(j)?'on':''))).join('')+
 '<div class="section">'+btn('allroutes',stages.size===10?'Снять выбор':'Все 100 слов','link')+btn('browse','Список слов','link','',!ids.length)+'</div>'+
 btn('tourStart','Начать · '+ids.length,'primary wide','',!ids.length)+
 (newIds.length&&newIds.length!==ids.length?btn('onlyNew','Только новые · '+newIds.length,'soft wide'):'')+
 (newIds.length?btn('tourSelect','Отметить знакомые перед стартом','link wide'):''))
}
function how(){
 const w=words.find(w=>w.en==='mug')
 popup('<h2>Как учить слова</h2><p>Нажми «Начать занятие». Если пора повторить слова, начнём с них. Новые подберём по твоим ответам. Знакомое слово можно заменить. Послушай каждое новое слово и повтори вслух.</p>'+
 '<div class="center"><div class="sayline"><h3>mug · кружка</h3>'+audio(w.i)+'</div>'+illustration(w)+'</div>'+
 '<p>Маг сидит в кружке. «Маг» помогает вспомнить сцену. Английское слово произноси так, как слышишь в записи.</p>'+
 '<p>Увидишь «кружка» — скажи mug вслух. Если сомневаешься, сверь ответ. С подсказкой ответ не считается самостоятельным.</p>'+
 '<ol class="guide"><li>Учи по несколько слов и проверяй себя в обе стороны.</li><li>Вспомни те же слова ещё раз, уже без вариантов.</li><li>В финале все слова перемешаются. Потом отдельно потренируешь трудные.</li></ol>'+
 '<p>Завтра снова нажми «Начать занятие». Отмечай «Верно», только если ответ совпал. Приложение не записывает голос.</p>'+btn('close','Понятно','primary wide'))
}
function choose(){
 if(![5,10,15,25,50,75,100].includes(size))size=10
 popup('<h2>Сколько слов?</h2><p>Начни с 10 незнакомых слов. Сначала по несколько слов, затем повтор и общий финал.</p><div class="sizes">'+[5,10,15,25,50,75,100].map(n=>btn('size:'+n,n,size===n?'selected':'')).join('')+'</div>'+
 btn('screen','Подобрать '+fmt(size)+ic('go'),'primary wide')+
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
 while(pos<pool.length&&words[pool[pos]].cue&&chosen.some(i=>words[i].cue===words[pool[pos]].cue))pos++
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
 if(save()){home();screening()}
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
const audio=i=>btn('say:'+i,ic('sound'),'icon audio','Послушать слово')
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
 const sample=phrase?'<details class="usage"'+(w.baseId!==undefined?' open':'')+'><summary>Фраза со словом</summary><div class="example">'+btn('phrase:'+w.i,ic('sound'),'icon audio','Послушать пример')+'<span lang="en">'+exampleLine({...w,example:phrase})+(w.translation?'<small lang="ru">'+h(w.translation)+'</small>':'')+'</span></div></details>':''
 return illustration(w)+'<div class="story">'+highlightedStory(w)+'</div>'+sample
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
function steps(s,item){
 if(s.edition!==40)return ''
 const done=s.events.filter(e=>e.pass===item.pass&&e.d===item.d).length
 const left=s.queue.filter(q=>q.pass===item.pass&&q.d===item.d).length
 if(s.phase==='repair')return item.bridge?'Разминка':'Попытка '+s.extra+' из 3'
 if(s.phase==='learn')return 'Круг '+item.pass+' из 3 · '+(done+1)+'/'+s.ids.length
 return (s.review?'Сегодня':'Финал')+' · '+(done+1)+'/'+(done+left)
}
function pauseForGap(item){
 const tasks=['Посмотри вокруг и назови три цвета.','Загни по очереди пальцы от пяти до одного.','Назови три предмета вокруг себя.']
 window.speechSynthesis?.cancel()
 show('lesson','<div class="lesson"><header>'+btn('pause',ic('x'),'icon','Пауза')+'<b>Передышка</b><small>'+phaseName(db.session)+'</small></header><section class="face center"><h2>Отвлекись на миг</h2><p>'+tasks[db.session.events.length%3]+'</p></section><div id="controls">'+btn('gap','Продолжить','primary wide')+'</div></div>')
}




function learn(){
 clearFeedback()
 const s=db.session,item=s.queue[0],{id,d}=item,w=words[id],study=d===2
 if(item.gap)return pauseForGap(item)
 const similar=d===0&&ambiguous(w)
 const prompt=recallLabel(w)+(similar?' ('+w.en[0]+'…)':'')
 answer=false;hint=!!item.assisted;recallMs=null
 const modern=s.edition===40
 const recognition=d===1&&!s.review&&(modern?item.pass===1:s.edition===23)&&!db.oral&&!hint&&!s.tries[id+':1']
 const introduced=s.ids.length-s.left.length-s.queue.filter(x=>x.d===2).length
 const part=s.group?.length||0
 const counter=study?'Слово '+(introduced+1)+' из '+s.ids.length:modern?steps(s,item):s.review?'Повторение':part?'Блок '+s.round+' · '+fmt(part):fmt(s.ids.length)
 const label=study?'Запоминаем':recognition?'Выбери перевод':d?'На русский':'На английский'
 const title=!d&&targetForm(w)?targetForm(w):study?(w.cue?'Ключ · '+w.cue:w.theme):recognition?'Что значит это слово?':
   modern?(item.bridge?'Вспомни другое слово':s.phase==='final'?'Весь набор вперемешку':s.phase==='repair'?'Ещё раз без помощи':s.review?'Вспомни без подсказки':item.pass===2?'Теперь без вариантов':'Попробуй по памяти'):d?'Переведи на русский':'Скажи по-английски'
 show('lesson','<div class="lesson"><header>'+btn('pause',ic('x'),'icon','Пауза')+'<b>'+label+'</b><small>'+counter+'</small></header><progress aria-label="Ход занятия" max="1" value="'+progressOf(s)+'"></progress><section class="face center '+(study?'study':recognition?'recognition':'recall')+'"><small>'+h(title)+'</small><div class="sayline"><h2 lang="'+(d?'en':'ru')+'">'+h(d?w.en:prompt)+'</h2>'+(d?audio(id):'')+'</div><div id="reveal"></div></section><div id="controls"></div></div>')
 if(study){
  $('#reveal').innerHTML='<h3>'+h(w.ru)+'</h3>'+picture(w)
  const more=s.queue[1]?.d===2
  $('#controls').innerHTML='<p class="center">Повтори вслух и представь сцену</p>'+
   (s.daily?'<div class="pair">'+btn('known','Уже знаю','soft compare')+btn('next',(more?'Дальше':'К проверке')+ic('go'),'primary')+'</div>':
    btn('next',(more?'Дальше':'Проверить себя')+ic('go'),'primary wide'))
 }else if(recognition){
  if(!item.options)item.options=Model.alternatives(id,s.group||s.ids,words)
  $('#reveal').innerHTML='<div class="answers">'+item.options.map((i,k)=>btn('answer:'+i,'<span>'+(k+1)+'</span>'+h(words[i].ru),'option')).join('')+'</div>'
  $('#controls').innerHTML=btn('answer:-1','Пока не знаю','link wide')
 }else{
  $('#reveal').innerHTML='<div class="memory">'+(hint?'Ответ уже открывался':btn('help',ic('star')+(pictureHint(w)?'Вспомнить по картинке':'Показать первую букву'),'link'))+'</div>'
  $('#controls').innerHTML=modern&&!hint&&!s.review&&[1,2].includes(item.pass)?
     '<p class="center">Скажи ответ вслух</p><div class="pair">'+btn('reveal','Сверить','soft compare')+btn('recallOK','Вспомнил','primary')+'</div>':
     '<p class="center">'+(hint?'Вспомни слово с подсказкой':'Сначала ответь вслух')+'</p>'+btn('reveal',hint?'Показать ответ':'Сверить ответ','primary wide')
 }
 if(d&&db.auto)speak(id,true);else window.speechSynthesis?.cancel()
 start=performance.now();elapsed=0;paused=false
}
function choice(i){
 const item=db.session.queue[0],w=words[item.id]
 if(answer||!item.options||!(i===-1||item.options.includes(i)))return
 answer=true;recallMs=Math.round(elapsed+performance.now()-start)
 item.assisted=true;item.choice=true
 if(!save())return
 if(i===item.id){
  $('#reveal').innerHTML='<div class="correct">'+ic('check')+' Верно</div><h3>'+h(w.ru)+'</h3>'
  $('#controls').innerHTML=btn('correctNext','Дальше','primary wide')
  feedbackTimer=setTimeout(()=>{if(page==='lesson'&&db.session?.queue[0]===item&&!document.hidden)advance(true)},800)
 }else{
  $('#reveal').innerHTML='<small>Правильный перевод</small><h3>'+h(w.ru)+'</h3>'+illustration(w)
  $('#controls').innerHTML='<p class="center">Попробуем ещё раз чуть позже</p>'+btn('no','Дальше','primary wide')
 }
}
function reveal(help){
 const {id,d}=db.session.queue[0],w=words[id]
 hint=hint||help
 if(recallMs===null)recallMs=Math.round(elapsed+performance.now()-start)
 db.session.queue[0].assisted=true;if(!save())return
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
 const s=db.session,ms=Math.max(0,Math.round(elapsed+performance.now()-start))
 const item=s.queue[0]
 Model.act(s,ok,ms,hint)
 const ev=s.events[s.events.length-1]
 if(ev.d===2){const w=words[ev.id],j=Lab.groups.findIndex(g=>g.includes(w.en));if(j>=0){ev.lab=j;ev.paint=preferredArt(w)}}
 if(item.choice)ev.mode='choice'
 if(recallMs!==null)ev.recallMs=recallMs
 if(ev.d===0&&ambiguous(words[ev.id]))ev.initialShown=true
 if(s.queue.length){if(save())learn();return}
 summary(s)
}
function scoreLine(title,events){
 const eligible=events.filter(e=>!e.initialShown)
 const value=eligible.length?eligible.filter(e=>e.ok&&!e.hint).length+' из '+eligible.length:'—'
 return events.length?'<div class="scoreline"><span>'+title+'</span><b>'+value+'</b></div>':''
}
function nextStep(s){
 const back=btn('home','На главную','primary wide')
 if(!s.daily)return back
 const p=planToday()
 if(p.kind==='done')return '<p class="center">'+planNote(p)+'</p>'+back
 const text=p.kind==='review'?'Повторить ещё · '+p.ids.length:'Учить '+newWords(p.ids.length)
 return '<div class="reminder">'+ic(p.kind==='review'?'again':'star')+'<span>'+planNote(p)+'</span></div>'+
  btn('daily',text+ic('go'),'primary wide')+btn('home','На главную','link wide')
}
function result40(s){
 const results=s.ids.map(id=>[Model.measured(s,id,0),Model.measured(s,id,1)])
 const en=results.map(pair=>pair[0]).filter(Boolean)
 const ru=results.map(pair=>pair[1]).filter(Boolean)
 const both=results.filter(pair=>pair.every(Boolean))
 const pairs=both.map(pair=>({ok:pair.every(e=>e.ok&&!e.hint),initialShown:pair.some(e=>e.initialShown)}))
 const missed=Model.wrong(s,s.review?1:3)
 const remaining=s.remaining||[]
 const next=Math.min(...s.ids.map(i=>db.cards[i].due))
 const clean=results.every(pair=>pair.filter(Boolean).every(e=>e.ok&&!e.initialShown))
 const early=s.events.filter(e=>e.pass===1&&e.d===0)
 const heading=s.review?'Повторение':clean?'Отлично!':'Урок пройден'
 const wordsLine=ids=>ids.map(i=>h(words[i].en)).join(', ')
 const hidden=en.filter(e=>e.initialShown).length
 show('done',head('Итоги')+'<section class="summary"><h2>'+heading+'</h2><p>'+fmt(s.ids.length)+' · '+duration(s.events)+'</p></section>'+
  '<section class="box"><h2>'+(s.review?'Первая попытка':'Финал без подсказок')+'</h2>'+
  scoreLine('На английский',en)+scoreLine('На русский',ru)+scoreLine('В обе стороны',pairs)+
  (hidden?'<p>С первой буквой · '+hidden+'. Отдельно от самостоятельных ответов.</p>':'')+
  (!s.review?'<details><summary>Как прошёл урок</summary>'+scoreLine('На английский в первом круге',early)+
   '<p>Затем ты снова вспомнил слова, а в финале проверил весь набор вразброс.</p></details>':'')+
  (missed.length?'<details><summary>Потренировали ещё · '+missed.length+'</summary><p>'+wordsLine(missed)+'</p>'+
   '<p>Исправления не меняют результат проверки.</p></details>':'')+
  (remaining.length?'<p><b>Ещё трудно · '+remaining.length+'</b><br>'+wordsLine(remaining)+'</p>':missed.length?'<p>Все трудные слова получились при повторе.</p>':'')+
  '<p>Следующее повторение из этого набора — '+date(next)+'</p></section>'+
  nextStep(s)+btn('spell','Диктант по этому набору','soft wide')+btn('stats','Мой прогресс','link wide'))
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
  seen.add(e.id);return !e.initialShown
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
  show('done',head('Диктант')+'<section class="face center"><h2>'+(ids.length-missed.length)+' из '+ids.length+'</h2><p>Написано верно с первой попытки</p></section>'+
  (missed.length?'<section class="box"><h2>Ещё раз</h2><p>'+missed.map(i=>h(words[i].en)).join(' · ')+'</p>'+btn('retrySpell','Повторить ошибки · '+missed.length,'primary wide')+'</section>':'')+btn('home','На главную','soft wide'))
  return
 }
 const w=words[ids[index]]
 const same=ambiguous(w)
 show('spell','<header>'+btn('home',ic('x'),'icon','Сохранить и выйти')+'<b>Диктант</b><small>'+(index+1)+' из '+ids.length+'</small></header><progress aria-label="Диктант" max="'+ids.length+'" value="'+index+'"></progress><section class="face center"><h2>'+h(recallLabel(w))+'</h2>'+btn('say:'+w.i,ic('sound')+'Послушать','soft listen')+'<p>Напиши по-английски'+(targetForm(w)?' · '+targetForm(w):'')+(same?' · первая буква '+h(w.en[0]):'')+'</p><form id="typing"><input id="entry" type="text" lang="en" aria-label="Напиши по-английски" placeholder="Слово или фраза" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button class="primary wide">Проверить</button></form><div id="result"></div></section>'+btn('home','Продолжить позже','link wide'))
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
function dictionary(){
 show('book',head('Словарь')+'<input id="q" type="search" placeholder="Слово, перевод или ключ" aria-label="Поиск" value="'+h(query)+'"><div class="filters"><select id="grade" aria-label="Рекомендуемый класс">'+options(['2','3','4'],grade,'Класс')+'</select><select id="theme" aria-label="Тема">'+options(words.map(w=>w.theme),theme,'Все темы')+'</select><select id="book" aria-label="Раздел Spotlight">'+options(words.flatMap(w=>w.books),book,'Spotlight')+'</select><select id="statusFilter" aria-label="Статус">'+options(['Мои слова',...(stages.size?['Маршрут']:[]),'Новые','Выбрано','Уже знаю','В работе','На повторение'],statusFilter,'Статус')+'</select></div><div class="section">'+btn('paste','Вставить список','link')+btn('clear','Сбросить фильтры','link')+'</div>'+(statusFilter==='Выбрано'?'':btn('journey','Тематические подборки '+ic('go'),'link wide'))+'<div id="results"></div><div id="pick"></div>')
 $('#q').oninput=e=>{query=e.target.value;limit=40;results()}
 $('#grade').onchange=e=>{grade=e.target.value;book='';$('#book').value='';results()}
 $('#theme').onchange=e=>{theme=e.target.value;results()}
 $('#book').onchange=e=>{book=e.target.value;grade='';$('#grade').value='';results()}
 $('#statusFilter').onchange=e=>{statusFilter=e.target.value;results()}
 results()
}
let filtered=[]
function results(){
 const q=norm(query).replace(/[.!?]+$/,'').replace(/\s+/g,' ')
 filtered=words.filter(w=>(!grade||w.grade==grade||w.books.some(b=>b.startsWith('Spotlight '+grade+' ')))&&(!theme||w.theme===theme)&&(!book||w.books.includes(book))&&(!q||norm([w.en,w.ru,w.cue,...(w.lookups||[])].join(' ')).includes(q))&&(!statusFilter||({'Мои слова':!!w.custom,'Маршрут':stages.has(w.route),'Новые':fresh(w.i),'Выбрано':db.picked.includes(w.i),'Уже знаю':db.known.includes(w.i),'В работе':!!db.cards[w.i],'На повторение':db.cards[w.i]?.due<=day()})[statusFilter])).sort((a,b)=>Number(matchesHead(b,q))-Number(matchesHead(a,q))||Number(b.en===query.trim())-Number(a.en===query.trim())||Number(norm(b.ru)===q)-Number(norm(a.ru)===q)||Number(norm(b.en).startsWith(q))-Number(norm(a.en).startsWith(q))||Number(!!a.custom)-Number(!!b.custom)||a.en.localeCompare(b.en))
 $('#results').innerHTML='<div class="section"><small>Найдено '+filtered.length+'</small>'+btn('select','Выбрать до 100','link','',!filtered.length)+'</div>'+filtered.slice(0,limit).map(w=>'<div class="item">'+audio(w.i)+btn('detail:'+w.i,h(w.en)+'<small>'+h(w.ru)+'</small>','word')+btn('pick:'+w.i,ic(db.picked.includes(w.i)?'check':'plus'),'icon '+(db.picked.includes(w.i)?'selected':''),'Выбрать '+h(w.en))+'</div>').join('')+(filtered.length>limit?btn('more','Показать ещё','soft wide'):'')+(!filtered.length?'<p>Попробуй другое слово или сбрось фильтры.</p>':'')
 $('#pick').innerHTML=db.picked.length?'<div class="pickActions">'+btn('unpick',ic('x'),'icon','Снять выбор')+btn('pickedSpell','Диктант','soft')+btn('picked','Учить · '+db.picked.length,'primary')+'</div>':''
}
function paste(){
 popup('<h2>Домашнее задание</h2><p>Вставь до 100 английских слов или фраз через запятую или с новой строки.</p><textarea id="list" aria-label="Список слов" placeholder="mug, cat, good morning"></textarea><div id="match" role="status"></div>'+btn('parse','Найти слова','primary wide'))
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
function clearFilters(){theme=grade=book=statusFilter=query='';limit=40}
function detail(i){
 let w=words[i],r=db.cards[i],all=db.log.flatMap(l=>l.events.filter(x=>x.id===i))
 popup('<div class="center"><h2>'+h(w.en)+'</h2>'+audio(i)+'<h3>'+h(w.ru)+'</h3>'+(w.cue?'<p class="keyHint">'+h(w.cue)+'</p>':'')+'<small>'+h(w.books.join(' • ')||(w.custom?'Мои слова':w.theme+' · '+w.grade+' класс (ориентир)'))+'</small>'+picture(w)+(w.variants?.length?'<p>Ещё можно написать <b lang="en">'+h(w.variants.join(', '))+'</b></p>':'')+(w.context?'<p>'+h(w.context)+'</p>':'')+(r?'<p>Ответов '+all.filter(x=>x.d!==2).length+' · ошибок '+all.filter(x=>!x.ok).length+' · подсказок '+all.filter(x=>x.hint).length+'</p><p>Повторить '+date(r.due)+'</p>':'')+(db.known.includes(i)?btn('unknown:'+i,'Вернуть в новые','link'):'')+btn('one:'+i,'Потренироваться','primary wide')+relatedCards(w)+'</div>')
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
function lastSet(){
 let l=null,ids=[]
 for(let j=db.log.length-1;j>=0;j--){
  const x=db.log[j]
  if(x.review||x.edition!==40)continue
  const added=x.added||[]
  if(added.length){l=x;ids=added;break}
 }
 if(!l)return ''
 const pool=new Set(ids)
 const picked=ev=>ev.filter(e=>pool.has(e.id))
 const en=picked(l.events).filter(e=>e.d===0&&e.pass===3)
 const row=(name,a)=>{
  const checked=a.filter(e=>!e.initialShown)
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
  '<details><summary>Слова набора</summary><p>'+ids.map(id=>h(words[id].en)).join(', ')+'</p></details></section>'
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
  '<details><summary>Как меняется план</summary><p>Знакомые слова считаем отдельно. Свои слова из домашних заданий идут в общую статистику.</p>'+
  '<p>Начинаем с 10 новых слов. Чтобы взять больше, нужно пройти два полных набора подряд. В каждом назови по-английски без помощи хотя бы 95% слов в финале и 80% на следующий день. Чтобы перейти к 25 словам и дальше, вспомни ещё и через неделю хотя бы 70% слов из набора текущего размера.</p>'+
  '<p>Если ошибок много, новых слов будет меньше. Сначала идёт повторение. Ориентир на день — '+(db.minutes||20)+' мин. Его можно изменить в настройках. Таймера нет.</p></details></section>'
}
function stats(){
 const events=db.log.flatMap(x=>x.events),answers=events.filter(e=>e.d!==2&&!e.bridge)
 const line=(t,n)=>'<div class="scoreline"><span>'+t+'</span><b>'+n+'</b></div>'
 const dates=['Первый круг','Через день','Через неделю','Через 30 дней']
 const rows=[0,1,7,30].map((d,j)=>{
  const a=firstRecall(d),right=a.filter(e=>e.ok).length
  return '<div class="recap">'+line(dates[j],a.length?right+' из '+a.length+' · '+pct(a):'Нет проверки')+(a.length?'<progress value="'+right+'" max="'+a.length+'" aria-label="'+dates[j]+'"></progress>':'')+'</div>'
 }).join('')
 const missed=new Set()
 for(const l of db.log)for(const e of (l.edition===40?l.events.filter(e=>e.d===0&&e.pass===(l.review?1:3)&&!e.initialShown):independent(l))){
  if(e.ok&&!e.hint)missed.delete(e.id)
  else missed.add(e.id)
 }
 const writing=db.writing||[]
 const recent=db.log[db.log.length-1]
 const ratio=a=>a.length?a.filter(e=>e.ok&&!e.hint).length+' из '+a.length:'—'
 const main=recent?'<section class="box"><h2>Вспоминаю без подсказки</h2><p>Сколько слов получилось назвать по-английски с первой попытки.</p>'+rows+'<details><summary>Как считаем</summary><p>Берём первый ответ по твоей отметке в день знакомства и в указанные дни после него. С подсказкой ответ не засчитывается. Пропущенные дни и задания с открытой первой буквой исключены. Если в этот день ты сначала заново учил слово, его проверка не входит в результат повторения.</p></details></section>':'<section class="box"><h2>Первый результат</h2><p>После занятия здесь будет видно, сколько английских слов удалось вспомнить без помощи. Завтра сравним результат.</p>'+btn(db.session?'resume':'daily',db.session?'Продолжить':'Начать занятие','primary wide')+'</section>'
 show('stats',head('Мой прогресс')+metrics()+'<p class="definition">Слово закреплено после трёх успешных повторений подряд в обе стороны.</p>'+courseProgress()+lastSet()+main+
 (missed.size?'<section class="box"><h2>Пока трудно</h2><p>На последней проверке понадобилась помощь или в ответе была ошибка.</p><div class="hard">'+[...missed].slice(-8).map(i=>btn('detail:'+i,h(words[i].en),'soft')).join('')+'</div></section>':'')+
 (recent?'<section class="box"><h2>Последнее занятие</h2>'+line('Проверено',fmt(new Set(recent.events.map(x=>x.id)).size))+line('Первая попытка',ratio(independent(recent)))+line('Время',duration(recent.events))+btn('spell','Диктант по этим словам','soft wide')+'</section>':'')+
 (writing.length||recent?'<details class="box"><summary>Все занятия</summary>'+line('Занятий',db.log.length)+line('Время',duration(events))+line('Выбор перевода',ratio(answers.filter(x=>x.mode==='choice')))+line('Написано верно',ratio(writing))+line('Уже знаю',db.known.length)+btn('export','Скачать отчёт','link wide')+'</details>':''))
}
function settings(){
 popup('<h2>Настройки</h2><label for="minutes">План на день</label><select id="minutes">'+
  Model.minutes.map(m=>'<option value="'+m+'" '+(m===(db.minutes||20)?'selected':'')+'>'+m+' минут</option>').join('')+
  '</select><p>По времени прошлых ответов подберём объём. Это ориентир, урок не прервётся.</p><label><input id="auto" type="checkbox" '+(db.auto?'checked':'')+'> Произносить автоматически</label><p>Для работы без сети нужен английский голос на устройстве.</p><label><input id="oral" type="checkbox" '+(db.oral?'checked':'')+'> Оба перевода вслух</label><p>Убирает выбор перевода из первого круга. Во втором круге, в финале и на повторении ответ всегда устный. Микрофон не используется.</p><h3>Мои данные</h3><p>Прогресс и свои слова хранятся в этом браузере. Скачай копию перед очисткой данных или сменой устройства.</p>'+btn('backup','Скачать копию','soft wide')+btn('restore','Восстановить из файла','soft wide')+'<input hidden type="file" id="file" accept=".json"><p>Класс и подборки Spotlight помогают искать слова. Состав учебников может отличаться.</p><small>WordScene 4.0 · '+catalogue.length+' слов и выражений</small><p><a href="ATTRIBUTION.md">Источники и лицензии</a></p>')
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
 const button=e.target.closest('button[data-a]')
 if(!button||button.disabled)return
 const [a,n]=button.dataset.a.split(':'),i=+n
 if(['home','book','stats','close'].includes(a))window.speechSynthesis?.cancel()
 if(['home','stats','book'].includes(a))modal.close()
 switch(a){
 case 'close':modal.close();if(page==='lesson')learn();break
 case 'home':home();break
 case 'book':dictionary();break
 case 'stats':stats();break
 case 'settings':settings();break
 case 'backup':download(true);break
 case 'export':download(false);break
 case 'restore':$('#file').click();break
 case 'how':how();break
 case 'phrase':speak(i,false,words[i].example||words[i].sample);break

 case 'trip':case 'journey':if(!pauseFirst()){stages=new Set(a==='trip'?[i]:Journey.routes.map((_,j)=>j));tour()}break
 case 'route':if(stages.has(i))stages.delete(i);else stages.add(i);tour();break
 case 'allroutes':stages=stages.size===10?new Set():new Set(Journey.routes.map((_,j)=>j));tour();break
 case 'browse':clearFilters();statusFilter='Маршрут';modal.close();dictionary();break
 case 'tourStart':begin(tourIds([...stages]));break
 case 'onlyNew':begin(tourIds([...stages]).filter(fresh));break
 case 'tourSelect':pool=tourIds([...stages]).filter(fresh);routePool=pool.slice();chosen=[];pos=0;size=pool.length;screening();break
 case 'spell':spellStart();break
 case 'spellNext':case 'continueSpell':spell();break
 case 'pickedSpell':spellStart(db.picked);break
 case 'retrySpell':spellStart(spellErrors);break
 case 'daily':startDaily();break
 case 'known':replaceKnown();break
 case 'choose':if(!pauseFirst())choose();break
 case 'size':size=i;choose();break
 case 'screen':startPicking();break
 case 'draft':startPicking(db.draft);break
 case 'resetDraft':if(confirm('Начать подбор заново? Уже знакомые слова останутся отмечены.')){delete db.draft;if(save()){home();choose()}}break
 case 'add':pickNew(false);break
 case 'skip':pickNew(true);break
 case 'early':begin(chosen);break
 case 'review':begin(due().slice(0,25),true,true);break
 case 'say':speak(i);break
 case 'gap':if(db.session?.queue[0]?.gap){delete db.session.queue[0].gap;if(save())learn()}break
 case 'recallOK':{
  const s=db.session,q=s?.queue[0]
  if(!s||s.review||!q||q.gap||hint||q.assisted||s.edition!==40||q.d===2||![1,2].includes(q.pass))break
  recallMs=Math.round(elapsed+performance.now()-start)
  advance(true);break
 }
 case 'pause':pauseLesson();break
 case 'partial':partial();break
 
 case 'pickedListHome':clearFilters();statusFilter='Выбрано';dictionary();break
 case 'answer':choice(i);break
 case 'correctNext':advance(true);break
 case 'resume':modal.close();learn();break
 case 'drop':if(confirm('Удалить занятие на паузе?')){db.session=null;save();modal.close();home()}break
 case 'next':if(db.session?.queue[0]?.d===2)advance(true);break
 case 'yes':case 'no':if(answer&&db.session)advance(a!=='no');break
 case 'reveal':reveal(false);break
 case 'help':reveal(true);break
 case 'paste':paste();break
 case 'parse':parse();break
 case 'clear':clearFilters();dictionary();break
 case 'more':limit+=40;results();break
 case 'detail':detail(i);break
 case 'unknown':db.known=db.known.filter(x=>x!==i);save();modal.close();dictionary();break
 case 'one':begin([i],!!db.cards[i]);break
 case 'pick':if(db.picked.includes(i))db.picked=db.picked.filter(x=>x!==i);else if(db.picked.length<100)db.picked.push(i);else note('В наборе уже 100 слов');save();results();break
 case 'select':db.picked=[...new Set([...db.picked,...filtered.map(w=>w.i)])].slice(0,100);save();results();break
 case 'unpick':db.picked=[];if(statusFilter==='Выбрано'){statusFilter='';$('#statusFilter').value=''}save();results();break
 case 'picked':begin(db.picked);break
 }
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
 catalogue=prepare(base,extra);course=Model.course(catalogue);db.catalogueSize=catalogue.length;syncWords()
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
