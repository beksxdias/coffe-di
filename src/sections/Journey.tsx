import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { Rotate } from '../components/Icons'
import { cakeLayers, type LayerId } from '../data/layers'
import { getProduct } from '../data/products'
import { gsap, ScrollTrigger, scrollToY } from '../lib/motion'
import { defaultSelection, money, unitPrice } from '../lib/pricing'
import { chapters, journey, useJourney } from '../store/journey'
import { useShop, useUi } from '../store/shop'
import { hasWebGL } from '../three/quality'
import { useDragRotate } from '../three/useDragRotate'

const loadScene = () => import('../three/JourneyScene')
const JourneyScene = lazy(loadScene)
const cake = getProduct('strawberry-pistachio-cloud')!
const whole = unitPrice(cake, { ...defaultSelection(cake), size: ['1'] })
const webgl = hasWebGL()

function Still() {
  useEffect(() => useJourney.setState({ sceneReady: true }), [])
  return <div className="still"><img src={import.meta.env.BASE_URL + 'photos/strawberry-pistachio-cloud.webp'} alt="Торт Strawberry Pistachio Cloud" /><p>3D-модель не запустилась в этом браузере. Включите аппаратное ускорение, чтобы вращать торт.</p></div>
}

export function Journey() {
  const root = useRef<HTMLElement>(null)
  const ready = useUi((s) => s.ready)
  // даём заставке стартовать, затем собираем сцену под ней
  const [mount, setMount] = useState(ready)
  useEffect(() => {
    if (mount) return
    loadScene().catch(() => {})
    const t = setTimeout(() => setMount(true), 600)
    return () => clearTimeout(t)
  }, [mount])
  const surface = useRef<HTMLDivElement>(null)
  const labels = useRef<Record<string, HTMLElement | null>>({})
  const { exploded, layer, chapter, touched } = useJourney()
  const add = useShop((s) => s.add)
  const say = useUi((s) => s.say)
  const spin = useDragRotate(surface, { enabled: () => useJourney.getState().chapter !== 'beans', onFirst: () => useJourney.setState({ touched: true }) })

  useEffect(() => {
    const el = root.current!
    let last = 0
    const n = cakeLayers.length
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: ({ progress: p }) => {
        journey.p = p
        const s = useJourney.getState()
        const [l0, l1] = chapters.layers
        // торт раскрывается и собирается при пересечении границ глав; кнопка работает в любой момент
        if (last < 0.06 && p >= 0.06 && p < l1) useJourney.setState({ exploded: true })
        if (last >= 0.04 && p < 0.04) useJourney.setState({ exploded: false })
        if (last < l1 && p >= l1) useJourney.setState({ exploded: false })
        if (last >= l1 && p < l1 && p > 0.06) useJourney.setState({ exploded: true })
        last = p
        const chapter = p < l0 - 0.02 ? 'hero' : p < l1 + 0.015 ? 'layers' : p < chapters.top[1] ? 'top' : 'beans'
        const k = Math.min(n - 1, Math.max(0, Math.floor(((p - l0) / (l1 - l0)) * n)))
        if (chapter !== s.chapter || k !== s.layer) useJourney.setState({ chapter, layer: k })
      },
    })
    const ctx = gsap.context(() => {
      gsap.to('.hero-type', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: '+=55%', scrub: true } })
    }, el)
    return () => { st.kill(); ctx.revert(); journey.p = 0; useJourney.setState({ exploded: false, chapter: 'hero', layer: 0, hover: null }) }
  }, [])

  const goLayer = useCallback((id: LayerId) => {
    const el = root.current!
    const i = cakeLayers.findIndex((l) => l.id === id)
    const [l0, l1] = chapters.layers
    const p = l0 + ((i + 0.5) / cakeLayers.length) * (l1 - l0)
    scrollToY(el.offsetTop + p * (el.offsetHeight - innerHeight))
  }, [])
  const pick = useCallback((id: LayerId) => {
    const s = useJourney.getState()
    if (s.exploded && (s.chapter === 'hero' || s.chapter === 'layers')) goLayer(id)
  }, [goLayer])

  const active = cakeLayers[layer]
  return (
    <section ref={root} className={`journey ch-${chapter}${exploded ? ' is-exploded' : ''}${ready ? ' is-ready' : ''}`} aria-label="Фирменный торт">
      <div className="stage">
        <h1 className="hero-type" aria-label="Strawberry Pistachio Cloud">
          <span className="hero-small" aria-hidden="true"><i>Strawberry</i> <i>Pistachio</i></span>
          <span className="hero-cloud" aria-hidden="true"><i>Cl</i><i className="hero-o">o</i><i>ud</i></span>
        </h1>

        <div ref={surface} className="surface grab" tabIndex={0} role="img" aria-label="Трёхмерный торт. Вращайте мышью, пальцем или стрелками влево и вправо.">
          {webgl ? (
            <ErrorBoundary fallback={<Still />}>
              <Suspense fallback={null}>{mount && <JourneyScene spin={spin} labels={labels} onPick={pick} />}</Suspense>
            </ErrorBoundary>
          ) : <Still />}
        </div>

        <div className="labels">
          {cakeLayers.map((l) => (
            <button
              key={l.id} type="button" ref={(el) => { labels.current[l.id] = el }} onClick={() => goLayer(l.id)}
              onPointerEnter={() => useJourney.setState({ hover: l.id })} onPointerLeave={() => useJourney.setState({ hover: null })}
            ><span>{l.name}</span></button>
          ))}
        </div>

        <div className="hero-foot" inert={chapter !== 'hero'}>
          <p className="hero-desc">Наш главный торт года. Фисташковый мусс, клубника, хруст катаифи, ванильный бисквит и белый шоколад.</p>
          <div className="hero-buy">
            <span className="price">от {money(cake.price)}</span>
            <button type="button" className="btn btn-milk" onClick={() => { add(cake.slug, defaultSelection(cake)); say(`${cake.name} — в корзине`) }}>В корзину</button>
          </div>
        </div>

        <div className="cake-controls" inert={chapter === 'beans'}>
          <button type="button" className="btn btn-pistachio" onClick={() => useJourney.setState({ exploded: !exploded })}>{exploded ? 'Собрать обратно' : 'Разобрать торт'}</button>
          <span className={`drag-hint${touched ? ' is-done' : ''}`}><Rotate />Потяните, чтобы повернуть</span>
        </div>

        <div className="layer-panel" inert={chapter !== 'layers'} aria-live="polite">
          <div key={active.id} className="layer-text">
            <h2>{active.name}</h2>
            <p>{active.text}</p>
          </div>
          <div className="layer-nav" role="group" aria-label="Слои торта">
            {cakeLayers.map((l, i) => <button key={l.id} type="button" aria-label={l.name} aria-current={i === layer} className={`tone-${l.id}`} onClick={() => goLayer(l.id)} />)}
          </div>
        </div>

        <div className="top-panel" inert={chapter !== 'top'}>
          <h2>Пять слоёв на одной вилке</h2>
          <p>Порция {money(cake.price)}, целый торт на килограмм {money(whole)}.</p>
          <div className="btns">
            <Link to={`/product/${cake.slug}`} viewTransition className="btn btn-milk">Выбрать размер</Link>
            <Link to="/builder" viewTransition className="btn btn-line">Собрать свой торт</Link>
          </div>
        </div>

        <div className="beans-panel" inert={chapter !== 'beans'}><h2>А к торту нужен кофе</h2></div>
      </div>
    </section>
  )
}
