import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource-variable/literata'
import './index.css'
import App from './App'
import { registerOffline } from '@/lib/offline'

registerOffline() // quiet: production only, switchable off from /offline

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
