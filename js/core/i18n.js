export const languages = {de:'Deutsch',fa:'فارسی'}
export const locales = {de:'de-DE',fa:'fa-IR'}
export const digits = value => String(value).replace(/[۰-۹٠-٩]/g,c=>String(c.charCodeAt(0)&15))
export function formatting(locale){
  const number = new Intl.NumberFormat(locale)
  const money = new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'})
  const date = new Intl.DateTimeFormat(locale,{dateStyle:'full',calendar:'gregory'})
  const shortDate = new Intl.DateTimeFormat(locale,{dateStyle:'medium',calendar:'gregory'})
  return {number:n=>number.format(n),money:cents=>money.format(cents/100),date:d=>date.format(d),shortDate:d=>shortDate.format(d)}
}
export async function dictionaries(){
  return Object.fromEntries(await Promise.all(Object.keys(locales).map(async key=>{
    const response = await fetch(`locales/${key}.json`)
    if(!response.ok) throw Error(response.statusText)
    return [key,await response.json()]
  })))
}
