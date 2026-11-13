import { prefersReducedMotion } from './motion.ts'

export type Theme = 'light' | 'dark'

/**
 * Switches light and dark, everywhere on the site (the home page's toggle and every other page's).
 *
 * Where the browser supports view transitions, the whole page changes as one picture: the new theme fades in
 * over the old (styles in src/styles/transitions.css), so gradients, images and text all change together.
 * Fading each element's colours instead left gradients and images snapping while the rest faded. Older browsers
 * fall back to that colour fade; with reduced motion the switch is instant.
 */
export function setTheme(next: Theme) {
  const root = document.documentElement
  const apply = () => {
    root.dataset.theme = next
    try { localStorage.setItem('eigi-theme', next) } catch { /* private mode: the switch still works for this visit */ }
  }
  if (prefersReducedMotion()) return apply()
  if (!('startViewTransition' in document)) {
    root.classList.add('thm-anim')
    apply()
    setTimeout(() => root.classList.remove('thm-anim'), 600)
    return
  }
  root.classList.add('thm-vt')
  const t = document.startViewTransition(apply)
  // a transition the browser skips (another one starting, the tab hidden) rejects these: the theme is still applied
  for (const p of [t.ready, t.updateCallbackDone]) p.catch(() => {})
  t.finished.catch(() => {}).finally(() => root.classList.remove('thm-vt'))
}
