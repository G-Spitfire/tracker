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
 function timer(now){let start=null,total=0;return{resume(){if(start===null)start=now()},pause(){if(start!==null){total+=Math.max(0,now()-start);start=null}return total},value(){return total+(start===null?0:Math.max(0,now()-start))}}}
 function timedGroups(records){let groups=new Map();for(const r of records){if(!r.groupId||r.bank!==5)continue;const a=groups.get(r.groupId)||[];a.push(r);groups.set(r.groupId,a)}return [...groups.values()].map(g=>{const meta=g.find(x=>Number.isFinite(x.seriesActiveMs)&&x.seriesActiveMs>0),correct=g.filter(x=>x.ok).length;return meta&&meta.seriesCount===g.length&&!g.some(x=>x.assisted)?{day:g[0].day,count:g.length,correct,ms:meta.seriesActiveMs,cpm:correct*60000/meta.seriesActiveMs,device:meta.seriesDevice||'unknown',layout:meta.seriesLayout||'original-v1'}:null}).filter(Boolean);}
 return {isBlank,asFill,bankFor,series,timer,timedGroups};
});
