import { Link } from 'react-router-dom'
import { useTitle } from '../lib/useTitle'

export default function NotFound() {
  useTitle('Страница не найдена')
  return <div className="notice-page"><h1>Эту страницу уже съели</h1><p>Такого адреса нет. Возможно, ссылка устарела.</p><Link to="/catalog" viewTransition className="btn btn-dark">Открыть каталог</Link></div>
}
