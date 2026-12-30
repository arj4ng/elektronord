const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto('http://127.0.0.1:8097/')
 const click=s=>p.locator(s).first().click()
 const open=async key=>{
   if(['expenses','settings'].includes(key)&&await p.locator('nav button').isVisible()){
     await click('nav button')
     await click('dialog a[href="#'+key+'"]')
   }else await click('nav a[href="#'+key+'"]')
   await p.waitForSelector('nav a[href="#'+key+'"][aria-current]',{state:'attached'})
 }
 const choose=async(key,v)=>{
   await click('[data-open='+key+']')
   await click('dialog [data-'+key+'='+v+']')
 }
 await p.waitForSelector('h1')
 await p.waitForTimeout(1200)
 await p.keyboard.press('Tab')
 assert(await p.evaluate(()=>document.activeElement.tagName==='A'))
 await p.focus('[data-open=language]')
 await p.keyboard.press('Enter')
 await p.waitForSelector('dialog')
 await p.keyboard.press('Escape')
 assert(await p.locator('[data-open=language]').evaluate(e=>e===document.activeElement))
 for(const w of [320,375,390,430,768,1024,1440]){
   await p.setViewportSize({width:w,height:w===1440?960:844})
   for(const lang of ['de','fa']){
     await choose('language',lang)
     for(const theme of ['light','dark']){
       await choose('appearance',theme)
       await p.reload()
       await p.waitForSelector('.metric')
       assert.equal(await p.locator('html').getAttribute('dir'),lang==='fa'?'rtl':'ltr')
       assert.equal(await p.locator('html').getAttribute('data-theme'),theme)
       await p.evaluate(()=>document.fonts.ready)
       if([390,1440].includes(w)&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+w+lang+theme+'.png'})
       for(const key of ['pallets','inventory','sales','expenses','settings','dashboard']){
         await open(key)
         const bad=await p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,...Array.from(document.querySelectorAll('a,button')).filter(e=>e.offsetWidth&&(e.offsetWidth<44||e.offsetHeight<44)).map(e=>e.outerHTML)])
         assert.deepEqual(bad,[false],w+lang+key+JSON.stringify(bad))
         if(!['dashboard','settings','pallets'].includes(key))assert.equal(await p.locator('.large').count(),1)
       }
     }
   }
   console.log(w,'passed')
 }
 await open('settings')
 await click('[data-appearance=system]')
 await click('[data-language=de]')
 await p.reload()
 await p.waitForSelector('.settings')
 await p.goBack()
 await p.waitForSelector('.metric')
 await p.goForward()
 await p.waitForSelector('.settings')
 assert(await p.evaluate(async()=> (await indexedDB.databases()).some(db=>db.name==='ElektroNord'&&db.version===4)))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
