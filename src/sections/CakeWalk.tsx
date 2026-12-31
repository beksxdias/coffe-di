import { Link } from 'react-router-dom'
import { Photo } from '../components/Photo'
import { products } from '../data/products'
import { gsap, useScene } from '../lib/motion'
import { money } from '../lib/pricing'

const list = products.filter((p) => p.category === 'cakes' && p.slug !== 'strawberry-pistachio-cloud')

/** Прогулка вдоль витрины: вертикальная прокрутка ведёт ленту вбок. На телефоне — обычный свайп. */
export function CakeWalk() {
  const ref = useScene((root) => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 861px)', () => {
      const track = root.querySelector<HTMLElement>('.walk-track')!
      const dist = () => track.scrollWidth - innerWidth
      const tween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } })
      root.querySelectorAll<HTMLElement>('.walk-item img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.walk-item'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
      })
    })
    return () => mm.revert()
  })
  return (
    <section className="walk" ref={ref} aria-labelledby="walk-title">
      <div className="walk-track">
        <header>
          <h2 id="walk-title">Торты, ради которых режут по второму куску</h2>
          <Link to="/catalog?cat=cakes" viewTransition className="btn btn-dark">Все торты</Link>
        </header>
        {list.map((p) => (
          <Link key={p.slug} to={`/product/${p.slug}`} viewTransition className="walk-item">
            <Photo name={p.slug} alt={p.name} sizes="(max-width: 860px) 70vw, 32vw" />
            <span className="walk-cap"><b>{p.name}</b><span className="price">{money(p.price)}</span></span>
          </Link>
        ))}
      </div>
    </section>
  )
}
