import {digits} from '../core/i18n.js'
import {languages} from '../core/i18n.js'
import {themes} from '../core/theme.js'
import {routes} from '../core/router.js'
export const icon = (name,cls='')=>`<i aria-hidden="true" class="${cls}" style="--image:url('../assets/icons/${name}.svg')"></i>`
export const link = (t,key,active)=>`<a href="#${key}" aria-label="${t[key]}" ${key===active?'aria-current="page"':''}>${icon(routes[key])}<span class="nav-label-full">${t[key]}</span><span class="nav-label-short">${t.nav?.[key]||t[key]}</span></a>`
export function choices({t,lang,theme},key){
  const language = key==='language'
  return `<div class="choices" role="group" aria-label="${t[key]}">${Object.keys(language?languages:themes).map(v=>
    `<button data-${key}="${v}" aria-pressed="${v===(language?lang:theme)}">${language?`<bdi lang="${v}">${languages[v]}</bdi>`:icon(themes[v])+t[v]}</button>`
  ).join('')}</div>`
}

// Quantity controls keep text input so localized digits remain editable.
export function quantityStepper({label,value='',min=0,max=Number.MAX_SAFE_INTEGER,step=1,decrease,increase,required=false}){
 const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 return `<label><span>${escape(label)}${required?' <span aria-hidden="true">*</span>':''}</span><span class="quantity-stepper" data-min="${min}" data-max="${max}" data-step="${step}"><button type="button" data-stepper="-1" aria-label="${escape(decrease)}" ${String(value).trim()!==''&&Number(digits(String(value)))<=min?'disabled':''}>−</button><input name="quantity" value="${escape(value)}" inputmode="numeric" ${required?'required':''}><button type="button" data-stepper="1" aria-label="${escape(increase)}" ${String(value).trim()!==''&&Number(digits(String(value)))>=max?'disabled':''}>+</button></span></label>`
}
export function initQuantitySteppers(){
 const update=control=>{const input=control.querySelector('input'),raw=digits(input.value).trim(),n=Number(raw),valid=raw!==''&&/^\d+$/.test(raw)&&Number.isSafeInteger(n);control.querySelector('[data-stepper="-1"]').disabled=valid&&n<=Number(control.dataset.min);control.querySelector('[data-stepper="1"]').disabled=valid&&n>=Number(control.dataset.max)}
 document.addEventListener('input',e=>{const control=e.target.closest('.quantity-stepper');if(control)update(control)})
 document.addEventListener('click',e=>{const button=e.target.closest('[data-stepper]');if(!button)return;const control=button.closest('.quantity-stepper'),input=control.querySelector('input'),raw=digits(input.value).trim(),min=Number(control.dataset.min),max=Number(control.dataset.max),step=Number(control.dataset.step);let n=/^\d+$/.test(raw)?Number(raw):min;if(!Number.isSafeInteger(n))n=min;input.value=String(Math.min(max,Math.max(min,n+Number(button.dataset.stepper)*step)));input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));update(control)})
 document.addEventListener('focusin',e=>{const control=e.target.closest('.quantity-stepper');if(control)update(control)})
}
export async function compressPhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('format')
 const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});try{const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.82)}finally{bitmap.close()}
}

// One compact collection empty state for all operational modules.
export function collectionEmpty({iconName,title,description='',href='',action='',resetAttribute=''}){
 return `<div class="pallet-empty">${icon(iconName)}<h3>${title}</h3>${description?`<p>${description}</p>`:''}${href?`<a class="primary" href="${href}">${icon('plus')}${action}</a>`:resetAttribute?`<button type="button" ${resetAttribute}>${action}</button>`:''}</div>`
}

// Resize notes as content changes, without touching saved values or user input.
export function initFormTextareas(){
 const resize=field=>{if(!field.matches('.pallet-form textarea'))return;field.style.height='auto';field.style.height=`${field.scrollHeight}px`}
 document.addEventListener('input',e=>{if(e.target instanceof HTMLTextAreaElement)resize(e.target)})
 document.addEventListener('focusin',e=>{if(e.target instanceof HTMLTextAreaElement)resize(e.target)})
}
