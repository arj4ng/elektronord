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
