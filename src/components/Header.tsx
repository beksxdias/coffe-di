import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cartCount, useShop, useUi } from '../store/shop'
import { Close, Heart } from './Icons'

export const nav = [['/', 'Главная'], ['/catalog', 'Каталог'], ['/about', 'О нас'], ['/contacts', 'Контакты']] as const
/** Страницы, где под шапкой тёмный первый экран */
const darkTop = ['/', '/about']
/** Страницы, где шапка пересекает границу фото и фона: там она всегда с подложкой */
const splitTop = /^\/(product|contacts|checkout)/

export function Header() {
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)
  const count = useShop((s) => cartCount(s.lines))
  const favs = useShop((s) => s.favorites.length)
  const openCart = useUi((s) => s.openCart)

  useEffect(() => {
    const on = () => setSolid(scrollY > 40)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('no-scroll', menu)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', esc)
    return () => { removeEventListener('keydown', esc); document.documentElement.classList.remove('no-scroll') }
  }, [menu])

  const light = darkTop.includes(pathname) || menu
  return (
    <header className={`head${(solid || splitTop.test(pathname)) && !menu ? ' is-solid' : ''}${light ? ' is-light' : ''}${menu ? ' is-menu' : ''}`}>
      <Link to="/" viewTransition className="logo" aria-label="COFFE DI, на главную">COFFE DI</Link>
      <nav className="head-nav" aria-label="Основная навигация">
        {nav.map(([to, label]) => <NavLink key={to} to={to} viewTransition end={to === '/'}>{label}</NavLink>)}
      </nav>
      <div className="head-side">
        <Link to="/favorites" viewTransition className="head-fav" aria-label={`Избранное: ${favs}`}><Heart filled={favs > 0} />{favs > 0 && <b>{favs}</b>}</Link>
        <button type="button" className="head-cart" onClick={() => { setMenu(false); openCart() }}>Корзина<b key={count} data-empty={count === 0}>{count}</b></button>
        <button type="button" className="head-burger" aria-expanded={menu} aria-label={menu ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setMenu(!menu)}>
          {menu ? <Close /> : <span className="burger" />}
        </button>
      </div>
      <div className="head-menu" inert={!menu}>
        {[...nav, ['/builder', 'Собрать торт'], ['/favorites', 'Избранное']].map(([to, label], i) => (
          <Link key={to} to={to} viewTransition style={{ '--i': i } as React.CSSProperties}>{label}</Link>
        ))}
      </div>
    </header>
  )
}
