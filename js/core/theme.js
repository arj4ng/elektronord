export const themes = {light:'sun',dark:'moon',system:'monitor'}
export let failed = false
export function preference(key,choices,fallback){
  try{
    const value = localStorage.getItem('en.'+key)
    if(Object.hasOwn(choices,value)) return value
  }catch{ failed = true }
  return fallback
}
export function save(key,value){
  try{localStorage.setItem('en.'+key,value)}catch{failed=true}
}
