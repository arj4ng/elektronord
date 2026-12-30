import {critical} from './critical.js'
// Migrations are append-only and run in the upgrade transaction.
const migrations = [db => db.createObjectStore('settings', {keyPath:'id'}), db => db.createObjectStore('pallets', {keyPath:'id'}), db => db.createObjectStore('products', {keyPath:'id'})]
const prefKeys=['language','theme','backupReminder','lastBackup']
const prefAllowed={language:['de','fa'],theme:['light','dark','system'],backupReminder:['0','1','3','7']}
function readPreferences(){return Object.fromEntries(prefKeys.map(key=>[key,localStorage.getItem('en.'+key)]))}
function validatePreferences(prefs){
  if(!prefs || typeof prefs!=='object' || Array.isArray(prefs) || Object.keys(prefs).sort().join()!==[...prefKeys].sort().join()) throw Error('Invalid preferences')
  for(const key of prefKeys){const value=prefs[key];if(value!==null && (typeof value!=='string' || (prefAllowed[key]&&!prefAllowed[key].includes(value)) || (key==='lastBackup'&&!Number.isFinite(Date.parse(value)))))throw Error('Invalid preference')}
}
function writePreferences(prefs){for(const key of prefKeys){if(prefs[key]===null)localStorage.removeItem('en.'+key);else localStorage.setItem('en.'+key,prefs[key])}}
function validBusinessDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const date=new Date(value+'T00:00:00Z');return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value}
function validPhoto(photo){
  if(photo===null)return true
  if(typeof photo!=='string' || photo.length>12000000)return false
  const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(photo);if(!match)return false
  try{const bytes=atob(match[2]);return match[1]==='jpeg'?bytes.startsWith('\xff\xd8\xff'):match[1]==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP'}catch{return false}
}
const conditions=['new','like-new','good','acceptable','damaged','defective','unknown'], inspections=['not-tested','functional','partial','nonfunctional','not-applicable'], listings=['not-listed','ready','listed']
function validProduct(p){
 const text=['id','sku','name','barcode','category','brand','model','condition','inspection','location','listing','notes','createdAt','updatedAt']
 if(!p||text.some(k=>typeof p[k]!=='string')||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.id)||!/^PROD-\d{4,}$/.test(p.sku)||!p.name.trim()||!conditions.includes(p.condition)||!inspections.includes(p.inspection)||!listings.includes(p.listing)||!Number.isSafeInteger(p.quantity)||p.quantity<1||!(p.priceCents===null||(Number.isSafeInteger(p.priceCents)&&p.priceCents>=0))||!Number.isFinite(Date.parse(p.createdAt))||!Number.isFinite(Date.parse(p.updatedAt))||!(p.palletId===null||/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.palletId))||!(p.archivedAt===null||(typeof p.archivedAt==='string'&&Number.isFinite(Date.parse(p.archivedAt))))||!Array.isArray(p.photos)||p.photos.length>20||!Number.isInteger(p.primaryPhoto)||p.primaryPhoto<0||p.primaryPhoto>=Math.max(1,p.photos.length)||p.photos.some(photo=>!validPhoto(photo)))return false
 return true
}
function validPallet(p){
  const text=['id','number','name','supplier','source','orderReference','purchaseDate','expectedDate','actualDate','notes','status','createdAt','updatedAt']
  if(!p || text.some(k=>typeof p[k]!=='string') || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.id) || !/^PAL-\d{4,}$/.test(p.number) || !Number.isSafeInteger(Number(p.number.slice(4))) || Number(p.number.slice(4))<1 || !['ordered','received','inspecting','processed','completed'].includes(p.status) || !Number.isSafeInteger(p.revision) || p.revision<1 || !Number.isFinite(Date.parse(p.createdAt)) || !Number.isFinite(Date.parse(p.updatedAt)))return false
  if(!validBusinessDate(p.purchaseDate) || ![p.expectedDate,p.actualDate].every(d=>!d || validBusinessDate(d)))return false
  if(![p.purchaseCents,p.transportCents,p.additionalCents].every(n=>Number.isSafeInteger(n)&&n>=0) || !Number.isSafeInteger(p.purchaseCents+p.transportCents+p.additionalCents))return false
  if(p.quantity!==null && (!Number.isSafeInteger(p.quantity)||p.quantity<0))return false
  if(p.archivedAt!==null && (typeof p.archivedAt!=='string'||!Number.isFinite(Date.parse(p.archivedAt))))return false
  return validPhoto(p.photo)
}
export function openStorage(onUnavailable=()=>{}, name='ElektroNord') {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open(name, migrations.length)
    request.onupgradeneeded = ({oldVersion})=>{for (const migrate of migrations.slice(oldVersion)) migrate(request.result, request.transaction)}
    request.onerror = ()=>reject(request.error)
    request.onblocked = ()=>reject(new Error('Upgrade blocked'))
    request.onsuccess = ()=>{
      const db = request.result
      db.onversionchange = ()=>{db.close(); onUnavailable()}; db.onclose = onUnavailable
      function run(store,mode,operation){return new Promise((done,fail)=>{try {const tx=db.transaction(store,mode), result=operation(tx.objectStore(store));tx.oncomplete=()=>done(result.result);tx.onabort=()=>fail(tx.error || new Error('Transaction aborted'))} catch(error){fail(error)}})}
      function snapshot(){return new Promise((done,fail)=>{
        let preferences;try{preferences=readPreferences();validatePreferences(preferences)}catch(error){fail(error);return}
        const names=[...db.objectStoreNames], tx=db.transaction(names,'readonly'), stores={}
        for(const name of names){const req=tx.objectStore(name).getAll();req.onsuccess=()=>{stores[name]=req.result}}
        tx.oncomplete=()=>done({format:'ElektroNordBackup',version:3,schemaVersion:db.version,exportedAt:new Date().toISOString(),counts:Object.fromEntries(names.map(n=>[n,stores[n].length])),stores,preferences})
        tx.onabort=()=>fail(tx.error || new Error('Snapshot failed'))
      })}
      function validate(backup){
        if(!backup || backup.format!=='ElektroNordBackup' || !Number.isFinite(Date.parse(backup.exportedAt)) || !backup.stores || !backup.counts)throw Error('Invalid backup')
        const legacy=backup.version===1 && backup.schemaVersion===1
        if(!legacy && !(backup.version===2 && backup.schemaVersion===2 && db.version===3 || backup.version===3 && backup.schemaVersion===db.version))throw Error('Invalid version')
        const v2=backup.version===2;const names=legacy?['settings']:v2?['settings','pallets']:[...db.objectStoreNames]
        if(Object.keys(backup.stores).sort().join('\0')!==names.sort().join('\0') || Object.keys(backup.counts).sort().join('\0')!==names.join('\0'))throw Error('Invalid stores')
        for(const name of names){const rows=backup.stores[name];if(!Array.isArray(rows) || backup.counts[name]!==rows.length || rows.some(row=>!row || typeof row!=='object' || Array.isArray(row) || typeof row.id!=='string' || !row.id) || new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Invalid records')}
        if(!legacy){validatePreferences(backup.preferences);if(backup.stores.products&&(!backup.stores.products.every(validProduct)||new Set(backup.stores.products.map(p=>p.sku)).size!==backup.stores.products.length))throw Error('Invalid products');if(backup.stores.products?.some(p=>p.palletId&&!backup.stores.pallets.some(x=>x.id===p.palletId)))throw Error('Invalid product reference');if(!backup.stores.pallets.every(validPallet) || new Set(backup.stores.pallets.map(p=>p.number)).size!==backup.stores.pallets.length)throw Error('Invalid pallets')}
        return backup
      }
      async function restore(backup){
        validate(backup)
        const legacy=backup.version===1, previous=readPreferences()
        if(!legacy){try{writePreferences(backup.preferences)}catch(error){try{writePreferences(previous)}catch{throw Error('preference-recovery-failed')}throw error}}
        try{await new Promise((done,fail)=>{let tx;try{tx=db.transaction([...db.objectStoreNames],'readwrite');tx.oncomplete=done;tx.onabort=()=>fail(tx.error || Error('Restore failed'));for(const name of db.objectStoreNames){const store=tx.objectStore(name);store.clear();for(const row of backup.stores[name]||[])store.add(row)}}catch(error){if(tx)tx.abort();fail(error)}})}catch(error){if(!legacy)try{writePreferences(previous)}catch{throw Error('preference-recovery-failed')}throw error}
      }
      function saveProduct(record){return new Promise((done,fail)=>{let tx;try{tx=db.transaction(['products','settings','pallets'],'readwrite');const store=tx.objectStore('products'),settings=tx.objectStore('settings'),req=store.getAll(),counter=settings.get('productSequence');let saved,rowsReady=false,counterReady=false;const build=()=>{try{const rows=req.result,existing=rows.find(p=>p.id===record.id),now=new Date().toISOString();if(record.id&&!existing)throw Error('Missing product');if(record.palletId){const palletReq=tx.objectStore('pallets').get(record.palletId);palletReq.onsuccess=()=>{if(!palletReq.result)tx.abort()}}const max=rows.reduce((n,p)=>Math.max(n,Number(p.sku.slice(5))),Number(counter.result?.value)||0);if(!existing)settings.put({id:'productSequence',value:max+1});saved={...record,id:existing?.id||crypto.randomUUID(),sku:existing?.sku||`PROD-${String(max+1).padStart(4,'0')}`,createdAt:existing?.createdAt||now,updatedAt:now,revision:(existing?.revision||0)+1};if(!validProduct(saved))throw Error('Invalid product');store.put(saved)}catch{tx.abort()}};req.onsuccess=()=>{rowsReady=true;if(counterReady)build()};counter.onsuccess=()=>{counterReady=true;if(rowsReady)build()};tx.oncomplete=()=>done(saved);tx.onabort=()=>fail(tx.error||Error('Save failed'))}catch(error){if(tx)tx.abort();fail(error)}})}
      function savePallet(record){return new Promise((done,fail)=>{
        let tx;try{tx=db.transaction(['pallets','settings'],'readwrite');const store=tx.objectStore('pallets'),settings=tx.objectStore('settings'),counter=settings.get('palletSequence'),req=store.getAll();let saved
          req.onsuccess=()=>{try{const rows=req.result,existing=rows.find(p=>p.id===record.id),now=new Date().toISOString();if(record.id&&!existing)throw Error('Missing pallet');const max=rows.reduce((n,p)=>Math.max(n,Number(p.number.slice(4))),Number(counter.result?.value)||0);if(!existing)settings.put({id:'palletSequence',value:max+1});saved={...record,id:existing?.id||crypto.randomUUID(),number:existing?.number||`PAL-${String(max+1).padStart(4,'0')}`,createdAt:existing?.createdAt||now,updatedAt:now,revision:(existing?.revision||0)+1};if(!validPallet(saved))throw Error('Invalid pallet');store.put(saved)}catch(error){tx.abort()}}
          tx.oncomplete=()=>done(saved);tx.onabort=()=>fail(tx.error||Error('Save failed'))
        }catch(error){if(tx)tx.abort();fail(error)}
      })}
      resolve({get:(store,id)=>critical(()=>run(store,'readonly',s=>s.get(id))),all:store=>critical(()=>run(store,'readonly',s=>s.getAll())),put:(store,record)=>critical(()=>run(store,'readwrite',s=>s.put({...record,id:record.id ?? crypto.randomUUID()}))),delete:(store,id)=>critical(()=>new Promise((done,fail)=>{const tx=db.transaction(store==='pallets'?['pallets','products']:[store],'readwrite'),s=tx.objectStore(store);if(store==='pallets'){const q=tx.objectStore('products').getAll();q.onsuccess=()=>{if(q.result.some(p=>p.palletId===id)){tx.abort();return} s.delete(id)}}else s.delete(id);tx.oncomplete=()=>done();tx.onabort=()=>fail(Error(store==='pallets'&&tx.objectStoreNames.contains('products')?'Pallet has products':'Delete failed'))})),saveProduct:record=>critical(()=>saveProduct(record)),savePallet:record=>critical(()=>savePallet(record)),snapshot:()=>critical(snapshot),validate,restore:backup=>critical(()=>restore(backup)),close:()=>db.close()})
    }
  })
}
