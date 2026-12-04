const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('ritm/app.js','utf8');
new vm.Script(source);
new vm.Script(fs.readFileSync('ritm-sw.js','utf8'));
const start=source.indexOf('function start('),end=source.indexOf('function changePage(');
const ctx={today:new Date(2026,11,4),monday:new Date(2026,10,30),names:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],iso:d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),add:(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x},state:{habits:[],records:{}}};
vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
const h={id:100,versions:[{from:'2026-11-30',kind:'check',plan:'weekly',goal:5,step:1,days:[]}]};
ctx.state.habits.push(h);ctx.state.records['100|2026-11-30']=1;
assert.equal(ctx.analyticsWeek(h,ctx.monday,'check').n,1);assert.equal(ctx.analyticsTotals(ctx.analyticsWeeks(h,'4','check')).weeks,0);
h.archived='2026-11-30';assert.equal(ctx.analyticsWeek(h,ctx.monday,'check'),null);
delete h.archived;h.pauses=[{from:'2026-11-30',to:'2026-12-07'}];assert.equal(ctx.analyticsWeek(h,ctx.monday,'check'),null);
const html=fs.readFileSync('ritm-v0.1.html','utf8'),sw=fs.readFileSync('ritm-sw.js','utf8');
for(const p of ['ritm/app.js?v=0.5.0','ritm/styles.css?v=0.5.0']){assert.ok(html.includes(p));assert.ok(sw.includes(p));}
for(const asset of ['ritm/assets/icons.js']){
  assert.ok(html.includes(asset), 'Current entry must load '+asset);
  assert.ok(sw.includes(asset), 'Offline shell must cache '+asset);
  assert.ok(fs.existsSync(asset), 'Asset must exist: '+asset);
}
assert.equal(fs.readFileSync('ritm-design.css','utf8'),fs.readFileSync('ritm/assets/design.css','utf8'));
assert.equal(fs.readFileSync('ritm-icons.js','utf8'),fs.readFileSync('ritm/assets/icons.js','utf8'));
assert.equal((html.match(/rel="stylesheet"/g)||[]).length,1);
assert.ok(!sw.includes('ritm/assets/design.css'));
const manifest=JSON.parse(fs.readFileSync('ritm.webmanifest','utf8'));
assert.equal(manifest.id,'./ritm-v0.1.html');
assert.equal(manifest.start_url,'./ritm-v0.1.html');
assert.ok(source.includes('ritm-proto-01'));
console.log('Ritm smoke checks passed');
