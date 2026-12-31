import { Link } from 'react-router-dom'
import { categories } from '../data/products'
import { contacts } from '../data/contacts'
import { useScene } from '../lib/motion'
import { nav } from './Header'
import { Photo } from './Photo'

export function Footer() {
  const ref = useScene()
  return (
    <footer className="foot" ref={ref}>
      <div className="foot-photos">
        <Photo name="hands-flour" alt="Руки пекаря в муке" ratio="scene" sizes="40vw" parallax={6} />
        <Photo name="beans-macro" alt="Обжаренные кофейные зёрна крупным планом" ratio="scene" sizes="25vw" parallax={9} />
        <Photo name="place-window" alt="Место у окна в мягком утреннем свете" ratio="scene" sizes="35vw" parallax={6} />
      </div>
      <div className="foot-grid">
        <p className="foot-about">Кофейня-кондитерская, где торт собирают по слоям, а кофе варят под него.</p>
        <nav aria-label="Навигация в подвале">
          <h2>Страницы</h2>
          {nav.map(([to, l]) => <Link key={to} to={to} viewTransition>{l}</Link>)}
          <Link to="/builder" viewTransition>Собрать торт</Link>
          <Link to="/favorites" viewTransition>Избранное</Link>
        </nav>
        <nav aria-label="Категории">
          <h2>Меню</h2>
          {categories.map((c) => <Link key={c.id} to={`/catalog?cat=${c.id}`} viewTransition>{c.name}</Link>)}
        </nav>
        <div>
          <h2>Контакты</h2>
          <p>{contacts.address.value}</p>
          <p>{contacts.phone.value}</p>
          <p>Instagram: {contacts.instagram.value}</p>
          <p>WhatsApp: {contacts.whatsapp.value}</p>
          <p className="foot-note">Все контакты — примеры.</p>
        </div>
      </div>
      <Link to="/" viewTransition className="foot-logo" aria-label="COFFE DI, на главную">COFFE DI</Link>
      <p className="foot-legal">Демонстрационный сайт. Кофейня, цены и заказы вымышлены, оплата не подключена.</p>
    </footer>
  )
}
