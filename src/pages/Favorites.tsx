import { Link } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { getProduct } from '../data/products'
import { useTitle } from '../lib/useTitle'
import { useShop } from '../store/shop'

export default function Favorites() {
  useTitle('Избранное')
  const list = useShop((s) => s.favorites).map((f) => getProduct(f)!)
  return (
    <div className="catalog">
      <header className="catalog-head"><h1>Избранное</h1></header>
      {list.length ? <div className="grid grid-4 fav-grid">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div> : (
        <div className="empty"><h2>Вы ещё ничего не отметили</h2><p>Нажмите на сердце у товара, и он появится здесь.</p><Link to="/catalog" viewTransition className="btn btn-dark">Открыть каталог</Link></div>
      )}
    </div>
  )
}
