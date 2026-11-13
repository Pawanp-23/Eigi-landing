import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/global.css'
import { App } from './App.tsx'
import { initAnalytics } from './lib/analytics.ts'

initAnalytics()

// Every page ships pre-rendered (scripts/prerender.mjs), and every page's code is in this bundle, so the app draws
// the same page over it at once. It renders rather than hydrates: hydrating aborts the browser's page-to-page
// view transition (src/styles/transitions.css).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
