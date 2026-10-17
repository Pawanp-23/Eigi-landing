import { useEffect, useState } from 'react'
import { LINKS } from '../../content/site.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import { Doorway } from '../reveal/Doorway.tsx'
import { unlock as unlockSound } from '../reveal/doorwaySound.ts'
import styles from './FdeEntrance.module.css'

/** A ceiling in case the doorway can't finish (ms): the page opens anyway. */
const CEILING_MS = 11000


/** Ask the browser to fetch a file now and keep it for the next page. */
const prefetch = (href: string) => {
  const link = document.createElement('link')
  link.rel = 'prefetch'; link.href = href; document.head.append(link)
}

/**
 * Load the FDE page while the doorway plays: the page, its script and styles, and the fonts its opening words
 * use. When the doorway ends it then opens straight from the cache, with no blank frame or font swap.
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
 * The way into the FDE page, from any link to it anywhere on the site: the doorway plays (a console in black
 * types three lines that build to MEET OUR FDE., then switches off into the FDE page's paper) and the FDE
 * page opens into its own entrance. A click or a key skips ahead. With reduced motion, or a click that
 * opens a new tab, the link just works as a link.
 */
export function FdeEntrance() {
  const [to, setTo] = useState<string | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || (a.target && a.target !== '_self')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname !== LINKS.fde || prefersReducedMotion()) return
      e.preventDefault()
      unlockSound()                                                    // the doorway's sound may start: this is the click
      warm(url.href)                                                   // load the FDE page while the doorway plays
      setTo(url.href)
    }
    // coming back with the browser's back button restores this page as it was: take the doorway down
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setTo(null) }
    // the doorway is the transition: skip the site's page-to-page one, which the FDE page doesn't take part in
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
    const timer = setTimeout(go, CEILING_MS)
    const skip = (e: KeyboardEvent) => { if (e.key !== 'Tab') go() }
    window.addEventListener('keydown', skip)
    return () => { clearTimeout(timer); window.removeEventListener('keydown', skip) }
  }, [to])

  return (
    <div className={styles.entrance} data-fde-entrance data-on={!!to} aria-hidden={!to} onClick={() => to && location.assign(to)}>
      {to && <>
        <p className="sr-only" role="status">Opening our engineers’ page</p>
        <Doorway onDone={() => location.assign(to)} />
      </>}
    </div>
  )
}
