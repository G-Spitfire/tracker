const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const A=require('../drills');
const html=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]),ctx={window:{},module:{exports:{}}};vm.runInNewContext(scripts[0],ctx);vm.runInNewContext(scripts[1],ctx);const C=ctx.module.exports,D=ctx.window.OrbitaMobileData;
const skill=k=>D.skills.find(x=>x.key===k);
test('understanding groups restore original answer choices without modifying source; 5–8 real choices',()=>{
 let n=0;for(const s of D.skills.filter(s=>s.auto&&s.key<200)){const g=A.choiceSeries(s);if(!g)continue;n++;assert.equal(g.stage,'recognition');assert.ok(g.tasks.length>=5&&g.tasks.length<=8);for(const t of g.tasks){const raw=s.banks[4][0].tasks.find(x=>x.variant===t.variant);const v=A.asChoice(raw);assert.equal(t.format,'choice-v1');assert.ok(v.options.length>=2);assert.equal(v.options.filter(o=>C.matchEnglish(o,v.accepted||[v.correct],v.strict)).length,1);assert.deepEqual(v.options,[...raw.options]);}}
 assert.equal(n,62);assert.equal(A.choiceSeries(skill(186)),null);assert.equal(A.choiceSeries(skill(173)).tasks.length,5);
 assert.match(A.asChoice(skill(196).banks[4][0].tasks[4]).ask,/Anna sings/);
});
test('automatic sequence advances understanding → retrieval → transfer, weak recognition remains actionable',()=>{
 const s=skill(140),pool=A.bankFor(s);
 const group=(stage,ok=true,bank=4)=>Array.from({length:8},(_,i)=>({stage,ok,bank,variant:i,groupId:stage,day:'2026-12-25'}));
 assert.equal(A.nextPhase(s,[]),'recognition');
 assert.equal(A.nextPhase(s,group('recognition',false)),'recognition');
 assert.equal(A.nextPhase(s,group('recognition')),'production');
 assert.equal(A.nextPhase(s,group('production',true,5)),'transfer');
 assert.equal(A.nextPhase(s,group('transfer')),'production');
 assert.equal(A.nextPhase(skill(186),[]),'production');
 assert.equal(A.series(s,[],pool).tasks.length,16);
});
test('format stats separate recognition from production and transfer, no assisted attempts',()=>{
 let rows=[{stage:'recognition',groupId:'a',ok:true},{stage:'recognition',groupId:'a',ok:false},{stage:'production',bank:5,groupId:'b',ok:true},{stage:'transfer',groupId:'c',ok:true},{stage:'recognition',groupId:'d',ok:true,assisted:true}];
 assert.deepEqual(A.formatResults(rows).map(x=>[x.phase,x.correct,x.count]),[['recognition',1,2],['production',1,1],['transfer',1,1]]);
});
