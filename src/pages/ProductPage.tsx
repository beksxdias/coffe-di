import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FavoriteButton, OptionPicker, Quantity } from '../components/Controls'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Photo } from '../components/Photo'
import { ProductCard } from '../components/ProductCard'
import { categoryName, getProduct, products } from '../data/products'
import type { CategoryId, Product } from '../data/types'
import { useScene } from '../lib/motion'
import { defaultSelection, money, unitPrice } from '../lib/pricing'
import { useTitle } from '../lib/useTitle'
import { useShop, useUi } from '../store/shop'
import { hasWebGL } from '../three/quality'
import NotFound from './NotFound'

const CakeViewer = lazy(() => import('../three/CakeViewer'))
const mood: Record<CategoryId, [string, string]> = {
  coffee: ['espresso-pour', 'Эспрессо льётся в две стопки'], 'bubble-tea': ['hands-barista', 'Бариста вливает молоко в чашку'],
  cakes: ['hands-sugar', 'Кондитер посыпает торт сахарной пудрой'], cheesecakes: ['table-top', 'Стол с десертами и кофе, вид сверху'], desserts: ['hands-dough', 'Пекарь формует тесто'],
}
/** К десерту советуем кофе, к кофе — десерт */
const pairs: Record<CategoryId, string[]> = {
  coffee: ['croissant', 'tiramisu', 'honey-cake', 'cookies'], 'bubble-tea': ['macarons', 'coconut-cloud', 'cookies', 'oreo-cheesecake'],
  cakes: ['espresso', 'flat-white', 'raf', 'classic-milk-tea'], cheesecakes: ['americano', 'cortado', 'passion-fruit-tea', 'cappuccino'], desserts: ['cappuccino', 'mocha', 'ice-latte', 'eclair'],
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const p = products.find((x) => x.slug === slug)
  return p ? <Details key={slug} p={p} /> : <NotFound />
}

function Details({ p }: { p: Product }) {
  useTitle(p.name)
  const [sel, setSel] = useState(() => defaultSelection(p))
  const [qty, setQty] = useState(1)
  const signature = p.slug === 'strawberry-pistachio-cloud' && hasWebGL()
  const [view, setView] = useState<'photo' | '3d'>('photo')
  const [exploded, setExploded] = useState(false)
  const add = useShop((s) => s.add)
  const openCart = useUi((s) => s.openCart)
  const ref = useScene()
  const total = unitPrice(p, sel) * qty
  const buy = () => { add(p.slug, sel, qty); openCart() }
  const [mName, mAlt] = mood[p.category]

  return (
    <div className="product" ref={ref}>
      <div className="product-top">
        <div className={`product-photo${view === '3d' ? ' is-3d' : ''}`} style={{ viewTransitionName: 'product-photo' }}>
          <Photo name={p.slug} alt={p.name} eager sizes="(max-width: 860px) 100vw, 50vw" />
          {view === '3d' && (
            <ErrorBoundary fallback={<p className="viewer-fail">3D-модель не загрузилась. Вернитесь к фото или обновите страницу.</p>}>
              <Suspense fallback={<p className="viewer-fail">Готовим 3D-модель</p>}><CakeViewer exploded={exploded} label="Трёхмерный торт. Вращайте мышью, пальцем или стрелками." /></Suspense>
            </ErrorBoundary>
          )}
          {signature && (
            <div className="product-view">
              {view === '3d' && <button type="button" className="btn btn-pistachio" onClick={() => setExploded(!exploded)}>{exploded ? 'Собрать обратно' : 'Разобрать торт'}</button>}
              <button type="button" className="btn btn-milk" onClick={() => setView(view === '3d' ? 'photo' : '3d')}>{view === '3d' ? 'Вернуть фото' : 'Покрутить в 3D'}</button>
            </div>
          )}
        </div>
        <div className="product-info">
          <Link to={`/catalog?cat=${p.category}`} viewTransition className="link">{categoryName(p.category)}</Link>
          <h1>{p.name}</h1>
          <p className="lead">{p.short}</p>
          <OptionPicker product={p} sel={sel} onChange={setSel} name="p" />
          <div className="buybar">
            <Quantity value={qty} onChange={setQty} label="Количество" />
            <button type="button" className="btn btn-dark btn-wide" onClick={buy}>В корзину, <span key={total} className="tick">{money(total)}</span></button>
            <FavoriteButton product={p} />
          </div>
        </div>
      </div>

      <section className="product-story">
        <p className="story-text">{p.story}</p>
        <dl>
          {p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div><dt>Состав</dt><dd>{p.composition}</dd></div>
        </dl>
      </section>
      <div className="wide-photo" data-open><Photo name={mName} alt={mAlt} ratio="scene" sizes="100vw" parallax={8} /></div>

      <section className="pairs">
        <h2>Хорошо вместе</h2>
        <div className="grid grid-4">{pairs[p.category].map((s) => getProduct(s)!).filter((x) => x.slug !== p.slug).slice(0, 4).map((x) => <ProductCard key={x.slug} product={x} />)}</div>
      </section>
    </div>
  )
}
