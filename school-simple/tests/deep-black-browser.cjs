const {chromium}=require('playwright');
const fs=require('fs');
const cp=require('child_process');
const path=require('path');
const assert=require('node:assert/strict');
const out=path.resolve(process.env.DEEP_BLACK_OUT||'deep-black-acceptance');fs.mkdirSync(out,{recursive:true});
const names=['Математика','Русский язык','Литература','История','Английский язык','Биология'];
const dates=['2026-11-05','2026-11-09','2026-11-13','2026-11-16','2026-11-20','2026-11-23','2026-11-26','2026-11-27'];
const make=(shift)=>({marks:names.flatMap((subject,i)=>dates.map((date,j)=>({id:`${shift}-${i}-${j}`,lessonId:j===7?'lesson-'+i:undefined,subjectId:'s'+i,subject,date,value:i===0?2:i===1?3:i===2?5:[5,4,3,5,4,2,5,4][(i+j+shift)%8],type:j%3===0?'Контрольная работа':j%3===1?'Домашнее задание':'Урок'}))),lessons:names.map((subject,i)=>({subjectId:'s'+i,subject,from:`2026-11-27T${String(9+i).padStart(2,'0')}:00:00`,id:'lesson-'+i,estimates:i===0?[{value:'Замечание',type:'Работа на уроке',comment:'Нет задания по подготовке'}]:[],tasks:[{name:'Повторить параграф 12, выполнить упражнения 5 и 6'}]})),schedule:['2026-11-27','2026-11-30','2026-12-01','2026-12-02'].flatMap(date=>names.map((subject,i)=>({subjectId:'s'+i,subject,from:`${date}T${String(9+i).padStart(2,'0')}:00:00`,topic:'Повторение материала и практические задания'})))});
const diary={schemaVersion:1,generatedAt:'2026-11-27T12:00:00+03:00',children:{polina:make(0),matvey:make(1)}};
(async()=>{const browser=await chromium.launch({headless:true});const results=[];
for(const viewport of [{width:375,height:667},{width:393,height:852}]){
for(const baseline of process.env.SCHOOL_LIGHT_BASELINE?[false,true]:[false]){
const c=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:true,hasTouch:true,timezoneId:'Europe/Moscow',serviceWorkers:'block',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Version/16.0 Mobile/15E148 Safari/604.1'});const p=await c.newPage();
 await p.addInitScript(()=>{localStorage.setItem('school-profile-access-v1','0');localStorage.setItem('school-parent-access-v1','1')});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.clock.setFixedTime(new Date('2026-11-27T12:00:00+03:00'));
await p.route('**/school-sync-client.js',r=>r.fulfill({contentType:'application/javascript',body:`window.SchoolSync={readCached:async()=>null,sync:async()=>({source:'network',data:${JSON.stringify(diary)}})}`}));
if(baseline)for(const file of ['index.html','styles.css'])await p.route('**/school-simple/'+file,r=>r.fulfill({contentType:file.endsWith('css')?'text/css':'text/html',body:cp.execFileSync('git',['show',process.env.SCHOOL_LIGHT_BASELINE+':school-simple/'+file])}));
await p.goto('http://127.0.0.1:8765/school-simple/index.html');await p.waitForFunction(()=>dataSource==='live');
await p.evaluate(()=>{kids[0].name='Ученица';kids[1].name='Ученик';state.motion=false;state.quarter='2';state.date='2026-11-27';render()});
const shot=async(name)=>{await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(out,viewport.width+'-'+name+'.png'),animations:'disabled'});};
for(const theme of baseline?['light']:['dark','light']){
await p.evaluate(t=>{state.theme=t;render()},theme);
for(const [tab,mode] of [['home','line'],['home','ring'],['grades','grades'],['grades','forecast'],['schedule',''],['homework','week'],['profile','']]){
await p.evaluate(({tab,mode,baseline})=>{state.tab=tab;if(tab==='home'){state.chart=mode;if(!baseline)state.chartLines='111';}if(tab==='grades')state.gradesView=mode;if(tab==='homework')state.hw=mode;render()},{tab,mode,baseline});
const suffix=tab+(mode?'-'+mode:'');const n=(baseline?'baseline-':theme+'-')+suffix;await shot(n);
if(baseline){results.push({name:n,pixelIdentical:fs.readFileSync(path.join(out,viewport.width+'-'+n+'.png')).equals(fs.readFileSync(path.join(out,viewport.width+'-light-'+suffix+'.png')))});}
if(!baseline){const geometry=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bg:getComputedStyle(document.body).backgroundColor,tile:document.querySelector('.stat-tile:not([data-risk])')?getComputedStyle(document.querySelector('.stat-tile:not([data-risk])')).backgroundColor:null}));assert.equal(geometry.width,viewport.width);assert.ok(geometry.scrollWidth<=viewport.width);if(theme==='dark'){assert.equal(geometry.bg,'rgb(0, 0, 0)');if(geometry.tile)assert.equal(geometry.tile,'rgb(23, 23, 23)');}results.push({name:n,...geometry});}
}
if(!baseline){
await p.evaluate(()=>{state.tab='profile';goProfile('charts')});
await p.locator('[data-action=chart-visible][data-value=weekly]').click();
assert.match(await p.locator('[data-action=chart-visible][data-value=weekly]').innerText(),/Недельный/);
await shot(theme+'-weekly-settings');
assert.equal(await p.locator('#nav').isVisible(),false);
await p.evaluate(()=>{profilePage='profile';setTab('home')});
assert.equal(await p.locator('#nav').isVisible(),true);
await p.locator('[data-action=chart][data-value=weekly]').click();
assert.equal(await p.locator('.weekly-column').count(),5);
assert.equal(await p.locator('.weekly-brick').count(),18);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
const bricks=await p.locator('.weekly-brick').evaluateAll(nodes=>nodes.map(el=>({grade:el.textContent,bg:getComputedStyle(el).backgroundColor,fg:getComputedStyle(el).color,pseudo:getComputedStyle(el,'::before').content,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})));
const palette={'5':'rgb(128, 185, 154)','4':'rgb(135, 169, 205)','3':'rgb(212, 183, 124)','2':'rgb(206, 139, 144)'};
for(const b of bricks){assert.equal(b.bg,palette[b.grade]);assert.equal(b.fg,'rgb(23, 23, 23)');assert.equal(b.pseudo,'none');assert.equal(b.height,24);assert.ok(b.width<=46&&b.width>=40);}
await shot(theme+'-home-weekly');
await p.locator('.weekly-brick.has-remark').click();
assert.match(await p.locator('.detail-overlay').innerText(),/Замечание учителя/);
await p.evaluate(()=>document.querySelector('.detail-overlay').click());
await p.locator('[data-action=grade-week][data-value="-1"]').click();
assert.equal(await p.locator('.weekly-brick').count(),12);
await p.evaluate(()=>{state.tab='profile';goProfile('charts')});
await p.locator('[data-action=chart-visible][data-value=line]').click();
await p.locator('[data-action=chart-visible][data-value=ring]').click();
assert.ok(await p.locator('[data-action=chart-visible][data-value=weekly]').isDisabled());
await p.evaluate(()=>{profilePage='profile';setTab('home')});
assert.equal(await p.locator('.home-switch button').count(),0);
await p.reload();await p.waitForFunction(()=>dataSource==='live');
assert.equal(await p.locator('.weekly-column').count(),5);
await p.evaluate(t=>{state.theme=t;state.motion=false;state.gradeWeek=null;state.chart='line';saveSetting('school-visible-charts-'+state.child,'110');render()},theme);
}
if(!baseline){await p.evaluate(()=>{state.tab='grades';state.gradesView='grades';render()});const remarkGrade=p.locator('.subject .mark[data-action=grade]');const remarkIndex=await remarkGrade.evaluateAll(ms=>ms.findIndex(m=>JSON.parse(decodeURIComponent(m.dataset.value)).remarks?.length>0));assert.ok(remarkIndex>=0,'Grade with linked remark exists');assert.equal(await p.locator('.subject .has-remark').count(),0,'No remark sticker on grades screen');await remarkGrade.nth(remarkIndex).click();if(!await p.locator('.detail-overlay').innerText().then(t=>t.includes('Замечание учителя')))throw Error('Linked remark missing');await shot(theme+'-remark-dialog');await p.evaluate(()=>document.querySelector('.detail-overlay').click());await p.locator('.subject .mark').first().click();await shot(theme+'-grade-dialog');await p.evaluate(()=>document.querySelector('.detail-overlay').click());await p.locator('[data-action=tab][data-value=home]').click();await p.locator('#notice-indicator').click();await shot(theme+'-notice-dialog');await p.evaluate(()=>document.querySelector('.detail-overlay').click());await p.locator('#sync-indicator').click();await shot(theme+'-sync-dialog');await p.evaluate(()=>document.querySelector('.detail-overlay').click());}
}
if(!baseline){for(const theme of ['light','dark','system']){for(const scheme of ['light','dark']){await p.emulateMedia({colorScheme:scheme});for(const accent of ['neutral']){const roles=await p.evaluate(({theme,accent})=>{state.theme=theme;state.tab='home';state.chart='ring';render();const css=getComputedStyle(document.documentElement);state.tab='grades';state.gradesView='forecast';render();const forecasts=[...document.querySelectorAll('.forecast-item')].map(el=>({grade:el.querySelector('.forecast-result').textContent,bar:getComputedStyle(el.querySelector('.forecast-fill')).backgroundColor,text:getComputedStyle(el.querySelector('.forecast-result')).color}));return {forecasts,grade5:css.getPropertyValue('--grade-5').trim(),grade3:css.getPropertyValue('--grade-3').trim(),accent:css.getPropertyValue('--accent').trim(),fg:css.getPropertyValue('--fg').trim(),width:document.documentElement.scrollWidth}},{theme,accent});const dark=theme==='dark'||theme==='system'&&scheme==='dark';assert.equal(roles.grade5,dark?'#65BC87':'#36865B');assert.equal(roles.grade3,dark?'#E2B65B':'#B88626');assert.equal(roles.accent,roles.fg);assert.deepEqual([...new Set(roles.forecasts.map(f=>f.grade))].sort(),['2','3','4','5']);for(const f of roles.forecasts){assert.equal(f.text,dark?'rgb(245, 245, 245)':'rgb(23, 23, 26)');if(f.grade==='3'){assert.equal(f.bar,dark?'rgb(226, 182, 91)':'rgb(184, 134, 38)');assert.equal(f.text,dark?'rgb(245, 245, 245)':'rgb(23, 23, 26)');}}assert.ok(roles.width<=viewport.width);results.push({theme,scheme,...roles});}}}await p.evaluate(()=>{render()});await p.clock.setFixedTime(new Date('2026-12-01T12:00:00+03:00'));await p.reload();await p.waitForFunction(()=>dataSource==='live');for(const theme of ['dark','light']){await p.evaluate(t=>{state.theme=t;state.motion=false;state.tab='home';state.chart='line';kids[0].name='Ученица';render()},theme);await shot(theme+'-holiday');}results.push({errors});}
assert.deepEqual(errors,[]);await c.close();}}await browser.close();fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(results,null,2));console.log(results);})().catch(e=>{console.error(e);process.exit(1)});
