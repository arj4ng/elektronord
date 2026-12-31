const CACHE='elektronord-shell-v0.4.23'
const ASSETS=["./", "index.html", "manifest.webmanifest", "assets/branding/512.png", "assets/branding/mark.svg", "assets/branding/180.png", "assets/branding/192.png", "assets/branding/mask.png", "assets/icons/boxes.svg", "assets/icons/search.svg", "assets/icons/sliders-horizontal.svg", "assets/icons/chevron-down.svg", "assets/icons/LICENSE", "assets/icons/database.svg", "assets/icons/arrow-down-left.svg", "assets/icons/x.svg", "assets/icons/shopping-bag.svg", "assets/icons/chevron-right.svg", "assets/icons/package.svg", "assets/icons/settings.svg", "assets/icons/layers.svg", "assets/icons/wallet.svg", "assets/icons/circle-check.svg", "assets/icons/layout-dashboard.svg", "assets/icons/clipboard-list.svg", "assets/icons/plus.svg", "assets/icons/check.svg", "assets/icons/scale.svg", "assets/icons/arrow-up-right.svg", "assets/icons/sun.svg", "assets/icons/package-plus.svg", "assets/icons/globe.svg", "assets/icons/ellipsis.svg", "assets/icons/shopping-cart.svg", "assets/icons/receipt-text.svg", "assets/icons/history.svg", "assets/icons/monitor.svg", "assets/icons/moon.svg", "assets/icons/calendar-days.svg", "assets/icons/camera.svg", "assets/fonts/inter.woff2", "assets/fonts/inter-LICENSE", "assets/fonts/fa.woff2", "assets/fonts/vazirmatn-LICENSE", "css/layout.css", "css/base.css", "css/fields.css", "css/selection.css", "js/app.js", "js/core/theme.js", "js/core/router.js", "js/core/i18n.js", "js/core/storage.js", "js/core/critical.js", "js/core/updates.js", "js/components/ui.js", "js/components/fields.js", "js/views/other.js", "js/views/dashboard.js", "js/views/pallets.js", "js/views/inventory.js", "js/views/finance.js", "js/domain/pallets.js", "locales/de.json", "locales/fa.json"]
// A failed install must never leave a partial shell eligible for activation.
self.addEventListener('install',event=>event.waitUntil((async()=>{try{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))}catch(error){await caches.delete(CACHE);throw error}})()))
let coordinating=false
function askClient(client){return new Promise(resolve=>{const channel=new MessageChannel(),timeout=setTimeout(()=>{channel.port1.close();resolve(false)},2000);channel.port1.onmessage=event=>{clearTimeout(timeout);channel.port1.close();resolve(event.data?.ready===true)};client.postMessage({type:'PREPARE_UPDATE'},[channel.port2])})}
async function prepareClients(){
 let windows=[];const started=Date.now()
 try{
  windows=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(self.registration.scope))
  const ready=await Promise.all(windows.map(askClient))
  const current=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(self.registration.scope))
  if(Date.now()-started<5000&&ready.every(Boolean)&&current.length===windows.length&&current.every(c=>windows.some(w=>w.id===c.id)))return true
 }catch{}
 for(const client of windows)try{client.postMessage({type:'RELEASE_UPDATE'})}catch{}
 return false
}
self.addEventListener('message',event=>{
 if(event.data?.type!=='CHECK_ACTIVATION'||coordinating)return
 coordinating=true
 event.waitUntil((async()=>{if(await prepareClients())await self.skipWaiting()})().finally(()=>{coordinating=false}))
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(key=>key.startsWith('elektronord-shell-')&&key!==CACHE)
 // The browser can activate naturally after the last controlled tab closes.
 // Wait for uncontrolled or legacy windows too, before claiming or deleting caches.
 if(old.length)while(!await prepareClients())await new Promise(resolve=>setTimeout(resolve,5000))
 for(const key of old)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{if(event.request.method!=='GET' || new URL(event.request.url).origin!==location.origin)return
  // Local development prefers current files; offline still falls back to the installed shell.
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  if(local){event.respondWith(fetch(new Request(event.request,{cache:'no-store'})).catch(()=>caches.open(CACHE).then(cache=>cache.match(event.request,{ignoreSearch:true}))));return}
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request,{ignoreSearch:true})).then(cached=>cached || fetch(event.request)))
})
