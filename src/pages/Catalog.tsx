import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from '../components/Icons'
import { ProductCard } from '../components/ProductCard'
import { categories, products } from '../data/products'
import type { CategoryId } from '../data/types'
import { items } from '../lib/pricing'
import { useTitle } from '../lib/useTitle'

type Tab = CategoryId | 'all'

export default function Catalog() {
  useTitle('Каталог')
  const [params, setParams] = useSearchParams()
  const raw = params.get('cat')
  const cat: Tab = categories.some((c) => c.id === raw) ? (raw as CategoryId) : 'all'
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()

  const groups = useMemo(() => categories
    .filter((c) => cat === 'all' || c.id === cat)
    .map((c) => ({ ...c, list: products.filter((p) => p.category === c.id && (!query || `${p.name} ${p.short} ${p.composition} ${p.options.filter((o) => o.id === 'taste').flatMap((o) => o.choices.map((c) => c.label)).join(' ')}`.toLowerCase().includes(query))) }))
    .filter((g) => g.list.length), [cat, query])
  const total = groups.reduce((n, g) => n + g.list.length, 0)
  const go = (id: Tab) => setParams(id === 'all' ? {} : { cat: id }, { viewTransition: true, preventScrollReset: true, replace: true })

  return (
    <div className="catalog">
      <header className="catalog-head">
        <h1>Каталог</h1>
        <label className="search"><Search /><span className="sr">Поиск по каталогу</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Фисташка, эспрессо, малина" /></label>
      </header>
      <div className="tabs" role="group" aria-label="Категории">
        {[{ id: 'all' as Tab, name: 'Все товары' }, ...categories].map((c) => <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => go(c.id)}>{c.name}</button>)}
      </div>
      <p className="sr" aria-live="polite">Показано: {items(total)}</p>
      {groups.map((g, gi) => (
        <section key={g.id} className={`shelf shelf-${g.id}`} aria-labelledby={`s-${g.id}`}>
          <div className="shelf-head"><h2 id={`s-${g.id}`}>{g.name}</h2><p>{g.note}</p></div>
          <div className="grid">
            {g.list.map((p, i) => <ProductCard key={p.slug} product={p} feature={i === 0 && !query} eager={gi === 0 && i < 3} />)}
          </div>
        </section>
      ))}
      {!total && (
        <div className="empty"><h2>По запросу «{q}» ничего нет</h2><p>Попробуйте вкус или ингредиент, например «карамель».</p>
          <button type="button" className="btn btn-dark" onClick={() => { setQ(''); go('all') }}>Показать все товары</button></div>
      )}
    </div>
  )
}
