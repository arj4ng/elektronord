import {digits} from '../core/i18n.js'

export const statuses = Object.freeze(['ordered', 'received', 'inspecting', 'processed', 'completed'])

// Parse decimal EUR without floating-point rounding. Both comma and dot are accepted.
export function parseCents(value) {
  const text = digits(value).trim().replace(/[٫,]/g, '.')
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) throw new Error('invalid-money')
  const [whole, fraction = ''] = text.split('.')
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(cents)) throw new Error('invalid-money')
  return cents
}

export function totalCost(pallet) {
  const values = [pallet.purchaseCents, pallet.transportCents, pallet.additionalCents]
  if (values.some(value => !Number.isSafeInteger(value) || value < 0)) throw new Error('invalid-money')
  const total = values.reduce((sum, value) => sum + value, 0)
  if (!Number.isSafeInteger(total)) throw new Error('invalid-money')
  return total
}

export function selectPallets(pallets, {query = '', status = '', archived = false, sort = 'newest'} = {}) {
  const needle = digits(query).trim().toLocaleLowerCase()
  const result = pallets.filter(p => Boolean(p.archivedAt) === archived && (!status || p.status === status) &&
    [p.number, p.name, p.supplier, p.orderReference].some(value => digits(value || '').toLocaleLowerCase().includes(needle)))
  const compare = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    highest: (a, b) => totalCost(b) - totalCost(a),
    lowest: (a, b) => totalCost(a) - totalCost(b)
  }[sort]
  if (!compare) throw new Error('invalid-sort')
  return result.sort((a, b) => compare(a, b) || a.id.localeCompare(b.id))
}
