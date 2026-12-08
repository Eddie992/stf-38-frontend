import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/quiet.css'
import App from './App.jsx'

import { legacyPathToHash } from './utils/legacyUrl'

// Old-style links (/tasks) -> hash routes (/#/tasks) before the app mounts.
const redirect = legacyPathToHash(window.location)
if (redirect) {
  window.location.replace(redirect)
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
