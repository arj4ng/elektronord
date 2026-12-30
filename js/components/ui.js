import {languages} from '../core/i18n.js'
import {themes} from '../core/theme.js'
import {routes} from '../core/router.js'
export const icon = (name,cls='')=>`<i aria-hidden="true" class="${cls}" style="--image:url('../assets/icons/${name}.svg')"></i>`
export const link = (t,key,active)=>`<a href="#${key}" ${key===active?'aria-current="page"':''}>${icon(routes[key])}${t[key]}</a>`
export function choices({t,lang,theme},key){
  const language = key==='language'
  return `<div class="choices" role="group" aria-label="${t[key]}">${Object.keys(language?languages:themes).map(v=>
    `<button data-${key}="${v}" aria-pressed="${v===(language?lang:theme)}">${language?`<bdi lang="${v}">${languages[v]}</bdi>`:icon(themes[v])+t[v]}</button>`
  ).join('')}</div>`
}
