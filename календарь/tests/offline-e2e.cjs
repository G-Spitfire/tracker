'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');

const origin=process.env.CALENDAR_TEST_ORIGIN||'http://127.0.0.1:8765';
const base=new URL(encodeURIComponent('календарь')+'/',origin.replace(/\/$/,'')+'/');
const executablePath=process.env.CALENDAR_CHROMIUM;

(async()=>{
  const browser=await chromium.launch(executablePath?{executablePath,args:['--no-sandbox']}:{});
  try {
    const context=await browser.newContext({acceptDownloads:true});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base.href);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL),new URL('sw.js',base).href);

    await context.setOffline(true);
    await page.reload();
    await page.locator('#side-new').click();
    await page.locator('[data-kind="event"]').click();
    await page.locator('#event-name').fill('Встреча без интернета');
    await page.locator('#event-start').fill('10:00');
    await page.locator('#event-classes input[type="checkbox"]').first().check();
    await page.locator('#event-form button[type="submit"]').click();

    await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Событие сохранено');
    await page.goto(new URL('index.html?from=shortcut',base).href);
    const card=name=>page.locator('button.event').filter({hasText:name}).first();
    await card('Встреча без интернета').click();
    await page.locator('#event-name').fill('Встреча изменена офлайн');
    await page.locator('#event-form button[type="submit"]').click();
    await card('Встреча изменена офлайн').waitFor();
    await page.reload();
    await card('Встреча изменена офлайн').waitFor();
    assert.equal(await card('Встреча без интернета').count(),0);
    const png=page.waitForEvent('download');
    await page.locator('#side-png').click();
    assert.match((await png).suggestedFilename(),/\.png$/);
    assert.deepEqual(errors,[]);
    console.log('Calendar offline: both entry points, create/edit, persistent record and PNG export.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
