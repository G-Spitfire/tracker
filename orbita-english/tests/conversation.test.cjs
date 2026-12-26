const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const A=require('../drills');
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),ctx={window:{},module:{exports:{}}};
vm.runInNewContext(scripts[0],ctx);vm.runInNewContext(scripts[1],ctx);
const C=ctx.module.exports,D=ctx.window.OrbitaMobileData,skill=k=>D.skills.find(s=>s.key===k);
const practical=(k,i)=>A.conversationBank(skill(k)).flatMap(b=>b.tasks)[i];

test('new conversational tasks have fresh IDs while every legacy variant remains available',()=>{
 const snapshots=D.skills.filter(s=>s.auto&&s.key<200).map(s=>JSON.stringify(s));
 const ids=new Set(),legacyIds=new Set();let oldCount=0,changed=0,total=0;
 for(const s of D.skills.filter(s=>s.auto&&s.key<200)){
  const old=s.banks[4].flatMap(b=>b.tasks),fresh=A.conversationBank(s).flatMap(b=>b.tasks);
  assert.equal(old.length,fresh.length);
  fresh.forEach((t,i)=>{
   assert.equal(t.variant,old[i].variant+A.CONVERSATION_OFFSET);
   assert.notEqual(t.taskId,old[i].taskId);
   assert.equal(t.bank,4);assert.equal(t.key,s.key);
   assert.ok(!ids.has(t.taskId));ids.add(t.taskId);legacyIds.add(old[i].taskId);
   assert.ok(C.matchEnglish(t.correct,t.accepted||[t.correct],t.strict));
   if(t.options){
    const c=A.asChoice(t);
    assert.equal(c.options.filter(o=>C.matchEnglish(o,c.accepted||[c.correct],c.strict)).length,1,JSON.stringify(c));
   }
   if(t.ask!==old[i].ask||t.correct!==old[i].correct)changed++;
   total++;
  });
  const a=A.bankFor(s),b=A.conversationDrills(s);
  assert.equal(a.length,b.length);oldCount+=a.length;
  assert.equal(new Set(b.map(t=>t.signature)).size,b.length,s.title);
  b.forEach((t,i)=>{
   assert.equal(t.variant,i+A.CONVERSATION_OFFSET);assert.equal(t.bank,5);
   assert.ok(!ids.has(t.taskId));ids.add(t.taskId);legacyIds.add(a[i].taskId);
   assert.ok(A.isBlank(t));assert.ok(!t.options);
   assert.ok(C.matchEnglish(t.correct,t.accepted||[t.correct],t.strict));
  });
  const g=A.choiceSeries(s,A.conversationBank(s));
  if(g)assert.ok(g.tasks.every(t=>t.variant>=A.CONVERSATION_OFFSET));
 }
 assert.equal(total,1512);assert.equal(oldCount,1517);assert.ok(changed>=300);
 assert.ok([...ids].every(id=>!legacyIds.has(id)));
 assert.deepEqual(D.skills.filter(s=>s.auto&&s.key<200).map(s=>JSON.stringify(s)),snapshots);
 console.log({reviewed:total,revisedBase:changed,production:oldCount});
});
test('reported and systemic unnatural examples are replaced; prompt and answer agree',()=>{
 assert.equal(skill(137).banks[4][1].tasks[6].correct,'You write a letter.');
 assert.equal(practical(137,14).correct,'You speak English very well.');
 assert.match(practical(137,14).ask,/English very well/);
 assert.equal(practical(145,10).ask,'Вставь пропуск: There ___ 3 shops on this street.');
 assert.equal(practical(161,14).correct,'There were 3 eggs in the fridge yesterday.');
 assert.match(practical(157,10).ask,/The girls ___ at school/);
 assert.match(practical(151,5).ask,/coffee/);
 assert.match(practical(140,1).ask,/breakfast every morning/);
 assert.match(practical(140,22).ask,/carry a bag/);assert.match(practical(140,22).correct,/carries a bag/);
 assert.match(practical(141,23).ask,/find time to relax/);assert.match(practical(141,23).correct,/find time to relax/);
 assert.match(practical(192,1).ask,/ever been to London/);
 assert.equal(practical(188,5).correct,'Ben ran quickly to the bus stop this morning.');
 assert.match(practical(196,4).ask,/Anna sings ___ than Ben/);
});
test('existential retrieval has three blocks of 16 balanced, distinct natural phrases',()=>{
 for(const key of [145,161]){
  const bank=A.conversationDrills(skill(key));assert.equal(bank.length,48);
  for(let i=0;i<48;i+=16){
   const b=bank.slice(i,i+16),singular=key===145?'is':'was';
   assert.equal(b.filter(t=>t.correct===singular).length,8);
   assert.equal(new Set(b.map(t=>t.signature)).size,16);
   for(const t of b)assert.match(t.ask,/^There ___ /);
  }
 }
});
