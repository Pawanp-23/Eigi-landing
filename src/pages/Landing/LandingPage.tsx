import { useEffect, useMemo } from 'react'
import { track, type EventName } from '../../lib/analytics.ts'
import './landing.css'
import { landingHtml } from './landingHtml.ts'

declare global {
  interface Window { __eigiTrack?: (name: EventName, params?: Record<string, string | number>) => void }
}

// The page's scripts run once per page load: they wire up the markup they find and keep running with it.
let started = false

/**
 * The home page. Its sections are the Halo Pro v3 design (markup in ./markup, styles in landing.css); the motion
 * and interactions (./runtime) start once the markup is in the page. Analytics events from those scripts go
 * through the site's own track().
 */
export function LandingPage() {
  const html = useMemo(() => landingHtml(), [])
  useEffect(() => {
    window.__eigiTrack = (name, params = {}) => track(name, params)
    if (!started) {
      started = true
      void import('./runtime/index.ts').then(m => m.startLanding())
    }
    return () => {
      // The scripts hold on to this page's elements. Leaving the page for another route (the browser's back button,
      // say) loads that route fresh, so nothing keeps running against markup that is gone.
      if (location.pathname !== '/') location.reload()
    }
  }, [])
  return <div className="lp" dangerouslySetInnerHTML={{ __html: html }} />
}
