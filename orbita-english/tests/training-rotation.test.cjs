const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const A=require('../drills');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const skills=Array.from({length:20},(_,i)=>({key:137+i,grade:2}));
const started=(key,opts={})=>({rank:1,rate:50,due:false,independentRate:50,list:[{}],last:{time:key,stage:'recognition'},...opts});
const unseen={rank:0,rate:0,due:false,independentRate:null,list:[]};
test('automatic training does not loop through the same three weak skills while new skills remain',()=>{
 const states=new Map(skills.map(s=>[s.key,s.key<140?started(s.key):unseen]));let recent=new Set([137,138,139]),seen=new Set();
 for(let round=0;round<6;round++){
  const selected=A.selectTraining(skills,s=>states.get(s.key),recent);
  assert.equal(selected.length,3);assert.equal(new Set(selected.map(s=>s.key)).size,3);
  assert.ok(selected.every(s=>!recent.has(s.key)),`round ${round}: immediately repeated previous lesson`);
  const newCount=selected.filter(s=>!states.get(s.key).list.length).length;
  if([...states.values()].filter(s=>!s.list.length).length>=2)assert.ok(newCount>=2,`round ${round} only ${newCount} new`);
  for(const s of selected){seen.add(s.key);states.set(s.key,started(1000+round*3+s.key));}recent=new Set(selected.map(s=>s.key));
 }
 assert.ok(seen.size>=12);
});
test('once no skills are new, rotate between review, unfinished phases and other skills; explicit repeat can focus weak skills',()=>{
 const states=new Map(skills.map(s=>[s.key,started(s.key,{rank:3,rate:100,independentRate:100})]));
 for(const k of [137,138,139])states.set(k,started(k));
 const recent=new Set([137,138,139]);
 assert.ok(A.selectTraining(skills,s=>states.get(s.key),recent).every(s=>!recent.has(s.key)));
 assert.deepEqual(A.selectTraining(skills,s=>states.get(s.key),recent,true).map(s=>s.key),[137,138,139]);
 const small=skills.slice(0,2);assert.equal(A.selectTraining(small,s=>states.get(s.key),recent).length,2);
});
test('main button uses completed latest lesson and fair planner; no hidden grade switch',()=>{
 assert.match(html,/A\.selectTraining\(set,/);assert.match(html,/s\.grade===grade\|\|s\.grade===null/);assert.match(html,/recentKeys/);
});
