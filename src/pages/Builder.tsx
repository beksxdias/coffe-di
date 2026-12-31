import { lazy, Suspense, useState } from 'react'
import { OptionPicker } from '../components/Controls'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { customCake } from '../data/products'
import type { Selection } from '../data/types'
import { defaultSelection, describe, money, unitPrice } from '../lib/pricing'
import { useTitle } from '../lib/useTitle'
import { useShop, useUi } from '../store/shop'
import { hasWebGL } from '../three/quality'

const BuilderCake = lazy(() => import('../three/BuilderCake'))
const start = (): Selection => ({ ...defaultSelection(customCake), mousse: ['coffee'], decor: ['drip', 'berries', 'cream'] })
const Flat = () => <div className="still"><img src={import.meta.env.BASE_URL + 'renders/custom-cake.webp'} alt="Пример торта" /><p>3D-модель не запустилась в этом браузере. Выбор и цена работают как обычно.</p></div>

export default function Builder() {
  useTitle('Собрать торт')
  const [sel, setSel] = useState(start)
  const [exploded, setExploded] = useState(false)
  const add = useShop((s) => s.add)
  const openCart = useUi((s) => s.openCart)
  const price = unitPrice(customCake, sel)
  return (
    <div className="builder">
      <div className="builder-stage">
        {hasWebGL() ? (
          <ErrorBoundary fallback={<Flat />}><Suspense fallback={null}><BuilderCake sel={sel} exploded={exploded} /></Suspense></ErrorBoundary>
        ) : <Flat />}
        <button type="button" className="btn btn-pistachio" onClick={() => setExploded(!exploded)}>{exploded ? 'Собрать обратно' : 'Показать слои'}</button>
      </div>
      <div className="builder-form">
        <h1>Соберите свой торт</h1>
        <OptionPicker product={customCake} sel={sel} onChange={setSel} name="b" />
        <div className="builder-sum">
          <p>{describe(customCake, sel).join(', ')}</p>
          <strong key={price} className="tick">{money(price)}</strong>
          <button type="button" className="btn btn-dark" onClick={() => { add(customCake.slug, sel); openCart() }}>В корзину</button>
        </div>
      </div>
    </div>
  )
}
