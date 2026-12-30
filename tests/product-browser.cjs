const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});page.on('dialog',dialog=>dialog.accept())
  await page.goto('http://127.0.0.1:8097/#inventory/new')
  await page.waitForSelector('#product-form')
  await page.locator('[name=name]').fill('Zero barcode item')
  await page.locator('[name=barcode]').fill('001234567890')
  await page.locator('[name=quantity]').fill('2')
  await page.locator('.form-extra summary').click()
  await page.locator('[name=price]').fill('12,34')
  await page.locator('#product-form button[value=save]').click()
  await page.waitForURL(/#inventory\/[0-9a-f-]+$/)
  const result=await page.evaluate(async()=>{
   const{openStorage}=await import('./js/core/storage.js'),db=await openStorage()
   const rows=await db.all('products'),backup=await db.snapshot();let valid=true
   try{db.validate(backup)}catch{valid=false}
   const pallet=await db.savePallet({name:'Linked pallet',supplier:'',source:'',orderReference:'',purchaseDate:'2026-01-01',expectedDate:'',actualDate:'',notes:'',status:'ordered',purchaseCents:0,transportCents:0,additionalCents:0,quantity:null,archivedAt:null,photo:null})
   const linked=await db.saveProduct({palletId:pallet.id,name:'Linked item',barcode:'',category:'',brand:'',model:'',quantity:1,condition:'unknown',inspection:'not-tested',priceCents:null,location:'',listing:'not-listed',notes:'',photos:[],primaryPhoto:0,archivedAt:null})
   let blocked=false;try{await db.delete('pallets',pallet.id)}catch{blocked=true}
   if(!blocked||linked.palletId!==pallet.id)throw Error('pallet relationship guard failed')
   const before=await db.snapshot();await db.delete('products',before.stores.products[0].id);await db.restore(before)
   const another=await db.saveProduct({...before.stores.products[0],id:undefined,name:'Second SKU'})
   return{row:rows.at(-1),version:backup.version,valid,palletId:pallet.id,blocked,sku:another.sku,originalSku:before.stores.products[0].sku}
  })
  assert.equal(result.row.barcode,'001234567890');assert.equal(result.row.priceCents,1234)
  assert.match(result.row.sku,/^PROD-\d{4,}$/);assert.equal(result.version,4);assert(result.valid)
  assert(result.blocked);assert.notEqual(result.sku,result.originalSku)
  await page.goto('http://127.0.0.1:8097/#inventory/new?pallet='+result.palletId)
  assert.equal(await page.locator('#product-form').getAttribute('data-pallet'),result.palletId)
  await page.goto('http://127.0.0.1:8097/#inventory/'+result.row.id)
  await page.locator('.action-menu summary').click()
  await page.locator('[data-product-action=archive]').click()
  assert((await page.locator('.pallet-detail').innerText()).includes('Zero barcode item'))
  await page.goto('http://127.0.0.1:8097/#inventory?archived=1')
  await page.locator('#product-search').fill('Zero barcode')
  assert.equal(await page.locator('.pallet-card').count(),1)
  console.log('Product create, cents, barcode, SKU, v3 restore, pallet relationship, archive and search passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)})
