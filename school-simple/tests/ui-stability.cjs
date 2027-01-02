'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const sizes=[320,375,393,430,1280];
const marks=Array.from({length:35},(_,i)=>({subjectId:'s'+i,subject:'Предмет '+i,value:4,date:'2026-11-19',type:'Урок'}));
const diary={schemaVersion:1,generatedAt:new Date().toISOString(),children:{polina:{marks,lessons:[],schedule:[]},matvey:{marks,lessons:[],schedule:[]}}};
let failures=0;
async function check(label,condition,details=''){console.log((condition?'PASS':'FAIL')+' '+label+' '+details);if(!condition)failures++;}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of sizes){
   const context=await browser.newContext({viewport:{width,height:width===320?568:width===375?667:844},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
   const page=await context.newPage(),errors=[];
   // Keep grade fixtures in the second quarter even when CI runs during holidays.
   await page.clock.setFixedTime(new Date('2026-11-19T12:00:00Z'));
 await page.addInitScript(()=>{localStorage.setItem('school-profile-access-v1','0');localStorage.setItem('school-parent-access-v1','1')});
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/school-sync-client.js',route=>route.fulfill({contentType:'application/javascript',body:'window.SchoolSync={readCached:async()=>({data:'+JSON.stringify(diary)+'}),sync:async()=>({source:"network",data:'+JSON.stringify(diary)+'})};'}));
   await page.route('**/version.json*',route=>route.fulfill({contentType:'application/json',body:fs.readFileSync(path.join(__dirname,'../version.json'),'utf8')}));
   await page.goto('http://127.0.0.1:8765/school-simple/index.html');
   await page.locator('[data-action="tab"][data-value="grades"]').click();
   await page.waitForTimeout(100);
   // Dynamics: real parent navigation, two periods, all currently selectable themes.
   await page.evaluate(()=>{const a=dynamicsRange('quarter',-1),b=dynamicsRange('quarter',0);kids[state.child].subjects=Array.from({length:4},(_,i)=>({name:'Динамика '+i,grades:[...Array.from({length:3},()=>({value:4,date:a.start})),...Array.from({length:3},()=>({value:i===0?2:5,date:b.start}))]}));state.gradesView='grades';render()});
   await page.locator('#header-dynamics').click();
   check(width+' dynamics periods',await page.locator('[data-action="dyn-period"]').count()===2);
   for(const [palette,theme] of [['classic','light'],['classic','dark'],['lavender','dark']]){
    await page.evaluate(({palette,theme})=>{state.palette=palette;state.theme=theme;render()},{palette,theme});
    check(width+' dynamics '+palette+'/'+theme,await page.evaluate(()=>document.querySelectorAll('.dyn-bar').length===2&&document.documentElement.scrollWidth<=innerWidth+1&&getComputedStyle(document.querySelector('.dyn-method summary')).flexDirection==='column'));
   }
   await page.locator('[data-action="dyn-period"][data-value="week"]').click();
   check(width+' dynamics week',await page.locator('[data-action="dyn-period"][data-value="week"].active').count()===1);
   await page.evaluate(()=>{parentAccess=false;render()});
   check(width+' child cannot open dynamics',await page.locator('.dyn-screen,#header-dynamics').count()===0);
   await page.evaluate(()=>{parentAccess=true;state.palette='classic';state.theme='light';state.gradesView='grades';kids[state.child].subjects=Array.from({length:35},(_,i)=>({name:'Предмет '+i,grades:[{value:4,date:'2026-11-19',type:'Урок'}]}));render()});
   await page.evaluate(()=>{window.__navBefore=document.querySelector('#nav').firstElementChild;window.scrollTo(0,document.documentElement.scrollHeight)});
   const before=await page.evaluate(()=>window.scrollY);
   await page.evaluate(()=>render({preserveScroll:true}));
   const after=await page.evaluate(()=>window.scrollY);
   check(width+' preserve scroll',before>100&&Math.abs(after-before)<3,'before='+before+' after='+after);
   const header=await page.locator('#header-filters').boundingBox();
   check(width+' grades header scrolls out of view',header&&header.y+header.height<0);
   check(width+' grades has no extra legend row',await page.locator('.grade-legend').count()===0);
   const targets=await page.evaluate(()=>[...document.querySelectorAll('button.mark,.seg button')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44}));
   check(width+' 44px mark and segment touch targets',targets);
   check(width+' nav identity',await page.evaluate(()=>window.__navBefore===document.querySelector('#nav').firstElementChild));
   await page.locator('[data-action="tab"][data-value="schedule"]').click();
   const top=await page.evaluate(()=>window.scrollY);
   check(width+' navigation starts at top',top<3,'scroll='+top);
   for(const tab of ['home','grades','schedule','homework']){
    await page.locator('[data-action="tab"][data-value="'+tab+'"]').click();
    const geometry=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,navHeight:document.querySelector('#nav').getBoundingClientRect().height}));
    check(width+' '+tab+' no horizontal overflow',geometry.scrollWidth<=geometry.viewport+1,JSON.stringify(geometry));
   }
   await page.locator('[data-action="tab"][data-value="home"]').click();
   await page.waitForTimeout(2100);
   const chargeGeometry=await page.evaluate(()=>{const el=document.querySelector('[data-charge]');if(!el)return null;const b=el.querySelector('svg'),n=el.querySelector('[data-charge-number]'),br=b.getBoundingClientRect(),nr=n.getBoundingClientRect(),er=el.getBoundingClientRect();return {text:n.textContent,segments:b.querySelectorAll('[data-charge-segment]').length,width:br.width,height:br.height,inside:nr.right<=er.right+1&&br.right<=nr.left+1,font:getComputedStyle(el).fontSize};});
   check(width+' charge 100% geometry',chargeGeometry&&chargeGeometry.text==='100%'&&chargeGeometry.segments===10&&chargeGeometry.inside&&chargeGeometry.width>0&&Math.abs(chargeGeometry.width/chargeGeometry.height-101/29)<.15,JSON.stringify(chargeGeometry));
   await page.locator('#profile').click();
   const profileGeometry=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
   check(width+' profile no horizontal overflow',profileGeometry.scrollWidth<=profileGeometry.viewport+1,JSON.stringify(profileGeometry));
   const oldSyncBlock=await page.locator('.sync-meta').count();
   check(width+' profile sync information moved to dialog',oldSyncBlock===0,'oldSyncBlock='+oldSyncBlock);
   await page.locator('[data-action="theme"][data-value="dark"]').click();
   check(width+' decorative accent removed',await page.locator('[data-action="accent"]').count()===0);
   await page.reload();
   await page.locator('#profile').click();
   const settings=await page.evaluate(()=>({theme:document.documentElement.dataset.theme,accent:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),fg:getComputedStyle(document.documentElement).getPropertyValue('--fg').trim()}));
   check(width+' theme survives reload',settings.theme==='dark',JSON.stringify(settings));
   check(width+' neutral accent survives reload',settings.accent===settings.fg,JSON.stringify(settings));
   check(width+' JavaScript exceptions',errors.length===0,JSON.stringify(errors));
   // Visual evidence: five screens, two themes, all four mobile widths.
   const screenshotDir=path.join(process.cwd(),'school-ui-screenshots');
   fs.mkdirSync(screenshotDir,{recursive:true});
   for(const theme of ['light','dark']){
    for(const tab of ['home','grades','schedule','homework','profile']){
     await page.evaluate(({theme,tab})=>{state.theme=theme;setTab(tab);render();window.scrollTo(0,0);},{theme,tab});
     await page.screenshot({path:path.join(screenshotDir,width+'-'+theme+'-'+tab+'.png'),fullPage:true,animations:'disabled'});
    }
   }
   await page.evaluate(()=>{state.child=0;state.quarter=currentQuarter();state.gradesView='grades';state.testsOnly=false;state.homeworkOnly=false;state.twosOnly=false;kids[0].subjects=[{name:'Test',grades:[{value:2,test:true,date:iso(TODAY)},{value:2,test:false,homework:true,date:iso(TODAY)},{value:5,test:true,date:iso(TODAY)}]}];setTab('grades');render();});
   const count=()=>page.locator('.subject .mark').count();
   const changeFilter=async(key,on)=>{await page.locator('#header-filters').click();await page.locator('[data-filter="'+key+'"]').setChecked(on);await page.locator('[data-action="filters-apply"]').click();await page.locator('.detail-overlay').waitFor({state:'detached'});};
   check(width+' all marks',await count()===3);
   await changeFilter('testsOnly',true);
   check(width+' control filter',await count()===2);
   await changeFilter('twosOnly',true);
   check(width+' combined filters',await count()===1);
   await changeFilter('testsOnly',false);
   check(width+' twos filter',await count()===2);
   await changeFilter('homeworkOnly',true);
   check(width+' homework and twos filter',await count()===1);
   await changeFilter('twosOnly',false);
   check(width+' homework filter',await count()===1);
   await changeFilter('homeworkOnly',false);
   await changeFilter('twosOnly',true);
   check(width+' unchanged average',(await page.locator('.subject-average').innerText())==='3,00');
   const compact=await page.evaluate(()=>{const h=document.querySelector('#header-filters').getBoundingClientRect(),q=document.querySelector('#profile').getBoundingClientRect(),t=document.querySelector('.head-title').getBoundingClientRect();return h.width>=44&&h.height>=44&&t.right<=h.left&&h.right<=q.left&&!document.querySelector('#tests-toggle')});
   check(width+' compact filter button',compact);
   check(width+' active filter indication',await page.locator('#header-filters.active').count()===1);
   await page.evaluate(()=>{kids[0].subjects=[{name:'Near',grades:[4,3,4,3].map(value=>({value,date:iso(TODAY)}))},{name:'Far',grades:Array.from({length:20},()=>({value:4,date:iso(TODAY)}))}];render()});
   await page.locator('#header-filters').click();
   await page.locator('[data-filter="goalsOnly"]').check();
   check(width+' goals exclusive',!(await page.locator('[data-filter="twosOnly"]').isChecked()));
   await page.locator('.bottom-sheet .detail-box').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{}))));
   const sheet=await page.locator('.bottom-sheet .detail-box').boundingBox();
   check(width+' bottom sheet anchored',sheet&&Math.abs(sheet.y+sheet.height-(await page.evaluate(()=>innerHeight)))<=2);
   await page.locator('[data-action="filters-apply"]').click();
   await page.locator('.detail-overlay').waitFor({state:'detached'});
   check(width+' goal marks',await page.locator('.subject').count()===1&&await page.locator('.goal-mark').count()===1&&await page.locator('.goal-mark[data-action]').count()===0&&(await page.locator('.subject-average').innerText())==='3,50');
   await page.evaluate(()=>{window.__goalFixture=kids[0].subjects;kids[0].subjects=[{name:'Far',grades:Array.from({length:20},()=>({value:4,date:iso(TODAY)}))}];render()});
   check(width+' empty goal explanation',await page.locator('.goal-empty').isVisible());
   await page.locator('[data-action="clear-grade-filters"]').click();
   check(width+' inline empty filter reset',await page.locator('.subject').count()===1&&await page.locator('#header-filters.active').count()===0);
   await page.evaluate(()=>{kids[0].subjects=window.__goalFixture;delete window.__goalFixture;render()});
   await page.locator('#header-filters').click();
   await page.locator('[data-action="filters-reset"]').click();
   await page.locator('.detail-overlay').waitFor({state:'detached'});
   check(width+' reset filters',await page.locator('.subject').count()===2&&await page.locator('.goal-mark').count()===0&&await page.locator('#header-filters.active').count()===0);
   const weekly=await page.evaluate(()=>{const q=quarterRange(state.quarter);const end=new Date(q.start+'T12:00:00');end.setDate(end.getDate()+14);const old=new Date(end);old.setDate(old.getDate()-10);const low=new Date(end);low.setDate(low.getDate()-8);const original=TODAY.getTime();try{TODAY.setTime(end.getTime());kids[0].subjects=[{name:'Test',grades:[{value:5,date:iso(old)},{value:2,date:iso(low)},{value:5,date:iso(end)}]}];state.chart='line';const html=home();return html.includes('Заряд успеваемости')&&html.includes('>50%</span>')&&!html.includes('class="home-line-area"')&&!html.includes('stroke-dasharray="5 5"');}finally{TODAY.setTime(original)}});
   check(width+' charge KPI and solid chart without area fill',weekly);
   const comparisons=await page.evaluate(()=>achievementCharge([{value:5,type:'Контрольная работа'},{value:2,type:'Проверочная работа'},{value:4,type:'Домашняя работа'}])===50&&achievementCharge([])===null&&achievementCharge([{value:2}])===0&&achievementCharge([{value:5}])===100);
   check(width+' weighted charge and empty boundaries',comparisons);
   const charts=await page.evaluate(()=>{const q=quarterRange(state.quarter),d=n=>{const t=new Date(q.start+'T12:00:00');t.setDate(t.getDate()+n);return iso(t)};state.child=0;state.tab='home';state.chart='line';state.chartLines='111';kids[0].subjects=[{name:'Test',grades:[{value:5,date:d(1),homework:true},{value:3,date:d(2),test:true},{value:4,date:d(3),homework:true,test:true}]}];render();const lines=()=>document.querySelectorAll('.home-line .chart-curve').length;const click=i=>document.querySelector('[data-action="chart-series"][data-value="'+i+'"]').click();const initial=lines()===3&&document.querySelectorAll('.chart-startpoint').length===3&&document.querySelectorAll('.chart-series strong').length===0&&document.querySelectorAll('.chart-endpoint').length===3&&document.querySelectorAll('.chart-end-label').length===3&&[...document.querySelectorAll('.chart-end-label')].every((el,i,a)=>!i||Number(el.getAttribute('y'))-Number(a[i-1].getAttribute('y'))>=15);const lineFit=[...document.querySelectorAll('.chart-series')].every(el=>el.scrollWidth<=el.clientWidth+1)&&document.querySelector('.home-line').getBoundingClientRect().width<=document.querySelector('.home-visual').getBoundingClientRect().width+1;click(1);const hidden=lines()===2&&localStorage.getItem('school-chart-lines-0')==='101';click(2);click(0);const last=lines()===1;click(1);click(2);const restored=lines()===3;state.tab='profile';profilePage='profile';render();document.querySelector('[data-action=child][data-value="1"]').click();const other=state.chartLines==='100';document.querySelector('[data-action=child][data-value="0"]').click();const personal=other&&state.chartLines==='111';state.tab='home';const fit=[];for(const theme of ['light','dark']){state.theme=theme;state.chart='ring';render();fit.push([...document.querySelectorAll('.home-legend-item')].every(el=>el.scrollWidth<=el.clientWidth+1)&&document.documentElement.scrollWidth<=innerWidth+1&&document.querySelectorAll('.home-legend-item small').length===4)}return {initial,hidden,last,restored,personal,lineFit,fit:fit.every(Boolean)}});
   check(width+' chart series controls and ring layout',Object.values(charts).every(Boolean),JSON.stringify(charts));
   if(width===375){
    const design=await page.evaluate(()=>{
      state.motion=false;state.motionKpi=false;state.motionCharts=false;state.child=0;state.chart='line';state.chartLines='111';state.tab='home';
      const q=quarterRange(state.quarter),date=n=>{const t=new Date(q.start+'T12:00:00');t.setDate(t.getDate()+n);return iso(t)};
      const mk=values=>values.map((value,i)=>({name:'S'+i,grades:[{value,date:date(1)},{value,date:date(2),homework:true,test:true},{value,date:date(3),test:true}]}));
      const css=(e,k)=>getComputedStyle(e)[k];
      const risk=[];const paint=[];
      for(const [palette,theme] of [['classic','light'],['classic','dark'],['lavender','dark']]){
        state.palette=palette;state.theme=theme;
        for(const values of [[5,4,5,3],[5,4,3,2]]){
          kids[0].subjects=mk(values);render();const tile=document.querySelector('[data-risk]'),regular=document.querySelector('.stat-tile:not([data-risk])');
          risk.push(!!tile&&['backgroundColor','boxShadow'].every(k=>css(tile,k)===css(regular,k))&&css(tile.querySelector('.stat-value'),'color')===css(regular.querySelector('.stat-value'),'color')&&css(tile.querySelector('.stat-icon'),'color')!==css(regular.querySelector('.stat-icon'),'color'));
        }
        if(palette==='classic')paint.push(css(document.querySelector('.home-line .chart-curve'),'stroke'));
      }
      kids[0].subjects=mk([5,4,5,3]);render();const charge=document.querySelector('[data-charge]'),battery=charge.querySelector('[data-charge-segment]');
      const yellow=charge.textContent.trim()==='75%'&&css(charge,'color')==='rgb(255, 215, 64)'&&css(battery,'fill')===css(charge,'color');
      const series=[...document.querySelectorAll('.home-line .chart-curve')].map(e=>css(e,'stroke'));
      const labels=[...document.querySelectorAll('.chart-end-label')].map(e=>css(e,'fill'));
      const lineColors=series.includes('rgb(255, 255, 255)')&&series.includes('rgb(68, 242, 219)')&&series.includes('rgb(255, 215, 64)')&&series.every(c=>labels.includes(c));
      kids[0].subjects=[...mk([2,3,4,5]),{name:'Up',grades:[3,3,5].map((value,i)=>({value,date:date(i+1)}))},{name:'Down',grades:[5,5,3].map((value,i)=>({value,date:date(i+1)}))}];state.tab='grades';state.gradesView='grades';render();
      const up=document.querySelector('.subject-trend.up'),down=document.querySelector('.subject-trend.down');
      const trends=css(up,'color')==='rgb(86, 230, 140)'&&css(down,'color')==='rgb(255, 161, 159)';
      kids[0].subjects[0].grades[0].test=true;kids[0].subjects[0].grades[1].test=false;kids[0].subjects[0].grades[1].remarks=[{comment:'Test'}];render();const marks=[...document.querySelectorAll('.subject .mark[data-action=grade]')];
      const dots=marks.length>0&&marks.some(m=>m.classList.contains('test-mark'))&&marks.every(m=>{const g=JSON.parse(decodeURIComponent(m.dataset.value));return m.classList.contains('test-mark')===Boolean(g.test)&&!m.classList.contains('has-remark')&&!m.classList.contains('new')&&(!g.test||getComputedStyle(m,'::after').backgroundColor==='rgb(111, 214, 255)')})&&marks.some(m=>{const g=JSON.parse(decodeURIComponent(m.dataset.value));return !g.test&&g.remarks?.length});
      state.gradesView='forecast';render();const forecast=[...document.querySelectorAll('.forecast-fill')].map(e=>css(e,'backgroundColor'));
      const forecastColors=['rgb(255, 133, 133)','rgb(255, 215, 64)','rgb(111, 214, 255)','rgb(86, 230, 140)'].every(c=>forecast.includes(c));
      state.tab='profile';profilePage='profile';render();const swatch=document.querySelector('.theme-swatch'),choice=document.querySelector('.theme-choice');
      const compact=swatch.getBoundingClientRect().width===30&&swatch.getBoundingClientRect().height===30&&choice.getBoundingClientRect().height>=44;
      const avatars=[...document.querySelectorAll('.role-avatar')].every(e=>!e.querySelector('.role-avatar-bg')||css(e.querySelector('.role-avatar-bg'),'fill')==='none');
      return {risk:risk.every(Boolean),classicColors:paint[0]==='rgb(128, 85, 232)'&&paint[1]==='rgb(167, 139, 250)',yellow,lineColors,trends,dots,forecastColors,compact,avatars};
    });
    for(const [name,passed] of Object.entries(design))check(width+' design '+name,passed);
   }
   await context.close();
  }
  // Notification regression: late grade, first snapshot, duplicate, read, per-child, two-day window.
  const noticeContext=await browser.newContext({viewport:{width:375,height:844},serviceWorkers:'block'});
  try{
   const page=await noticeContext.newPage();
 await page.addInitScript(()=>{localStorage.setItem('school-profile-access-v1','0');localStorage.setItem('school-parent-access-v1','1')});
   const initial={...diary,children:{polina:{...diary.children.polina,marks:[]},matvey:{...diary.children.matvey,marks:[]}}};
   await page.route('**/school-sync-client.js',route=>route.fulfill({contentType:'application/javascript',body:'window.SchoolSync={readCached:async()=>null,sync:async()=>({source:"network",data:'+JSON.stringify(initial)+'})};'}));
   await page.goto('http://127.0.0.1:8765/school-simple/index.html');
   await page.waitForFunction(()=>dataSource==='live');
   const result=await page.evaluate(()=>{
    const initial=noticeData().events.length===0;
    kids[0].subjects=[{name:'Математика',grades:[{id:12345,date:'2026-11-19',value:5,type:'Домашняя работа'}]}];
    noticeTrack();const first=noticeData().events.length===1;
    noticeTrack();const noDuplicate=noticeData().events.length===1;
    const e=noticeData().events[0],late=e?.grade.date==='2026-11-19'&&e.day===iso(TODAY);
    const polina=noticeList().length===1;state.child=1;const matvey=noticeList().length===0;state.child=0;
    noticePopup();const dateLabel=document.querySelector('.notice-day').textContent;const diaryDateGroup=dateLabel===(offset(-1)==='2026-11-19'?'Вчера':iso(TODAY)==='2026-11-19'?'Сегодня':new Date('2026-11-19T12:00:00').toLocaleDateString('ru-RU'));const details=document.querySelector('.notice-grade-text').textContent.includes('Домашняя работа');document.querySelector('.notice-close').click();const stillUnread=noticeUnread()===1;noticePopup();document.querySelector('[data-action="notice-read"]').click();const read=noticeData().events[0].read===true;noticePopup();const cleared=noticeUnread()===0&&document.querySelectorAll('.notice-overlay .notice-item').length===0&&document.querySelector('.notice-empty')?.textContent==='Новых оценок и замечаний нет';document.querySelector('[data-action="notice-read"]').click();
    kids[0].subjects=[];noticeTrack();kids[0].subjects=[{name:'Математика',grades:[{id:12345,date:'2026-11-19',value:5,type:'Домашняя работа'}]}];noticeTrack();
    const rediscovered=noticeData().events.length===1;
    kids[0].subjects[0].grades[0].value=4;noticeTrack();const corrected=noticeList().some(e=>e.previousValue===5&&e.grade.value===4&&!e.read);return {initial,first,noDuplicate,late,polina,matvey,read,rediscovered,details,stillUnread,corrected,diaryDateGroup,cleared};
   });
   for(const [name,passed] of Object.entries(result))check('notice '+name,passed);
  }finally{await noticeContext.close();}
  // Exercise the actual service worker cache, rather than the mocked UI-only mode.
  const offlineContext=await browser.newContext({viewport:{width:375,height:844},serviceWorkers:'allow'});
  try{
   const offlinePage=await offlineContext.newPage(),offlineErrors=[];
 await offlinePage.addInitScript(()=>{localStorage.setItem('school-profile-access-v1','0');localStorage.setItem('school-parent-access-v1','1')});
   offlinePage.on('pageerror',e=>offlineErrors.push(e.message));
   await offlinePage.goto('http://127.0.0.1:8765/school-simple/index.html');
   // Service worker activation may trigger a page navigation; Playwright's waitForFunction retries across navigations.
   await offlinePage.waitForFunction(()=>navigator.serviceWorker.ready.then(()=>true),null,{timeout:15000});
   await offlinePage.waitForTimeout(500);
   // Seed a synthetic snapshot in the real IndexedDB store to verify offline diary rendering.
   await offlinePage.evaluate(async sample=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('school-diary-private',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    await new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put({data:sample,savedAt:new Date().toISOString()},'latest-snapshot');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
    db.close();
   },diary);
   await offlineContext.setOffline(true);
   await offlinePage.reload({waitUntil:'domcontentloaded'});
   check('offline shell reload',await offlinePage.title()==='Школа');
   await offlinePage.waitForFunction(()=>typeof dataSource!=='undefined'&&dataSource==='cached',{timeout:10000});
   const cachedState=await offlinePage.evaluate(()=>({source:dataSource,subjects:kids[0].subjects.length}));
   check('offline IndexedDB diary available',cachedState.source==='cached'&&cachedState.subjects>0,JSON.stringify(cachedState));
   await offlineContext.setOffline(false);
   await offlinePage.route('**/school-data/data.enc.json*',route=>route.fulfill({status:503,contentType:'text/plain',body:'Temporary unavailable'}));
   await offlinePage.evaluate(()=>loadDiarySnapshot());
   await offlinePage.waitForFunction(()=>Boolean(syncWarning));
   const fallback=await offlinePage.evaluate(()=>({source:dataSource,subjects:kids[0].subjects.length,warning:syncWarning}));
   check('failed online sync preserves cached diary',fallback.source==='cached'&&fallback.subjects>0&&Boolean(fallback.warning),JSON.stringify(fallback));
   // Simulate a successful sync response after the failed network request.
   // This validates the app's recovery/render path, not remote encryption or transport.
   await offlinePage.evaluate(async sample=>{
    window.SchoolSync.sync=async()=>({source:'network',data:sample});
    await loadDiarySnapshot();
   },diary);
   const recovered=await offlinePage.evaluate(()=>({source:dataSource,subjects:kids[0].subjects.length,warning:syncWarning}));
   check('successful resync restores live status',recovered.source==='live'&&!recovered.warning,JSON.stringify(recovered));
   check('successful resync retains diary content',recovered.subjects>0,JSON.stringify(recovered));
   await offlinePage.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'));});
   await offlinePage.waitForTimeout(200);
   check('resume events cause no JavaScript exceptions',offlineErrors.length===0,JSON.stringify(offlineErrors));
   check('offline shell no JavaScript exceptions',offlineErrors.length===0,JSON.stringify(offlineErrors));
  }finally{await offlineContext.close();}
 }finally{await browser.close();}
 console.log('Failures: '+failures);
 if(failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});

