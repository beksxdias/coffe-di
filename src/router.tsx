import { createBrowserRouter } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RouteError } from './components/ErrorBoundary'
import Home from './pages/Home'

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    HydrateFallback: () => null,
    children: [
      { index: true, element: <Home /> },
      { path: 'catalog', lazy: page(() => import('./pages/Catalog')) },
      { path: 'product/:slug', lazy: page(() => import('./pages/ProductPage')) },
      { path: 'builder', lazy: page(() => import('./pages/Builder')) },
      { path: 'favorites', lazy: page(() => import('./pages/Favorites')) },
      { path: 'checkout', lazy: page(() => import('./pages/Checkout')) },
      { path: 'about', lazy: page(() => import('./pages/About')) },
      { path: 'contacts', lazy: page(() => import('./pages/Contacts')) },
      { path: '*', lazy: page(() => import('./pages/NotFound')) },
    ],
  },
], { basename: import.meta.env.BASE_URL })
