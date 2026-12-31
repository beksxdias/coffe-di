import { Link, useViewTransitionState } from 'react-router-dom'
import type { Product } from '../data/types'
import { defaultSelection, money } from '../lib/pricing'
import { useShop, useUi } from '../store/shop'
import { FavoriteButton } from './Controls'
import { Plus } from './Icons'
import { Photo } from './Photo'

const sizedCategories = ['cakes', 'cheesecakes']

export function ProductCard({ product: p, feature = false, eager = false }: { product: Product; feature?: boolean; eager?: boolean }) {
  const to = `/product/${p.slug}`
  const morph = useViewTransitionState(to)
  const add = useShop((s) => s.add)
  const say = useUi((s) => s.say)
  return (
    <article className={`card${feature ? ' card-feature' : ''}`}>
      <div className="card-photo" style={morph ? { viewTransitionName: 'product-photo' } : undefined}>
        <Link to={to} viewTransition tabIndex={-1} aria-hidden="true">
          <Photo name={p.slug} alt="" eager={eager} sizes={feature ? '(max-width: 760px) 92vw, 46vw' : '(max-width: 760px) 46vw, 23vw'} />
        </Link>
        <FavoriteButton product={p} />
      </div>
      <div className="card-text">
        <h3><Link to={to} viewTransition>{p.name}</Link></h3>
        <p>{p.short}</p>
      </div>
      <div className="card-buy">
        <span className="price">{money(p.price)}{sizedCategories.includes(p.category) && <small>порция</small>}</span>
        <button type="button" className="btn-add" onClick={() => { add(p.slug, defaultSelection(p)); say(`${p.name} — в корзине`) }} aria-label={`Добавить «${p.name}» в корзину`}>
          <Plus /><span>В корзину</span>
        </button>
      </div>
    </article>
  )
}
