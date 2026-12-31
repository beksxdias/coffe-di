import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom'
import { useSmoothScroll } from '../lib/motion'
import { useUi } from '../store/shop'
import { CartDrawer } from './CartDrawer'
import { Footer } from './Footer'
import { Header } from './Header'
import { Preloader } from './Preloader'

function Toast() {
  const toast = useUi((s) => s.toast)
  const openCart = useUi((s) => s.openCart)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => useUi.setState({ toast: null }), 2800)
    return () => clearTimeout(t)
  }, [toast])
  return (
    <div className="toast-zone" aria-live="polite">
      {toast && <div className="toast" key={toast.id}><span>{toast.text}</span>{toast.text.includes('в корзине') && <button type="button" onClick={openCart}>Открыть</button>}</div>}
    </div>
  )
}

export function Layout() {
  useSmoothScroll()
  const { pathname } = useLocation()
  const busy = useNavigation().state === 'loading'
  return (
    <>
      <a href="#main" className="skip">Перейти к содержимому</a>
      <Preloader />
      <Header />
      <div className={`route-bar${busy ? ' is-busy' : ''}`} />
      <main id="main" tabIndex={-1}><Outlet /></main>
      {pathname !== '/checkout' && <Footer key={pathname} />}
      <CartDrawer />
      <Toast />
      <ScrollRestoration getKey={(l) => l.pathname + l.search} />
    </>
  )
}
