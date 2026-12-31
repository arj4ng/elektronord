const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [320,375,390,430,768,1440])for(const lang of ['de','fa'])for(const theme of ['light','dark']){
   const context=await browser.newContext({viewport:{width,height:800}}),page=await context.newPage()
   await page.goto('http://127.0.0.1:8097/#pallets/new')
   await page.evaluate(({lang,theme})=>{localStorage.setItem('en.language',lang);localStorage.setItem('en.theme',theme)},{lang,theme})
   await page.reload();await page.waitForSelector('#pallet-form')
   if(width<960){assert.equal(await page.locator('aside').isVisible(),false);assert.equal(await page.locator('main>header').isVisible(),false)}
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   await page.locator('.form-extra summary').click()
   for(const control of await page.locator('#pallet-form input:not([type=hidden]):not([hidden]),#pallet-form select:not([data-component-value]),#pallet-form .select-trigger,#pallet-form textarea,#pallet-form button[type=submit]').all()){
    await control.scrollIntoViewIfNeeded();assert(await control.isVisible())
    assert(await control.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(Math.max(0,Math.min(innerWidth-1,r.left+r.width/2)),Math.max(0,Math.min(innerHeight-1,r.top+r.height/2)));return at===e||e.contains(at)}),'Form control obscured')
   }
   await context.close()
  }
  const page=await browser.newPage();let dialogs=0;page.on('dialog',dialog=>{dialogs++;dialog.dismiss()})
  await page.goto('http://127.0.0.1:8097/#dashboard');await page.locator('a[href="#pallets/new"]').first().click();await page.locator('[name=name]').fill('Unsaved');await page.goBack();await page.waitForTimeout(300)
  assert.equal(dialogs,1);assert.equal(await page.locator('[name=name]').inputValue(),'Unsaved');assert(page.url().endsWith('#pallets/new'))
  console.log('Form reachability, layouts and unsaved browser-back protection passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
