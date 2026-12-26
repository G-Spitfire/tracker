const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const A=require('../drills');const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('answer formats clearly distinguish missing words, a whole sentence and short answer',()=>{
 assert.equal(A.answerSpec({ask:'Утверждение. Вставь пропуск: Dad ___ in the car.',correct:'is'}).kind,'gap');
 assert.equal(A.answerSpec({ask:'Составь предложение: You / at the library (нет, отрицание)',correct:'You are not at the library.'}).kind,'sentence');
 assert.equal(A.answerSpec({ask:'Составь предложение: We / early (да, утверждение)',correct:'We are early.'}).kind,'sentence');
 assert.equal(A.answerSpec({ask:'Ответь кратко: Are you happy?',correct:'Yes, I am.'}).kind,'short');
 assert.equal(A.answerSpec({ask:'Напиши множественное число: apple',correct:'apples'}).kind,'word');
 assert.equal(A.answerSpec({ask:'Запиши английское число цифрами: three',correct:'3'}).kind,'digits');
 assert.match(html,/answer-kind/);assert.match(html,/A\.answerSpec\(/);
});
test('word level feedback identifies exact typos and omitted words without changing correctness',()=>{
 let d=A.answerDiff('emma makes tea it the morning','Emma makes tea in the morning.');assert.deepEqual(d.given.filter(x=>x.changed).map(x=>x.text),['it']);assert.deepEqual(d.expected.filter(x=>x.changed).map(x=>x.text),['in']);
 d=A.answerDiff('my brother tidies his room o saturdays.','My brother tidies his room on Saturdays.');assert.deepEqual(d.given.filter(x=>x.changed).map(x=>x.text),['o']);assert.deepEqual(d.expected.filter(x=>x.changed).map(x=>x.text),['on']);
 d=A.answerDiff('are not','You are not at the library.');assert.deepEqual(d.given.filter(x=>x.changed),[]);assert.deepEqual(d.expected.filter(x=>x.changed).map(x=>x.text),['You','at','the','library.']);
 assert.equal(A.partialSentence({ask:'Составь предложение: We / early',correct:'We are early.'},'are'),true);
 assert.equal(A.partialSentence({ask:'Составь предложение: We / early',correct:'We are early.'},'We are erly'),false);
 assert.equal(A.feedbackReason('Правильный вариант: You are not at the library.. Навык: To be: am/is/are'),'');
 assert.equal(A.feedbackReason('После he используем is.'),'После he используем is.');
});
test('current To be transfer series contains explicitly distinguished real task types',()=>{
 const D=JSON.parse(html.match(/window.OrbitaMobileData=(\{.*?\});<\/script>/s)[1]),skill=D.skills.find(s=>s.key===138),bank=A.conversationBank(skill).flatMap(b=>b.tasks);
 const dad=bank.find(t=>t.ask.includes('Dad ___ in the car'));
 const you=bank.find(t=>t.ask.includes('You / at the library'));
 const we=bank.find(t=>t.ask.includes('We / early'));
 assert.ok(dad&&you&&we);
 assert.equal(A.answerSpec(A.asFill(dad)).kind,'gap');assert.equal(A.answerSpec(you).kind,'sentence');assert.equal(A.answerSpec(we).kind,'sentence');
 assert.ok(A.partialSentence(you,'are not'));assert.ok(A.partialSentence(we,'are'));
 const vm=require('node:vm'),start=html.indexOf('function fieldMarkup('),end=html.indexOf('function renderQuiz()');
 const c={A,esc:x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};vm.runInNewContext(html.slice(start,end)+';this.fieldMarkup=fieldMarkup;this.feedbackMarkup=feedbackMarkup;',c);
 assert.match(c.fieldMarkup(you,3,'are not',null),/Целое предложение/);assert.match(c.fieldMarkup(A.asFill(dad),2,'is',null),/Только пропуск/);
 assert.match(c.feedbackMarkup(you,{ok:false},'are not'),/Здесь нужно целое предложение/);assert.doesNotMatch(c.feedbackMarkup(you,{ok:true},you.correct),/Навык:/);
 assert.match(c.feedbackMarkup({ask:'Составь предложение',correct:'Emma makes tea in the morning.',why:''},{ok:false},'emma makes tea it the morning'),/<mark>it<\/mark>[\s\S]*<mark>in<\/mark>/);
 assert.doesNotMatch(c.feedbackMarkup({ask:'Составь предложение',correct:'<b>safe</b>',why:''},{ok:false},'<img>'),/<img>/);
});
