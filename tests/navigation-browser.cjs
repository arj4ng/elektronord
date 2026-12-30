const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const context=await browser.newContext(),page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const base='http://127.0.0.1:8071/'
  await page.goto(base);await page.waitForSelector('h1')
  fs.mkdirSync('/tmp/elektronord-navigation',{recursive:true})
  for(const lang of ['de','fa'])for(const theme of ['light','dark']){
   await page.evaluate(({lang,theme})=>{localStorage.setItem('en.language',lang);localStorage.setItem('en.theme',theme)},{lang,theme})
   for(const width of [320,375,390,430,768,1280]){
    await page.setViewportSize({width,height:844});await page.goto(base+'#expenses');await page.reload();await page.waitForSelector('.pallet-summary')
    const result=await page.evaluate(()=>{
     const bounds=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,width:r.width,height:r.height}}
     const cards=[...document.querySelectorAll('.pallet-summary>div')].map(bounds)
     const nav=[...document.querySelectorAll('aside nav a')].filter(e=>getComputedStyle(e).display!=='none').map(e=>({label:e.innerText,box:bounds(e),icon:bounds(e.querySelector('i'))}))
     return {cards,nav,navBox:bounds(document.querySelector('aside')),navPseudo:getComputedStyle(document.querySelector('aside nav'),'::before').content,overflow:document.documentElement.scrollWidth>innerWidth,brand:bounds(document.querySelector('header .brand')),controls:[...document.querySelectorAll('header .tools>*')].map(bounds),columns:getComputedStyle(document.querySelector('.pallet-summary')).gridTemplateColumns,gear:getComputedStyle(document.querySelector('.header-settings')).display}
    })
    assert(!result.overflow,`${lang} ${theme} ${width} overflow`)
    assert.equal(new Set(result.cards.map(x=>Math.round(x.y))).size,width>=960?1:2,JSON.stringify(result))
    assert.equal(new Set(result.cards.map(x=>Math.round(x.width))).size,1,JSON.stringify(result))
    if(width<960){assert.equal(Math.round(result.navBox.height),56);assert.equal(result.navPseudo,'none');assert(result.nav.every(n=>n.icon.width===22&&n.icon.height===22));assert(Math.max(...result.nav.map(n=>n.box.width))-Math.min(...result.nav.map(n=>n.box.width))<0.1);assert.equal(result.nav.length,5);assert(result.nav.every(n=>n.label&&n.box.width>=44&&n.box.height>=44));assert.equal(result.gear,'flex');assert(result.brand.right<=width&&result.controls.every(x=>x.x>=0&&x.right<=width));assert(result.controls.every(x=>x.x>=result.brand.right||x.right<=result.brand.x))}
    else {assert.equal(result.nav.length,6);assert.equal(result.gear,'none')}
    if(width===390||width===320&&lang==='de'&&theme==='light'||width===1280&&lang==='fa'&&theme==='dark')await page.screenshot({path:`/tmp/elektronord-navigation/${lang}-${theme}-${width}.png`})
   }
  }
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{localStorage.setItem('en.language','de');localStorage.setItem('en.theme','light')});await page.reload();await page.waitForSelector('.header-settings');await page.locator('.header-settings').focus();await page.keyboard.press('Enter');await page.waitForSelector('.settings');assert.equal(await page.locator('.header-settings[aria-current=page]').count(),1);assert.equal(await page.locator('aside nav a:visible').count(),5)
  for(const route of ['dashboard','pallets','inventory','sales','expenses']){await page.locator(`aside nav a[href="#${route}"]`).click();await page.waitForSelector(`aside nav a[href="#${route}"][aria-current=page]`);assert.equal(await page.locator(`aside nav a[href="#${route}"][aria-current=page]`).count(),1)}
  await page.goto(base+'#sales/new');await page.waitForSelector('#sale-form');assert.equal(await page.locator('aside').isVisible(),false)
  assert.deepEqual(errors,[]);await context.close();console.log('Navigation, 2×2/4-column summaries, header fit, RTL and themes passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
