import {dropdown} from '../components/fields.js'
import {icon,choices} from '../components/ui.js'
import {routes} from '../core/router.js'
export function empty({t,page}){
  const [title,description]=t.empty[page]
  return `<section class="card empty large">${icon(routes[page])}<h2>${title}</h2><p>${description}</p></section>`
}
export function settings(state){
  const {t}=state
  const tile=(name,tone)=>icon(name,`tile color${tone}`)
  return `<div class="settings settings-grouped">
  <section class="settings-section"><h2>${t.settingsPersonal}</h2><div class="card settings-card">
    <div class="settings-choice-row"><div class="settings-row-heading">${tile('globe',0)}<strong>${t.language}</strong></div>${choices(state,'language')}</div>
    <div class="settings-choice-row"><div class="settings-row-heading">${tile('sun',1)}<strong>${t.appearance}</strong></div>${choices(state,'appearance')}</div>
  </div></section>
  <section class="settings-section"><h2>${t.settingsData}</h2><div class="card settings-card">
    <div class="settings-row">${tile('database',0)}<div class="settings-copy"><strong>${t.local}</strong><small>${t.settingsLocalShort}</small></div><bdi class="settings-value" id="storage-usage">${t.unknown}</bdi></div>
    <button class="settings-row settings-action" type="button" data-action="persist">${tile('circle-check',1)}<span class="settings-copy"><strong>${t.persist}</strong></span>${icon('chevron-right','forward')}</button>
    <button class="settings-row settings-action" type="button" data-action="export">${tile('arrow-up-right',2)}<span class="settings-copy"><strong>${t.export}</strong><small>${t.settingsExportShort}</small></span>${icon('chevron-right','forward')}</button>
    <label class="settings-row settings-action settings-file">${tile('arrow-down-left',3)}<span class="settings-copy"><strong>${t.importFile}</strong><small>${t.settingsImportShort}</small></span>${icon('chevron-right','forward')}<input id="backup-file" class="settings-file-input" type="file" accept="application/json,.json"></label>
    <div class="settings-row">${tile('calendar-days',0)}${dropdown({id:'settings-reminder',nativeId:'reminder',name:'reminder',label:t.reminder,value:state.backupReminder,items:[{value:'1',label:t.daily},{value:'3',label:t.three},{value:'7',label:t.weekly},{value:'0',label:t.disabled}]})}</div>
    <div class="settings-metadata"><span>${t.last}: <bdi id="last-backup">${t.never}</bdi></span><span>${t.elapsed}: <bdi id="backup-age">${t.unknown}</bdi></span><span>${t.records}: <bdi id="record-count">${t.unknown}</bdi></span></div>
    <p id="backup-due" class="settings-notice" role="status" hidden>${t.due}</p>
    <div id="backup-preview" class="backup-preview settings-notice" hidden><h3>${t.preview}</h3><p id="preview-details"></p><p>${t.confirm}</p><div class="backup-actions"><button data-action="restore">${t.restore}</button><button data-action="cancel">${t.cancel}</button></div></div>
    <p id="backup-message" class="backup-message settings-notice" role="status"></p>
    <details class="settings-info"><summary>${t.settingsInfo}</summary><div><p>${t.privacy}</p><p>${t.saveWarning}</p><p>${t.notice}</p></div></details>
  </div></section>
  <section class="settings-section"><h2>${t.settingsApp}</h2><div class="card settings-card">
    <button class="settings-row settings-action" type="button" data-action="check-updates">${tile('history',0)}<span class="settings-copy"><strong>${t.checkUpdates}</strong></span>${icon('chevron-right','forward')}</button>
    <p id="update-message" class="backup-message settings-notice" role="status"></p>
    <div class="settings-row">${tile('settings',3)}<span class="settings-copy"><strong>${t.version}</strong></span><bdi class="settings-value" dir="ltr">0.4.18</bdi></div>
    <div id="installation" class="settings-install" hidden><div class="settings-row">${tile('arrow-down-left',1)}<span class="settings-copy"><strong>${t.installHelp}</strong><small id="ios-help" hidden>${t.ios}</small></span><button data-action="install" hidden>${t.install}</button></div></div>
  </div></section>
  <footer class="settings-footer" dir="ltr">ElektroNord Manager</footer></div>`
}
