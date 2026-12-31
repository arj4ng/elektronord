const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{const browser=await chromium.launch({channel:'chrome'});const dir='/tmp/elektronord-selection-review';fs.mkdirSync(dir,{recursive:true});try{
 for(const width of [320,390,768,1440]) for(const lang of ['de','fa']) for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:900}});await page.goto('http://127.0.0.1:8097/components.html');if(lang==='fa')await page.locator('[data-lang=fa]').click();if(theme==='dark')await page.locator('[data-theme=dark]').click();
  await page.locator('#category').scrollIntoViewIfNeeded();await page.locator('#category').click();const menu=page.locator('#category ~ .select-menu');await menu.waitFor();
  const bounds=await menu.evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,scroll:e.scrollHeight,client:e.clientHeight}});assert(bounds.left>=0&&bounds.right<=width&&bounds.top>=0&&bounds.bottom<=900,JSON.stringify({width,lang,theme,bounds}));assert.equal(await menu.locator('[data-value=""]').count(),1);assert.equal(await menu.locator('[data-value=p3]').isDisabled(),true);
  if((width===390&&lang==='de'&&theme==='light')||(width===1440&&lang==='fa'&&theme==='dark')||(width===768&&lang==='de'&&theme==='dark')||(width===390&&lang==='fa'&&theme==='light')){await page.waitForLoadState('networkidle');await page.screenshot({path:`${dir}/${width}-${lang}-${theme}-dropdown.png`})};
  if(width===1440&&lang==='de'&&theme==='light'){
   await menu.locator('[data-value=p2] [data-option-label]').evaluate(e=>e.textContent='Ein besonders langer Kategoriename zur Prüfung der Umbrüche und Ausrichtung');const longBounds=await menu.locator('[data-value=p2]').boundingBox();assert(longBounds.x>=0&&longBounds.x+longBounds.width<=width);
   await page.evaluate(()=>window.scrollBy(0,100));const scrolled=await menu.boundingBox(),anchor=await page.locator('#category').boundingBox();assert(Math.abs(scrolled.x-anchor.x)<2);assert(Math.abs(scrolled.y-(anchor.y+anchor.height+7))<2||Math.abs(scrolled.y+scrolled.height-(anchor.y-7))<2);
   await page.setViewportSize({width:1000,height:700});const resized=await menu.boundingBox();assert(resized.x>=0&&resized.x+resized.width<=1000&&resized.y>=0&&resized.y+resized.height<=700);await page.setViewportSize({width,height:900});
  }
  await menu.locator('[data-value=p2]').click();assert.equal(await page.locator('#category .trigger-leading').count(),1);await page.locator('#entity').click();const search=page.locator('[data-picker-search]');await search.fill('zzzz');assert.equal(await page.locator('[data-picker-empty]').isVisible(),true);await page.locator('.picker-panel [data-clear-search]').click();assert.equal(await search.inputValue(),'');assert.equal(await page.locator('.picker-list [role=option]:visible').count(),4);
  if((width===320&&lang==='de'&&theme==='light')||(width===768&&lang==='fa'&&theme==='dark')){await page.waitForLoadState('networkidle');await page.screenshot({path:`${dir}/${width}-${lang}-${theme}-picker.png`})};
  await page.locator('[data-picker-close]').click();await page.locator('[data-calendar-toggle]').click();if(width===390&&lang==='de'&&theme==='light'){await page.waitForLoadState('networkidle');await page.screenshot({path:`${dir}/${width}-${lang}-${theme}-calendar.png`})};const cal=page.locator('.calendar-panel');const rect=await cal.evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom}});assert(rect.left>=0&&rect.right<=width&&rect.top>=0&&rect.bottom<=900,JSON.stringify({width,lang,theme,rect}));await page.close();
 }
 const page=await browser.newPage({viewport:{width:1000,height:900}});await page.goto('http://127.0.0.1:8097/components.html');
 for(const [target,side] of [[100,'below'],[760,'above']]){await page.evaluate(y=>{const r=document.querySelector('#category').getBoundingClientRect();window.scrollBy(0,r.top-y)},target);await page.locator('#category').click();const trigger=await page.locator('#category').boundingBox(),menu=await page.locator('#category ~ .select-menu').boundingBox();assert(side==='below'?menu.y>=trigger.y+trigger.height:menu.y+menu.height<=trigger.y,side);await page.locator('#category').click()}
 await page.close();
 console.log('16 viewport/language/theme combinations: popovers, search, clear, disabled, icons and calendar bounds passed')
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
