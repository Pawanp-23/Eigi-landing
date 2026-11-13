import { useEffect } from 'react'
import { track } from '../../lib/analytics.ts'
import { chromeHtml } from './landingHtml.ts'

/** Footer links roll on hover: each label gets a copy of itself underneath that slides up (as on the home page). */
function rollFooterLinks() {
  document.querySelectorAll('footer.fx .fx-c a, footer.fx .fx-up').forEach(a => {
    const n = a.firstChild
    if (!n || n.nodeType !== Node.TEXT_NODE || !n.nodeValue?.trim()) return
    const roll = document.createElement('span'), x = document.createElement('span')
    roll.className = 'fx-roll'
    x.textContent = n.nodeValue.trimEnd()
    const y = x.cloneNode(true) as HTMLElement
    y.setAttribute('aria-hidden', 'true')
    roll.append(x, y)
    a.replaceChild(roll, n)
    if (/\s$/.test(n.nodeValue)) roll.after(' ')
  })
}

/**
 * The home page's ticker, nav and menu, for the site's other pages, and what they do there (the home page's own
 * scripts do this on the home page): the menu opens and closes, the nav slims down on the way down and comes back
 * on the way up, the progress line follows the page, the theme switch flips light and dark and remembers it, and
 * footer links roll on hover.
 */
export function SiteHeader({ current }: { current?: string }) {
  useEffect(() => {
    const nav = document.getElementById('nav'), menuBtn = document.getElementById('mbtn'), theme = document.getElementById('thm')
    const bar = document.querySelector<HTMLElement>('#nav .bar'), root = document.documentElement
    if (!nav || !menuBtn) return
    const off = new AbortController(), on = { signal: off.signal }

    const menu = (open: boolean) => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)) }
    menuBtn.addEventListener('click', () => menu(!nav.classList.contains('open')), on)
    document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => menu(false), on))
    addEventListener('keydown', e => { if (e.key === 'Escape') menu(false) }, on)

    let lastY = scrollY
    const onScroll = () => {
      const y = scrollY, d = y - lastY, max = root.scrollHeight - innerHeight
      lastY = y
      if (y < 120) nav.classList.remove('mini'); else if (d > 3) nav.classList.add('mini'); else if (d < -3) nav.classList.remove('mini')
      if (Math.abs(d) > 3 && nav.classList.contains('open')) menu(false)
      bar?.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : '0')
    }
    addEventListener('scroll', onScroll, { passive: true, signal: off.signal })
    onScroll()

    const label = () => theme?.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
    theme?.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
      track('theme_toggle', { theme: next })
      root.classList.add('thm-anim')
      root.dataset.theme = next
      try { localStorage.setItem('eigi-theme', next) } catch { /* private mode: the switch still works for this visit */ }
      label()
      setTimeout(() => root.classList.remove('thm-anim'), 600)
    }, on)
    label()

    rollFooterLinks()
    return () => off.abort()
  }, [])
  return <div dangerouslySetInnerHTML={{ __html: chromeHtml('header', current) }} />
}

/** The home page's footer, for the site's other pages. */
export function SiteFooter({ current }: { current?: string }) {
  return <div dangerouslySetInnerHTML={{ __html: chromeHtml('footer', current) }} />
}
