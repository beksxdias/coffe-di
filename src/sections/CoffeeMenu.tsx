import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { Plus } from '../components/Icons'
import { products } from '../data/products'
import { defaultSelection, money } from '../lib/pricing'
import { useShop, useUi } from '../store/shop'

const list = products.filter((p) => p.category === 'coffee')

/** Меню на стене: строка под курсором (или в центре экрана телефона) меняет фотографию. */
export function CoffeeMenu() {
  const [on, setOn] = useState(0)
  const [seen, setSeen] = useState<number[]>([0])
  const ul = useRef<HTMLUListElement>(null)
  const add = useShop((s) => s.add)
  const say = useUi((s) => s.say)
  const show = (i: number) => { setOn(i); setSeen((s) => (s.includes(i) ? s : [...s, i])) }

  useEffect(() => {
    if (!matchMedia('(hover: none), (max-width: 860px)').matches) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(Number((e.target as HTMLElement).dataset.i))), { rootMargin: '-62% 0px -34% 0px' })
    ul.current!.querySelectorAll('li').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])

  return (
    <section className="menu" aria-labelledby="menu-title">
      <div className="menu-photo">
        {list.map((p, i) => seen.includes(i) && <div key={p.slug} className={i === on ? 'is-on' : ''} aria-hidden={i !== on}><Photo name={p.slug} alt={p.name} sizes="(max-width: 860px) 100vw, 42vw" /></div>)}
      </div>
      <div className="menu-list">
        <h2 id="menu-title" className="sr">Кофе</h2>
        <ul ref={ul}>
          {list.map((p, i) => (
            <li key={p.slug} data-i={i} className={i === on ? 'is-on' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && show(i)} onFocus={() => show(i)}>
              <Link to={`/product/${p.slug}`} viewTransition><span>{p.name}</span><small>{p.short}</small></Link>
              <span className="price">{money(p.price)}</span>
              <button type="button" className="icon-btn" aria-label={`Добавить «${p.name}» в корзину`} onClick={() => { add(p.slug, defaultSelection(p)); say(`${p.name} — в корзине`) }}><Plus /></button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
