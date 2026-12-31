import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Quantity } from '../components/Controls'
import { Photo } from '../components/Photo'
import { getProduct } from '../data/products'
import { defaultSelection, money, toggleChoice, unitPrice } from '../lib/pricing'
import { useShop, useUi } from '../store/shop'

const slugs = ['classic-milk-tea', 'matcha-bubble-tea', 'brown-sugar-bubble-tea', 'strawberry-milk-tea', 'mango-bubble-tea', 'taro-milk-tea']

/** Быстрый заказ bubble tea: выбрать напиток, размер и топпинг, не уходя с главной. */
export function BubbleBar() {
  const [slug, setSlug] = useState(slugs[0])
  const p = getProduct(slug)!
  const [sel, setSel] = useState(() => defaultSelection(p))
  const [qty, setQty] = useState(1)
  const add = useShop((s) => s.add)
  const say = useUi((s) => s.say)
  const size = p.options.find((o) => o.id === 'size')!
  const tops = p.options.find((o) => o.id === 'toppings')!
  const choose = (s: string) => {
    const next = getProduct(s)!
    setSlug(s)
    setSel({ ...defaultSelection(next), size: sel.size, toppings: sel.toppings })
  }
  return (
    <section className="bubble" aria-labelledby="bubble-title">
      <div className="bubble-strips">
        {slugs.map((s) => {
          const x = getProduct(s)!
          return (
            <button key={s} type="button" className={s === slug ? 'is-on' : ''} aria-pressed={s === slug} onClick={() => choose(s)}>
              <Photo name={s} alt="" sizes="(max-width: 860px) 60vw, 30vw" /><span>{x.name}</span>
            </button>
          )
        })}
      </div>
      <div className="bubble-order">
        <h2 id="bubble-title">Bubble tea по вашим правилам</h2>
        <p key={slug} className="swap">{p.short}</p>
        <div className="cups" role="group" aria-label="Размер">
          {size.choices.map((c) => (
            <button key={c.id} type="button" aria-pressed={sel.size[0] === c.id} className={`cup cup-${c.id}`} onClick={() => setSel(toggleChoice(sel, size, c.id))}><i /><b>{c.label}</b><small>{c.hint}</small></button>
          ))}
        </div>
        <div className="bubble-tops" role="group" aria-label="Топпинги">
          {tops.choices.map((c) => <button key={c.id} type="button" aria-pressed={sel.toppings.includes(c.id)} onClick={() => setSel(toggleChoice(sel, tops, c.id))}>{c.label}<small>+{money(c.delta)}</small></button>)}
        </div>
        <div className="bubble-sum">
          <Quantity value={qty} onChange={setQty} label="Количество" />
          <button type="button" className="btn btn-dark" onClick={() => { add(slug, sel, qty); say(`${p.name} — в корзине`); setQty(1) }}>В корзину, {money(unitPrice(p, sel) * qty)}</button>
        </div>
        <Link to={`/product/${slug}`} viewTransition className="link">Настроить сладость и лёд</Link>
      </div>
    </section>
  )
}
