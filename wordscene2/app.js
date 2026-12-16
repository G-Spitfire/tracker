'use strict'
const $=q=>document.querySelector(q), root=$('#root'),nav=$('nav'),modal=$('dialog')
const paths={
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',stats:'M5 20V13M12 20V4M19 20V9',gear:'M4 6H14M18 6H21M4 18H7M11 18H21M14 3H18V9H14ZM7 15H11V21H7Z',go:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',plus:'M5 12H19M12 5V19',check:'M4 12L9 17 20 6',again:'M3 10A9 9 0 1 1 5 18M3 4V10H9',x:'M5 5L19 19M19 5L5 19',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',list:'M8 5H21M8 12H21M8 19H21M3 5H3.2M3 12H3.2M3 19H3.2',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L16 14'}
const ic=n=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='',dis=false)=>'<button data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+(dis?' disabled':'')+'>'+t+'</button>'
const close=btn('close',ic('x'),'icon','Закрыть'),gear=btn('settings',ic('gear'),'icon','Настройки')
const fmt=n=>n+' '+(n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов')
const norm=s=>s.toLowerCase().replaceAll('é','e').replaceAll('ё','е').replace(/[’‘]/g,"'").trim()
const key='wordscene2.v1', day=Model.day
let recallMs=null
let db={v:1,auto:true,cards:{},known:[],log:[],picked:[],session:null},words=[],page='home',size=10,query='',theme='',grade='',book='',statusFilter='',limit=40,toastTimer,answer=false,hint=false,start=0,elapsed=0,paused=false,blocked=false
function note(t){if(modal.open){const el=document.createElement('p');el.textContent=t;modal.append(el);el.scrollIntoView({block:'nearest'});return}$('#note').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#note').textContent='',4200)}
let savedValue=null
function save(){
 try{
  if(blocked)throw Error()
  const current=localStorage.getItem(key)??null
  if(current!==savedValue){
   const newer=JSON.parse(current)
   if(!valid(newer))throw Error()
   db=newer;savedValue=current;modal.close();home()
   note('Прогресс изменился в другой вкладке. Загружена свежая версия.')
   throw new Error('conflict')
  }
  const value=JSON.stringify(db)
  localStorage.setItem(key,value);savedValue=value
 }catch(err){if(err.message==='conflict')return false;note('Нет доступа к памяти. Сохрани копию в настройках.')}return true}
function popup(html){modal.innerHTML='<header><b>WordScene</b>'+close+'</header>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const due=()=>Object.keys(db.cards).map(Number).filter(i=>db.cards[i].due<=day()).sort((a,b)=>db.cards[a].due-db.cards[b].due)
const fresh=i=>!db.cards[i]&&!db.known.includes(i)
function speak(i,auto=false,text=words[i].en){
 if(!window.speechSynthesis){if(!auto)note('Озвучивание недоступно');return}
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.lang='en-GB';u.rate=.85
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'))
 u.voice=voices.find(v=>v.localService&&v.lang==='en-GB')||voices.find(v=>v.lang==='en-GB')||voices.find(v=>v.localService)||null
 u.onerror=e=>{if(!auto&&!['canceled','interrupted'].includes(e.error))note('Проверь, установлен ли английский голос')}
 speechSynthesis.speak(u)
}
function head(title){return '<header><h1>'+title+'</h1>'+gear+'</header>'}
function show(p,html){
 page=p;root.innerHTML=html;nav.hidden=p==='lesson'
 nav.innerHTML=[['home','Главная'],['book','Словарь'],['stats','Прогресс']].map(([a,t])=>btn(a,ic(a)+t,p===a?'active':'')).join('')
 window.scrollTo(0,0)
}
const trail=()=>Object.values(Journey.cards).map(c=>words.find(w=>w.en===c.en))
const tourIds=r=>trail().filter(w=>r.includes(w.route)).map(w=>w.i)
const routeArt=['tree','mug','shark','star','train','plum','ball','castle','money','between']
let stages=new Set(),typed=null
function trailStatus(){
 const ids=trail().map(w=>w.i)
 return {seen:ids.filter(i=>db.cards[i]).length,passed:ids.filter(i=>db.cards[i]?.step>=1).length}
}
function home(){
 const n=due().length,s=db.session,total=Object.keys(db.cards).length,progress=trailStatus()
 const row=(a,i,title,sub)=>btn(a,'<i>'+ic(i)+'</i><span>'+title+'<small>'+sub+'</small></span>'+ic('go'),'row')
 const route=Journey.routes.findIndex((_,j)=>tourIds([j]).some(i=>fresh(i)))
 const left=tourIds([route]).filter(fresh)
 const title=s?'Продолжим?':n?'Пора повторить':route<0?'Новые слова':Journey.routes[route]
 const sub=s?fmt(s.ids.length)+' · '+Math.floor(progressOf(s)*100)+'% пройдено':n?fmt(n)+' на сегодня':route<0?'Словарь · '+words.length:'Маршрут '+(route+1)+' из 10 · '+fmt(left.length)
 show('home',head('<img src="fox.svg" alt="">WordScene <sup>2.5</sup>')+
 '<section class="hero"><img src="fox.svg" alt=""><div><small>'+sub+'</small><h2>'+title+'</h2>'+
 btn(s?'resume':n?'review':route<0?'choose':'quick:'+route,(s?'Продолжить':n?'Повторить':'Начать')+ic('go'),'primary')+'</div></section>'+
 row('trials','star','7 способов запомнить','70 карточек · сравнить рисунки')+
 '<div class="section"><h2>Путешествие</h2>'+btn('journey','Все 100 слов '+ic('go'),'link')+'</div>'+
 '<div class="pair">'+btn('preview','Уроки 6–10','soft')+btn('gallery:5','Галерея маршрутов','soft')+'</div>'+'<div class="path" style="margin-top:12px">'+Journey.routes.map((name,j)=>{
 const count=tourIds([j]).filter(i=>db.cards[i]).length
 return btn('trip:'+j,Journey.scene(Journey.cards[routeArt[j]])+'<small>'+count+'/10</small>',count===10?'complete':route===j?'current':'',name)
 }).join('')+'</div><div class="trailCaption"><span>'+progress.seen+' из 100 в работе</span><span>После повторения · '+progress.passed+'</span></div>'+
 '<div class="section"><h2>Мои занятия</h2>'+btn('how','Как учить?','link')+'</div>'+
 (db.picked.length?row('pickedListHome','check','Моя подборка',fmt(db.picked.length)+' в словаре'):'')+
 row('paste','list','Домашнее задание','Вставь слова из учебника')+
 row('choose','star','Подобрать слова','От 5 до 100 незнакомых слов')+
 row('book','book','Словарь','Темы, классы и Spotlight')+
 (n&&s?row('review','again','Повторение',fmt(n)+' на сегодня'):'')+
 '<div class="section"><h2>Мой прогресс</h2>'+btn('stats','Подробнее','link')+'</div>'+metrics()+
 (total&&!n?'<p class="center">Следующее повторение — '+date(Math.min(...Object.values(db.cards).map(x=>x.due)))+'</p>':''))
}
function gallery(j){
 const items=trail().filter(w=>w.route===j)
 popup('<div class="section">'+btn('gallery:'+((j+9)%10),'←','soft','Назад')+'<b>'+(j+1)+' / 10</b>'+btn('gallery:'+((j+1)%10),'→','soft','Далее')+'</div><h2>'+h(Journey.routes[j])+'</h2><p>Просмотр без оценок. Прогресс не меняется.</p>'+
 items.map(w=>'<article class="frame"><div class="section"><h3>'+h(w.en)+'</h3>'+audio(w.i)+'</div><p>'+h(w.ru)+'</p>'+journeyPicture(w)+'</article>').join('')+btn('gallery:'+((j+1)%10),'Следующая серия →','primary wide'))
}
function tour(){
 const ids=tourIds([...stages]),newIds=ids.filter(fresh)
 popup('<h2>Путешествие</h2><p>Отмечено маршрутов · '+stages.size+'. В каждом по 10 слов.</p>'+
 Journey.routes.map((r,j)=>btn('route:'+j,Journey.scene(Journey.cards[routeArt[j]])+'<span>'+r+'<small>'+fmt(tourIds([j]).filter(fresh).length)+' без отметок</small></span>'+ic(stages.has(j)?'check':'plus'),'route '+(stages.has(j)?'on':''))).join('')+
 '<div class="section">'+btn('allroutes',stages.size===10?'Снять выбор':'Все 100 слов','link')+btn('browse','Список слов','link','',!ids.length)+'</div>'+
 btn('tourStart','Начать · '+ids.length,'primary wide','',!ids.length)+
 (newIds.length&&newIds.length!==ids.length?btn('onlyNew','Только новые · '+newIds.length,'soft wide'):'')+
 (newIds.length?btn('tourSelect','Отметить знакомые перед стартом','link wide'):''))
}
function how(){
 popup('<h2>Как учить слова</h2><p>Послушай английское слово и повтори его вслух. Представь, что происходит на картинке.</p>'+Journey.scene(Journey.cards.mug)+'<h3>mug · кружка</h3><p>Маг сидит в кружке. Слово «маг» помогает вспомнить образ. Произноси mug так, как слышишь в записи.</p>'+audio(words.find(w=>w.en==='mug').i)+'<p>После нескольких карточек скажи слово вслух и сверь ответ. Потом выбери перевод. Завтра попробуй вспомнить в обе стороны без вариантов. Приложение не записывает голос.</p><p>Завтра открой «Повторение». После занятия можно проверить и написание.</p>'+btn('close','Понятно','primary wide'))
}
function choose(){
 if(![5,10,15,25,50,75,100].includes(size))size=10
 popup('<h2>Сколько слов?</h2><p>Начнём с короткого блока. В любой момент можно сделать паузу.</p><div class="sizes">'+[5,10,15,25,50,75,100].map(n=>btn('size:'+n,n,size===n?'selected':'')).join('')+'</div><p>Выбери незнакомые слова. Знакомые пропустим.</p>'+btn('screen','Подобрать слова '+ic('go'),'primary wide'))
}
let pool=[],chosen=[],pos=0
function screening(){
 while(pos<pool.length&&words[pool[pos]].cue&&chosen.some(i=>words[i].cue===words[pool[pos]].cue))pos++
 if(chosen.length>=size||pos>=pool.length){
  if(chosen.length)return begin(chosen)
  return popup('<h2>Новых слов нет</h2><p>Знакомые слова доступны в словаре.</p>'+btn('book','В словарь','primary wide'))
 }
 let i=pool[pos]
 popup('<small>Выбрано '+chosen.length+' из '+size+'</small><div class="center"><h2 lang="en">'+h(words[i].en)+'</h2>'+audio(i)+'<details><summary>Посмотреть перевод</summary>'+h(words[i].ru)+'</details></div><div class="pair">'+btn('skip','Уже знаю','soft')+btn('add','Хочу учить','primary')+'</div>'+(chosen.length?btn('early','Начать с выбранными','link wide'):''))
}
function pauseFirst(){
 if(!db.session)return false
 popup('<h2>Есть занятие на паузе</h2><p>Продолжи его или заверши без записи результата. Выбор в словаре сохранится.</p>'+btn('resume','Продолжить','primary wide')+btn('drop','Удалить незавершённое занятие','soft wide'))
 return true
}
function begin(ids,review=false,scheduled=false){
 if(pauseFirst())return
 if(!ids.length)return note('Выбери хотя бы одно слово')
 db.session=Model.begin(ids.slice(0,100),review,scheduled?db.cards:null)
 db.picked=db.picked.filter(i=>!ids.includes(i));db.known=db.known.filter(i=>!ids.includes(i))
 modal.close();if(save())learn()
}
const audio=i=>btn('say:'+i,ic('sound'),'icon audio','Послушать слово')
function picture(w){
 if(w.story)return journeyPicture(w)
 if(w.original&&w.en!=='head')return '<div class="art">'+WordSceneIllustrations.render(w)+'</div><p>'+h(w.scene)+'</p>'
 if(w.sample)return '<p class="story" lang="en">'+h(w.sample)+'</p>'
 const extra=hooks[w.en]||extraHint(w)
 return '<div class="symbol">'+(extra?.[0]||'')+'</div><p>'+h(extra?.[1]||('Представь '+(w.theme==='Действия и общение'?'это действие':'ситуацию с этим словом')+'. Закрой перевод ладонью и повтори вслух.'))+'</p>'
}
let feedbackTimer=null
function clearFeedback(){clearTimeout(feedbackTimer);feedbackTimer=null}
function journeyPicture(w){
 return illustration(w)+'<div class="story">'+h(w.story)+'</div><details class="usage"><summary>Фраза со словом</summary><div class="example">'+btn('phrase:'+w.i,ic('sound'),'icon audio','Послушать пример')+'<span>'+exampleLine(w)+'<small>'+h(w.translation)+'</small></span></div></details>'
}
function progressOf(s){
 const pending=s.queue.length+s.left.length*3
 return s.events.length/Math.max(1,s.events.length+pending)
}
function learn(){
 clearFeedback()
 const s=db.session,item=s.queue[0],{id,d}=item,w=words[id],study=d===2
 const similar=d===0&&words.some(x=>x.i!==id&&x.ru===w.ru)
 const prompt=similar?w.ru+' ('+w.en[0]+'…)':w.ru
 answer=false;hint=!!item.assisted;recallMs=null
 const recognition=d===1&&!s.review&&s.edition===23&&!db.oral&&!hint&&!s.tries[id+':1']
 const introduced=s.ids.length-s.left.length-s.queue.filter(x=>x.d===2).length
 const part=s.group?.length||0
 const counter=study?'Слово '+(introduced+1)+' из '+s.ids.length: s.review?'Повторение':part?'Блок '+s.round+' · '+fmt(part):fmt(s.ids.length)
 const label=study?'Запоминаем':recognition?'Выбери перевод':d?'На русский':'На английский'
 const title=study?(w.story?(Lab.names[w.group]||Journey.routes[w.route]):w.theme):recognition?'Что значит это слово?':d?'Переведи на русский':'Скажи по-английски'
 show('lesson','<div class="lesson"><header>'+btn('pause',ic('x'),'icon','Пауза')+'<b>'+label+'</b><small>'+counter+'</small></header><progress aria-label="Ход занятия" max="1" value="'+progressOf(s)+'"></progress><section class="face center '+(study?'study':recognition?'recognition':'recall')+'"><small>'+h(title)+'</small><div class="sayline"><h2 lang="'+(d?'en':'ru')+'">'+h(d?w.en:prompt)+'</h2>'+(d?audio(id):'')+'</div><div id="reveal"></div></section><div id="controls"></div></div>')
 if(study){
  $('#reveal').innerHTML='<h3>'+h(w.ru)+'</h3>'+picture(w)
  const more=s.queue[1]?.d===2
  $('#controls').innerHTML='<p class="center">Повтори вслух и представь образ</p>'+btn('next',(more?'Дальше':'Проверить себя')+ic('go'),'primary wide')
 }else if(recognition){
  item.options=Model.alternatives(id,s.group||s.ids,words)
  $('#reveal').innerHTML='<div class="answers">'+item.options.map((i,k)=>btn('answer:'+i,'<span>'+(k+1)+'</span>'+h(words[i].ru),'option')).join('')+'</div>'
  $('#controls').innerHTML=btn('answer:-1','Пока не знаю','link wide')
 }else{
  $('#reveal').innerHTML='<div class="memory">'+(hint?'Ответ уже открывался':btn('help',ic('star')+(w.story?'Вспомнить по картинке':'Показать первую букву'),'link'))+'</div>'
  $('#controls').innerHTML='<p class="center">Сначала ответь вслух</p>'+btn('reveal',hint?'Показать ответ':'Сверить ответ','primary wide')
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
  $('#reveal').innerHTML='<small>Правильный перевод</small><h3>'+h(w.ru)+'</h3>'+(w.story?illustration(w):'')
  $('#controls').innerHTML='<p class="center">Попробуем ещё раз чуть позже</p>'+btn('no','Дальше','primary wide')
 }
}
function reveal(help){
 const {id,d}=db.session.queue[0],w=words[id]
 hint=hint||help
 if(recallMs===null)recallMs=Math.round(elapsed+performance.now()-start)
 db.session.queue[0].assisted=true;if(!save())return
 if(help){
  $('#reveal').innerHTML=w.story?illustration(w):'<h3>'+h((d?w.ru:w.en)[0])+'…</h3>'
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
 const ready=s.ids.filter(id=>s.events.some(e=>e.id===id)&&!s.left.includes(id)&&!s.queue.some(x=>x.id===id))
 popup('<h2>Пауза</h2><p>Завершено '+ready.length+' из '+s.ids.length+'. Место сохранено.</p>'+btn('resume','Продолжить','primary wide')+btn('home','На главную','soft wide')+
 (ready.length&&!s.review?btn('partial','Завершить с результатом · '+ready.length,'link wide')+'<small>Только полностью пройденные слова попадут в статистику. Остальные останутся в выбранных.</small>':''))
}
function partial(){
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
 if(ev.d===0&&words.some(w=>w.i!==ev.id&&w.ru===words[ev.id].ru))ev.initialShown=true
 if(s.queue.length){if(save())learn();return}
 summary(s)
}
function summary(s){
 Model.finish(db,s);if(!save())return
 const missed=s.ids.filter(i=>!db.cards[i].pass)
 const first=independent(s)
 const record=Math.max(0,...db.log.slice(0,-1).map(l=>independent(l).filter(e=>e.ok).length))
 const score=first.filter(e=>e.ok).length
 const next=Math.min(...s.ids.map(i=>db.cards[i].due))
 const line=(t,events)=>events.length?'<div class="scoreline"><span>'+t+'</span><b>'+events.filter(e=>e.ok).length+' из '+events.length+'</b></div>':''
 const ru=s.ids.map(id=>s.events.find(e=>e.id===id&&e.d===1)).filter(Boolean)
 const stats=line('Назвал по-английски',first)+line('С первой буквой',s.events.filter(e=>e.initialShown&&s.events.find(q=>q.id===e.id&&q.d===0)===e))+line('Выбрал перевод',ru.filter(x=>x.mode==='choice'))+line('Назвал по-русски',ru.filter(x=>x.mode!=='choice'))
 show('done',head('Итоги')+'<section class="summary"><img src="fox.svg" alt=""><h2>'+(score>record&&record?'Новый рекорд!':'Готово!')+'</h2><p>'+fmt(s.ids.length)+' · '+duration(s.events)+'</p></section><section class="box"><h2>С первой попытки</h2>'+stats+'<p>Ближайшее повторение — '+date(next)+'</p>'+(missed.length?'<details><summary>Ещё потренируем · '+missed.length+'</summary>'+missed.map(i=>h(words[i].en)).join(', ')+'</details>':'')+'</section>'+btn('home','На главную','primary wide')+btn('spell','Проверить написание · до 10 слов','soft wide')+btn('stats','Мой прогресс','link wide'))
}
function independent(l){
 const seen=new Set()
 return l.events.filter(e=>{
  if(e.d!==0||seen.has(e.id))return false
  seen.add(e.id);return !e.initialShown
 })
}
function spellStart(){
 const ids=[...new Set(db.log[db.log.length-1].events.map(x=>x.id))].filter(i=>!words.some(w=>w.ru===words[i].ru&&w.i!==i))
 if(!ids.length)return note('В наборе только слова с несколькими переводами')
 typed={ids:Model.mix(ids).slice(0,10),index:0,correct:0}
 spell()
}
function spell(){
 const {ids,index,correct}=typed
 if(index===ids.length){
  show('done',head('Проверка письма')+'<section class="face center"><h2>'+correct+' из '+index+'</h2><p>Написано точно с первой попытки</p></section>'+btn('home','На главную','primary wide')+btn('stats','Мой прогресс','link wide'))
  typed=null;return
 }
 const w=words[ids[index]]
 show('spell','<header>'+btn('home',ic('x'),'icon','На главную')+'<b>Проверка письма</b><small>'+(index+1)+' из '+ids.length+'</small></header><section class="face center"><h2>'+h(w.ru)+'</h2><p>Напиши слово из занятия</p><form id="typing"><input id="entry" type="text" lang="en" aria-label="Английское слово" placeholder="По-английски" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><button class="primary wide">Проверить</button></form><div id="result"></div></section>')
 $('#typing').onsubmit=e=>{
  e.preventDefault()
  const v=norm($('#entry').value)
  if(!v||$('#typing').hidden)return
  const ok=(['March','march','IT','it'].includes(w.en)?$('#entry').value.trim()===w.en:v===norm(w.en))||({start:'begin',begin:'start'}[w.en]===v)
  if(ok)typed.correct++
  typed.index++
  ;(db.writing??=[]).push({day:day(),id:w.i,ok})
  if(!save())return
  $('#typing').hidden=true
  $('#result').innerHTML='<h3>'+(ok?'Верно!':'Сравни написание')+'</h3>'+(ok?'':'<p>'+h(v)+'</p>')+'<h2>'+h(w.en)+'</h2>'+audio(w.i)+btn('spellNext',typed.index===ids.length?'Результат':'Дальше','primary wide')
  if(db.auto)speak(w.i,true)
 }
 $('#entry').focus()
}
const hooks={head:['🙂','Положи ладони на голову.'],jump:['🦘','Покажи, как прыгает кенгуру.'],hello:['👋','Помаши рукой и поздоровайся.'],bye:['👋','Помаши на прощание.'],friend:['🤝','Вспомни лучшего друга.'],teacher:['🧑‍🏫','Представь учителя у доски.'],hand:['✋','Подними ладонь.'],sunny:['☀️','Представь яркое солнце.'],snowy:['🌨️','Представь, как падают снежинки.'],blackboard:['🧑‍🏫','Покажи, как пишешь на доске.'],read:['📖','Открой воображаемую книгу.'],write:['✍️','Напиши слово пальцем в воздухе.'],smile:['😊','Улыбнись!'],clap:['👏','Хлопни в ладоши.'],listen:['👂','Приложи руку к уху.'],look:['👀','Посмотри вдаль.'],drink:['🥤','Сделай воображаемый глоток.'],eat:['🍎','Представь, что кусаешь яблоко.'],morning:['🌅','Вспомни рассвет.'],night:['🌙','Представь луну в окне.']}
function options(arr,v,t){return '<option value="">'+t+'</option>'+[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru')).map(x=>'<option '+(x===v?'selected':'')+'>'+h(x)+'</option>').join('')}
function dictionary(){
 show('book',head('Словарь')+'<input id="q" type="search" placeholder="Слово или перевод" aria-label="Поиск" value="'+h(query)+'"><div class="filters"><select id="grade" aria-label="Рекомендуемый класс">'+options(['2','3','4'],grade,'Класс')+'</select><select id="theme" aria-label="Тема">'+options(words.map(w=>w.theme),theme,'Все темы')+'</select><select id="book" aria-label="Раздел Spotlight">'+options(words.flatMap(w=>w.books),book,'Spotlight')+'</select><select id="statusFilter" aria-label="Статус">'+options(['Путешествие',...(stages.size?['Маршрут']:[]),'Новые','Выбрано','Уже знаю','В работе','На повторение'],statusFilter,'Статус')+'</select></div><div class="section">'+btn('paste','Вставить список','link')+btn('clear','Сбросить фильтры','link')+'</div><div id="results"></div><div id="pick"></div>')
 $('#q').oninput=e=>{query=e.target.value;limit=40;results()}
 $('#grade').onchange=e=>{grade=e.target.value;book='';$('#book').value='';results()}
 $('#theme').onchange=e=>{theme=e.target.value;results()}
 $('#book').onchange=e=>{book=e.target.value;grade='';$('#grade').value='';results()}
 $('#statusFilter').onchange=e=>{statusFilter=e.target.value;results()}
 results()
}
let filtered=[]
function results(){
 const q=norm(query)
 filtered=words.filter(w=>(!grade||w.grade==grade)&&(!theme||w.theme===theme)&&(!book||w.books.includes(book))&&(!q||norm(w.en+' '+w.ru).includes(q))&&(!statusFilter||({'Путешествие':w.route!==undefined,'Маршрут':stages.has(w.route),'Новые':fresh(w.i),'Выбрано':db.picked.includes(w.i),'Уже знаю':db.known.includes(w.i),'В работе':!!db.cards[w.i],'На повторение':db.cards[w.i]?.due<=day()})[statusFilter])).sort((a,b)=>Number(norm(b.en)===q)-Number(norm(a.en)===q)||a.en.localeCompare(b.en))
 $('#results').innerHTML='<div class="section"><small>Найдено '+filtered.length+'</small>'+btn('select','Выбрать до 100','link','',!filtered.length)+'</div>'+filtered.slice(0,limit).map(w=>'<div class="item">'+audio(w.i)+btn('detail:'+w.i,h(w.en)+'<small>'+h(w.ru)+'</small>','word')+btn('pick:'+w.i,ic(db.picked.includes(w.i)?'check':'plus'),'icon '+(db.picked.includes(w.i)?'selected':''),'Выбрать '+h(w.en))+'</div>').join('')+(filtered.length>limit?btn('more','Показать ещё','soft wide'):'')+(!filtered.length?'<p>Попробуй другое слово или сбрось фильтры.</p>':'')
 $('#pick').innerHTML=db.picked.length?'<div class="pair">'+btn('unpick','Очистить','soft')+btn('picked','Учить · '+db.picked.length,'primary')+'</div>':''
}
function paste(){
 popup('<h2>Домашнее задание</h2><p>Вставь слова или фразы на английском через запятую или с новой строки. До 100 за раз.</p><textarea id="list" aria-label="Список слов" placeholder="mug, cat, good morning"></textarea><div id="match"></div>'+btn('parse','Найти слова','primary wide'))
}
function parse(){
 const raw=[...new Set($('#list').value.split(/[,;\n]+/).map(x=>x.trim().replace(/[.!?]+$/,'').replace(/[’‘]/g,"'")).filter(Boolean))]
 const unknown=[],ids=[]
 for(const t of raw){
  let found=words.filter(w=>norm(w.en)===norm(t))
  if(found.length>1&&found.some(w=>w.en===t))found=found.filter(w=>w.en===t)
  if(found.length)ids.push(...found.map(w=>w.i).filter(i=>!ids.includes(i)));else unknown.push(t)
 }
 $('#match').innerHTML='<p>В базе '+ids.length+'. '+(unknown.length?'Не нашлись — '+unknown.map(h).join(', '):'')+'</p>'+(ids.length?btn('pickedList','Посмотреть подборку · '+Math.min(ids.length,100),'soft wide'):'')+(ids.length>100?'<p>Выбраны первые 100.</p>':'')
 if(ids.length)$('#match button').onclick=()=>{db.picked=ids.slice(0,100);save();clearFilters();statusFilter='Выбрано';modal.close();dictionary()}
}
function clearFilters(){theme=grade=book=statusFilter=query='';limit=40}
function detail(i){
 let w=words[i],r=db.cards[i],all=db.log.flatMap(l=>l.events.filter(x=>x.id===i))
 popup('<div class="center"><h2>'+h(w.en)+'</h2>'+audio(i)+'<h3>'+h(w.ru)+'</h3><small>'+h(w.books.join(' • ')||w.theme+' · '+w.grade+' класс (ориентир)')+'</small>'+picture(w)+(w.context?'<p>'+h(w.context)+'</p>':'')+(r?'<p>Ответов '+all.filter(x=>x.d!==2).length+' · ошибок '+all.filter(x=>!x.ok).length+' · подсказок '+all.filter(x=>x.hint).length+'</p><p>Повторить '+date(r.due)+'</p>':'')+(db.known.includes(i)?btn('unknown:'+i,'Вернуть в новые','link'):'')+btn('one:'+i,'Потренироваться','primary wide')+'</div>')
}
const date=t=>new Date(t*86400000).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'})
const duration=e=>{let s=Math.round(e.reduce((a,x)=>a+x.ms,0)/1000);return Math.floor(s/60)+' мин '+s%60+' с'}
const pct=events=>events.length?Math.round(events.filter(x=>x.ok).length*100/events.length)+'%':'—'
function metrics(){
 const m=(n,t)=>'<div><strong>'+n+'</strong><small>'+t+'</small></div>'
 return '<section class="metrics">'+m(Object.keys(db.cards).length,'в работе')+m(Object.values(db.cards).filter(x=>x.step>=3).length,'закреплено')+m(db.log.length,db.log.length%100>=11&&db.log.length%100<=14?'занятий':db.log.length%10===1?'занятие':[2,3,4].includes(db.log.length%10)?'занятия':'занятий')+'</section>'
}
function stats(){
 const events=db.log.flatMap(x=>x.events),answers=events.filter(x=>x.d!==2)
 const line=(t,n)=>'<div class="section"><span>'+t+'</span><b>'+n+'</b></div>'
 const scores=[1,7,30].map(t=>{
  const seen=new Set(),a=answers.filter(x=>{if(x.d!==0||x.initialShown||x.day-db.cards[x.id].start!==t||seen.has(x.id))return false;seen.add(x.id);return true})
  return line('День '+t,a.length?pct(a)+' · '+a.filter(x=>x.ok).length+' из '+a.length:'Нет проверки')
 }).join('')
 const mistakes=new Map()
 for(const x of answers)if(!x.ok)mistakes.set(x.id,(mistakes.get(x.id)||0)+1)
 const hard=[...mistakes].sort((a,b)=>b[1]-a[1]).slice(0,6)
 const first=db.log.flatMap(independent)
 const best=Math.max(0,...db.log.map(l=>independent(l).filter(e=>e.ok).length))
 const writing=db.writing||[]
 const times=first.filter(e=>e.ok&&e.recallMs>0).map(e=>e.recallMs).sort((a,b)=>a-b)
 const insights='<section class="box"><h2>С первой попытки</h2>'+line('На английский',first.length?first.filter(e=>e.ok).length+' из '+first.length:'—')+line('Рекорд за занятие',fmt(best))+line('Время до ответа',times.length?(times[Math.floor(times.length/2)]/1000).toFixed(1)+' с':'—')+'<p>По твоим отметкам. Время — медиана до открытия ответа при успехе без помощи.</p>'+line('Письмо без ошибок',writing.length?writing.filter(x=>x.ok).length+' из '+writing.length:'—')+(db.log.length?btn('spell','Проверить написание','soft wide'):'')+'</section>'
 const largest=Math.max(0,...db.log.filter(l=>!l.review).map(l=>new Set(l.events.map(x=>x.id)).size))
 show('stats',head('Мой прогресс')+metrics()+'<p>Закреплены слова с тремя успешными повторениями подряд.</p>'+insights+'<section class="box"><h2>Мои достижения</h2>'+line('Самый большой набор',fmt(largest))+line('Дней с занятиями',new Set(db.log.map(l=>l.day)).size)+line('Время занятий',duration(events))+line('Уже знал до старта',db.known.length)+'</section><section class="box"><h2>Как я вспоминаю</h2>'+line('На английский',pct(answers.filter(x=>x.d===0)))+line('На русский вслух',pct(answers.filter(x=>x.d===1&&x.mode!=='choice')))+line('Выбор перевода',pct(answers.filter(x=>x.mode==='choice')))+line('Ответов',answers.length)+line('С подсказкой',answers.filter(x=>x.hint).length)+'<p>Устно — по твоим отметкам. Выбор проверяется автоматически. Подсказка не засчитывается как самостоятельный ответ.</p></section><section class="box"><h2>Что осталось в памяти</h2>'+scores+'<p>Первая попытка назвать английское слово в указанный день после знакомства. Пропуски и вопросы с первой буквой исключены.</p></section>'+(hard.length?'<section class="box"><h2>Чаще ошибаюсь</h2>'+hard.map(([id,n])=>btn('detail:'+id,h(words[id].en)+' · '+n,'soft')).join(' ')+'</section>':'')+btn('export','Скачать отчёт без имени','soft wide'))
}
function settings(){
 popup('<h2>Настройки</h2><label><input id="auto" type="checkbox" '+(db.auto?'checked':'')+'> Произносить автоматически</label><p>Для офлайн-озвучки установи английский голос на устройстве.</p><label><input id="oral" type="checkbox" '+(db.oral?'checked':'')+'> Оба перевода вслух</label><p>Включи, чтобы при знакомстве отвечать без вариантов. В плановом повторении оба перевода всегда устные.</p><h3>Мои данные</h3><p>Прогресс хранится только в этом браузере. Скачай копию перед очисткой данных или сменой устройства.</p>'+btn('backup','Скачать копию','soft wide')+btn('restore','Восстановить из файла','soft wide')+'<input hidden type="file" id="file" accept=".json"><p>Фильтр Spotlight включает тематические подборки, а не полный указатель учебника.</p><details><summary>Сверка словаря</summary><p>Из 427 выбранных слов и выражений по 21 модулю в версии 2.3 было 368. Добавили 59, ещё 22 по школьным темам и 4 для новых сцен. Полнота всех изданий не проверена. Класс на карточке — ориентир. При выборе раздела ищи также в соседних классах.</p><p>Книги для учителя · <a href="https://bibl.nbs2.ru/wp-content/uploads/2023/03/Быкова-Дули-Англ-язык.pdf">2 класс</a> · <a href="https://eng4school.ru/uploads/files/spotlight/Spotlight_3_Teacher-s_book.pdf">3 класс</a> · <a href="https://eng4school.ru/uploads/files/spotlight/Spotlight_4_Teacher-s_book.pdf">4 класс</a></p></details><small>WordScene 2.5 · '+words.length+' слов и выражений</small><p><a href="ATTRIBUTION.md">Источники и лицензии</a></p>')
 $('#oral').onchange=e=>{db.oral=e.target.checked;save()}
 $('#auto').onchange=e=>{db.auto=e.target.checked;save()}
 $('#file').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   const x=JSON.parse(await f.text())
   if(!valid(x))throw Error()
   if(confirm('Заменить текущий прогресс данными из копии?')){db=x;blocked=false;save();modal.close();home()}
  }catch{note('Не удалось открыть копию WordScene 2');modal.close()}
 }
}
function valid(x){
 const id=n=>Number.isInteger(n)&&!!words[n],ids=a=>Array.isArray(a)&&a.every(id)
 const ev=e=>id(e.id)&&[0,1,2].includes(e.d)
 const log=l=>Array.isArray(l.events)&&l.events.every(e=>ev(e)&&Number.isFinite(e.ms)&&Number.isInteger(e.day))
 const s=x?.session
 const track=v=>v&&Number.isInteger(v.due)&&Number.isInteger(v.step)&&v.step>=0&&v.step<=5
 return x?.v===1&&(!x.writing||Array.isArray(x.writing)&&x.writing.every(a=>id(a.id)&&x.cards?.[a.id]&&typeof a.ok==='boolean'))&&typeof x.auto==='boolean'&&ids(x.known)&&ids(x.picked)&&x.cards&&Object.entries(x.cards).every(([i,v])=>(!v.tracks||Array.isArray(v.tracks)&&v.tracks.length===2&&v.tracks.every(track))&&id(+i)&&String(+i)===i&&Number.isInteger(v.start)&&Number.isInteger(v.due)&&[0,1,2,3,4,5].includes(v.step))&&Array.isArray(x.log)&&x.log.every(l=>log(l)&&l.events.every(e=>x.cards[e.id]))&&(!s||(ids(s.ids)&&ids(s.left)&&(!s.group||ids(s.group))&&(!s.round||Number.isInteger(s.round))&&s.ids.length>0&&s.ids.length<=100&&Array.isArray(s.queue)&&s.queue.length&&s.queue.every(ev)&&s.hits&&s.tries&&log(s)))
}
function download(backup){
 const data=backup?db:db.log.map(l=>({type:l.review?'review':'practice',events:l.events.map(e=>({...e,word:words[e.id].en,cue:words[e.id].cue||null,day:e.day-db.cards[e.id].start,d:['ru-en','en-ru','learn'][e.d]}))}))
 if(!backup&&db.writing?.length)data.push({type:'spelling',events:db.writing.map(x=>({word:words[x.id].en,ok:x.ok,day:x.day-db.cards[x.id].start}))})
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='wordscene2-'+(backup?'backup':'report')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]')
 if(!button||button.disabled)return
 const [a,n]=button.dataset.a.split(':'),i=+n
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
 case 'phrase':speak(i,false,words[i].example);break
 case 'trials':trials();break
 case 'labResults':scoreTable();break
 case 'mixLab':mixLab();break
 case 'studyLab':mixLab(i);break
 case 'cardLab':case 'compareArt':case 'issues':labCard(i,a);break
 case 'rateLab':rateLab(i);break
 case 'paint':labCard(lastReview.k,lastReview.mode,!!i);break
 case 'usePaint':keepFeedback(lastReview.w,{paint:lastReview.paint});labCard(lastReview.k,lastReview.mode);break
 case 'gallery':gallery(i);break
 case 'preview':if(!pauseFirst()){stages=new Set([5,6,7,8,9]);tour()}break
 case 'trip':case 'journey':if(!pauseFirst()){stages=new Set(a==='trip'?[i]:Journey.routes.map((_,j)=>j));tour()}break
 case 'route':if(stages.has(i))stages.delete(i);else stages.add(i);tour();break
 case 'allroutes':stages=stages.size===10?new Set():new Set(Journey.routes.map((_,j)=>j));tour();break
 case 'browse':clearFilters();statusFilter='Маршрут';modal.close();dictionary();break
 case 'tourStart':begin(tourIds([...stages]));break
 case 'onlyNew':begin(tourIds([...stages]).filter(fresh));break
 case 'tourSelect':pool=tourIds([...stages]).filter(fresh);chosen=[];pos=0;size=pool.length;screening();break
 case 'spell':spellStart();break
 case 'spellNext':spell();break
 case 'choose':if(!pauseFirst())choose();break
 case 'size':size=i;choose();break
 case 'screen':{
  const freshWords=words.filter(w=>fresh(w.i))
  const preferred=Model.mix(freshWords.filter(w=>w.original&&w.grade===2&&w.en!=='head')).slice(0,db.log.length?5:18)
  pool=[...preferred,...Model.mix(freshWords.filter(w=>!preferred.includes(w)))].map(w=>w.i)
  chosen=[];pos=0;screening();break}
 case 'add':chosen.push(pool[pos++]);screening();break
 case 'skip':db.known.push(pool[pos++]);save();home();screening();break
 case 'early':begin(chosen);break
 case 'review':begin(due().slice(0,100),true,true);break
 case 'say':speak(i);break
 case 'pause':pauseLesson();break
 case 'partial':partial();break
 case 'quick':begin(tourIds([i]).filter(fresh));break
 case 'pickedListHome':clearFilters();statusFilter='Выбрано';dictionary();break
 case 'answer':choice(i);break
 case 'correctNext':advance(true);break
 case 'resume':modal.close();learn();break
 case 'drop':if(confirm('Удалить занятие на паузе?')){db.session=null;save();modal.close();home()}break
 case 'next':case 'yes':case 'no':advance(a!=='no');break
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
 case 'unpick':db.picked=[];save();results();break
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
async function init(){
 const [base,extra]=window.embedded||await Promise.all([fetch('words.json').then(r=>r.json()),fetch('school.txt').then(r=>r.text())])
 words=Model.catalog(base,extra);words.forEach((w,i)=>Object.assign(w,Journey.cards[w.en]||Lab.extra[w.en]||{},{i}))
 window.WordSceneCatalog={words:base.words}
 window.dispatchEvent(new Event('wordscene-catalog-ready'))
 try{
  const v=localStorage.getItem(key);savedValue=v??null
  if(v){const x=JSON.parse(v);if(!valid(x))throw Error();db=x}
 }catch{blocked=true;note('Прогресс недоступен. Проверь настройки хранилища.')}
 home()
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>note('Офлайн-режим недоступен'))
}
init().catch(err=>{root.textContent='Не удалось открыть словарь. Подключись к интернету и обнови страницу.';console.error(err)})
