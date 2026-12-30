import {icon,choices} from '../components/ui.js'
import {routes} from '../core/router.js'
export function empty({t,page}){
  const [title,description]=t.empty[page]
  return `<section class="card empty large">${icon(routes[page])}<h2>${title}</h2><p>${description}</p></section>`
}
export function settings(state){
  const {t}=state
  return `<div class="settings">${['language','appearance'].map(key=>`<section class="card"><h2>${t[key]}</h2>${choices(state,key)}</section>`).join('')}
  <section class="card"><h2>${t.backup}</h2><p>${t.privacy}</p><p>${t.saveWarning}</p>
  <p>${t.last}: <bdi id="last-backup">${t.never}</bdi><br>${t.elapsed}: <bdi id="backup-age">${t.unknown}</bdi><br>${t.records}: <bdi id="record-count">${t.unknown}</bdi><br>${t.usage}: <bdi id="storage-usage">${t.unknown}</bdi></p>
  <p id="backup-due" role="status" hidden>${t.due}</p>
  <label for="reminder">${t.reminder}</label> <select class="backup-select" id="reminder"><option value="1">${t.daily}</option><option value="3">${t.three}</option><option value="7">${t.weekly}</option><option value="0">${t.disabled}</option></select>
  <div class="backup-actions"><button data-action="export">${t.export}</button><label>${t.importFile}<input id="backup-file" type="file" accept="application/json,.json" hidden></label><button data-action="persist">${t.persist}</button></div>
  <div id="backup-preview" class="backup-preview" hidden><h3>${t.preview}</h3><p id="preview-details"></p><div class="backup-actions"><button data-action="restore">${t.restore}</button><button data-action="cancel">${t.cancel}</button></div></div><p id="backup-message" class="backup-message" role="status"></p></section>
  <section class="card" id="installation" hidden><h2>${t.installHelp}</h2><p id="ios-help" hidden>${t.ios}</p><div class="backup-actions"><button data-action="install" hidden>${t.install}</button></div></section>
  <section class="card"><h2>${t.about}</h2><bdi dir="ltr">ElektroNord Manager</bdi> · ${t.version} <bdi dir="ltr">0.2.0</bdi><div class="backup-actions"><button data-action="check-updates">${t.checkUpdates}</button></div><p id="backup-message" class="backup-message" role="status"></p>
  <h3>${t.local}</h3><p>${t.notice}</p></section></div>`
}
