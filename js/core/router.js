export const routes = {dashboard:'layout-dashboard',pallets:'layers',inventory:'package',sales:'shopping-bag',expenses:'receipt-text',settings:'settings'}
export const current = (hash=location.hash)=>Object.hasOwn(routes,hash.slice(1).split(/[/?]/)[0]) ? hash.slice(1).split(/[/?]/)[0] : 'dashboard'
