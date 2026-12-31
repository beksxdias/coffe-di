import '@fontsource-variable/commissioner/full.css'
import './styles/base.css'
import './styles/ui.css'
import './styles/home.css'
import './styles/pages.css'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
