'use strict'
const Lab=(()=>{
const names=['Созвучия','Предметы и образы','Действия','Противоположности','Положение и движение','Мысли и чувства','Связи в предложении']
const tips=['Произнеси английское слово. На что оно похоже по звучанию?','Закрой глаза и представь необычную деталь.','Покажи движение и произнеси слово.','Смотри на предмет под стрелкой. Чем он отличается от второго?','Опиши, где лисёнок или куда он движется.','Представь себя на месте героя. Что происходит в голове?','Повтори всю фразу. Что означает выделенное слово в этой фразе?']
const rows=`umbrella|Зонт перевернулся и стал лодочкой для мышки.|My umbrella is blue.|Мой зонт синий.|🐭,180,79,79 ☂,180,112,162,180 🌊,91,157,60 🌊,269,157,60
mirror|Котёнок заглянул в зеркало, а оттуда на него смотрит лев.|Look in the mirror.|Посмотри в зеркало.|🐈,96,124,113 🪞,224,100,175 🦁,225,91,83
feed|Лисёнок кормит кролика с лапки. Покажи, как даёшь ему морковку.|I feed my rabbit.|Я кормлю кролика.|🦊,91,97,131 🐇,274,102,134 🥕,182,117,87,38
throw|Брось мяч по дуге. Проводи его взглядом до самой корзины.|Throw the ball!|Брось мяч!|✋,66,136,83,-31 arc,173,85,180 🏀,174,42,58 🧺,288,141,98
clap|Хлопни так, чтобы звёздочка между ладонями вспыхнула!|Clap your hands!|Хлопни в ладоши!|✋,105,107,128,24 ✋,252,107,128,-24 ⭐,180,101,64
hide|Зайчик прячется за деревом. Прикрой лицо ладонями, оставь щёлочку.|Let's hide!|Давай спрячемся!|🐇,228,106,108 🌳,151,98,176
jump|Перепрыгни воображаемую лужу вместе с кенгуру.|Jump over the puddle!|Перепрыгни через лужу!|pondx,181,160,169 🦘,180,76,127,-9 💦,280,130,50
catch|Мяч летит прямо в ладони. Сомкни пальцы, когда его поймаешь.|Catch the ball!|Поймай мяч!|downx,180,38,45 ⚽,180,89,82 🤲,180,143,122
wash|Потри ладони. Представь, как с них слетают мыльные пузыри.|I wash my hands.|Я мою руки.|🤲,180,126,150 🧼,176,83,86,-12 🫧,103,63,70 🫧,252,65,57
kick|Пни воображаемый мяч носком кроссовка прямо в ворота.|Kick the ball!|Ударь по мячу ногой!|👟,74,130,96,-16 ⚽,157,111,62 rightx,210,111,41 🥅,279,105,109
open|Раскрой ладони, как книгу. Из неё вылетают бабочки!|Open your book.|Открой книгу.|📖,175,136,153 🦋,123,65,64,-20 🦋,203,44,55,17 🦋,256,89,43
cut|Два пальца стали ножницами. Разрежь ленточку пополам.|Cut the ribbon.|Разрежь ленту.|ribbonx,176,118,237 ✂,184,94,105,-39
heavy|Под камнем прогнулась скамейка. Покажи, как трудно его поднять.|The rock is heavy.|Камень тяжёлый.|benchx,100,144,135 🪨,100,101,98 🪶,258,109,91 downx,100,31,42
full|Слева стакан полон до краёв. Ещё капля, и вода прольётся.|The glass is full.|Стакан полный.|fullx,104,115,126 emptyx,255,115,126 downx,104,28,40
tall|Один жираф такой высокий, что второй едва достаёт до его живота.|The giraffe is tall.|Жираф высокий.|🦒,108,110,145 🦒,256,147,69 downx,108,21,35
hot|Над одной горой палит солнце. Представь, как жарко на этой стороне.|It is hot today.|Сегодня жарко.|☀,100,111,122 ⛄,256,113,126 downx,100,29,39
small|Маленькое яблоко легко спрятать в кулачке. Большое не поместится.|A small apple.|Маленькое яблоко.|🍎,100,107,135 🍎,254,144,60 downx,254,83,40
light|Пёрышко такое лёгкое, что его можно сдуть с ладони.|The feather is light.|Пёрышко лёгкое.|benchx,100,144,135 🪨,100,101,98 🪶,258,109,91 downx,258,36,42
empty|Переверни правый стакан. Ни капли! Он пустой.|The glass is empty.|Стакан пустой.|fullx,104,115,126 emptyx,255,115,126 downx,255,28,40
short|Невысокий жираф смотрит на друга снизу вверх.|This giraffe is short.|Этот жираф невысокий.|🦒,108,110,145 🦒,256,147,69 downx,256,87,38
cold|На стороне снеговика так холодно, что хочется надеть варежки.|It is cold outside.|На улице холодно.|☀,100,111,122 ⛄,256,113,126 downx,256,29,39
big|Большое яблоко придётся держать двумя руками.|A big apple.|Большое яблоко.|🍎,100,107,135 🍎,254,144,60 downx,100,22,37
forget|Выходишь из класса, а рюкзак остался на стуле. Что забыли взять?|I often forget my bag.|Я часто забываю сумку.|🪑,85,122,128 🎒,87,75,78 🚪,261,98,161 🏃,286,120,98
choose|Перед тобой два фрукта. Указать можно только на один. Какой выберешь?|Choose one fruit.|Выбери один фрукт.|🍐,100,96,120 🍎,256,96,114 👉,178,142,78,-22
understand|Задачка наконец решена. В голове словно зажглась лампочка!|Now I understand!|Теперь я понимаю!|📖,87,116,112 rightx,166,107,50 😊,249,121,102 💡,250,42,67
believe|Друг говорит, что видел динозавра. Ты его не видел, но веришь другу.|I believe you.|Я тебе верю.|👦,77,128,95 💬,164,64,118 🦕,164,57,58 👧,276,127,99 👍,216,139,49
guess|Из-за коробки торчат длинные ушки. Угадай, кто внутри!|Can you guess?|Можешь угадать?|🐇,155,116,124 📦,157,124,145 ❓,252,68,68
remember|Рюкзака здесь нет. Но ты помнишь, что оставил его на стуле.|I remember where my bag is.|Я помню, где моя сумка.|👧,98,123,113 bubblex,216,86,160 🪑,218,87,95 🎒,216,60,55
want|Представь любимое мороженое. Вот бы прямо сейчас съесть его!|I want ice cream.|Я хочу мороженое.|👦,91,115,119 ❤,167,84,59 🍨,256,111,126
think|Задумайся, какая планета тебе нравится. Пусть планета появится в мыслях.|I think about space.|Я думаю о космосе.|👧,86,126,106 bubblex,218,87,168 🪐,218,82,106
agree|Два друга выбрали одну и ту же игру. Оба подняли большой палец.|I agree with you.|Я с тобой согласен.|👦,68,115,99 👧,292,115,99 ⚽,180,66,85 👍,143,145,55 👍,217,145,55
need|В горшке сухо. Без чего цветок не вырастет?|Plants need water.|Растениям нужна вода.|🪴,137,123,132 💧,237,67,81 💧,202,114,42
and|Лисёнок взял и молоко, и печенье. Соедини ладони — берём оба!|Milk and a biscuit.|Молоко и печенье.|🦊,183,68,96 🥛,101,128,106 ➕,181,141,45 🍪,259,131,84
because|Зачем мы взяли зонт? Найди на картинке причину.|I have an umbrella because it is raining.|У меня зонт, потому что идёт дождь.|☂,93,109,132 leftx,182,109,45 🌧,266,96,129
if|Дождь ещё не начался. Если он пойдёт, пригодится зонт.|If it rains, take an umbrella.|Если пойдёт дождь, возьми зонт.|🌧,81,98,108 ❓,147,56,48 rightx,183,110,48 ☂,266,107,126
or|Сегодня берём только одно. Молоко или печенье? Разведи руки в стороны.|Milk or a biscuit?|Молоко или печенье?|🥛,89,106,138 ❓,181,104,70 🍪,273,110,112
before|Проведи пальцем слева направо. До завтрака моем руки.|Wash your hands before breakfast.|Вымой руки до завтрака.|🤲,94,122,114 🧼,94,77,61 rightx,184,108,52 🍳,272,117,109 downx,94,29,38
but|Светит солнце. Ждёшь тепла? А снеговик даже не тает!|It is sunny but cold.|Солнечно, но холодно.|☀,101,96,124 ⚡,185,108,54 ⛄,264,114,118
without|Чай здесь, а сахар зачеркнули. Представь чай без сахара.|Tea without sugar.|Чай без сахара.|☕,102,117,133 sugarx,250,110,109 slashx,250,110,115
only|Из трёх фруктов только один красный. Покажи его.|Only the apple is red.|Только яблоко красное.|🍌,67,120,97 🍎,181,121,94 🍐,298,119,99 downx,181,47,45
after|Сначала завтрак, потом чистим зубы. Где действие после еды?|I brush my teeth after breakfast.|Я чищу зубы после завтрака.|🍳,88,119,111 rightx,178,106,55 🪥,263,116,113 downx,263,32,41
so|Сначала пошёл дождь. Поэтому мы раскрыли зонт. Покажи, что вышло в итоге.|It is raining, so I take an umbrella.|Идёт дождь, поэтому я беру зонт.|🌧,89,101,130 rightx,180,109,52 ☂,265,109,124`
const extra={},groups=[['lake','mug','fox','ant','sock','bell','pan','jam','shark','tree'],['nuts','meat','roof','floor','queen','frog','map','shopping list'],[],[],Object.keys(Journey.cards).filter(e=>Journey.cards[e].route===9),[],[]]
rows.split('\n').forEach((l,i)=>{
 const [en,story,example,translation,layout]=l.split('|')
 const group=i<2?1:[2,3,5,6][Math.floor((i-2)/10)]
 groups[group].push(en)
 extra[en]={story,example,translation,layout,group,cue:''}
})
const painted=['lake','mug','nuts','feed','heavy','between','forget','and']
const ink='#184557',white='#fffcf1',mint='#16ab93',blue='#51b9ef'
const shape=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
const line=(d,c=ink,w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const turn=(s,angle)=>'<g transform="rotate('+angle+' 18 18)">'+s+'</g>'
const arrow=shape('M1 15H21V7L35 18L21 29V21H1Z',ink)
const cup=shape('M5 4H31L28 32H8Z',white)+line('M5 4H31L28 32H8Z',ink,1)
const parts={
 rightx:arrow,leftx:turn(arrow,180),downx:turn(arrow,90),
 arc:line('M0 25Q15 -4 35 25M29 24L35 25L34 19',ink,1),
 pondx:'<ellipse cx="18" cy="18" rx="18" ry="3" fill="#63c2ea"/>',
 ribbonx:shape('M0 15H16V19H0ZM21 15H36V19H21Z','#ed6460'),
 benchx:line('M5 17V26M31 17V26',ink,2)+line('M2 14Q18 22 34 14','#9e512d',3),
 fullx:cup+shape('M6 6H30L27 31H9Z',blue)+line('M11 8L13 22','#ccefff',1),emptyx:cup,
 bubblex:'<ellipse cx="18" cy="18" rx="18" ry="14" fill="#fffdf5"/><circle cx="2" cy="30" r="2" fill="#fffdf5"/>',
 sugarx:shape('M4 13L17 5L31 12V26L17 33L4 26Z',white)+line('M4 13L17 19L31 12M17 19V33','#adbdc5',1.2),
 slashx:line('M4 3L32 32','#cd3b45',3)
}
function scene(w){
 if(w.group===undefined)return Journey.scene(w)
 const [sky,ground]=({1:['#daecff','#a9cefc'],2:['#c9efeb','#86d3c7'],3:['#ffebc7','#f7c693'],5:['#e9dffd','#c8b7ee'],6:['#d9edfb','#a9d8f5']})[w.group]
 return '<svg class="stage" role="img" aria-label="Сцена для запоминания" viewBox="0 0 360 202"><rect width="360" height="202" fill="'+sky+'"/><circle cx="180" cy="103" r="94" fill="#ffffff49"/>'+shape('M0 158Q181 130 360 158V202H0Z',ground)+w.layout.split(' ').map(item=>{
 const [key,x,y,size,angle=0]=item.split(',')
 const art=parts[key]||WordSceneIllustrations.symbols[key.codePointAt(0).toString(16)]
 if(!art)throw Error('Missing '+key)
 return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+size/36+') translate(-18 -18)">'+art+'</g>'
 }).join('')+'</svg>'
}
return {names,tips,extra,groups,painted,scene}
})()

const reviewKey='wordscene2.scene-review.v1'
let feedback={}
try{const stored=JSON.parse(localStorage.getItem(reviewKey)||'{}');if(stored&&typeof stored==='object'&&!Array.isArray(stored))feedback=stored}catch{}
const reviewWords=()=>Lab.groups.flat().map(en=>words.find(w=>w.en===en))
const artIds=()=>Lab.painted.map(en=>Lab.groups.flat().indexOf(en))
const flagged=()=>reviewWords().flatMap((w,i)=>feedback[w.en]?.issue>0?[i]:[])
function keepFeedback(w,data){
 feedback[w.en]={...feedback[w.en],...data}
 try{localStorage.setItem(reviewKey,JSON.stringify(feedback))}catch{note('Отметки доступны до закрытия страницы')}
}
const preferredArt=w=>Lab.painted.includes(w.en)&&feedback[w.en]?.paint===true
function illustration(w,paint=preferredArt(w)){
 const i=Lab.painted.indexOf(w.en)
 if(i<0||!paint)return Lab.scene(w)
 return '<div class="artFrame" role="img" aria-label="Рисованная сцена для запоминания" style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100/3+'%"></div>'
}
function exampleLine(w){
 const idx=w.example.toLowerCase().indexOf(w.en.toLowerCase())
 if(idx<0)return h(w.example)
 return h(w.example.slice(0,idx))+'<b class="focusWord">'+h(w.example.slice(idx,idx+w.en.length))+'</b>'+h(w.example.slice(idx+w.en.length))
}
function trials(){
 const all=reviewWords(),reviewed=all.filter(w=>Number.isInteger(feedback[w.en]?.issue)).length
 const n=flagged().length
 popup('<h2>7 способов запомнить</h2><p>Просмотр не влияет на занятия. Для проверки памяти сначала выбери незнакомые слова, не открывая картинки.</p>'+
 btn('mixLab','Подобрать 10 слов из разных групп','primary wide')+
 btn('compareArt:0','Сравнить рисунки · 8 пар','soft wide')+
 btn('labResults','Что запомнилось · по группам','link wide')+
 '<div class="section"><b>Оценено '+reviewed+' из 70</b>'+btn('issues:0','Доработать · '+n,'link','',!n)+'</div>'+
 Lab.names.map((name,j)=>{
 const cards=all.slice(j*10,j*10+10),count=cards.filter(w=>Number.isInteger(feedback[w.en]?.issue)).length
 return '<div class="labrow">'+btn('cardLab:'+j*10, '<b>'+name+'</b><small>'+count+' из 10 оценено</small>','labtext')+btn('studyLab:'+j,'Учить','soft','Учить · '+name)+'</div>'
 }).join('')+'<p>Оценки и выбор рисунка остаются в этом браузере. В учебной статистике они не учитываются.</p>')
}
let lastReview=null
function labCard(k,mode='cardLab',showPaint){
 const ids=mode==='issues'?flagged():mode==='compareArt'?artIds():Array.from({length:70},(_,i)=>i)
 if(!ids.length)return trials()
 k=(k+ids.length)%ids.length
 const id=ids[k],j=Math.floor(id/10),w=reviewWords()[id],art=Lab.painted.includes(w.en),mark=feedback[w.en]||{}
 const paint=showPaint??preferredArt(w)
 lastReview={k,mode,w,paint}
 const groups=['Удачно',j===0?'Созвучие':'Подсказка','Образ','Смысл','Связь','Рисунок','Долго понимать']
 const caption=mode==='cardLab'?Lab.names[j]+' · '+(id%10+1)+'/10':(mode==='issues'?'Доработать':'Сравнение')+' · '+(k+1)+'/'+ids.length
 const forward=mode==='cardLab'&&(k+1)%10===0?'trials':mode+':'+(k+1)
 popup('<div class="labcard"><div class="labbar">'+btn('trials','Все группы','link')+'<small>'+caption+'</small></div>'+
 '<div class="labword"><h2 lang="en">'+h(w.en)+'</h2>'+audio(w.i)+'</div><h3>'+h(w.ru)+'</h3>'+
 (art?'<div class="pair">'+btn('paint:0','Вектор',paint?'soft':'primary')+btn('paint:1','Рисунок ИИ',paint?'primary':'soft')+'</div>':'')+
 illustration(w,paint)+'<div class="story">'+h(w.story)+'</div>'+
 '<div class="example">'+btn('phrase:'+w.i,ic('sound'),'icon audio','Послушать пример')+'<span>'+exampleLine(w)+'<small>'+h(w.translation)+'</small></span></div>'+
 (art?btn('usePaint',mark.paint===paint?'Выбрано для урока ✓':'Выбрать для урока','link wide'):'')+
 '<small>'+h(Lab.tips[j])+'</small></div>'+
 '<div class="pair">'+btn(mode+':'+(k-1),'Назад','soft')+btn(forward,forward==='trials'?'К группам':'Дальше','primary')+'</div>'+
 '<b>Оценка или причина доработки</b><div class="ratings">'+groups.map((s,i)=>btn('rateLab:'+i,(mark.issue===i?'✓ ':'')+s,mark.issue===i?'primary':'soft')).join('')+'</div>')
}
function rateLab(i){
 const {w,k,mode,paint}=lastReview
 keepFeedback(w,{issue:feedback[w.en]?.issue===i?null:i})
 labCard(k,mode,paint)
}
function mixLab(j){
 if(pauseFirst())return
 const lists=Lab.groups.map(group=>Model.mix(group.map(en=>words.find(w=>w.en===en).i).filter(fresh)))
 pool=j===undefined?Array.from({length:10},(_,i)=>Model.mix(lists.map(l=>l[i]).filter(x=>x!==undefined))).flat():lists[j]
 chosen=[];pos=0;size=10;screening()
}
function labScores(){
 const starts=new Map(), first=new Map()
 for(const log of db.log)for(const e of log.events){
  if(e.lab!==undefined&&e.d===2&&!starts.has(e.id))starts.set(e.id,e)
  const start=starts.get(e.id)
  if(!start||e.d!==0||e.initialShown)continue
  const delta=e.day-start.day
  if(![0,1,7].includes(delta))continue
  const k=e.id+'/'+delta
  if(!first.has(k))first.set(k,{group:start.lab,delta,ok:e.ok&&!e.hint})
 }
 return Lab.names.map((name,j)=>[0,1,7].map(day=>{
  const hits=[...first.values()].filter(x=>x.group===j&&x.delta===day)
  return hits.length?hits.filter(x=>x.ok).length+'/'+hits.length:'—'
 }))
}
function scoreTable(){
 const scores=labScores()
 popup('<h2>Что запомнилось</h2><p>Сколько слов получилось назвать по-английски с первой попытки без подсказки из числа проверенных. Оценку ставит сам ученик.</p><div class="labstats"><b>Способ</b><b>Сразу</b><b>День +1</b><b>День +7</b>'+
 Lab.names.map((s,i)=>'<span>'+s+'</span>'+scores[i].map(v=>'<span>'+v+'</span>').join('')).join('')+'</div><p>Считаем первое занятие со словом в версии 2.5 и ответы в указанные календарные дни. Прочерк — нет проверки. У разных слов разная сложность.</p>'+btn('trials','К группам','soft wide'))
}
