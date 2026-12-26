const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('all series controls are in the document flow (including full sentence entry and choice tasks)',()=>{
 const style=html.match(/<style>([\s\S]*?)<\/style>/)[1];
 const rules=[...style.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].includes('.series-footer'));
 assert.ok(rules.some(m=>m[1].trim()==='.series-footer'&&/position\s*:\s*static/.test(m[2])));
 assert.ok(!rules.some(m=>/position\s*:\s*(fixed|sticky|absolute)/.test(m[2])));
 const quiz=html.slice(html.indexOf('function renderQuiz()'),html.indexOf('function check()'));
 assert.ok(quiz.indexOf('id="questions"')<quiz.indexOf('class="series-footer"'));
});
