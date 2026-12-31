export type CategoryId = 'coffee' | 'bubble-tea' | 'cakes' | 'cheesecakes' | 'desserts'

export interface Choice { id: string; label: string; hint?: string; delta: number }
export interface OptionGroup {
  id: string
  label: string
  type: 'single' | 'multi'
  choices: Choice[]
  /** Для single: вариант по умолчанию (иначе первый) */
  initial?: string
}
export type Selection = Record<string, string[]>

export interface Product {
  slug: string
  name: string
  category: CategoryId
  /** Цена при выборе по умолчанию, ₸ */
  price: number
  short: string
  story: string
  composition: string
  facts: [string, string][]
  options: OptionGroup[]
}
