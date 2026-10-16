import { useEffect, useState } from 'react'
import { LINKS } from '../../content/site.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { RevealScene } from '../reveal/RevealScene.tsx'
import styles from './FdeEntrance.module.css'

/** The scene's pace on the way in: brisker than on the page, it's a doorway now. */
const PACE = { stay: 0.7, glide: 0.72 }
/** The scene ends on its own fade; a ceiling in case it can't run (ms). */
const LINGER_MS = 0, CEILING_MS = 9000

/** Ask the browser to fetch a file now and keep it for the next page. */
const prefetch = (href: string) => {
  const link = document.createElement('link')
  link.rel = 'prefetch'; link.href = href; document.head.append(link)
}

/**
 * Load the FDE page while the scene plays: the page, its script and styles, and the fonts its opening words
 * use. When the scene ends it then opens straight from the cache, already drawn, with no blank frame or font
 * swap between the scene's last picture and the page's first.
 */
async function warm(page: string) {
  try {
    prefetch(page)
    const html = await (await fetch(page)).text()
    const files = [...html.matchAll(/(?:src|href)="(\/fde\/assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1])
    files.forEach(prefetch)
    for (const css of files.filter(f => f.endsWith('.css'))) {
      const text = await (await fetch(css)).text()
      // the Latin cuts of the four families (the hero needs the display and the serif)
      for (const [, font] of text.matchAll(/url\(([^)]*-latin-[^)]*\.woff2)\)/g)) prefetch(new URL(font, location.origin + css).href)
    }
  } catch { /* no network or no cache: the page still opens, just not pre-warmed */ }
}

/**
 * The way into the FDE page, from any link to it anywhere on the site: the doorway plays full screen (three
 * lines glide past, then it fades to the page colour) and the FDE page opens with its own entrance. A click
 * or a key skips ahead; with reduced motion, or a click that opens a new tab, the link just works as a link.
 */
export function FdeEntrance() {
  const [to, setTo] = useState<string | null>(null)
  const [arrived, setArrived] = useState(false)               // the scene has played and faded out

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || (a.target && a.target !== '_self')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname !== LINKS.fde || prefersReducedMotion()) return
      e.preventDefault()
      warm(url.href)                                                   // load the FDE page while the scene plays
      setTo(url.href)
    }
    // coming back with the browser's back button restores this page as it was: take the scene down
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) { setTo(null); setArrived(false) } }
    // the scene is the transition: skip the site's page-to-page one, which the FDE page doesn't take part in
    const onSwap = (e: Event) => {
      const { activation, viewTransition } = e as Event & { activation?: { entry?: { url?: string } }; viewTransition?: { skipTransition: () => void } }
      const url = activation?.entry?.url
      if (url && new URL(url).pathname.startsWith(LINKS.fde)) viewTransition?.skipTransition()
    }
    document.addEventListener('click', onClick)
    window.addEventListener('pageshow', onShow)
    window.addEventListener('pageswap', onSwap)
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('pageshow', onShow); window.removeEventListener('pageswap', onSwap) }
  }, [])

  useEffect(() => {
    if (!to) return
    const go = () => location.assign(to)
    const timer = setTimeout(go, arrived ? LINGER_MS : CEILING_MS)
    const skip = (e: KeyboardEvent) => { if (e.key !== 'Tab') go() }
    window.addEventListener('keydown', skip)
    return () => { clearTimeout(timer); window.removeEventListener('keydown', skip) }
  }, [to, arrived])

  return (
    <div className={styles.entrance} data-fde-entrance data-on={!!to} aria-hidden={!to} onClick={() => to && location.assign(to)}>
      {to && <>
        <p className="sr-only" role="status">Opening our engineers’ page</p>
        <RevealScene play pace={PACE} onArrive={() => setArrived(true)} />
      </>}
    </div>
  )
}
