import {icon} from '../components/ui.js'
const paths=['pallets','inventory','sales','expenses']
const actions=['plus','package-plus','shopping-cart','receipt-text']
const finance=['wallet','arrow-up-right','arrow-down-left','scale']
const counts=['layers','package','clipboard-list','circle-check']
export function dashboard({t,fmt}){
  return `<section><h2>${t.quick}</h2><div class="grid actions">
    ${paths.map((path,i)=>`<a class="card" href="#${path}">${icon(actions[i])}${t.actions[i]}</a>`).join('')}
  </div></section>
  <section><h2>${t.finance}</h2><div class="grid metrics">
    ${finance.map((name,i)=>`<div class="card metric color${i}"><div class="label">${icon(name,'tile')}${t.metrics[i]}</div>
      <strong><bdi>${fmt.money(0)}</bdi></strong><div class="baseline"></div></div>`).join('')}
  </div></section>
  <div class="split"><section><h2>${t.stock}</h2><div class="card rows">
    ${counts.map((name,i)=>`<a href="#${paths[[0,1,1,2][i]]}">${icon(name,'tile color'+[0,3,2,1][i])}${t.counts[i]}<strong>${fmt.number(0)}</strong>${icon('chevron-right','forward')}</a>`).join('')}
  </div></section><section><h2>${t.recent}</h2><div class="card empty">${icon('history')}<h3>${t.none}</h3><p>${t.hint}</p></div></section></div>`
}
