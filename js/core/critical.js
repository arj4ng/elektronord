// A prepared update freezes interaction only after every critical operation has ended.
let operations=0, dirty=false, frozen=false, timer
const listeners=new Set()
const notify=()=>{for(const listener of listeners)try{listener()}catch{}}
export function setDirty(value){dirty=value;notify()}
export function isBusy(){return dirty || operations>0}
export function onSafetyChange(listener){listeners.add(listener);return()=>listeners.delete(listener)}
export function beginCritical(){
  if(frozen)throw Error('Update in progress')
  operations++;let done=false;notify()
  return ()=>{if(!done){done=true;operations--;notify()}}
}
export async function critical(work){const end=beginCritical();try{return await work()}finally{end()}}
export function prepareUpdate(){
  if(frozen){clearTimeout(timer);timer=setTimeout(releaseUpdate,10000);return true}
  if(isBusy() || !('inert' in document.documentElement))return false
  frozen=true;document.documentElement.inert=true
  timer=setTimeout(releaseUpdate,10000)
  return true
}
export function releaseUpdate(){if(!frozen)return;clearTimeout(timer);frozen=false;document.documentElement.inert=false}
