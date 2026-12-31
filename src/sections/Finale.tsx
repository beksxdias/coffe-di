import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { products } from '../data/products'
import { gsap, useScene } from '../lib/motion'
import { money } from '../lib/pricing'

const pick = (s: string) => products.find((p) => p.slug === s)!
const table = ['blueberry-cheesecake', 'tiramisu', 'croissant', 'new-york-cheesecake', 'cinnabon', 'macarons'].map(pick)

/** Стол, на котором десерты лежат вразнобой и разъезжаются при прокрутке. */
export function DessertTable() {
  const ref = useScene((root) => {
    gsap.utils.toArray<HTMLElement>('.table-item', root).forEach((el, i) => {
      gsap.fromTo(el, { y: 60 + (i % 3) * 50 }, { y: -30 - (i % 3) * 40, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
    })
  })
  return (
    <section className="table" ref={ref} aria-labelledby="table-title">
      <div className="table-title">
        <h2 id="table-title">Чизкейки, выпечка и всё, что едят ложкой</h2>
        <div className="btns">
          <Link to="/catalog?cat=cheesecakes" viewTransition className="btn btn-dark">Чизкейки</Link>
          <Link to="/catalog?cat=desserts" viewTransition className="btn btn-line-dark">Другие десерты</Link>
        </div>
      </div>
      {table.map((p, i) => (
        <Link key={p.slug} to={`/product/${p.slug}`} viewTransition className={`table-item t${i}`}>
          <Photo name={p.slug} alt={p.name} sizes="(max-width: 860px) 46vw, 28vw" />
          <span><b>{p.name}</b> {money(p.price)}</span>
        </Link>
      ))}
    </section>
  )
}

/** Фото витрины растёт до краёв экрана, поверх него — история кофейни. */
export function ShopWindow() {
  const ref = useScene((root) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
    tl.fromTo('.window-photo', { clipPath: 'inset(24% 30% 24% 30% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power1.inOut', duration: 1 }, 0)
      .fromTo('.window-photo .photo', { scale: 1.25 }, { scale: 1, ease: 'none', duration: 1.6 }, 0)
      .fromTo('.window-text', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.95)
  })
  return (
    <section className="window" ref={ref}>
      <div className="window-stage">
        <div className="window-photo"><Photo name="place-tables" alt="Тихий зал кофейни с деревянными столами" ratio="scene" sizes="100vw" /></div>
        <div className="window-text">
          <h2>Место, где не торопят</h2>
          <p>Тёплый свет, деревянные столы и витрина, которую собирают каждое утро заново.</p>
          <Link to="/about" viewTransition className="btn btn-milk">О кофейне</Link>
        </div>
      </div>
    </section>
  )
}

export function BuilderTeaser() {
  const ref = useScene((root) => {
    gsap.fromTo('.teaser-cake', { yPercent: 14, rotate: -5, scale: 0.86 }, { yPercent: -4, rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'center center', scrub: 0.6 } })
  })
  return (
    <section className="teaser" ref={ref}>
      <div className="teaser-text" data-lines>
        <h2><span className="line"><span>Соберите</span></span><span className="line"><span>торт сами</span></span></h2>
        <p>Бисквит, начинка, мусс и оформление. Торт меняется на экране вместе с вашим выбором, а цена считается сразу.</p>
        <Link to="/builder" viewTransition className="btn btn-dark">Открыть конструктор</Link>
      </div>
      <img className="teaser-cake" src={import.meta.env.BASE_URL + 'renders/custom-cake.webp'} alt="Пример торта из конструктора" loading="lazy" width="1100" height="1100" />
    </section>
  )
}
