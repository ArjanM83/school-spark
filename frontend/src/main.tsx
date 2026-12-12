import '@fontsource-variable/fredoka'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/app.css'
import { startDebug } from './lib/debug'

startDebug() // TEMPORARY, see lib/debug.ts

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
