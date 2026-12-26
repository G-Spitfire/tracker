const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const A=require('../drills');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),D=JSON.parse(html.match(/window.OrbitaMobileData=(\{.*?\});<\/script>/s)[1]),grammar=D.skills.filter(s=>s.auto&&s.key<200);
const cycle=a=>new Set(a).size>1&&[2,3,4].some(p=>a.length>=2*p&&a.every((x,i)=>x===a[i%p]));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const sorted=a=>a.map(x=>JSON.stringify(x)).sort();
test('There is/are no longer alternates, but retains all sixteen items, eight of each form',()=>{
 const s=grammar.find(s=>s.key===145),pool=A.bankFor(s),g=A.series(s,[],pool),get=t=>pool[t.variant];
 const before=g.tasks.map(x=>get(x).correct);
 assert.equal(cycle(before),true,'reproduce former chessboard order');
 const orders=new Set();
 for(let seed=1;seed<=40;seed++){const m=A.mixGroup(g,get,rng(seed)),seq=m.tasks.map(x=>get(x).correct);assert.equal(cycle(seq),false);assert.equal(seq.filter(x=>x==='is').length,8);assert.equal(seq.filter(x=>x==='are').length,8);assert.deepEqual(sorted(m.tasks),sorted(g.tasks));assert.equal(m.order,'mixed-v1');orders.add(seq.join('|'));}
 assert.ok(orders.size>30);assert.deepEqual(g.tasks.map(x=>get(x).correct),before);
});
test('all grammar series preserve task ids and break recurring 2–4 item answer patterns',()=>{
 let checked=0;for(const s of grammar){const pool=A.bankFor(s),drill=A.series(s,[],pool),banks=s.banks[4].flatMap(b=>b.tasks),get=t=>t.bank===5?pool[t.variant]:banks.find(x=>x.variant===t.variant),groups=[...s.banks[4].map(b=>({...b,tasks:b.tasks.map(t=>({key:t.key,variant:t.variant,bank:t.bank}))})),A.choiceSeries(s),drill].filter(Boolean);
 for(const g of groups){const getAnswer=t=>get(t).correct.toLowerCase(),before=g.tasks.map(getAnswer);for(let seed=1;seed<=15;seed++){const m=A.mixGroup(g,get,rng(seed));assert.deepEqual(sorted(m.tasks),sorted(g.tasks));assert.equal(cycle(m.tasks.map(getAnswer)),false,s.title);checked++}assert.deepEqual(g.tasks.map(getAnswer),before);}
 }
 assert.ok(checked>4000);
});
test('communication order remains unchanged; only new sessions randomized and timed layouts separated',()=>{
 const group={title:'Listening',tasks:[{key:203,variant:0,bank:3},{key:203,variant:1,bank:3}]};
 assert.equal(A.mixGroup(group,()=>{throw Error('must not inspect listening')},rng(1)),group);
 assert.match(html,/keys\.map\(k=>A\.mixGroup\(groupFor\(k,mode,gr\),taskFor\)\)/);
 assert.match(html,/seriesLayout=t\.variant>=1000\?'compact-v4-conversation'/);assert.match(html,/b\.order==='mixed-v1'\?'compact-v3-mixed-order':'compact-v2'/);
 assert.match(html,/run=session\(\)/);
});
