import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getProduct } from '../data/products'
import type { Selection } from '../data/types'
import { unitPrice } from '../lib/pricing'

export interface CartLine { id: string; slug: string; qty: number; sel: Selection }
interface ShopState {
  lines: CartLine[]
  favorites: string[]
  add: (slug: string, sel: Selection, qty?: number) => void
  setQty: (id: string, qty: number) => void
  setSelection: (id: string, sel: Selection) => void
  remove: (id: string) => void
  clear: () => void
  toggleFavorite: (slug: string) => void
}

const MAX = 20
const lineId = (slug: string, sel: Selection) =>
  slug + '|' + Object.keys(sel).sort().map((k) => `${k}:${[...sel[k]].sort().join('+')}`).join(';')

export const useShop = create<ShopState>()(
  persist(
    (set) => ({
      lines: [],
      favorites: [],
      add: (slug, sel, qty = 1) => set((s) => {
        const id = lineId(slug, sel)
        const hit = s.lines.find((l) => l.id === id)
        return { lines: hit ? s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX, l.qty + qty) } : l)) : [...s.lines, { id, slug, qty, sel }] }
      }),
      setQty: (id, qty) => set((s) => ({ lines: qty < 1 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX, qty) } : l)) })),
      setSelection: (id, sel) => set((s) => {
        const line = s.lines.find((l) => l.id === id)
        if (!line) return s
        const next = lineId(line.slug, sel)
        if (next === id) return s
        // одинаковые конфигурации объединяются
        if (s.lines.some((l) => l.id === next))
          return { lines: s.lines.filter((l) => l.id !== id).map((l) => (l.id === next ? { ...l, qty: Math.min(MAX, l.qty + line.qty) } : l)) }
        return { lines: s.lines.map((l) => (l.id === id ? { ...l, id: next, sel } : l)) }
      }),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
      toggleFavorite: (slug) => set((s) => ({ favorites: s.favorites.includes(slug) ? s.favorites.filter((x) => x !== slug) : [slug, ...s.favorites] })),
    }),
    {
      name: 'coffe-di-shop',
      version: 1,
      // отбрасываем товары, которых больше нет в каталоге
      merge: (saved, cur) => {
        const s = (saved ?? {}) as Partial<ShopState>
        return { ...cur, lines: (s.lines ?? []).filter((l) => getProduct(l.slug)), favorites: (s.favorites ?? []).filter((f) => getProduct(f)) }
      },
    },
  ),
)

export const cartTotal = (lines: CartLine[]) => lines.reduce((n, l) => n + unitPrice(getProduct(l.slug)!, l.sel) * l.qty, 0)
export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.qty, 0)

interface UiState { cartOpen: boolean; toast: { id: number; text: string } | null; ready: boolean; openCart: () => void; closeCart: () => void; say: (t: string) => void; setReady: () => void }
export const useUi = create<UiState>((set) => ({
  cartOpen: false, toast: null, ready: false,
  openCart: () => set({ cartOpen: true, toast: null }),
  closeCart: () => set({ cartOpen: false }),
  say: (text) => set({ toast: { id: Date.now(), text } }),
  setReady: () => set({ ready: true }),
}))
