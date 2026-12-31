import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getProduct } from '../data/products'
import { describe, items, money, unitPrice } from '../lib/pricing'
import { lenis } from '../lib/motion'
import { cartCount, cartTotal, useShop, useUi, type CartLine } from '../store/shop'
import { OptionPicker, Quantity } from './Controls'
import { Close } from './Icons'
import { Photo } from './Photo'

export function CartRow({ line, name }: { line: CartLine; name: string }) {
  const p = getProduct(line.slug)!
  const [edit, setEdit] = useState(false)
  const { setQty, setSelection, remove } = useShop.getState()
  const custom = p.slug === 'custom-cake'
  return (
    <li className="row">
      <Photo name={p.slug} alt="" sizes="96px" />
      <div className="row-main">
        <h3>{custom ? p.name : <Link to={`/product/${p.slug}`} viewTransition>{p.name}</Link>}</h3>
        <p className="row-desc">{describe(p, line.sel).join(', ')}</p>
        <div className="row-links">
          {p.options.length > 0 && <button type="button" className="link" aria-expanded={edit} onClick={() => setEdit(!edit)}>{edit ? 'Готово' : 'Изменить'}</button>}
          <button type="button" className="link" onClick={() => remove(line.id)} aria-label={`Удалить «${p.name}»`}>Удалить</button>
        </div>
      </div>
      <div className="row-side">
        <strong className="price">{money(unitPrice(p, line.sel) * line.qty)}</strong>
        <Quantity value={line.qty} onChange={(n) => setQty(line.id, n)} label={`Количество: ${p.name}`} />
      </div>
      <div className={`fold${edit ? ' is-open' : ''}`} inert={!edit}><div>
        <OptionPicker product={p} sel={line.sel} onChange={(s) => setSelection(line.id, s)} name={name} />
      </div></div>
    </li>
  )
}

export function CartDrawer() {
  const { cartOpen: open, closeCart } = useUi()
  const lines = useShop((s) => s.lines)
  const panel = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => closeCart(), [pathname, closeCart])
  useEffect(() => {
    if (!open) return
    const back = document.activeElement as HTMLElement | null
    panel.current?.focus()
    lenis?.stop()
    document.documentElement.classList.add('no-scroll')
    const key = (e: KeyboardEvent) => e.key === 'Escape' && closeCart()
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); lenis?.start(); document.documentElement.classList.remove('no-scroll'); back?.focus({ preventScroll: true }) }
  }, [open, closeCart])

  return (
    <div className={`drawer${open ? ' is-open' : ''}`} inert={!open}>
      <div className="drawer-shade" onClick={closeCart} />
      <aside ref={panel} className="drawer-panel" role="dialog" aria-modal="true" aria-label="Корзина" tabIndex={-1} data-lenis-prevent>
        <header>
          <h2>Корзина</h2>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="Закрыть корзину"><Close /></button>
        </header>
        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Здесь пока пусто. Начните с того, за чем к нам возвращаются.</p>
            <Link to="/product/strawberry-pistachio-cloud" viewTransition className="drawer-tip">
              <Photo name="strawberry-pistachio-cloud" alt="" sizes="400px" /><span>Strawberry Pistachio Cloud</span>
            </Link>
            <Link to="/catalog" viewTransition className="btn btn-dark">Открыть каталог</Link>
          </div>
        ) : (
          <>
            <ul className="rows">{lines.map((l, i) => <CartRow key={i + l.slug} line={l} name={`cart${i}`} />)}</ul>
            <footer>
              <div className="total"><span>{items(cartCount(lines))}</span><strong>{money(cartTotal(lines))}</strong></div>
              <button type="button" className="btn btn-dark btn-wide" onClick={() => { closeCart(); navigate('/checkout', { viewTransition: true }) }}>Оформить заказ</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
