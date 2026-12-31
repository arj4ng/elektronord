const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'}),base='http://127.0.0.1:8097/'
 try{
  for(const saved of [null,'de','fa','invalid']){
   const context=await browser.newContext({locale:'de-DE'}),page=await context.newPage();if(saved!==null)await page.addInitScript(saved=>localStorage.setItem('en.language',saved),saved)
   let release,requestSeen;const blocked=new Promise(r=>release=r),seen=new Promise(r=>requestSeen=r)
   await page.route('**/js/app.js',async route=>{requestSeen();await blocked;await route.continue()})
   const navigation=page.goto(base,{waitUntil:'domcontentloaded'});await seen
   const initial=await page.evaluate(()=>({lang:document.documentElement.lang,dir:document.documentElement.dir,visible:[...document.querySelectorAll('[data-startup-language]')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.dataset.startupLanguage)}))
   assert.deepEqual(initial,{lang:saved==='de'?'de-DE':'fa-IR',dir:saved==='de'?'ltr':'rtl',visible:[saved==='de'?'de':'fa']});release();await navigation;await page.waitForSelector('h1')
   assert.equal(await page.evaluate(()=>document.documentElement.lang),saved==='de'?'de-DE':'fa-IR');assert.equal(await page.evaluate(()=>document.documentElement.dir),saved==='de'?'ltr':'rtl');assert.equal(await page.evaluate(()=>localStorage.getItem('en.language')),saved)
   await context.close()
  }
  const context=await browser.newContext(),page=await context.newPage();page.on('dialog',d=>d.accept());await page.goto(base);await page.waitForSelector('h1');await page.locator('[data-open=language]').click();await page.locator('dialog [data-language=de]').click();assert.equal(await page.evaluate(()=>localStorage.getItem('en.language')),'de');await page.reload();await page.waitForSelector('h1');assert.equal(await page.evaluate(()=>document.documentElement.lang),'de-DE')
  const backup=await page.evaluate(async()=>{const{openStorage}=await import('./js/core/storage.js'),db=await openStorage();try{return await db.snapshot()}finally{db.close()}});assert.equal(backup.preferences.language,'de')
  await page.locator('[data-open=language]').click();await page.locator('dialog [data-language=fa]').click();assert.equal(await page.evaluate(()=>localStorage.getItem('en.language')),'fa');await page.reload();await page.waitForSelector('h1');assert.equal(await page.evaluate(()=>document.documentElement.dir),'rtl')
  await page.goto(base+'#settings');await page.waitForSelector('#backup-file',{state:'attached'});await page.locator('#backup-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.locator('[data-action=restore]').click();await page.waitForFunction(()=>document.documentElement.lang==='de-DE');assert.equal(await page.evaluate(()=>localStorage.getItem('en.language')),'de');await page.reload();await page.waitForSelector('h1');assert.equal(await page.evaluate(()=>document.documentElement.dir),'ltr');assert((await page.locator('.settings').innerText()).includes('0.4.15'))
  await page.close();const reopened=await context.newPage();await reopened.goto(base);await reopened.waitForSelector('h1');assert.equal(await reopened.evaluate(()=>document.documentElement.lang),'de-DE');await context.close()
  console.log('Fresh startup, early RTL, saved preferences, language changes, restart and backup restore passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
