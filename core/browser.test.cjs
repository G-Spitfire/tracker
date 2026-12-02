const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const width of [375,393]){
 const ctx=await browser.newContext({viewport:{width,height:852},isMobile:true,hasTouch:true,reducedMotion:'reduce',acceptDownloads:true});
 const p=await ctx.newPage(), errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:8765/');
 await p.locator('[data-action=new]').first().waitFor();
 const click=async action=>{const scope=await p.locator('dialog[open]').count()?'dialog[open]':'body';await p.locator(scope).locator('[data-action="'+action+'"]').first().click();};
 assert.equal(await p.locator('[data-action=group]').count(),0);
 await click('new');
 assert.equal(await p.locator('[name=category]').count(),0);assert.equal(await p.locator('.form-extra').count(),0);assert.equal(await p.locator('.symbol-picker').isVisible(),true);
 await p.locator('[name=name]').fill('Test cardio');
 await p.locator('label:has(input[name=type][value=duration])').click();
 await p.locator('label:has(input[name=schedule][value=weekly])').click();
 await p.locator('[name=weeklyTarget]').fill('100');
 await p.locator('#habitform button[type=submit]').click();
 await p.locator('.habitname').filter({hasText:'Test cardio'}).waitFor();
 const fs=require('node:fs');fs.mkdirSync('core-qa-screens',{recursive:true});
 const layout=async(name)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' page overflow');assert.equal(await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return !d||d.scrollWidth<=d.clientWidth+1;}),true,name+' dialog overflow');await p.screenshot({path:'core-qa-screens/'+width+'-'+name+'.png',fullPage:true});};
 const inc=p.locator('[data-action^="inc:"]').first();
 await inc.click();
 assert.match(await p.locator('.habitname').first().innerText(),/5 \/ [\d,.]+ мин · неделя/);
 await p.waitForFunction(()=>document.documentElement.dataset.saveStatus==="saved");
 await p.reload();
 await p.locator('.habitname').filter({hasText:'Test cardio'}).waitFor();
 assert.match(await p.locator('.habitname').first().innerText(),/5 \/ [\d,.]+ мин · неделя/);
 assert.equal(await p.locator('.dial-label .big').innerText(),'1');
 assert.equal(await p.locator('.hero-summary b').first().innerText(),'—');
 assert.ok(await p.locator('.week-ring-fill').count());
 const result=await p.evaluate(()=>({n:state.habits.length,v:Core.config(state.habits[0],Core.today()),amount:Core.weekAmount(state,state.habits[0],Core.today()),p:Core.weekProgress(state,Core.today())}));
 assert.equal(result.v.weeklyTarget,100);
 assert.equal(result.amount.actual,5);
 assert.equal(await p.locator('.hero-summary b').last().innerText(),Math.round(result.p*100)+'%');
 assert.equal(await p.locator('.day.has-activity').count(),0);assert.equal(await p.locator('.calendar-key').count(),1);await layout('today');
 await click('progress');
 assert.equal(await p.locator('#filter').count(),0);
 assert.equal(await p.locator('.plan-panel').count(),1);
 assert.equal(await p.locator('.analytics-axis').count(),1);await p.locator('.plan-panel [data-chart-tip]').first().click();assert.ok((await p.locator('.plan-panel .chart-tip').innerText()).includes('·'));await layout('progress-30');
 await click('period:90');assert.equal(await p.locator('.heat-months span').count(),3);await layout('progress-90');
 assert.equal(await p.locator('.heat-wrap-long').count(),1);
 assert.equal(await p.locator('.heat-long button').first().innerText(),'');
 assert.equal(await p.locator('.heat-long').evaluate(e=>getComputedStyle(e).gridAutoFlow),'column');
 assert.ok(await p.locator('.heat-long').evaluate(e=>e.getBoundingClientRect().height<=150));
 assert.equal(await p.locator('.heat-long button:not([disabled])').count(),1);
 await p.locator('.heat-long button:not([disabled])').last().click();assert.equal(await p.locator('.dual-hero').count(),1);await click('progress');
 await click('period:7');await layout('progress-7');
 await click('planhelp');await click('close');
 await p.locator('.analytics-habit').first().click();assert.equal(await p.locator('dialog[open] .analytics-detail').count(),1);await layout('habit-detail');await click('close');
 await click('new');await p.locator('[name=name]').fill('Чтение профессиональной литературы и конспектирование');await p.locator('label:has(input[name=type][value=count])').click();await p.locator('label:has(input[name=schedule][value=weekly])').click();await p.locator('[name=weeklyTarget]').fill('100');await p.locator('[name=unit]').fill('страниц');await layout('constructor');await click('close');
 await click('settings');
 for(const palette of ['sage','sand','ocean','stone'])await click('palette:'+palette);
 await click('manage');
 await p.locator('[data-action^="edit:"]').first().click();
 assert.equal(await p.locator('input[name=type][value=check]').isEnabled(),true);
 await p.locator('[data-action^="archive:"]').first().click();
 await p.locator('[data-action^="archiveconfirm:"]').first().click();
 await p.locator('[data-action^="restore:"]').first().waitFor();
 await p.locator('[data-action^="restore:"]').first().click();
 await click('settings');
 await click('manage');
 await p.locator('[data-action^="edit:"]').first().click();
 await p.locator('[data-action^="deletehabit:"]').first().click();
 await p.locator('[data-action^="deleteconfirm:"]').first().click();
 assert.equal(await p.locator('.manage-name').count(),0);
 await click('close');
 await click('today');
 assert.equal(await p.locator('.habitname').count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 // Rich deterministic fixture, isolated from the user's data.
 await p.evaluate(()=>{
 const C=Core,now=C.today(),from=C.add(now,-92);
 const spec=[["Английский","check","days",1,5],["Тренировки","check","weekly",1,4],["Кардио","duration","weekly",100,2],["Чтение","count","daily",20,7],["Сон","check","daily",1,7],["Осанка","duration","days",10,5],["Прогулка","check","weekly",1,3],["Профессиональная литература и конспектирование","count","weekly",100,3]];
 state.habits=spec.map(([name,type,schedule,goal,frequency],i)=>({id:"fixture-"+i,name,type,unit:type==="count"?"стр.":"",icon:["brain","body","time","book","star","leaf","check","book"][i],color:i%5,versions:[{from,type,unit:type==="count"?"стр.":"",goal:schedule==="weekly"?1:goal,step:1,schedule,days:[0,1,2,3,4],frequency,...(schedule==="weekly"?{weeklyTarget:type==="check"?frequency:goal}:{})}]}));
 state.logs={};
 for(const [i,h] of state.habits.entries()){state.logs[h.id]={};for(const [j,d] of C.range(from,93).entries()){if((i*3+j*7+Math.floor(j/7))%11<3)continue;if(!C.active(h,d))continue;const v=C.config(h,d);if(v.schedule!=="weekly"&&!C.scheduled(h,d))continue;state.logs[h.id][d]=h.type==="check"?1:h.type==="count"?5+(j%5)*5:5+(j%6)*5;}}
 if(!C.valid(state))throw Error("invalid fixture");render();
 });
 await click('progress');
 for(const n of [7,30,90]){
 await click('period:'+n);assert.equal(await p.locator('.analytics-habit').count(),8);
 assert.ok(await p.locator('.analytics-bars').count()>=8);
 assert.ok(await p.locator('.analytics-track i[style*="visibility:visible"]').count()>0);
 await layout('rich-'+n);
 }
 await p.locator('.analytics-habit').last().click();await layout('rich-detail');await click('close');
 await p.evaluate(()=>{state.habits=[];state.logs={};render();});await layout('empty-90');
 assert.equal(await p.locator('.analytics-empty').count(),1);
 assert.deepEqual(errors,[]);
 await ctx.close();
 console.log('Browser smoke passed: '+width+'px');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
