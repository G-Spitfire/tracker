const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const A=require('../drills.js');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
test('diagnostic result groups by actual skill and lists all skills below 80%',()=>{
 const rows=[...Array.from({length:8},(_,i)=>({keys:[...Array(8).fill(138),...Array(8).fill(141)],step:i,ok:i<6})),...Array.from({length:8},(_,i)=>({keys:[...Array(8).fill(138),...Array(8).fill(141)],step:8+i,ok:true}))];
 const result=A.lessonSkills(rows);
 assert.deepEqual(result,[{key:138,correct:6,count:8,rate:75},{key:141,correct:8,count:8,rate:100}]);
 assert.deepEqual(A.weakSkills(rows).map(x=>x.key),[138]);
});
test('unknown is a completed response but always incorrect and ordinary answers remain unchanged',()=>{
 assert.equal(A.UNKNOWN,'Не знаю');assert.equal(A.isUnknown(A.UNKNOWN),true);
 assert.equal(A.isUnknown('do not'),false);
 assert.equal(A.isUnknown(''),false);assert.equal(A.isUnknown(undefined),false);
 assert.equal(A.scoreAnswer(A.UNKNOWN,['Не знаю'],false,()=>true),false);
 assert.equal(A.scoreAnswer('does not',['does not'],false,(a,b)=>a===b[0]),true);
});
test('first good autonomous series asks for another day; due interval matches mastery',()=>{
 assert.equal(A.skillStatus({rank:2,rate:100,list:[{ok:true}],independentRate:100}).label,'Нужна повторная проверка');
 assert.match(A.skillStatus({rank:2,rate:100,list:[{ok:true}],independentRate:100}).next,/день/);
 assert.equal(A.reviewDays({rank:2,rate:100}),1);
 assert.equal(A.reviewDays({rank:3,rate:100}),7);
 assert.equal(A.reviewDays({rank:4,rate:100}),30);
 assert.equal(A.reviewDays({rank:1,rate:25}),1);
});
test('home prioritizes useful actions; diagnostic skip, targeted training and optional details wired',()=>{
 const home=html.slice(html.indexOf('function renderHome()'),html.indexOf('function renderTopics()'));
 assert.match(home,/Пройти диагностику/);assert.match(home,/диагностик/i);assert.match(home,/taskCountLabel/);
 assert.doesNotMatch(home,/Все темы|Навыков начато|Точность/);
 assert.match(html,/data-unknown/);assert.match(html,/A\.scoreAnswer\(/);assert.match(html,/id="practiceWeak"/);assert.match(html,/A\.weakSkills/);
 assert.doesNotMatch(html.slice(html.indexOf('function renderProgress()'),html.indexOf('function download()')),/Подробная история|Награды/);
});
test('weak skills are immediately actionable and communication practice stays in selected grade',()=>{
 assert.equal(A.needsPractice({due:false,rank:1,independentRate:25}),true);
 assert.equal(A.needsPractice({due:false,rank:2,independentRate:100}),false);
 assert.equal(A.needsPractice({due:true,rank:3,independentRate:100}),true);
 assert.equal(A.needsPractice({due:false,rank:0,independentRate:null}),false);
 for(let g=2;g<=5;g++)assert.equal(A.communicationIndex(g),g-2);
 const bank=[{tasks:[{variant:0}]},{tasks:[{variant:1}]},{tasks:[{variant:2}]},{tasks:[{variant:3}]}];
 const weak=[{variant:0,ok:false,groupId:'g'}],strong=[{variant:0,ok:true,groupId:'g'}];
 assert.equal(A.communicationIndex(2,'repeat',strong,bank),0);
 assert.equal(A.communicationIndex(2,'auto',weak,bank),0);
 assert.equal(A.communicationIndex(2,'auto',strong,bank),1);
 assert.match(html,/else \{idx=A\.communicationIndex\(gr,mode,list,b\)\}/);
 assert.equal(A.taskCountLabel(43),'43 задания');assert.equal(A.taskCountLabel(160),'160 заданий');
});
