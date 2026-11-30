import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Install-to-home-screen and offline play (production only, so dev reloads stay fresh)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const register = () =>
    navigator.serviceWorker.register('/sw.js').then(async () => {
      const reg = await navigator.serviceWorker.ready
      const send = () =>
        reg.active?.postMessage({ cache: performance.getEntriesByType('resource').map((r) => r.name) })
      send()
      setTimeout(send, 8000) // again once the 3D stall has loaded
    }).catch(() => {}) // no offline mode (private browsing, some in-app browsers): the game still works online
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}
