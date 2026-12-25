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
 function choiceSeries(skill){if(!skill?.auto||skill.key>=200)return null;const tasks=(skill.banks[4]?.[0]?.tasks||[]).filter(t=>Array.isArray(t.options)&&t.options.length>=2).map(t=>({key:t.key,variant:t.variant,bank:t.bank,format:'choice-v1'}));return tasks.length>=5?{title:skill.title.replace(/ · \d класс$/,'')+' · Понимание',stage:'recognition',kind:'recognition-v1',tasks}:null}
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
 return {isBlank,asFill,asChoice,choiceSeries,nextPhase,formatResults,phaseLabel,bankFor,series,mixGroup,timer,timedGroups,instructionFor,UNKNOWN,isUnknown,scoreAnswer,lessonSkills,weakSkills,reviewDays,skillStatus,needsPractice,communicationIndex,taskCountLabel};
});
