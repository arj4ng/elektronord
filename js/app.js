import {current,routes} from './core/router.js'
import {dictionaries,locales,formatting} from './core/i18n.js'
import {themes,preference,save,failed} from './core/theme.js'
import {openStorage} from './core/storage.js'
import {icon,link,choices,initQuantitySteppers,initFormTextareas} from './components/ui.js'
import {initFields,initShowcaseControls,syncComponentValue} from './components/fields.js'
import {dashboard} from './views/dashboard.js'
import {empty,settings} from './views/other.js'
import {palletView,initPalletEvents,hasUnsaved,clearUnsaved} from './views/pallets.js'
import {critical,beginCritical} from './core/critical.js'
import {startUpdates} from './core/updates.js'
import {inventoryView,initInventoryEvents,inventoryUnsaved,clearInventoryUnsaved} from './views/inventory.js'
import {financeView,initFinanceEvents,financeUnsaved,clearFinanceUnsaved} from './views/finance.js'

initFields()
initQuantitySteppers()
initFormTextareas()
const app=document.querySelector('#app')
const dialog=document.querySelector('dialog')
const copy=await dictionaries()
let manualUpdateCheck=async()=> 'failed'
let lang=preference('language',locales,'fa')
let theme=preference('theme',themes,'system')
let storageError=false
let state, storage, backupPreview, installPrompt, disposeControls=()=>{}
let pallets=[],products=[],sales=[],expenses=[]
async function refreshPallets(){if(storage){pallets=await storage.all('pallets');products=await storage.all('products');sales=await storage.all('sales');expenses=await storage.all('expenses');if(hasUnsaved()||inventoryUnsaved()||financeUnsaved()){state.pallets=pallets;state.products=products;state.sales=sales;state.expenses=expenses;return}render()}}
initPalletEvents({getStorage:()=>storage,getState:()=>state,refresh:refreshPallets})
initInventoryEvents({getStorage:()=>storage,getState:()=>state,refresh:refreshPallets})
initFinanceEvents({getStorage:()=>storage,getState:()=>state,refresh:refreshPallets})
const brand=`<div class="brand" dir="ltr"><img width="34" height="34" src="assets/branding/mark.svg" alt="">ElektroNord</div>`
function render(){
  disposeControls()
  const page=current(),t=copy[lang],fmt=formatting(locales[lang])
  const formPage=(page==='pallets' && (location.hash==='#pallets/new'||/\/edit$/.test(location.hash)))||(page==='inventory'&&(location.hash.includes('/new')||/\/edit$/.test(location.hash)))||(page==='sales'&&(location.hash.includes('/new')||/\/edit$/.test(location.hash)))||(page==='expenses'&&(location.hash.includes('/new')||/\/edit$/.test(location.hash)))
  state={page,t,fmt,lang,theme,pallets,products,sales,expenses,backupReminder:pref('backupReminder','7')}
  const root=document.documentElement
  root.lang=locales[lang]
  root.dir=lang==='fa'?'rtl':'ltr'
  root.dataset.theme=theme
  document.title=t[page]+' · ElektroNord Manager'
  app.innerHTML=`<aside class="${formPage?'form-shell':''}">${brand}<nav class="primary-nav">${Object.keys(routes).map(k=>link(t,k,page)).join('')}</nav>
  <div class="status">${icon('database')}${t.local}${storageError?'':'<span></span>'}</div></aside>
  <main class="${formPage?'form-shell':''}"><header>${brand}<div class="tools">
  <button data-open="language" aria-label="${t.language}" aria-haspopup="dialog">${icon('globe')}<bdi dir="ltr">${lang.toUpperCase()}</bdi>${icon('chevron-down')}</button>
  <button data-open="appearance" aria-label="${t.appearance}" aria-haspopup="dialog">${icon(themes[theme])}</button><a class="header-settings" href="#settings" aria-label="${t.settings}" ${page==='settings'?'aria-current="page"':''}>${icon('settings')}</a></div>
  <div class="title"><h1 tabindex="-1">${t[page]}</h1>${page==='dashboard'?`<div class="date">${icon('calendar-days')}${fmt.date(new Date())}</div>`:''}</div></header>
  ${!navigator.onLine?`<p role="status">${t.offline}</p>`:''}
  ${storageError||failed?`<p role="alert">${t.error}</p>`:''}
  ${page==='pallets'?palletView(state,pallets,location.hash):page==='inventory'?inventoryView(state,products,pallets,location.hash):['sales','expenses'].includes(page)?financeView(state,sales,expenses,products,pallets,location.hash,storage):(page==='dashboard'?dashboard:page==='settings'?settings:empty)({...state,sales,expenses})}</main>`
  disposeControls=initShowcaseControls(app)
  if(page==='settings') refreshSettings()
}
function show(key){
  const {t,page}=state
  dialog.innerHTML=`<div><h2 id="dialogTitle">${t[key]}</h2><button aria-label="${t.close}" data-close>${icon('x')}</button></div>
  ${choices(state,key)}`
  dialog.showModal()
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button,a')
  if(!button){
    if(event.target===dialog) dialog.close()
    return
  }
  if(button.dataset.action){handleAction(button.dataset.action); return}
  const {open,language,appearance}=button.dataset
  if(open) return show(open)
  const modal=dialog.open
  if(modal) dialog.close()
  if(!language&&!appearance) return
  if((hasUnsaved()||inventoryUnsaved()||financeUnsaved()) && !confirm(state.t.pallet.discard))return
  if(hasUnsaved())clearUnsaved();if(inventoryUnsaved())clearInventoryUnsaved();if(financeUnsaved())clearFinanceUnsaved()
  if(language){lang=language;save('language',lang)}
  if(appearance){theme=appearance;save('theme',theme)}
  render()
  const key=language?'language':'appearance'
  app.querySelector(modal?`[data-open="${key}"]`:`[data-${key}][aria-pressed=true]`).focus({preventScroll:true})
})
let previousHash=location.hash
window.addEventListener('hashchange',()=>{
  if(location.hash===previousHash)return
  if(hasUnsaved()||inventoryUnsaved()||financeUnsaved()){if(!confirm(state.t.pallet.discard)){location.hash=previousHash;return}if(hasUnsaved())clearUnsaved();if(inventoryUnsaved())clearInventoryUnsaved();if(financeUnsaved())clearFinanceUnsaved()}
  previousHash=location.hash
  dialog.close()
  render()
  scrollTo(0,0);
  (document.querySelector('.form-intro h1')||document.querySelector('h1')).focus({preventScroll:true})
})
function unavailable(){storageError=true;render()}
render()
critical(()=>openStorage(unavailable)).then(async db=>{storage=db;await refreshPallets()}).catch(unavailable)

function pref(key,fallback){try{return localStorage.getItem('en.'+key)||fallback}catch{return fallback}}
function setPref(key,value){try{localStorage.setItem('en.'+key,value)}catch{}}
async function refreshSettings(){
  const el=id=>document.getElementById(id), t=state.t
  if(!el('reminder'))return
  el('reminder').value=pref('backupReminder','7');syncComponentValue(el('reminder'))
  const last=pref('lastBackup',''), date=new Date(last)
  if(last && Number.isFinite(date.getTime())){
    const days=Math.max(0,Math.floor((Date.now()-date.getTime())/86400000))
    el('last-backup').textContent=new Intl.DateTimeFormat(locales[lang],{dateStyle:'medium',timeStyle:'short'}).format(date)
    el('backup-age').textContent=state.fmt.number(days)+' '+t.days
  }
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)
  const standalone=matchMedia('(display-mode: standalone)').matches || navigator.standalone
  el('installation').hidden=standalone || !(ios || installPrompt)
  el('ios-help').hidden=!ios || standalone
  el('installation').querySelector('[data-action=install]').hidden=!installPrompt || standalone
  if(storage){try{
    const snapshot=await storage.snapshot(), count=Object.entries(snapshot.counts).filter(([key])=>key!=='settings').reduce((n,[,v])=>n+v,0)
    if(!el('record-count'))return
    el('record-count').textContent=state.fmt.number(count)
    const days=Number(pref('backupReminder','7'))
    el('backup-due').hidden=!(count && days && (!last || !Number.isFinite(date.getTime()) || Date.now()-date.getTime()>=days*86400000))
  }catch{}}
  try{const estimate=await navigator.storage?.estimate();if(estimate && el('storage-usage'))el('storage-usage').textContent=new Intl.NumberFormat(locales[lang],{maximumFractionDigits:2}).format(estimate.usage/1048576)+' MiB'}catch{}
}
function message(value,target='backup-message'){const el=document.getElementById(target);if(el)el.textContent=value}
function jsonSafe(value){
  if(value===null || ['string','boolean'].includes(typeof value))return true
  if(typeof value==='number')return Number.isFinite(value)
  if(Array.isArray(value))return value.every(jsonSafe)
  return typeof value==='object' && Object.getPrototypeOf(value)===Object.prototype && Object.values(value).every(jsonSafe)
}
async function handleAction(action){
  const t=state.t
  if(action==='check-updates'){const status=await manualUpdateCheck();message(t[status==='available'?'updateAvailable':status==='none'?'updateNone':status==='busy'?'updateBusy':'updateFailed'],'update-message');return}
  try{return await critical(async()=>{
    if(action==='install'){await installPrompt?.prompt();installPrompt=null;refreshSettings();return}
    if(action==='persist'){message(await navigator.storage?.persist?.()?t.persistYes:t.persistNo);return}
    if(action==='cancel'){backupPreview=null;document.getElementById('backup-preview').hidden=true;return}
    if(!storage)throw Error('Storage unavailable')
    if(action==='export'){
      const data=await storage.snapshot()
      if(!jsonSafe(data))throw Error('Unsupported data type')
      const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}), now=new Date(), pad=n=>String(n).padStart(2,'0')
      const filename=`ElektroNord-Backup-${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.json`
      const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
      setPref('lastBackup',now.toISOString());message(t.exported);refreshSettings()
    }
    if(action==='restore' && backupPreview && confirm(t.confirm)){await storage.restore(backupPreview);backupPreview=null;lang=preference('language',locales,'fa');theme=preference('theme',themes,'system');await refreshPallets();message(state.t.restored);refreshSettings()}
  })}catch(error){message(error.message==='preference-recovery-failed'?t.preferenceRecoveryError:t.backupError)}
}
document.addEventListener('change',async event=>{
  if(event.target.id==='reminder'){setPref('backupReminder',event.target.value);refreshSettings()}
  if(event.target.id==='backup-file'){
    backupPreview=null;document.getElementById('backup-preview').hidden=true
    let end
    try{
      end=beginCritical()
      const file=event.target.files[0]; if(!file)return
      const data=JSON.parse(await file.text());storage.validate(data);backupPreview=data
      document.getElementById('preview-details').textContent=state.t.date+': '+data.exportedAt+' · '+state.t.schema+': '+data.schemaVersion+' · '+Object.entries(data.counts).map(([k,v])=>k+': '+v).join(', ')
      document.getElementById('backup-preview').hidden=false;message('')
    }catch{message(state.t.invalid)}finally{event.target.value='';end?.()}
  }
})
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;if(current()==='settings')refreshSettings()})
window.addEventListener('online',()=>{if(!hasUnsaved()&&!inventoryUnsaved()&&!financeUnsaved())render()});window.addEventListener('offline',()=>{if(!hasUnsaved()&&!inventoryUnsaved()&&!financeUnsaved())render()})
manualUpdateCheck=startUpdates(()=>{const notice=document.createElement('div');notice.className='update-toast';notice.setAttribute('role','status');notice.textContent=state.t.updated;document.body.append(notice);setTimeout(()=>notice.remove(),5000)})
