import {onSafetyChange,prepareUpdate,releaseUpdate,isBusy} from './critical.js'

 const INTERVAL=30*60*1000, MIN_CHECK=60*1000
export function startUpdates(onUpdated){
 if(!('serviceWorker' in navigator))return async()=>false
 let registration,checking=false,lastCheck=0,reloading=false,hadController=Boolean(navigator.serviceWorker.controller),pendingReload=false,activationRetry
 const toastKey='en.update.notice'
 try{if(sessionStorage.getItem(toastKey)){sessionStorage.removeItem(toastKey);onUpdated()}}catch{}
 function reloadWhenSafe(){
  if(!pendingReload || isBusy() || reloading)return
  reloading=true;try{sessionStorage.setItem(toastKey,'1')}catch{};location.reload()
 }
 function attemptActivation(){try{if(navigator.serviceWorker.controller && registration?.waiting && !isBusy())registration.waiting.postMessage({type:'CHECK_ACTIVATION'})}catch{}}
 async function check(force=false){
  attemptActivation()
  if(checking || document.visibilityState!=='visible' || (!force && Date.now()-lastCheck<MIN_CHECK))return
  checking=true;lastCheck=Date.now()
  try{
   if(!registration){
    registration=await navigator.serviceWorker.register('./sw.js')
    const watch=()=>{if(registration.installing)registration.installing.addEventListener('statechange',()=>{if(registration.waiting)attemptActivation()})}
    registration.addEventListener('updatefound',watch);watch()
   }
   if(navigator.onLine)await registration.update()
   return true
  }catch{return false}finally{checking=false;attemptActivation()}
 }
 async function manualCheck(){if(isBusy()||document.visibilityState!=='visible')return 'busy';if(!navigator.onLine)return 'failed';const ok=await check(true);return !ok?'failed':registration?.waiting||registration?.installing?'available':'none'}
 navigator.serviceWorker.addEventListener('message',event=>{
  if(event.data?.type==='PREPARE_UPDATE'){
   const port=event.ports[0];if(port)port.postMessage({ready:prepareUpdate()})
  }else if(event.data?.type==='RELEASE_UPDATE')releaseUpdate()
 })
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController){hadController=true;releaseUpdate();return}
  pendingReload=true;releaseUpdate();reloadWhenSafe()
 })
 onSafetyChange(()=>{reloadWhenSafe();if(!isBusy()){attemptActivation();clearTimeout(activationRetry);activationRetry=setTimeout(attemptActivation,2600)}})
 check(true)
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()})
 window.addEventListener('online',()=>check(true))
 window.addEventListener('focus',attemptActivation)
 setInterval(()=>{if(document.visibilityState==='visible')check()},INTERVAL)
 return manualCheck
}
