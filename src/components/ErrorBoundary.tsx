import { Component, type ReactNode } from 'react'
import { useRouteError } from 'react-router-dom'

export class ErrorBoundary extends Component<{ fallback: ReactNode; onError?: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: unknown) { console.error(e); this.props.onError?.() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export function RouteError() {
  console.error(useRouteError())
  return (
    <main className="notice-page">
      <h1>Страница не загрузилась</h1>
      <p>Проверьте соединение и обновите страницу. Корзина и избранное сохранены.</p>
      <button className="btn btn-dark" onClick={() => location.reload()}>Обновить страницу</button>
    </main>
  )
}
