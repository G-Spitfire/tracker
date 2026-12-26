/* Explicit grammar retrieval practice. Original bank and old records remain unchanged. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OrbitaDrills=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const sig=t=>{const s=JSON.stringify([t.ask,t.story||'',t.correct]);let a=2166136261,b=2246822507;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),3266489917)}return (a>>>0).toString(16)+':'+(b>>>0).toString(16)};
 const isBlank=t=>typeof t?.ask==='string'&&t.key<200&&t.ask.includes('___');
 const repairBe={8:'Утверждение. Вставь пропуск: Leo ___ cold.',9:'Отрицание. Вставь пропуск: I ___ at home.',10:'Утверждение. Вставь пропуск: My friends ___ ready.',11:'Утверждение. Вставь пропуск: Emma ___ happy.',12:'Отрицание. Вставь пропуск: They ___ at school.'};
 const questionHint={what:'предмет или имя',who:'человек',where:'место',how:'состояние или способ','how many':'количество',when:'время',whose:'принадлежность',why:'причина'};
 function asFill(raw){if(!isBlank(raw))return raw;const t={...raw};delete t.options;t.accepted=[...(t.accepted||[t.correct])];t.ask=t.ask.replace(/Выбери(?: правильный вариант| подходящий вариант| правильную форму)?\s*[:.]?\s*/i,'Вставь пропуск: ');
  if(t.key===138&&repairBe[t.variant]&&t.bank===4)t.ask=repairBe[t.variant];
  if(t.key===151)t.ask+=' Если артикль не нужен, напиши «-».';
  if(t.key===154||t.key===171){let hint=questionHint[t.correct.toLowerCase()];if(hint)t.ask+=` (вопрос: ${hint})`;}
  if(t.key===153&&/^___ (a |an |\d+ |[a-z])/i.test(t.ask)&&!/рядом/i.test(t.ask))t.ask+=' (рядом)';
  if(t.key===166){t.ask=t.ask.replace(/\s*\(some\/any\)/ig,'').replace(/вставь some или any/ig,'вставь пропуск');t.ask+=t.correct==='some'?' (неопределённое ненулевое количество)':' (вопрос о наличии или отсутствие)';}
  if(t.key===167&&!/^How\s/i.test(t.ask)&&!(/много/i.test(t.ask)))t.ask+=' (много)';
  if([191,192,193,199].includes(t.key)&&/\balready\b/.test(t.correct))t.ask+=' (уже)';
  if(/\blearned\b/.test(t.correct))t.accepted.push(t.correct.replace(/\blearned\b/g,'learnt'));
  if(t.key===196&&t.ask.includes('Ben sings ___ than Ben.'))t.ask=t.ask.replace('Ben sings','Anna sings');
  t.accepted=[...new Set(t.accepted)];t.signature=sig(t);return t;
 }
 const S=[['I','am','do','have',false,'I'],['you','are','do','have',false,'You'],['he','is','does','has',true,'He'],['she','is','does','has',true,'She'],['we','are','do','have',false,'We'],['they','are','do','have',false,'They'],['Leo','is','does','has',true,'Leo'],['Mia','is','does','has',true,'Mia']];
 const states=['happy','at school','ready','tired','busy','at home','cold','in the garden','hungry','late','in the room','fine','sad','in the park','quiet','at the door'];
 const verbs=[['play','plays','football'],['read','reads','books'],['watch','watches','TV'],['study','studies','English'],['help','helps','at home'],['wash','washes','the dishes'],['ride','rides','a bike'],['draw','draws','a cat'],['walk','walks','to school'],['cook','cooks','dinner'],['visit','visits','the zoo'],['listen','listens','to music'],['clean','cleans','the room'],['take','takes','photos'],['open','opens','the window'],['close','closes','the door']];
 const objects=['a kite','a ball','a book','a pencil','a bag','a cup','an apple','a toy','a bike','an umbrella','a hat','a desk','a pen','a cat','a doll','a map'];
 const countables=['apples','bananas','eggs','tomatoes','books','oranges','cups','pencils','carrots','chairs','bottles','boxes','balls','pens','toys','pears'];
 const mass=['milk','water','juice','bread','rice','tea','sugar','cheese','butter','coffee','soup','flour','salt','honey','oil','yogurt'];
 const caps=w=>w.charAt(0).toUpperCase()+w.slice(1);
 function make(key,i){const round=Math.floor(i/16),j=i%16,[subj,be,aux,have,third,subject]=S[(j+round*3)%8],v=verbs[(j+round*5)%16],o=objects[(j+round*5)%16],st=states[(j+round*5)%16],neg=(Math.floor(j/4)+j+round)%3===0,kind=j%3,plural=j%2===1,near=j%4<2,n=countables[(j+round*3)%16],m=mass[(j+round*5)%16];let p,a,extra=[];
 switch(key){
 case 138:p=`${subject} ___ ${st}. (${neg?'Отрицание':'Утверждение'})`;a=be+(neg?' not':'');break;
 case 139:p=`___ ${subj} ${st}?`;a=caps(be);break;
 case 140:p=`${subject} ___ ${v[2]} ${['every day','on Mondays','at weekends'][round]}. (${v[0]})`;a=third?v[1]:v[0];break;
 case 141:p=`${subject} ___ ${v[0]} ${v[2]} ${['every day','on Mondays','at weekends'][round]}. (Отрицание)`;a=aux+' not';break;
 case 142:p=`___ ${subj} ${v[0]} ${v[2]} ${['every day','on Mondays','at weekends'][round]}?`;a=caps(aux);break;
 case 143:p=`${subject} ___ ${o}. (${neg?'нет':'есть'})`;a=have+(neg?' not got':' got');break;
 case 144:p=`___ ${subj} got ${o}?`;a=caps(have);break;
 case 145:p=`There ___ ${plural?(j%4+2)+' '+n:o} ${['in the room','in the garden','at school'][round]}.`;a=plural?'are':'is';break;
 case 146:p=`${subject} ___ ${v[0]} ${v[2]}. (${neg?'не умеет':'умеет'})`;a=neg?'cannot':'can';break;
 case 148:p=`${subject} ___ to ${v[0]} ${v[2]}. (Глагол like)`;a=third?'likes':'like';break;
 case 151:if(kind===0){p=`I can see ___ ${o.replace(/^(a|an) /,'')}. (Впервые называем один предмет.)`;a=o.startsWith('an ')?'an':'a';}else if(kind===1){p=`I have ${o}. ___ ${o.replace(/^(a|an) /,'')} is here.`;a='the';}else{p=`I like ___ ${plural?n:m}. (Вообще.)`;a='—';extra=['-','no article','0'];}p+=' Если артикль не нужен, напиши «-».';break;
 case 152:{const pron=[['I','my'],['you','your'],['he','his'],['she','her'],['we','our'],['they','their'],['Leo','his'],['Mia','her']][(j+round*3)%8];p=`This is ___ ${o.replace(/^(a|an) /,'')}. (Чья вещь: ${pron[0]})`;a=pron[1];break;}
 case 153:p=`___ ${plural?'are '+n:'is '+o}. (Предметы рядом.)`;a=plural?'These':'This';break;
 case 157:p=`${subject} ___ ${st} ${['yesterday','last Monday','two days ago'][round]}. (${neg?'Отрицание':'Утверждение'})`;a=(be==='are'?'were':'was')+(neg?' not':'');break;
 case 161:p=`There ___ ${plural?(j%4+2)+' '+n:o} ${['in the room yesterday','at school last Monday','at home two days ago'][round]}.`;a=plural?'were':'was';break;
 case 166:if(kind===0){p=`Have we got ___ ${plural?n:m}? (Вопрос о наличии)`;a='any';}else if(kind===1){p=`We haven't got ___ ${plural?n:m}. (Нет ни одного / совсем нет)`;a='any';}else{p=`We have got ___ ${plural?n:m}. (Неопределённое ненулевое количество)`;a='some';}break;
 case 167:p=`How ___ ${plural?n:m} have we got?`;a=plural?'many':'much';break;
 case 169:{const pron=[['I','me'],['you','you'],['he','him'],['she','her'],['we','us'],['they','them'],['Leo','him'],['Mia','her']][(j+round*3)%8];p=`${['The teacher can see','The doctor can help','Anna can hear'][round]} ___. (${pron[0]})`;a=pron[1];break;}
 case 170:p=`___ ${plural?'are '+n:'is '+o}. (${near?'Рядом':'Далеко'})`;a=plural?(near?'These':'Those'):(near?'This':'That');break;
 case 179:p=`${subject} ___ ${v[0]} ${v[2]} ${['tomorrow','next week','next Sunday'][round]}. (Решение сейчас. ${neg?'Отрицание':'Утверждение'})`;a=neg?'will not':'will';break;
 case 180:p=`${subject} ___ ${v[0]} ${v[2]} ${['tomorrow','next week','next Sunday'][round]}. (Заранее намеченный план. ${neg?'Отрицание':'Утверждение'})`;a=be+(neg?' not going to':' going to');break;
 case 183:p=neg?`We haven't got ___ ${plural?n:m}. (Ничего нет.)`:`We have got ___ ${plural?n:m}. (Ничего нет.)`;a=neg?'any':'no';break;
 default:return null;
 }
 const t={key,bank:5,variant:i,ask:p,correct:a,accepted:[a,...extra],english:true,why:'Правильная форма: '+a,taskId:`DRILL-${key}-${i}`};t.signature=sig(t);return t;
 }
 function bankFor(skill){if(!skill?.auto||skill.key>=200)return[];const generated=Array.from({length:48},(_,i)=>make(skill.key,i)).filter(Boolean);if(generated.length){const uniques=new Set();return generated.filter(x=>{if(uniques.has(x.signature))return false;uniques.add(x.signature);return true}).map((x,i)=>({...x,variant:i,taskId:`DRILL-${skill.key}-${i}`}))}
  const base=(skill.banks[4]||[]).flatMap(b=>b.tasks).filter(isBlank),seen=new Set();return base.map(asFill).filter(t=>{if(seen.has(t.signature))return false;seen.add(t.signature);return true}).map((t,i)=>({...t,bank:5,variant:i,taskId:`DRILL-${skill.key}-${i}`}));
 }

 // Conversation bank v1. The original task/variant identities are kept resolvable:
 // new groups are explicitly created with this offset and never overwrite old answers.
 const CONVERSATION_OFFSET=1000;
 const textFields=['ask','correct','why'];
 const arrFields=['accepted','options'];
 const replaceTask=(t,pairs)=>{
  const replace=x=>pairs.reduce((v,[from,to])=>v.replaceAll(from,to),x);
  const out={...t};
  for(const k of textFields)if(typeof t[k]==='string')out[k]=replace(t[k]);
  for(const k of arrFields)if(Array.isArray(t[k]))out[k]=t[k].map(replace);
  return out;
 };
 const provenance=(t,old)=>({...t,variant:old.variant+CONVERSATION_OFFSET,taskId:old.taskId+'-conversation-v1',signature:sig(t)});
 const wordOrder=[
  ['I','work','from home','Я работаю из дома.'],
  ['Tom','watches','the news','Том смотрит новости.'],
  ['We','have','dinner at seven','Мы ужинаем в семь.'],
  ['Mia','studies','English after school','Мия учит английский после школы.'],
  ['They','live','near the station','Они живут рядом с вокзалом.'],
  ['Ben','takes','the bus to work','Бен ездит на работу на автобусе.'],
  ['You','need','a ticket','Тебе нужен билет.'],
  ['Anna','likes','this song','Анне нравится эта песня.'],
  ['Leo','helps','his parents at home'],['I','cook','dinner every evening'],
  ['The girls','sing','in a choir'],['Emma','makes','tea in the morning'],
  ['We','walk','to school'],['Max','goes','to the park after school'],
  ['You','speak','English very well'],['My brother','tidies','his room on Saturdays'],
  ['Mum','works','from home'],['They','dance','on Fridays'],
  ['I','swim','twice a week'],['Dad','cleans','the car on Sundays'],
  ['The boys','run','in the park'],['You','need','your passport'],
  ['Kate','takes','photos on holiday'],['We','meet','our friends at weekends']
 ];
 const thereSituations=[
  'a book on the desk','2 chairs by the window','3 pillows on the bed','4 cups on the table',
  'a bus at the bus stop','2 cafés near the station','3 trees in the garden','4 toys on the floor',
  'an apple in my bag','2 benches in the park','3 shops on this street','4 people in the kitchen',
  'a dog in the park','2 clean towels in the bathroom','3 eggs in the fridge','4 plates on the table',
  'a pen on the desk','2 free seats on the bus','3 pictures on the wall','4 chairs in the kitchen',
  'a supermarket near here','2 keys on the table','3 people at the door','4 apples in the fridge'
 ];
 const thereOld=[
  'a book in the classroom','2 boxes at the playground','3 babies in the bedroom','4 children in the kitchen',
  'a man at the zoo','2 feet at the shop','3 buses in the garden','4 toys at home',
  'an apple in the classroom','2 watches at the playground','3 cities in the bedroom','4 women in the kitchen',
  'a tooth at the zoo','2 knives at the shop','3 days in the garden','4 dishes at home',
  'a pen in the classroom','2 glasses at the playground','3 stories in the bedroom','4 mice in the kitchen',
  'a goose at the zoo','2 leaves at the shop','3 boys in the garden','4 cherries at home'
 ];
 // Specific repairs: the old school bank combined independent word/time/place lists.
 // Keep the grammatical target, but use things people actually have a reason to say.
 const demonstrativeOld=['a book','boxes','a baby','children','a man','feet','a bus','toys','an apple','watches','a city','women','a tooth','knives','a day','dishes','a pen','glasses','a story','mice','a goose','leaves','a boy','cherries'];
 const demonstrativeNew=['my book','my keys','my baby','my friends','my dad','your shoes','our bus','the kids\' toys','my lunch','my new gloves','the station','our neighbours','my passport','the tickets','the hotel','our bags','your pen','my glasses','my favourite book','our seats','your taxi','our tickets','my brother','fresh cherries'];
 const manner=[
  ['I','read','quietly','at home','last night'],
  ['Tom','walked','slowly','to school','this morning'],
  ['We','worked','together','at home','yesterday'],
  ['Mia','spoke','quietly','in the library','today'],
  ['They','sang','loudly','at the concert','last night'],
  ['Ben','ran','quickly','to the bus stop','this morning'],
  ['You','played','well','at the match','yesterday'],
  ['Anna','worked','hard','at school','today'],
  ['Leo','cooked','quickly','at home','last night'],
  ['I','wrote','carefully','in class','this morning'],
  ['The girls','danced','beautifully','at the party','last night'],
  ['Emma','waited','patiently','at the station','this morning'],
  ['We','walked','slowly','to the hotel','yesterday'],
  ['Max','read','quietly','in the library','this morning'],
  ['You','worked','hard','at the office','yesterday'],
  ['My brother','played','well','at the match','last Saturday'],
  ['Mum','sang','beautifully','at the concert','last night'],
  ['They','spoke','quietly','in the classroom','this morning'],
  ['I','studied','hard','at home','last night'],
  ['Dad','drove','carefully','to the airport','this morning'],
  ['The boys','played','happily','in the park','yesterday'],
  ['You','waited','patiently','at the bus stop','this morning'],
  ['Kate','worked','hard','at home','yesterday'],
  ['We','ran','quickly','to the station','this morning']
 ];
 const makeSentenceTask=(raw,ask,correct,options)=>{
  const old=raw.correct;
  const why=String(raw.why||'').replace(old,correct).replace(/\.\.(?=\s+Навык|$)/g,'.');
  const out={...raw,ask,correct,accepted:[correct],why};
  if(options)out.options=options;
  return out;
 };
 const literalByVariant={
  138:{8:'Утверждение. Вставь пропуск: Leo ___ cold.',9:'Отрицание. Вставь пропуск: I ___ at home.',10:'Утверждение. Вставь пропуск: My friends ___ ready.',11:'Утверждение. Вставь пропуск: Emma ___ happy.',12:'Отрицание. Вставь пропуск: They ___ at school.',2:'We ___ ready. Утверждение.'},
  151:{2:'I like ___ bananas. (Вообще.)',5:'I like ___ coffee. (Вообще.)',11:'I like ___ dogs. (Вообще.)',14:'I like ___ tea. (Вообще.)',17:'I like ___ music. (Вообще.)',20:'I like ___ strawberries. (Вообще.)'},
  173:{1:'Tom starts work ___ the morning.',4:'They go on holiday ___ July.',5:'Ben has a lesson ___ Friday.',7:'Anna goes skiing ___ winter.',8:'Leo gets up ___ six o\'clock.',10:'The girls have a test ___ Tuesday.',11:'Emma goes to bed ___ midnight.',13:'Max plays football ___ Saturday.',14:'You start work ___ seven o\'clock.',16:'Mum goes shopping ___ Sunday.',17:'They go camping ___ spring.',19:'Dad leaves ___ the morning.',20:'The boys have a match ___ Wednesday.',22:'Kate visits her family ___ December.',23:'We have a meeting ___ Thursday.'},
  192:{1:'Результат важен сейчас. Вопрос. Вставь пропуск: ___ you ever been to London?',4:'Результат важен сейчас. Вопрос. Вставь пропуск: ___ they ever tried sushi?',7:'Результат важен сейчас. Вопрос. Вставь пропуск: ___ I told you about my new job?',16:'Результат важен сейчас. Вопрос. Вставь пропуск: ___ they ever visited Italy?',19:'Результат важен сейчас. Вопрос. Вставь пропуск: ___ I ever mentioned this before?'},
 };
 const place155=[
  'The keys are ___ the bag. (внутри)',null,'The book is ___ the table. (на поверхности)',null,
  'The bag is ___ the door. (рядом)',null,'The shoes are ___ the bed. (под)',null,
  'The apple is ___ the fridge. (внутри)',null,'The phone is ___ the desk. (на поверхности)',null,
  'The school is ___ the park. (рядом)',null,'The cat is ___ the chair. (под)',null,
  'The milk is ___ the fridge. (внутри)',null,'The towel is ___ the chair. (на поверхности)',null,
  'The bus stop is ___ the school. (рядом)',null,'The bag is ___ the table. (под)'
 ];
 const place172=[
  'The hotel is ___ the station. (рядом с)','The taxi is ___ the hotel. (перед)','The car park is ___ the building. (позади)',null,
  'The bag is ___ the chair. (рядом с)','The bus stop is ___ the school. (перед)','The garden is ___ the house. (позади)',null,
  'The pharmacy is ___ the supermarket. (рядом с)','The car is ___ the house. (перед)','The bike is ___ the garage. (позади)',null,
  'The lamp is ___ the bed. (рядом с)','Dad is ___ the house. (перед)','The keys are ___ the books. (позади)',null,
  'The cat is ___ me. (рядом с)','The dog is ___ the gate. (перед)','The café is ___ the station. (позади)',null,
  'The egg is ___ the milk. (рядом с)','The bus is ___ the museum. (перед)','The shop is ___ the library. (позади)',null
 ];
 function practical(raw){
  const k=raw.key,i=raw.variant;let t={...raw},pairs=[];
  if(k===137&&i<wordOrder.length){
   const [subj,verb,obj,ru]=wordOrder[i],correct=subj+' '+verb+' '+obj+'.';
   if(i<8){
    const choices=[correct,verb+' '+obj+' '+subj+'.',subj+' '+obj+' '+verb+'.'];
    const offset=i%choices.length;return provenance(makeSentenceTask(raw,'Выбери английский вариант: '+ru,correct,choices.slice(offset).concat(choices.slice(0,offset))),raw);
   }
   const chunks=i%2?[obj,verb,subj]:[verb,obj,subj];
   return provenance(makeSentenceTask(raw,'Собери законченное утверждение из слов: '+chunks.join(' / '),correct),raw);
  }
  if(k===145||k===161)pairs.push([thereOld[i],thereSituations[i]]);
  if(k===153||k===170)pairs.push([demonstrativeOld[i],demonstrativeNew[i]]);
  if(k===155&&place155[i])t.ask=place155[i];
  if(k===155&&i===19)pairs.push(["I don't like dance","I don't like dancing"]);
  if(k===172&&place172[i])t.ask=place172[i];
  if(literalByVariant[k]?.[i])t.ask=literalByVariant[k][i];
  if(k===157){
   if(i===2)t.ask='We ___ at home yesterday. (да)';
   if(i===10)pairs.push(['a student yesterday','at school yesterday']);
   if(i===18)pairs.push(['I fine yesterday','I late yesterday']);
  }
  if(k===139){
   if(i===2)pairs.push(['ten','early']);
   if(i===9)pairs.push(['in the kitchen','in the right place']);
   if(i===18)pairs.push(['Am I fine','Am I late']);
  }
  if(k===144&&i===20)pairs.push(['an egg','the tickets']);
  if(k===143&&i===20)pairs.push(['an egg','the tickets']);
  if(k===168&&i===20)pairs.push(['egg','house']);
  if(k===168&&i===21)pairs.push(['the mice','the children'],['ruler','books']);
  if(k===169){t.ask=t.ask.replace(/; карточка [^)]+\)/,')');if(i===19)t.ask=t.ask.replace('Dad knows','Mia knows')}
  if(k===184){
   if(i===0)pairs.push(['the other one','her sister']);
   if(i===3)t.ask='Of all the girls, Mia is the ___ today. (happy)';
   if(i===9)t.ask='This is the ___ train on this route. (slow)';
   if(i===12)pairs.push(['the other one','yesterday morning']);
   if(i===14)pairs.push(['the other one','me']);
   if(i===21)t.ask="Today's soup is the ___ dish on the table. (hot)";
  }
  if(k===188&&i<manner.length){
   const [subj,v,adv,place,time]=manner[i],correct=[subj,v,adv,place,time].join(' ')+'.';
   if(i<8){const opts=[correct,[subj,v,place,time,adv].join(' ')+'.',[subj,adv,time,v,place].join(' ')+'.'];const n=i%3;return provenance(makeSentenceTask(raw,'Выбери нейтральный порядок обстоятельств: '+[subj,v,time,place,adv].join(' / '),correct,opts.slice(n).concat(opts.slice(0,n))),raw)}
   return provenance(makeSentenceTask(raw,'Собери предложение, поставив обстоятельства образа действия, места и времени после глагола: '+[time,subj,place,v,adv].join(' / '),correct),raw);
  }
  if(k===196){
   if(i===4)t.ask='Anna sings ___ than Ben. (well)';
   if(i===9)t.ask='Of all the runners, Mum runs the ___. (quickly)';
   if(i===11||i===21)pairs.push(['Of all the students','Of all the drivers']);
  }
  if((k===140&&i===22)||(k===141&&i===23)){pairs.push(['carry a schoolbag','carry a bag'],['find a pencil','find time to relax'])}
  if(k===194&&i===22)pairs.push(['too long','too expensive']);
  if(k===192&&i===22)pairs.push(['finish homework','travel abroad'],['finished homework','travelled abroad']);
  if(k===192&&i===22&&raw.accepted?.length===1)t={...t,accepted:[...t.accepted,t.correct.replace('finished homework','traveled abroad')]};
  if(k===148||k===163){
   pairs.push(['wash the dishes','cook at home'],['washing the dishes','cooking at home'],
    ['draw a cat','draw animals'],['drawing a cat','drawing animals'],['write a letter','write stories'],['writing a letter','writing stories'],
    ['open the window','watch films'],['opening the window','watching films'],
    ['tidy the room','listen to music'],['tidying the room','listening to music']);
  }
  if(k===146){
   pairs.push(['watch TV','speak English'],['visit the zoo','swim'],['study English','speak French'],
    ['go to the park','ride a bike'],['walk to school','read this'],['write a letter','send an email'],['dance at the party','dance'],
    ['work in the garden','cook'],['run in the park','run fast'],['meet our friends','play chess']);
  }
  if([140,141,142,176,177,178,179,180,181,190,191,192,193,199,158,159,160].includes(k)){
   pairs.push(['make breakfast every evening','make breakfast every morning'],['breakfast every evening','breakfast every morning']);
   pairs.push(['a letter','emails'],['a notebook every evening','food every evening'],['a notebook after school','snacks after school'],
    ['a map every Monday','pictures every Monday'],['a map every day','pictures every day'],
    ['a bike at weekends','bikes at weekends'],['a bike on Sundays','bikes on Sundays'],['a bike every Monday','bikes every Monday'],
    ['The children ___ a bike','The children ___ bikes'],['the children / ride a bike','the children / ride bikes'],['The children ride a bike','The children ride bikes'],
    ['The children are riding a bike','The children are riding bikes'],['the children going to ride a bike','the children going to ride bikes'],
    ['The children ___ ride a bike','The children ___ ride bikes'],['The children will not ride a bike','The children will not ride bikes'],
    ['a pencil at weekends','time to relax at weekends'],['a pencil on Sundays','time to relax on Sundays'],
    ['carry a schoolbag every evening','carry a bag to work every morning'],['carry a schoolbag on Fridays','carry a bag on Fridays'],['carries a schoolbag on Fridays','carries a bag on Fridays'],
    ['walk to school this evening','walk home this evening'],['to school yesterday evening','home yesterday evening'],
    ['___ a book every Monday','___ books every evening'],['a poem every Monday','new words every week'],['learning a poem','learning new words']);
  }
  return provenance(replaceTask(t,pairs),raw);
 }
 function conversationBank(skill){
  const groups=skill?.banks?.[4]||[];
  if(!skill?.auto||skill.key>=200)return groups;
  return groups.map(g=>({...g,tasks:g.tasks.map(practical)}));
 }
 function conversationDrills(skill){
  if(!skill?.auto||skill.key>=200)return [];
  const legacy=bankFor(skill);
  // Generated drills get an independent lexical set rather than mixing arbitrary lists.
  const generated=Array.from({length:48},(_,i)=>make(skill.key,i)).filter(Boolean);
  if(!generated.length){
   const base=conversationBank(skill).flatMap(b=>b.tasks).filter(isBlank),seen=new Set();
   return base.map(asFill).filter(t=>{if(seen.has(t.signature))return false;seen.add(t.signature);return true}).map((t,i)=>({...t,bank:5,variant:CONVERSATION_OFFSET+i,taskId:`DRILL-${skill.key}-${i}-conversation-v1`}));
  }
  return legacy.map((raw,i)=>{
   const key=skill.key,j=i%16,r=Math.floor(i/16),[subj,be,aux,have,third,subject]=S[(j+r*3)%8];
   let t={...raw};
   const v=verbs[(j+r*5)%16],o=objects[(j+r*5)%16];
   const habits=[['play','plays','football at weekends'],['read','reads','before bed'],['watch','watches','the news every evening'],['study','studies','English after school'],['help','helps','at home'],['wash','washes','the dishes after dinner'],['ride','rides','to school'],['draw','draws','pictures for fun'],['walk','walks','to school'],['cook','cooks','dinner every day'],['visit','visits','friends at weekends'],['listen','listens','to music on the bus'],['clean','cleans','the room on Saturdays'],['take','takes','photos on holiday'],['open','opens','the shop at nine'],['close','closes','the shop at six']];
   const actions=['play football','read English','cook dinner','speak French','play the piano','use a computer','ride a bike','draw animals','swim','make tea','drive a car','sing','use this app','take photos','skate','dance'];
   const hobbies=['play football','read books','watch films','study languages','help friends','cook at home','ride a bike','draw animals','walk in the park','cook dinner','visit museums','listen to music','travel','take photos','go shopping','meet friends'];
   const things=[['a phone','on the table'],['two free seats','on the bus'],['a café','near the station'],['four chairs','in the kitchen'],['a supermarket','near here'],['two keys','on the table'],['a bag','by the door'],['three apples','in the fridge'],['a towel','in the bathroom'],['two bedrooms','in our flat'],['a book','on the desk'],['four people','in the room'],['a bus stop','near the hotel'],['three trees','in the garden'],['an umbrella','in the hall'],['two cups','on the table']];
   const moreThings=[
    [['a lamp','next to the bed'],['three pencils','in the bag'],['a restaurant','on this street'],['two windows','in the room'],['a mirror','in the bathroom'],['two children','in the park'],['a bike','in the garage'],['four plates','on the table'],['a dog','near the door'],['three shops','near the hotel'],['a clock','on the wall'],['two pillows','on the bed'],['an orange','in my lunchbox'],['three teachers','in the classroom'],['a coat','in the hall'],['four books','on the shelf']],
    [['a pharmacy','near the airport'],['two bags','under the table'],['a garden','behind the house'],['three glasses','on the tray'],['a photo','on the wall'],['two buses','at the station'],['an egg','in the fridge'],['four shoes','by the door'],['a lift','in this building'],['two tickets','in my pocket'],['a park','near our school'],['three bottles','on the shelf'],['a taxi','outside the hotel'],['four eggs','in the box'],['a phone charger','by the bed'],['two beds','in this room']]
   ];
   const n=(j+r*5)%16;
   if([140,141,142].includes(key)){
    const [base,thirdVerb,rest]=habits[n];
    if(key===140){t.ask=`${subject} ___ ${rest}. (${base})`;t.correct=third?thirdVerb:base;t.accepted=[t.correct]}
    if(key===141)t.ask=`${subject} ___ ${base} ${rest}. (Отрицание)`;
    if(key===142){
     t.ask=subj==='I'?`___ I ${['need a ticket','have time for lunch','take this bus','have to book in advance','need to bring anything','need to pay now'][Math.floor(i/8)%6]}?`:`___ ${subj} ${base} ${rest}?`;
    }
   }
   if(key===139&&subj==='I')t.ask=`___ I ${['late','right','early','in the right place','next','too loud'][Math.floor(i/8)%6]}?`;
   if(key===145||key===161){
    const [thing,where]=(r===0?things:moreThings[r-1])[j];
    t.ask=`There ___ ${thing} ${where}${key===161?' yesterday':''}.`;
    t.correct=/^(a |an )/.test(thing)?(key===161?'was':'is'):(key===161?'were':'are');
    t.accepted=[t.correct];
   }
   if(key===146)t.ask=`${subject} ___ ${actions[n]}. (${raw.correct==='cannot'?'не умеет':'умеет'})`;
   if(key===148)t.ask=`${subject} ___ to ${hobbies[n]}. (Глагол like)`;
   if(key===179||key===180){
    const future=['call you','read the message','watch the match','study English','help you','wash the dishes','ride to the park','draw a picture','walk home','cook dinner','visit our friends','listen to music','clean the room','take photos','open the shop','close the shop'];
    t.ask=t.ask.replace(`${v[0]} ${v[2]}`,future[n]);
   }
   t.why='Правильная форма: '+t.correct;
   return provenance(t,raw);
  });
 }
  function series(skill,records,pool){if(pool.length<8)return null;const length=pool.length>=16?16:8,all=records.filter(r=>r.bank===5),used=new Map();all.forEach((r,i)=>used.set(r.variant,i));const tasks=pool.map(t=>({t,seen:used.get(t.variant)??-1})).sort((a,b)=>a.seen-b.seen||a.t.variant-b.t.variant).slice(0,length).map(({t})=>({key:t.key,variant:t.variant,bank:5}));return{title:skill.title.replace(/ · \d класс$/,'')+' · Автоматизм',stage:'production',kind:'fluency-v1',tasks};}
 // Keep recognition, retrieval and application distinct without changing bank IDs.
 function asChoice(raw){
  if(!raw?.options)return raw;
  const t=isBlank(raw)?{...asFill(raw),options:[...raw.options]}:{...raw,options:[...raw.options]};
  if(t.key===151)t.ask=t.ask.replace(' Если артикль не нужен, напиши «-».','');
  if(t.key===154||t.key===171){const hint=questionHint[t.correct.toLowerCase()];if(hint&&!t.ask.includes('(вопрос:'))t.ask+=' (вопрос: '+hint+')';}
  if([178,181,193,199].includes(t.key)){
   if(/Привычка|Действие происходит сейчас|Законченное действие в прошлом/.test(t.ask))t.ask=t.ask.replace(/^(Привычка|Действие происходит сейчас|Законченное действие в прошлом)\.\s*/,'');
  }
  if(t.options.some(o=>/\bnot\b/.test(o))&&t.key>=176&&[176,178,179,180,181,191,193,199].includes(t.key)&&!(/Отрицание|Утверждение/.test(t.ask)))t.ask+=/\bnot\b/.test(t.correct)?' (Отрицание)':' (Утверждение)';
  t.signature=sig(t);return t;
 }
 function choiceSeries(skill,groups=skill?.banks?.[4]){if(!skill?.auto||skill.key>=200)return null;const tasks=(groups?.[0]?.tasks||[]).filter(t=>Array.isArray(t.options)&&t.options.length>=2).map(t=>({key:t.key,variant:t.variant,bank:t.bank,format:'choice-v1'}));return tasks.length>=5?{title:skill.title.replace(/ · \d класс$/,'')+' · Понимание',stage:'recognition',kind:'recognition-v1',tasks}:null}
 function formatResults(records){const groups=new Map();for(const r of records){if(!r.groupId)continue;const g=groups.get(r.groupId)||[];g.push(r);groups.set(r.groupId,g)}const byPhase=new Map();for(const g of groups.values()){if(g.some(x=>x.assisted))continue;const stage=g[0].stage;if(!['recognition','production','transfer'].includes(stage))continue;byPhase.set(stage,{phase:stage,correct:g.filter(x=>x.ok).length,count:g.length})}return ['recognition','production','transfer'].map(x=>byPhase.get(x)).filter(Boolean)}
 function nextPhase(skill,list){const choice=choiceSeries(skill),groups=new Map();for(const r of list){if(!r.groupId)continue;const g=groups.get(r.groupId)||[];g.push(r);groups.set(r.groupId,g)}const g=[...groups.values()].at(-1);if(!g)return choice?'recognition':'production';const stage=g[0].stage,good=!g.some(r=>r.assisted)&&g.filter(r=>r.ok).length/g.length>=.8;if(stage==='recognition')return good?'production':'recognition';if(stage==='production')return good?'transfer':choice?'recognition':'production';return 'production';}
 const phaseLabel=phase=>({recognition:'Понимание',production:'Самостоятельная практика',transfer:'Применение'}[phase]||'Практика');
 // Shuffle only the chosen grammar tasks, not the bank or its IDs. Keep saved
 // sessions stable, and reject short recurring answer patterns (ABAB, AABB, ABCABC).
 function mixGroup(group,taskFor,rand=Math.random){
  const source=group.tasks;
  if(source.length<2||source.some(t=>t.key>=200))return group;
  const answers=new Map(source.map(t=>[t,String(taskFor(t)?.correct??'').trim().toLowerCase()]));
  const cyclic=items=>{const a=items.map(t=>answers.get(t));return new Set(a).size>1&&[2,3,4].some(p=>a.length>=2*p&&a.every((x,i)=>x===a[i%p]))};
  const valid=items=>items.some((x,i)=>x!==source[i])&&!cyclic(items);
  for(let n=0;n<32;n++){const mixed=source.slice();for(let i=mixed.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[mixed[i],mixed[j]]=[mixed[j],mixed[i]]}if(valid(mixed))return {...group,tasks:mixed,order:'mixed-v1'}}
  for(let i=0;i<source.length-1;i++)for(let j=i+1;j<source.length;j++){const mixed=source.slice();[mixed[i],mixed[j]]=[mixed[j],mixed[i]];if(valid(mixed))return {...group,tasks:mixed,order:'mixed-v1'}}
  return {...group,tasks:source.slice(),order:'mixed-v1'};
 }
 function timer(now){let start=null,total=0;return{resume(){if(start===null)start=now()},pause(){if(start!==null){total+=Math.max(0,now()-start);start=null}return total},value(){return total+(start===null?0:Math.max(0,now()-start))}}}
 function timedGroups(records){let groups=new Map();for(const r of records){if(!r.groupId||r.bank!==5)continue;const a=groups.get(r.groupId)||[];a.push(r);groups.set(r.groupId,a)}return [...groups.values()].map(g=>{const meta=g.find(x=>Number.isFinite(x.seriesActiveMs)&&x.seriesActiveMs>0),correct=g.filter(x=>x.ok).length;return meta&&meta.seriesCount===g.length&&!g.some(x=>x.assisted)?{day:g[0].day,count:g.length,correct,ms:meta.seriesActiveMs,cpm:correct*60000/meta.seriesActiveMs,device:meta.seriesDevice||'unknown',layout:meta.seriesLayout||'original-v1'}:null}).filter(Boolean);}
 // Instructions explain the operation, never display the answer variants.
 const instructions={
  137:['Впиши недостающие слова, соблюдая порядок слов.','Собери законченное предложение из данных слов. Если даны готовые предложения, выбери грамматически правильное.'],
  138:['Впиши форму глагола to be, согласованную с подлежащим. Учитывай знак утверждения или отрицания.','Построй утверждение или отрицание с глаголом to be по подлежащему и указанному смыслу.'],
  139:['Впиши форму to be перед подлежащим, чтобы получился вопрос.','Составь вопрос с to be или ответь на него в указанной форме.'],
  140:['Впиши правильную форму смыслового глагола из скобок. Учитывай подлежащее и лицо.','Поставь смысловой глагол в правильную форму Present Simple.'],
  141:['Впиши вспомогательный глагол вместе с отрицанием. Основной глагол уже дан — не повторяй его.','Составь отрицание в Present Simple. Если есть пропуск перед смысловым глаголом, впиши только вспомогательный глагол с отрицанием.'],
  142:['Впиши вспомогательный глагол перед подлежащим. Основной глагол уже дан.','Составь общий вопрос в Present Simple или ответь на него, как указано в задании.'],
  143:['Впиши всю конструкцию владения. Учитывай подлежащее и подсказку «есть» или «нет».','Используй конструкцию владения в утвердительной или отрицательной форме по смыслу.'],
  144:['Впиши вспомогательный глагол, который ставится перед подлежащим в вопросе о наличии.','Составь вопрос о наличии или дай краткий ответ по указанному факту.'],
  145:['Впиши форму to be. Посмотри, один предмет или несколько.','Построй утверждение или вопрос о наличии предметов в нужном числе.'],
  146:['Впиши модальный глагол в утвердительной или отрицательной форме по смыслу. Основной глагол уже дан.','Построй утверждение, отрицание или вопрос об умении выполнить действие.'],
  147:['Впиши недостающую часть конструкции для описания предмета.','Назови или опиши предмет целым английским предложением, соблюдая указанное начало.'],
  148:['Впиши недостающую часть конструкции предпочтения. Если после пропуска уже стоит to, не повторяй его.','Вырази предпочтение с like и инфинитивом; учитывай подлежащее.'],
  149:['Впиши недостающую часть вежливой просьбы.','Составь вежливую просьбу или выбери её среди готовых реплик.'],
  150:['Впиши форму существительного в указанном числе.','Запиши форму существительного в нужном числе или выбери её из предложенных форм.'],
  151:['Впиши артикль перед существительным. Если артикль не нужен, напиши дефис (-).','Определи, какой артикль требуется по смыслу, или укажи, что артикль не нужен.'],
  152:['Впиши личное или притяжательное местоимение для лица из подсказки.','Замени имя или существительное подходящим личным либо притяжательным местоимением.'],
  153:['Впиши указательное слово; если связка тоже пропущена, добавь её. Учитывай число предметов.','Укажи на предмет или несколько предметов рядом, соблюдая число.'],
  154:['Впиши вопросительное слово или словосочетание по смыслу вопроса. Остальное предложение уже дано.','Составь вопрос с подходящим вопросительным словом или выбери его по смыслу.'],
  155:['Впиши предлог места или союз, который выражает смысл из подсказки.','Вырази положение предмета, добавление или противопоставление с помощью подходящего предлога либо союза.'],
  156:['Впиши число в указанном формате: английским словом или цифрами.','Передай число в формате, который указан в задании: английским словом или цифрами.'],
  157:['Впиши форму to be в прошедшем времени. Учитывай подлежащее и утверждение, отрицание или вопрос.','Составь утверждение, отрицание или вопрос с to be в прошедшем времени.'],
  158:['Впиши форму правильного глагола из скобок в прошедшем времени.','Поставь правильный смысловой глагол в прошедшее время.'],
  159:['Впиши форму неправильного глагола из скобок в прошедшем времени.','Поставь неправильный смысловой глагол в прошедшее время.'],
  160:['В вопросе или отрицании впиши вспомогательный глагол с нужным отрицанием, если требуется; в утверждении — форму смыслового глагола.','Составь вопрос, отрицание или утверждение Past Simple по инструкции в задании.'],
  161:['Впиши форму to be в прошедшем времени, учитывая количество предметов.','Построй конструкцию о наличии предметов в прошлом; учитывай число и тип предложения.'],
  162:['Впиши недостающую часть запрета.','Составь отрицательную команду или запрет на английском.'],
  163:['Впиши форму смыслового глагола после глагола предпочтения. В скобках — исходный глагол.','Поставь глагол после like или enjoy в форму, соответствующую конструкции.'],
  164:['Впиши недостающую часть конструкции желания. Если глагол уже дан, не повторяй его.','Составь вежливое высказывание о желании выполнить действие.'],
  165:['Впиши грамматическую категорию существительного.','Определи, можно ли в указанном значении считать существительное поштучно.'],
  166:['Впиши слово, обозначающее неопределённое количество. Учитывай тип предложения и смысл подсказки.','Выбери или впиши подходящее слово для неопределённого количества по смыслу фразы.'],
  167:['Впиши недостающее слово или выражение количества. Учитывай, исчисляемый предмет или вещество.','Задай вопрос о количестве или дай ответ на него по указанным данным.'],
  168:['Впиши форму принадлежности имени или существительного из подсказки. Предмет уже указан.','Образуй словосочетание, которое показывает, кому принадлежит предмет.'],
  169:['Впиши объектное местоимение для лица из подсказки.','Замени лицо или существительное объектным местоимением.'],
  170:['Впиши указательное слово. Учитывай, далеко предмет или близко и сколько их.','Назови предметы, выбирая указательное слово по расстоянию и числу.'],
  171:['Впиши вопросительное слово: по ответу или подсказке определи, о чём спрашивают.','Составь вопрос о времени, принадлежности или причине.'],
  172:['Впиши предлог или сочетание предлогов, выражающее положение или направление из подсказки.','Укажи положение предмета или направление движения подходящим предлогом.'],
  173:['Впиши предлог перед обозначением времени, дня или периода.','Вставь предлог времени или поставь наречие частотности в правильное место.'],
  174:['Впиши требуемое число английскими буквами в указанной форме.','Запиши количественное или порядковое число в формате задания.'],
  175:['Впиши составное слово, получившееся из указанных частей.','Соедини предложенные части в одно английское слово.'],
  176:['Впиши всю глагольную часть действия, которое происходит сейчас: вспомогательный и смысловой глаголы в нужных формах.','Построй утверждение о действии, происходящем сейчас.'],
  177:['Если пропуск перед подлежащим — впиши вспомогательный глагол. Если основной глагол не дан, впиши всю глагольную часть. Учитывай отрицание.','Составь утверждение, отрицание или вопрос о действии, происходящем сейчас.'],
  178:['Впиши нужную форму глагола из скобок. По обстоятельствам определи, это привычка или действие сейчас; при необходимости добавь вспомогательный глагол.','Выбери между привычным действием и действием, которое происходит сейчас, затем построй фразу.'],
  179:['Впиши недостающую будущую вспомогательную форму; учитывай утверждение или отрицание. Основной глагол не повторяй.','Составь утверждение, отрицание или вопрос о решении или обещании на будущее.'],
  180:['Впиши недостающую часть конструкции заранее намеченного плана. Учитывай подлежащее и отрицание; уже написанные слова не повторяй.','Построй предложение о заранее намеченном плане, соблюдая тип предложения.'],
  181:['Впиши недостающую глагольную форму. Выбери время по ситуации и указанию времени; учитывай тип предложения.','Определи нужное время и составь фразу по контексту.'],
  182:['Впиши модальную конструкцию. По смыслу отличай обязанность, запрет и отсутствие необходимости.','Вырази обязанность, запрет или отсутствие необходимости в указанной ситуации.'],
  183:['Впиши недостающую часть конструкции отсутствия. Учитывай, есть ли отрицание при глаголе.','Вырази отсутствие чего-либо, соблюдая отрицательную конструкцию.'],
  184:['Впиши нужную степень сравнения прилагательного из скобок. Если артикль уже дан, не повторяй его.','Образуй сравнительную или превосходную степень прилагательного по смыслу.'],
  185:['Впиши нужную особую форму сравнения прилагательного из подсказки.','Образуй сравнительную или превосходную форму исключения по смыслу.'],
  186:['Впиши дату, время или наречие в указанной английской форме.','Передай указанное время, дату, год или временное значение по-английски.'],
  187:['Впиши слово, полученное из исходной формы по указанному значению.','Образуй нужное слово по его значению, используя словообразование или смену части речи.'],
  188:['Впиши недостающие слова, соблюдая порядок обстоятельств.','Собери предложение, располагая обстоятельства образа действия, места и времени в требуемом порядке.'],
  189:['Впиши недостающую часть вопроса с альтернативой.','Составь вопрос, который предлагает два конкретных варианта на выбор.'],
  190:['Впиши только короткое окончание разделительного вопроса: вспомогательный глагол и местоимение в нужной форме.','Составь разделительный вопрос, согласовав короткое окончание с основной частью.'],
  191:['Впиши всю глагольную часть Present Perfect: вспомогательную форму и причастие; учитывай указание «уже».','Составь утверждение о результате, который важен сейчас.'],
  192:['В вопросе впиши недостающий вспомогательный глагол; в утверждении или отрицании — глагольную часть целиком.','Составь нужный тип предложения Present Perfect по указанию в каждой строке.'],
  193:['Выбери время по смыслу и указанию времени. Впиши всю недостающую глагольную форму.','Различай завершённое действие в прошлом и актуальный сейчас результат, затем составь фразу.'],
  194:['Впиши форму to be, согласованную с главным существительным или обозначением пары.','Определи число необычного существительного и согласуй с ним глагол.'],
  195:['Впиши форму причастия от глагола из скобок. Учитывай, происходит действие или важен его результат.','Образуй причастие от исходного глагола для описания существительного.'],
  196:['Впиши нужную степень сравнения наречия из скобок. Не повторяй слова, уже напечатанные рядом.','Образуй сравнительную или превосходную степень наречия.'],
  197:['Впиши производное слово, соответствующее приведённому значению.','Образуй существительное или прилагательное из указанной основы по значению.'],
  198:['Впиши производное слово из подсказки. Учитывай, нужно обозначить образ действия или отрицательный признак.','Образуй наречие либо слово с отрицательным значением по подсказке.'],
  199:['Впиши нужную глагольную форму в пропуск. Учитывай время, смысл и тип предложения; не повторяй уже напечатанные слова.','Примени нужное грамматическое правило по контексту каждого задания.']
 };
 function instructionFor(key,items,kind){if(kind==='recognition-v1')return 'Выбери правильный вариант в каждой строке. Обрати внимание на смысл и грамматику предложения.';const rule=instructions[key];if(!rule)return 'Выполни всю серию. Ответы проверим вместе в конце.';const allBlank=items.length>0&&items.every(isBlank)&&items.every(t=>!t.options),allChoice=items.length>0&&items.every(t=>Array.isArray(t.options));if(allBlank){if(kind==='fluency-v1'&&key===152)return 'Впиши притяжательное местоимение для владельца из подсказки. Название предмета уже дано.';if(kind==='fluency-v1'&&key===167)return 'Впиши недостающее слово в вопросе о количестве. Учитывай, считаются ли предметы поштучно.';return rule[0];}if(allChoice)return 'Выбери правильный вариант в каждой строке. '+rule[1];return rule[1]+' Если в строке есть пропуск, впиши только недостающую часть.';}
 const UNKNOWN='Не знаю';
 const isUnknown=a=>a===UNKNOWN;
 const scoreAnswer=(a,accepted,strict,match)=>!isUnknown(a)&&match(a,accepted,strict);
 function lessonSkills(rows){const byKey=new Map();for(const r of rows){const key=r.keys?.[r.step];if(!Number.isInteger(key))continue;const x=byKey.get(key)||{key,correct:0,count:0,rate:0};x.count++;if(r.ok)x.correct++;x.rate=Math.round(x.correct/x.count*100);byKey.set(key,x)}return [...byKey.values()]}
 function weakSkills(rows){return lessonSkills(rows).filter(x=>x.correct/x.count<.8).sort((a,b)=>a.correct/a.count-b.correct/b.count)}
 function reviewDays(m){return m.rank===4?30:m.rank===3?7:1}
 function skillStatus(m){if(!m.list?.length)return{label:'Не начат',next:'Начни с тренировки или открой памятку.'};if(m.rank===4)return{label:'Закреплён',next:'Навык закреплён. Повтори его через 30 дней.'};if(m.rank===3)return{label:'Освоен',next:'Навык освоен. Следующее повторение через 7 дней.'};const rate=m.independentRate;if(rate==null)return{label:'С памяткой',next:'Попробуй выполнить серию самостоятельно, без памятки.'};if(rate>=80)return{label:'Нужна повторная проверка',next:'Хороший результат! Повтори навык в другой день без памятки.'};return{label:'Нужно повторить',next:'Разбери ошибки и попробуй другую серию.'}}
 const needsPractice=m=>m.due||m.independentRate!=null&&m.independentRate<80;
 function communicationIndex(g,mode,list=[],bank=[]){const base=Math.max(0,Math.min(3,Number(g)-2||0));if(mode!=='auto')return base;const atBase=list.filter(r=>bank[base]?.tasks.some(t=>t.variant===r.variant)),last=atBase.at(-1),group=last?.groupId?atBase.filter(r=>r.groupId===last.groupId):[];if(!group.length||group.some(r=>r.assisted)||group.filter(r=>r.ok).length/group.length<.8)return base;for(let i=base+1;i<bank.length;i++){const seen=list.some(r=>bank[i].tasks.some(t=>t.variant===r.variant));if(!seen)return i}return base}
 function taskCountLabel(n){const k=n%100,d=n%10;return n+' '+(k>=11&&k<=14?'заданий':d===1?'задание':d>=2&&d<=4?'задания':'заданий')}
 // Distinguish the requested response, independent of how a series was selected.
 function answerSpec(t){
  const ask=String(t?.ask||''),correct=String(t?.correct||'');
  if(t?.options)return{kind:'choice',label:'Выбери вариант',placeholder:''};
  if(ask.includes('___'))return{kind:'gap',label:'Только пропуск',placeholder:'Впиши пропущенное слово или форму'};
  if(/кратк|коротк/i.test(ask))return{kind:'short',label:'Краткий ответ',placeholder:'Напиши краткий ответ'};
  if(/^\d+(?:[.,]\d+)?$/.test(correct.trim()))return{kind:'digits',label:'Цифрами',placeholder:'Ответ цифрами'};
  if(/словосочетани/i.test(ask))return{kind:'phrase',label:'Словосочетание целиком',placeholder:'Напиши словосочетание'};
  if(/[.!?]$/.test(correct.trim())||/составь предложени|целое предложени|полн(?:ым|ое) предложени|законченное утверждение|собери предложени|спроси|попроси/i.test(ask))return{kind:'sentence',label:'Целое предложение',placeholder:'Напиши всё предложение'};
  return{kind:'word',label:'Слово или выражение',placeholder:'Ответ на английском'};
 }
 const answerTokens=s=>String(s||'').trim().match(/\S+/g)||[];
 function answerDiff(given,expected,strict=false){
  const a=answerTokens(given),b=answerTokens(expected),key=x=>strict?x:x.toLowerCase().replace(/[’‘]/g,"'").replace(/^[.,!?;:]+|[.,!?;:]+$/g,'');
  if(a.length>300||b.length>300)return{given:a.map(text=>({text,changed:true})),expected:b.map(text=>({text,changed:true}))};
  const m=a.length,n=b.length,table=Array.from({length:m+1},()=>new Uint16Array(n+1));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)table[i][j]=key(a[i])===key(b[j])?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
  const left=a.map(text=>({text,changed:true})),right=b.map(text=>({text,changed:true}));
  for(let i=0,j=0;i<m&&j<n;){if(key(a[i])===key(b[j])){left[i].changed=false;right[j].changed=false;i++;j++}else if(table[i+1][j]>=table[i][j+1])i++;else j++;}
  return{given:left,expected:right};
 }
 function partialSentence(t,value){const spec=answerSpec(t),a=answerTokens(value),b=answerTokens(t.correct);return spec.kind==='sentence'&&a.length>0&&a.length<=2&&a.length<b.length&&!isUnknown(value);}
 function feedbackReason(why){const s=String(why||'').trim();return /^(Правильный вариант|Правильная форма|Навык)\s*:/i.test(s)?'':s;}
 // The daily route must keep moving through the selected grade. A weak skill
 // stays eligible for review, but cannot monopolize the next automatic lesson.
 function selectTraining(skills,statsFor,recentKeys=new Set(),repeatOnly=false){
  const rows=skills.map((skill,index)=>({skill,index,stats:statsFor(skill)})),recent=x=>recentKeys.has(x.skill.key),oldest=(a,b)=>Number(recent(a))-Number(recent(b))||(a.stats.last?.time||0)-(b.stats.last?.time||0)||a.index-b.index;
  const reviewOrder=(a,b)=>Number(recent(a))-Number(recent(b))||Number(!!b.stats.due)-Number(!!a.stats.due)||(a.stats.last?.time||0)-(b.stats.last?.time||0)||a.index-b.index;
  if(repeatOnly)return rows.filter(x=>needsPractice(x.stats)).sort(reviewOrder).slice(0,3).map(x=>x.skill);
  const notRecent=rows.filter(x=>!recent(x)),pool=notRecent.length>=Math.min(3,rows.length)?notRecent:rows;
  const fresh=pool.filter(x=>!x.stats.list.length).sort((a,b)=>Number(recent(a))-Number(recent(b))||a.index-b.index),review=pool.filter(x=>x.stats.list.length&&needsPractice(x.stats)).sort(reviewOrder),advance=pool.filter(x=>x.skill.key<200&&!fresh.includes(x)&&!review.includes(x)&&x.stats.rank<3&&['recognition','production'].includes(x.stats.last?.stage)).sort(oldest),other=pool.filter(x=>!fresh.includes(x)&&!review.includes(x)&&!advance.includes(x)).sort(oldest);
  const picked=[];function take(list,max){let n=0;for(const x of list){if(picked.length>=3||n>=max)break;if(!picked.includes(x)){picked.push(x);n++}}}
  if(fresh.length){if(review.length)take(review,1);else take(advance,1);take(fresh,2);take(review,3);take(advance,3);take(fresh,3);take(other,3);}
  else{take(review,3);take(advance,3);take(other,3);}
  return picked.map(x=>x.skill);
 }
 return {selectTraining,answerSpec,answerDiff,partialSentence,feedbackReason,CONVERSATION_OFFSET,conversationBank,conversationDrills,isBlank,asFill,asChoice,choiceSeries,nextPhase,formatResults,phaseLabel,bankFor,series,mixGroup,timer,timedGroups,instructionFor,UNKNOWN,isUnknown,scoreAnswer,lessonSkills,weakSkills,reviewDays,skillStatus,needsPractice,communicationIndex,taskCountLabel};
});
