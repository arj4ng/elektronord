// Migrations are append-only and run in the upgrade transaction.
const migrations = [db => db.createObjectStore('settings', {keyPath:'id'})]
export function openStorage(onUnavailable=()=>{}, name='ElektroNord') {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open(name, migrations.length)
    request.onupgradeneeded = ({oldVersion})=>{
      for (const migrate of migrations.slice(oldVersion)) migrate(request.result, request.transaction)
    }
    request.onerror = ()=>reject(request.error)
    request.onblocked = ()=>reject(new Error('Upgrade blocked'))
    request.onsuccess = ()=>{
      const db = request.result
      db.onversionchange = ()=>{db.close(); onUnavailable()}
      db.onclose = onUnavailable
      function run(store,mode,operation){
        return new Promise((done,fail)=>{
          let tx
          try { tx=db.transaction(store,mode); const result=operation(tx.objectStore(store)); tx.oncomplete=()=>done(result.result); tx.onabort=()=>fail(tx.error || new Error('Transaction aborted')) } catch(error){ fail(error) }
        })
      }
      function snapshot(){
        return new Promise((done,fail)=>{
          const names=[...db.objectStoreNames], tx=db.transaction(names,'readonly'), stores={}
          for(const name of names){const req=tx.objectStore(name).getAll(); req.onsuccess=()=>{stores[name]=req.result}}
          tx.oncomplete=()=>done({format:'ElektroNordBackup',version:1,schemaVersion:db.version,exportedAt:new Date().toISOString(),counts:Object.fromEntries(names.map(n=>[n,stores[n].length])),stores})
          tx.onabort=()=>fail(tx.error || new Error('Snapshot failed'))
        })
      }
      function validate(backup){
        const names=[...db.objectStoreNames]
        if(!backup || backup.format!=='ElektroNordBackup' || backup.version!==1 || backup.schemaVersion!==db.version || !Number.isFinite(Date.parse(backup.exportedAt)) || !backup.stores || !backup.counts || Object.keys(backup.stores).sort().join('\0')!==names.sort().join('\0') || Object.keys(backup.counts).sort().join('\0')!==names.join('\0')) throw new Error('Invalid backup')
        for(const name of names){
          const rows=backup.stores[name]
          if(!Array.isArray(rows) || backup.counts[name]!==rows.length || rows.some(row=>!row || typeof row!=='object' || Array.isArray(row))) throw new Error('Invalid records')
        }
        return backup
      }
      function restore(backup){
        validate(backup)
        return new Promise((done,fail)=>{
          let tx
          try{
            tx=db.transaction([...db.objectStoreNames],'readwrite')
            tx.oncomplete=()=>done()
            tx.onabort=()=>fail(tx.error || new Error('Restore failed'))
            for(const name of db.objectStoreNames){const store=tx.objectStore(name); store.clear(); for(const row of backup.stores[name]) store.add(row)}
          }catch(error){if(tx)tx.abort(); fail(error)}
        })
      }
      resolve({get:(store,id)=>run(store,'readonly',s=>s.get(id)),put:(store,record)=>run(store,'readwrite',s=>s.put({...record,id:record.id ?? crypto.randomUUID()})),snapshot,validate,restore,close:()=>db.close()})
    }
  })
}
