import { useEffect, useMemo } from 'react'
import { track, type EventName } from '../../lib/analytics.ts'
import './landing.css'
import { landingHtml } from './landingHtml.ts'
import { Rail } from './Rail.tsx'
// after rail.css (imported by Rail), so the phone layout wins below 900px
import './phone.css'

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
    // which sections people actually reach: one section_view per section per visit, once it reaches the upper half
    // of the screen (a share-of-section threshold would never fire for sections taller than the screen)
    const seen = new Set<string>()
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const e of entries) {
        const id = (e.target as HTMLElement).id
        if (e.isIntersecting && !seen.has(id)) { seen.add(id); track('section_view', { section: id }); io?.unobserve(e.target) }
      }
    }, { rootMargin: '0px 0px -50% 0px' }) : null
    document.querySelectorAll('main#top > section[id]').forEach(s => io?.observe(s))
    // the AI-native film plays, muted, while it is on screen; with reduced motion it waits for its play button
    const film = document.querySelector<HTMLVideoElement>('video[data-film]')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fo = film && !still && 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => {
      if (e.isIntersecting) void film.play().catch(() => {}); else film.pause()
    }, { threshold: 0.5 }) : null
    if (film) fo?.observe(film)
    // phones: the bottom action bar waits until the hero's own buttons have scrolled away (see phone.css)
    const acts = document.querySelector('#hero .acts')
    const root = document.documentElement
    const ho = acts && 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => {
      root.dataset.heroCta = e.isIntersecting || e.boundingClientRect.top > 0 ? 'in' : 'out'
    }) : null
    if (acts) { root.dataset.heroCta = 'in'; ho?.observe(acts) }
    if (!started) {
      started = true
      void import('./runtime/index.ts').then(m => m.startLanding())
    }
    return () => {
      io?.disconnect()
      fo?.disconnect()
      ho?.disconnect()
      delete root.dataset.heroCta
      // The scripts hold on to this page's elements. Leaving the page for another route (the browser's back button,
      // say) loads that route fresh, so nothing keeps running against markup that is gone.
      if (location.pathname !== '/') location.reload()
    }
  }, [])
  return (
    <div className="frame">
      <Rail current="/" />
      <div className="frame-main lp" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}
