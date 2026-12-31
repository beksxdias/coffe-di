import type { OptionGroup, Product, Selection } from '../data/types'
import { money, toggleChoice } from '../lib/pricing'
import { useShop, useUi } from '../store/shop'
import { Check, Heart, Minus, Plus } from './Icons'

export function Quantity({ value, onChange, min = 1, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Меньше"><Minus /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 20} aria-label="Больше"><Plus /></button>
    </div>
  )
}

function Group({ group, sel, onChange, name }: { group: OptionGroup; sel: Selection; onChange: (s: Selection) => void; name: string }) {
  const multi = group.type === 'multi'
  return (
    <fieldset className={`opt opt-${group.id}`}>
      <legend>{group.label}</legend>
      <div className="opt-row">
        {group.choices.map((c) => {
          const on = sel[group.id]?.includes(c.id) ?? false
          return (
            <label key={c.id} className={`chip${multi ? ' chip-multi' : ''}`}>
              <input type={multi ? 'checkbox' : 'radio'} name={`${name}-${group.id}`} checked={on} onChange={() => onChange(toggleChoice(sel, group, c.id))} />
              {multi && <span className="chip-box"><Check /></span>}
              <span className="chip-label">{c.label}{c.hint && <small>{c.hint}</small>}</span>
              {c.delta > 0 && <span className="chip-price">+{money(c.delta)}</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function OptionPicker({ product, sel, onChange, name }: { product: Product; sel: Selection; onChange: (s: Selection) => void; name: string }) {
  return <div className="opts">{product.options.map((g) => <Group key={g.id} group={g} sel={sel} onChange={onChange} name={name} />)}</div>
}

export function FavoriteButton({ product, className = '' }: { product: Product; className?: string }) {
  const on = useShop((s) => s.favorites.includes(product.slug))
  const toggle = useShop((s) => s.toggleFavorite)
  const say = useUi((s) => s.say)
  return (
    <button
      type="button" className={`fav ${className}`} aria-pressed={on} aria-label={on ? `Убрать «${product.name}» из избранного` : `Добавить «${product.name}» в избранное`}
      onClick={(e) => { e.preventDefault(); toggle(product.slug); say(on ? 'Убрано из избранного' : 'Добавлено в избранное') }}
    ><Heart filled={on} /></button>
  )
}
