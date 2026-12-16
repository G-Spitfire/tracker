'use strict'
const $=q=>document.querySelector(q), root=$('#root'),nav=$('nav'),modal=$('dialog')
const paths={
home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',stats:'M5 20V13M12 20V4M19 20V9',gear:'M4 6H14M18 6H21M4 18H7M11 18H21M14 3H18V9H14ZM7 15H11V21H7Z',go:'M4 12H20M13 5L20 12 13 19',back:'M20 12H4M11 5L4 12 11 19',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',plus:'M5 12H19M12 5V19',check:'M4 12L9 17 20 6',again:'M3 10A9 9 0 1 1 5 18M3 4V10H9',x:'M5 5L19 19M19 5L5 19',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',list:'M8 5H21M8 12H21M8 19H21M3 5H3.2M3 12H3.2M3 19H3.2',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L16 14'}
const ic=n=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[n]+'"/></svg>'
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='',dis=false)=>'<button data-a="'+a+'" class="'+c+'" '+(label?'aria-label="'+label+'"':'')+(dis?' disabled':'')+'>'+t+'</button>'
const close=btn('close',ic('x'),'icon','Закрыть'),gear=btn('settings',ic('gear'),'icon','Настройки')
const fmt=n=>n+' '+(n%100>=11&&n%100<=14?'слов':n%10===1?'слово':n%10>=2&&n%10<=4?'слова':'слов')
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[’‘]/g,"'").trim()
const key='wordscene2.v1', day=Model.day
let recallMs=null
let db={v:1,auto:true,cards:{},known:[],log:[],picked:[],session:null},words=[],page='home',size=10,query='',theme='',grade='',book='',statusFilter='',limit=40,toastTimer,answer=false,hint=false,start=0,elapsed=0,paused=false,blocked=false
function note(t){if(modal.open){const el=document.createElement('p');el.textContent=t;modal.append(el);el.scrollIntoView({block:'nearest'});return}$('#note').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#note').textContent='',4200)}
function save(){try{if(blocked)throw Error();localStorage.setItem(key,JSON.stringify(db))}catch{note('Нет доступа к памяти. Сохрани копию в настройках.')}}
function popup(html){modal.innerHTML='<header><b>WordScene</b>'+close+'</header>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const due=()=>Object.keys(db.cards).map(Number).filter(i=>db.cards[i].due<=day()).sort((a,b)=>db.cards[a].due-db.cards[b].due)
const fresh=i=>!db.cards[i]&&!db.known.includes(i)
function speak(i,auto=false){
 if(!window.speechSynthesis){if(!auto)note('Озвучивание недоступно');return}
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(words[i].en)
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
function home(){
 const n=due().length,s=db.session,total=Object.keys(db.cards).length
 const row=(a,i,title,sub,dis=false)=>btn(a,'<i>'+ic(i)+'</i><span>'+title+'<small>'+sub+'</small></span>'+ic('go'),'row','',dis)
 show('home',head('<img src="fox.svg" alt="">WordScene')+
 '<section class="hero"><img src="fox.svg" alt=""><div><small>'+(s?'Занятие сохранено':total?'Новая тренировка':'Первое занятие')+'</small><h2>'+(s?'Продолжим?':total?'Ещё '+fmt(size):'Начнём?<br>'+fmt(size))+'</h2>'+
 btn(s?'resume':'choose',(s?'Продолжить':'Начать')+ic('go'),'primary')+'</div></section>'+
 '<div class="section"><h2>Мои занятия</h2>'+btn('how','Как учить?','link')+'</div>'+
 row('review','again','Повторить',n?fmt(n)+' на сегодня':total?'На сегодня всё готово':'Здесь появятся слова после занятия',!n)+
 row('book','book','Выбрать слова','По теме, классу или учебнику')+
 row('paste','list','Домашнее задание','Вставить свой список')+
 '<div class="section"><h2>Мой прогресс</h2>'+btn('stats','Подробнее','link')+'</div>'+metrics())
}
function choose(){
 popup('<h2>Сколько слов?</h2><p>Будем знакомиться с ними по пять. В любой момент можно сделать паузу.</p><div class="sizes">'+[5,10,15,25,50,75,100].map(n=>btn('size:'+n,n,size===n?'selected':'')).join('')+'</div><p>Выбери незнакомые слова. Знакомые пропустим.</p>'+btn('screen','Подобрать слова '+ic('go'),'primary wide'))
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
function begin(ids,review=false){
 if(pauseFirst())return
 if(!ids.length)return note('Выбери хотя бы одно слово')
 db.session=Model.begin(ids.slice(0,100),review)
 db.picked=db.picked.filter(i=>!ids.includes(i));db.known=db.known.filter(i=>!ids.includes(i))
 modal.close();save();learn()
}
const audio=i=>btn('say:'+i,ic('sound'),'icon audio','Послушать слово')
function picture(w){
 if(w.original&&w.en!=='head')return '<div class="art">'+WordSceneIllustrations.render(w)+'</div><p>'+h(w.scene)+'</p>'
 const extra=hooks[w.en]||extraHint(w)
 return '<div class="symbol">'+(extra?.[0]||'')+'</div><p>'+h(extra?.[1]||('Представь '+(w.theme==='Действия и общение'?'это действие':'ситуацию с этим словом')+'. Закрой перевод ладонью и повтори вслух.'))+'</p>'
}
function learn(){
 const s=db.session,{id,d}=s.queue[0],w=words[id],study=d===2
 const similar=d===0&&words.some(x=>x.i!==id&&x.ru===w.ru)
 const prompt=similar?w.ru+' ('+w.en[0]+'…)':w.ru
 answer=hint=false;recallMs=null
 const left=new Set([...s.left,...s.queue.map(x=>x.id)]).size,done=s.ids.length-left
 const introduced=s.ids.length-s.left.length-s.queue.filter(x=>x.d===2).length
 const counter=study?'Слово '+(introduced+1):'Готово '+done
 const progress=s.review?done:done+(introduced-done)/3
 show('lesson','<div class="lesson"><header>'+btn('pause',ic('x'),'icon','Пауза')+'<b>'+(study?'Запоминаем':d?'На русский':'На английский')+'</b><small>'+counter+' из '+s.ids.length+'</small></header><progress max="'+s.ids.length+'" value="'+progress+'"></progress><section class="face center"><small>'+h(w.theme)+'</small><h2>'+h(d?w.en:prompt)+'</h2>'+(d?audio(id):'')+'<div id="reveal"></div></section><div id="controls"></div></div>')
 if(study){
 $('#reveal').innerHTML='<h3>'+h(w.ru)+'</h3>'+picture(w)
 $('#controls').innerHTML='<p class="center">Послушай и повтори вслух</p>'+btn('next','Дальше '+ic('go'),'primary wide')
 }else $('#controls').innerHTML='<p class="center">Скажи перевод вслух, затем проверь себя</p>'+btn('reveal','Проверить себя','primary wide')+btn('help','Нужна подсказка','link wide')
 if(d&&db.auto)speak(id,true);else window.speechSynthesis?.cancel()
 start=performance.now();elapsed=0
}
function reveal(help){
 const {id,d}=db.session.queue[0],w=words[id]
 hint=help;answer=true;recallMs=Math.round(elapsed+performance.now()-start)
 $('#reveal').innerHTML='<h3>'+h(d?w.ru:w.en)+'</h3>'+(!d?audio(id):'')+(help?picture(w):'')
 $('#controls').innerHTML=help?btn('no','Повторить позже','primary wide'):'<p class="center">Удалось вспомнить без помощи?</p><div class="pair">'+btn('no','Пока нет','soft')+btn('yes','Да, верно','primary')+'</div>'
 if(!d&&db.auto)speak(id,true)
}
function advance(ok){
 const s=db.session,ms=Math.round(elapsed+performance.now()-start)
 Model.act(s,ok,ms,hint)
 if(recallMs!==null)s.events[s.events.length-1].recallMs=recallMs
 const ev=s.events[s.events.length-1]
 if(ev.d===0&&words.some(w=>w.i!==ev.id&&w.ru===words[ev.id].ru))ev.initialShown=true
 if(s.queue.length){save();learn();return}
 Model.finish(db,s);save()
 const missed=s.ids.filter(i=>!db.cards[i].pass)
 show('done',head('Итоги')+'<section class="face center"><img width="125" src="fox.svg" alt=""><h2>Готово!</h2><h3>'+ (s.ids.length-missed.length)+' из '+s.ids.length+'</h3><p>Получилось с первой попытки в обе стороны</p><p>'+duration(s.events)+' · '+s.events.filter(x=>x.d!==2).length+' ответов</p>'+(missed.length?'<p>Ещё потренируем</p><b>'+missed.map(i=>h(words[i].en)).join(', ')+'</b>':'<b>Все слова с первого раза!</b>')+'</section>'+btn('home','На главную','primary wide')+btn('stats','Мой прогресс','link wide'))
}
const hooks={head:['🙂','Положи ладони на голову.'],jump:['🦘','Покажи, как прыгает кенгуру.'],hello:['👋','Помаши рукой и поздоровайся.'],bye:['👋','Помаши на прощание.'],friend:['🤝','Вспомни лучшего друга.'],teacher:['🧑‍🏫','Представь учителя у доски.'],hand:['✋','Подними ладонь.'],sunny:['☀️','Представь яркое солнце.'],snowy:['🌨️','Представь, как падают снежинки.'],blackboard:['🧑‍🏫','Покажи, как пишешь на доске.'],read:['📖','Открой воображаемую книгу.'],write:['✍️','Напиши слово пальцем в воздухе.'],smile:['😊','Улыбнись!'],clap:['👏','Хлопни в ладоши.'],listen:['👂','Приложи руку к уху.'],look:['👀','Посмотри вдаль.'],drink:['🥤','Сделай воображаемый глоток.'],eat:['🍎','Представь, что кусаешь яблоко.'],morning:['🌅','Вспомни рассвет.'],night:['🌙','Представь луну в окне.']}
function options(arr,v,t){return '<option value="">'+t+'</option>'+[...new Set(arr.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru')).map(x=>'<option '+(x===v?'selected':'')+'>'+h(x)+'</option>').join('')}
function dictionary(){
 show('book',head('Словарь')+'<input id="q" type="search" placeholder="Слово или перевод" aria-label="Поиск" value="'+h(query)+'"><div class="filters"><select id="grade" aria-label="Рекомендуемый класс">'+options(['2','3','4'],grade,'Класс')+'</select><select id="theme" aria-label="Тема">'+options(words.map(w=>w.theme),theme,'Все темы')+'</select><select id="book" aria-label="Раздел Spotlight">'+options(words.map(w=>w.book),book,'Spotlight')+'</select><select id="statusFilter" aria-label="Статус">'+options(['Новые','Выбрано','Уже знаю','В работе','На повторение'],statusFilter,'Статус')+'</select></div><div class="section">'+btn('paste','Вставить список','link')+btn('clear','Сбросить фильтры','link')+'</div><div id="results"></div><div id="pick"></div>')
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
 filtered=words.filter(w=>(!grade||w.grade==grade)&&(!theme||w.theme===theme)&&(!book||w.book===book)&&(!q||norm(w.en+' '+w.ru).includes(q))&&(!statusFilter||({'Новые':fresh(w.i),'Выбрано':db.picked.includes(w.i),'Уже знаю':db.known.includes(w.i),'В работе':!!db.cards[w.i],'На повторение':db.cards[w.i]?.due<=day()})[statusFilter])).sort((a,b)=>Number(norm(b.en)===q)-Number(norm(a.en)===q)||a.en.localeCompare(b.en))
 $('#results').innerHTML='<div class="section"><small>Найдено '+filtered.length+'</small>'+btn('select','Выбрать до 100','link','',!filtered.length)+'</div>'+filtered.slice(0,limit).map(w=>'<div class="item">'+audio(w.i)+btn('detail:'+w.i,h(w.en)+'<small>'+h(w.ru)+'</small>','word')+btn('pick:'+w.i,ic(db.picked.includes(w.i)?'check':'plus'),'icon '+(db.picked.includes(w.i)?'selected':''),'Выбрать '+h(w.en))+'</div>').join('')+(filtered.length>limit?btn('more','Показать ещё','soft wide'):'')+(!filtered.length?'<p>Попробуй другое слово или сбрось фильтры.</p>':'')
 $('#pick').innerHTML=db.picked.length?'<div class="pair">'+btn('unpick','Очистить','soft')+btn('picked','Учить · '+db.picked.length,'primary')+'</div>':''
}
function paste(){
 popup('<h2>Домашнее задание</h2><p>Вставь слова или фразы на английском через запятую или с новой строки. До 100 за раз.</p><textarea id="list" aria-label="Список слов" placeholder="mug, cat, good morning"></textarea><div id="match"></div>'+btn('parse','Найти слова','primary wide'))
}
function parse(){
 const raw=[...new Set($('#list').value.split(/[,;\n]+/).map(norm).filter(Boolean))]
 const unknown=[],ids=[]
 for(const t of raw){
  let found=words.filter(w=>norm(w.en)===t)
  if(found.length)ids.push(...found.map(w=>w.i));else unknown.push(t)
 }
 $('#match').innerHTML='<p>В базе '+ids.length+'. '+(unknown.length?'Не нашлись — '+unknown.map(h).join(', '):'')+'</p>'+(ids.length?btn('pickedList','Посмотреть подборку · '+Math.min(ids.length,100),'soft wide'):'')+(ids.length>100?'<p>Выбраны первые 100.</p>':'')
 if(ids.length)$('#match button').onclick=()=>{db.picked=ids.slice(0,100);save();clearFilters();statusFilter='Выбрано';modal.close();dictionary()}
}
function clearFilters(){theme=grade=book=statusFilter=query='';limit=40}
function detail(i){
 let w=words[i],r=db.cards[i],all=db.log.flatMap(l=>l.events.filter(x=>x.id===i))
 popup('<div class="center"><h2>'+h(w.en)+'</h2>'+audio(i)+'<h3>'+h(w.ru)+'</h3><small>'+h(w.book||w.theme+' · '+w.grade+' класс (ориентир)')+'</small>'+picture(w)+(r?'<p>Ответов '+all.filter(x=>x.d!==2).length+' · ошибок '+all.filter(x=>!x.ok).length+' · подсказок '+all.filter(x=>x.hint).length+'</p><p>Повторить '+date(r.due)+'</p>':'')+(db.known.includes(i)?btn('unknown:'+i,'Вернуть в новые','link'):'')+btn('one:'+i,'Потренироваться','primary wide')+'</div>')
}
const date=t=>new Date(t*86400000).toLocaleDateString('ru',{day:'numeric',month:'short',timeZone:'UTC'})
const duration=e=>{let s=Math.round(e.reduce((a,x)=>a+x.ms,0)/1000);return Math.floor(s/60)+' мин '+s%60+' с'}
const pct=events=>events.length?Math.round(events.filter(x=>x.ok).length*100/events.length)+'%':'—'
function metrics(){
 const m=(n,t)=>'<div><strong>'+n+'</strong><small>'+t+'</small></div>'
 return '<section class="metrics">'+m(Object.keys(db.cards).length,'в работе')+m(Object.values(db.cards).filter(x=>x.step>=3).length,'закреплено')+m(db.log.length,'занятий')+'</section>'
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
 const largest=Math.max(0,...db.log.filter(l=>!l.review).map(l=>new Set(l.events.map(x=>x.id)).size))
 show('stats',head('Мой прогресс')+metrics()+'<p>Закреплены слова с тремя успешными повторениями подряд.</p><section class="box"><h2>Мои достижения</h2>'+line('Самый большой набор',fmt(largest))+line('Дней с занятиями',new Set(db.log.map(l=>l.day)).size)+line('Время занятий',duration(events))+line('Уже знал до старта',db.known.length)+'</section><section class="box"><h2>Как я вспоминаю</h2>'+line('На английский',pct(answers.filter(x=>x.d===0)))+line('На русский',pct(answers.filter(x=>x.d===1)))+line('Ответов',answers.length)+line('С подсказкой',answers.filter(x=>x.hint).length)+'<p>По твоим отметкам за все попытки. Подсказка не засчитывается как самостоятельный ответ.</p></section><section class="box"><h2>Что осталось в памяти</h2>'+scores+'<p>Первая попытка назвать английское слово в указанный день после знакомства. Пропуски и вопросы с первой буквой исключены.</p></section>'+(hard.length?'<section class="box"><h2>Чаще ошибаюсь</h2>'+hard.map(([id,n])=>btn('detail:'+id,h(words[id].en)+' · '+n,'soft')).join(' ')+'</section>':'')+btn('export','Скачать отчёт без имени','soft wide'))
}
function settings(){
 popup('<h2>Настройки</h2><label><input id="auto" type="checkbox" '+(db.auto?'checked':'')+'> Произносить автоматически</label><p>Для офлайн-озвучки установи английский голос на устройстве.</p><h3>Мои данные</h3><p>Прогресс хранится только в этом браузере. Скачай копию перед очисткой данных или сменой устройства.</p>'+btn('backup','Скачать копию','soft wide')+btn('restore','Восстановить из файла','soft wide')+'<input hidden type="file" id="file" accept=".json"><p>Для установки открой меню браузера и выбери «На экран Домой» или «Установить приложение».</p><small>WordScene 2 · '+words.length+' слов и выражений</small><p><a href="ATTRIBUTION.md">Источники и лицензии</a></p>')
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
 return x?.v===1&&typeof x.auto==='boolean'&&ids(x.known)&&ids(x.picked)&&x.cards&&Object.entries(x.cards).every(([i,v])=>id(+i)&&String(+i)===i&&Number.isInteger(v.start)&&Number.isInteger(v.due)&&[0,1,2,3,4,5].includes(v.step))&&Array.isArray(x.log)&&x.log.every(l=>log(l)&&l.events.every(e=>x.cards[e.id]))&&(!s||(ids(s.ids)&&ids(s.left)&&s.queue.length&&s.queue.every(ev)&&s.hits&&s.tries&&log(s)))
}
function download(backup){
 const data=backup?db:db.log.map(l=>({type:l.review?'review':'practice',events:l.events.map(e=>({...e,word:words[e.id].en,cue:words[e.id].cue||null,day:e.day-db.cards[e.id].start,d:['ru-en','en-ru','learn'][e.d]}))}))
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='wordscene2-'+(backup?'backup':'report')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-a]')
 if(!button||button.disabled)return
 const [a,n]=button.dataset.a.split(':'),i=+n
 if(['home','stats','book'].includes(a))modal.close()
 switch(a){
 case 'close':modal.close();break
 case 'home':home();break
 case 'book':dictionary();break
 case 'stats':stats();break
 case 'settings':settings();break
 case 'backup':download(true);break
 case 'export':download(false);break
 case 'restore':$('#file').click();break
 case 'how':popup('<h2>Как учить слова</h2><p>1. Выбери слова, которые ещё не знаешь.</p><p>2. Послушай каждое слово и повтори. Представь сцену. Русское созвучие помогает вспомнить смысл. Произноси по английскому образцу.</p><p>3. Когда появится вопрос, ответь вслух. Посмотри перевод и честно отметь результат. Запись голоса не ведётся.</p><p>4. Вернись завтра, чтобы повторить.</p>'+btn('close','Понятно','primary wide'));break
 case 'choose':if(!pauseFirst())choose();break
 case 'size':size=i;choose();break
 case 'screen':{
  const freshWords=words.filter(w=>fresh(w.i))
  const preferred=Model.mix(freshWords.filter(w=>w.original&&w.grade===2&&w.en!=='head')).slice(0,db.log.length?5:18)
  pool=[...preferred,...Model.mix(freshWords.filter(w=>!preferred.includes(w)))].map(w=>w.i)
  chosen=[];pos=0;screening();break}
 case 'add':chosen.push(pool[pos++]);screening();break
 case 'skip':db.known.push(pool[pos++]);save();screening();break
 case 'early':begin(chosen);break
 case 'review':begin(due().slice(0,100),true);break
 case 'say':speak(i);break
 case 'pause':window.speechSynthesis?.cancel();save();home();break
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
document.addEventListener('visibilitychange',()=>{
 if(page==='home'&&!document.hidden)home()
 if(page!=='lesson')return
 if(document.hidden){elapsed+=performance.now()-start;paused=true}
 else if(paused){start=performance.now();paused=false}
})
async function init(){
 const [base,extra]=window.embedded||await Promise.all([fetch('words.json').then(r=>r.json()),fetch('school.txt').then(r=>r.text())])
 words=Model.catalog(base,extra);words.forEach((w,i)=>w.i=i)
 window.WordSceneCatalog={words:base.words}
 window.dispatchEvent(new Event('wordscene-catalog-ready'))
 try{
  const v=localStorage.getItem(key)
  if(v){const x=JSON.parse(v);if(!valid(x))throw Error();db=x}
 }catch{blocked=true;note('Прогресс недоступен. Проверь настройки хранилища.')}
 home()
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>note('Офлайн-режим недоступен'))
}
init().catch(err=>{root.textContent='Не удалось открыть словарь. Подключись к интернету и обнови страницу.';console.error(err)})
