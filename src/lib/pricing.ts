import type { OptionGroup, Product, Selection } from '../data/types'

export const defaultSelection = (p: Product): Selection =>
  Object.fromEntries(p.options.map((g) => [g.id, g.type === 'single' ? [g.initial ?? g.choices[0].id] : []]))

export const unitPrice = (p: Product, sel: Selection) =>
  p.options.reduce((sum, g) => sum + g.choices.filter((c) => sel[g.id]?.includes(c.id)).reduce((s, c) => s + c.delta, 0), p.price)

export function toggleChoice(sel: Selection, g: OptionGroup, id: string): Selection {
  if (g.type === 'single') return { ...sel, [g.id]: [id] }
  const cur = sel[g.id] ?? []
  return { ...sel, [g.id]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] }
}

export const describe = (p: Product, sel: Selection) =>
  p.options.flatMap((g) => g.choices.filter((c) => sel[g.id]?.includes(c.id)).map((c) => (g.id === 'ice' ? `лёд: ${c.label.toLowerCase()}` : g.id === 'sugar' ? `сладость: ${c.label.toLowerCase()}` : c.hint && g.id === 'size' ? `${c.label}, ${c.hint}` : c.label)))

const nf = new Intl.NumberFormat('ru-RU')
export const money = (n: number) => `${nf.format(n)}\u00a0₸`

export function plural(n: number, one: string, few: string, many: string) {
  const a = n % 10, b = n % 100
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many
}
export const items = (n: number) => `${n} ${plural(n, 'товар', 'товара', 'товаров')}`
