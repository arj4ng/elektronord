import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {formatting,digits} from '../js/core/i18n.js'
import {current} from '../js/core/router.js'
test('translation structure',()=>{
 const shape=x=>typeof x==='string'?Boolean(x):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,shape(v)]))
 const read=k=>shape(JSON.parse(readFileSync('locales/'+k+'.json')))
 assert.deepEqual(read('de'),read('fa'))
})
test('mixed digits',()=>assert.equal(digits('۱۲3۴۵٦۷۸۹۰'),'1234567890'))
test('Gregorian dates and EUR cents',()=>{
 for(const lang of ['fa-IR','de-DE']){
  const f=formatting(lang)
  assert.match(digits(f.date(new Date(2026,1,1))),/2026/)
  assert.match(digits(f.money(123)),/1.23/)
  assert.match(f.money(0),/€/)
  assert.equal(digits(f.number(42)),'42')
 }
})
test('routes',()=>{
 assert.equal(current('#sales'),'sales')
 assert.equal(current('#constructor'),'dashboard')
 assert.equal(current(''),'dashboard')
})

test('pallet amounts use exact nonnegative cents', async()=>{
 const {parseCents,totalCost}=await import('../js/domain/pallets.js')
 assert.equal(parseCents('۱۲۳,۴۵'),12345)
 assert.equal(parseCents('۰٫۰۰'),0)
 assert.equal(parseCents('۱۲٫۳۴'),1234)
 assert.equal(parseCents('0'),0)
 for(const value of ['-1','1.234','1e3','', '9007199254740991']) assert.throws(()=>parseCents(value))
 assert.equal(totalCost({purchaseCents:100,transportCents:20,additionalCents:3}),123)
 assert.throws(()=>totalCost({purchaseCents:1,transportCents:-1,additionalCents:0}))
})
test('pallet selection searches, filters, sorts and separates archives', async()=>{
 const {selectPallets}=await import('../js/domain/pallets.js')
 const make=(id,number,status,cost,archivedAt=null)=>({id,number,status,createdAt:`2026-01-0${id}T00:00:00Z`,purchaseCents:cost,transportCents:0,additionalCents:0,archivedAt})
 const rows=[make('1','PAL-0001','ordered',100),make('2','PAL-0002','received',300),make('3','PAL-0003','ordered',200,'2026-01-04')]
 assert.deepEqual(selectPallets(rows,{query:'۰۰۰۲'}).map(x=>x.id),['2'])
 assert.deepEqual(selectPallets(rows,{status:'ordered'}).map(x=>x.id),['1'])
 assert.deepEqual(selectPallets(rows,{sort:'lowest'}).map(x=>x.id),['1','2'])
 assert.deepEqual(selectPallets(rows,{archived:true}).map(x=>x.id),['3'])
})
