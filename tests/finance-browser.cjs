const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const context=await browser.newContext(),page=await context.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{if(localStorage.getItem('en.language')===null)localStorage.setItem('en.language','de')})
  await page.goto('http://127.0.0.1:8097/');await page.waitForSelector('h1');await page.waitForTimeout(300)
  const result=await page.evaluate(async()=>{
   const {openStorage}=await import('./js/core/storage.js'),db=await openStorage(()=>{},'ElektroNord')
   const pallet=await db.savePallet({name:'Test pallet',supplier:'Supplier',source:'',orderReference:'',purchaseDate:'2026-06-02',expectedDate:'',actualDate:'',notes:'',status:'received',quantity:10,archivedAt:null,photo:null,purchaseCents:5000,transportCents:200,additionalCents:0})
   const make=name=>db.saveProduct({name,barcode:'',category:'',brand:'',model:'',condition:'new',inspection:'not-tested',location:'',listing:'not-listed',notes:'',quantity:5,priceCents:1250,palletId:pallet.id,archivedAt:null,photos:[],primaryPhoto:0})
   const p=await make('Test item'),q=await make('Second item'),line=(product,quantity,unitCents=1000)=>({productId:product.id,palletId:product.palletId,name:product.name,sku:product.sku,quantity,unitCents,lineCents:quantity*unitCents})
   const sale=await db.saveSale({date:'2026-06-02',lines:[line(p,2),line(q,1)],discountCents:100,shippingCents:200,totalCents:3100,paymentStatus:'unpaid',channel:'direct',customer:'',external:'',notes:''})
   const afterCreate=[await db.get('products',p.id),await db.get('products',q.id)];await db.updateSalePayment(sale.id,'paid');const afterPayment=await db.get('products',p.id);let oversell=false
   try{await db.saveSale({date:'2026-06-02',lines:[line(p,5),line(q,1)],discountCents:0,shippingCents:0,totalCents:6000,paymentStatus:'unpaid',channel:'',customer:'',external:'',notes:''})}catch{oversell=true}
   const afterReject=[await db.get('products',p.id),await db.get('products',q.id)]
   const edited=await db.saveSale({...sale,lines:[line(p,1),line(q,2)],discountCents:0,shippingCents:0,totalCents:3000})
   const afterEdit=[await db.get('products',p.id),await db.get('products',q.id)]
   await db.cancelSale(edited.id);await db.cancelSale(edited.id);const afterCancel=[await db.get('products',p.id),await db.get('products',q.id)]
   const attributedSale=await db.saveSale({date:'2026-06-02',lines:[line(p,2),line(q,1)],discountCents:100,shippingCents:200,totalCents:3100,paymentStatus:'paid',channel:'direct',customer:'',external:'',notes:''})
   await db.saveProduct({...p,name:'Renamed item',quantity:5});const historical=(await db.get('sales',sale.id)).lines[0].name
   const expense=await db.saveExpense({date:'2026-06-02',title:'Receipt test',category:'packaging',amountCents:425,palletId:pallet.id,saleId:edited.id,payee:'',method:'',notes:'',receipts:['data:image/jpeg;base64,/9j/2Q==']})
   const editedExpense=await db.saveExpense({...expense,title:'Edited receipt',amountCents:500});await db.cancelExpense(editedExpense.id);const cancelledExpense=await db.get('expenses',expense.id)
   const expense2=await db.saveExpense({date:'2026-06-02',title:'Pallet cost',category:'transport',amountCents:575,palletId:pallet.id,saleId:attributedSale.id,payee:'',method:'',notes:'',receipts:[]})
   const backup=await db.snapshot();db.validate(backup);let badStockBackup=false;try{const bad={...backup,stores:{...backup.stores,products:backup.stores.products.map(x=>x.id===p.id?{...x,soldQuantity:x.soldQuantity+1}:x)}};db.validate(bad)}catch{badStockBackup=true}
   const legacy3={format:'ElektroNordBackup',version:3,schemaVersion:3,exportedAt:backup.exportedAt,preferences:backup.preferences,stores:Object.fromEntries(['settings','pallets','products'].map(k=>[k,backup.stores[k]])),counts:Object.fromEntries(['settings','pallets','products'].map(k=>[k,backup.counts[k]]))}
   db.validate(legacy3);await db.restore(legacy3);const emptyLegacy=[await db.all('sales'),await db.all('expenses')];await db.restore(backup)
   let deleteBlocked=false;try{await db.delete('products',p.id)}catch{deleteBlocked=true}
   return {productId:p.id,palletId:pallet.id,afterCreate,oversell,afterReject,afterEdit,afterCancel,afterPayment,historical,expense,cancelledExpense,expense2,backup,badStockBackup,emptyLegacy,deleteBlocked}
  })
  assert.deepEqual(result.afterCreate.map(x=>[x.quantity,x.soldQuantity]),[[3,2],[4,1]])
  assert(result.oversell);assert.deepEqual(result.afterReject.map(x=>x.quantity),[3,4])
  assert.deepEqual(result.afterEdit.map(x=>[x.quantity,x.soldQuantity]),[[4,1],[3,2]])
  assert.deepEqual(result.afterCancel.map(x=>[x.quantity,x.soldQuantity]),[[5,0],[5,0]])
  assert.equal(result.afterPayment.quantity,3);assert.equal(result.historical,'Test item')
  assert.equal(result.expense.receipts.length,1);assert(result.cancelledExpense.cancelledAt);assert.equal(result.cancelledExpense.title,'Edited receipt');assert.equal(result.cancelledExpense.amountCents,500);assert.equal(result.backup.version,4)
  assert(result.badStockBackup);assert.deepEqual(result.emptyLegacy,[[],[]]);assert(result.deleteBlocked)
  await page.goto('http://127.0.0.1:8097/#sales');await page.reload();await page.waitForSelector('.finance-overview');const before=await page.evaluate(async()=>{const{openStorage}=await import('./js/core/storage.js'),d=await openStorage(),rows=await d.all('sales');d.close();return rows.length})
  await page.goto('http://127.0.0.1:8097/#sales/new');await page.waitForSelector('#sale-form');await page.locator('[name=productId]').selectOption(result.productId);await page.locator('[data-finance=add-line]').click();await page.locator('#sale-form').evaluate(form=>{form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});await page.waitForURL(/#sales\/[0-9a-f-]+$/);const after=await page.evaluate(async()=>{const{openStorage}=await import('./js/core/storage.js'),d=await openStorage(),rows=await d.all('sales');d.close();return rows.length});assert.equal(after,before+1)
  await page.goto('http://127.0.0.1:8097/#pallets/'+result.palletId);await page.waitForSelector('.pallet-detail');const palletText=await page.locator('.pallet-detail').innerText();assert(palletText.includes('42,50 €'),palletText);assert(palletText.includes('5,75 €'));assert(palletText.includes('52,00 €'))
  await page.goto('http://127.0.0.1:8097/#sales');await page.waitForSelector('.finance-overview');assert.equal(await page.locator('.pallet-card').count(),2)
  await page.goto('http://127.0.0.1:8097/#expenses');await page.reload();await page.waitForSelector('.finance-overview');assert.equal(await page.locator('.pallet-card').count(),3);assert.equal(await page.locator('.status-pill').count(),3);await page.locator('[data-finance=cancelled]').click();await page.waitForFunction(()=>document.querySelector('[data-finance=cancelled]')?.getAttribute('aria-pressed')==='true');assert.equal(await page.locator('.pallet-card').count(),1)
  await context.close();console.log('Finance multi-product transactions, stock safety, history, cancellation, duplicate submit, backup compatibility, receipt persistence and pallet attribution checks passed');assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
