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
 await click('new');
 await p.locator('[name=name]').fill('Test cardio');
 await p.locator('label:has(input[name=type][value=duration])').click();
 await p.locator('label:has(input[name=schedule][value=weekly])').click();
 await p.locator('[name=weeklyTarget]').fill('100');
 await p.locator('#habitform button[type=submit]').click();
 await p.locator('.habitname').filter({hasText:'Test cardio'}).waitFor();
 const inc=p.locator('[data-action^="inc:"]').first();
 await inc.click();
 assert.match(await p.locator('.habitname').first().innerText(),/5 мин/);
 await p.waitForFunction(()=>document.documentElement.dataset.saveStatus==="saved");
 await p.reload();
 await p.locator('.habitname').filter({hasText:'Test cardio'}).waitFor();
 assert.match(await p.locator('.habitname').first().innerText(),/5 мин/);
 assert.equal(await p.locator('.dial-label .big').innerText(),'1');
 assert.equal(await p.locator('.hero-summary b').first().innerText(),'—');
 assert.ok(await p.locator('.week-ring-fill').count());
 await click('progress');
 assert.equal(await p.locator('.plan-panel').count(),1);
 await click('period:7');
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
 await ctx.close();
 console.log('Browser smoke passed: '+width+'px');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
