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
const daily={id:101,versions:[{from:'2026-11-23',kind:'time',plan:'days',goal:20,step:5,days:[0,1,2,3,4]}]};
for(const [d,n] of [['23',40],['24',30],['25',30]])ctx.state.records['101|2026-11-'+d]=n;
const p=ctx.analyticsWeek(daily,new Date(2026,10,23),'time');
assert.equal(p.n,100);assert.equal(p.g,100);assert.equal(p.achieved,false);assert.equal(p.completed,3);
assert.equal(ctx.analyticsWeek(daily,new Date(2026,10,23),'check'),null);
assert.equal(ctx.analyticsTotals(ctx.analyticsWeeks(daily,'4','time')).planned,1);
daily.versions.push({from:'2026-11-30',kind:'time',plan:'free',goal:1,step:5,days:[]});
assert.equal(ctx.analyticsWeek(daily,ctx.monday,'time').g,null);
assert.equal(ctx.analyticsTotals(ctx.analyticsWeeks(daily,'4','time')).n,100);
const html=fs.readFileSync('ritm-v0.1.html','utf8'),sw=fs.readFileSync('ritm-sw.js','utf8');
for(const p of ['ritm/app.js?v=0.5.1','ritm/styles.css?v=0.5.1']){assert.ok(html.includes(p));assert.ok(sw.includes(p));}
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
