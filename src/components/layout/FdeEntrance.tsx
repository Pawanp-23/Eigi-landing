import { useEffect, useState } from 'react'
import { LINKS } from '../../content/site.ts'
import { prefersReducedMotion } from '../../lib/motion.ts'
import styles from './FdeEntrance.module.css'

/** How long the dark holds before the FDE page opens (ms). */
const HOLD_MS = 2400
/** Tells the FDE page to come up out of the dark too: fde/index.html reads and clears the same key. */
const ENTRY_KEY = 'eigi-fde-entry'

/**
 * The way into the FDE page: any link to it fades the screen to black, a line comes up slowly in the dark,
 * and the page opens about 2.4 s later, rising out of the same dark. A click or a key skips the wait; with
 * reduced motion, or a click that opens a new tab, the link just works as a link.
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
      try { sessionStorage.setItem(ENTRY_KEY, '1') } catch { /* private mode: the FDE page just opens plainly */ }
      const hint = document.createElement('link')                       // start loading it while the dark holds
      hint.rel = 'prefetch'; hint.href = url.href; document.head.append(hint)
      setTo(url.href)
    }
    // coming back with the browser's back button restores this page as it was: lift the dark
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setTo(null) }
    // the dark is the transition: skip the site's page-to-page one, which the FDE page doesn't take part in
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
    const timer = setTimeout(go, HOLD_MS)
    const skip = (e: KeyboardEvent) => { if (e.key !== 'Tab') go() }
    window.addEventListener('keydown', skip)
    return () => { clearTimeout(timer); window.removeEventListener('keydown', skip) }
  }, [to])

  return (
    <div className={styles.entrance} data-fde-entrance data-on={!!to} aria-hidden={!to} onClick={() => to && location.assign(to)}>
      <div className={styles.words} role="status">
        {to && <>
          <p className={styles.kicker}>eigi.ai / engineers</p>
          <p className={styles.line}>Behind every Eigi,</p>
          <p className={styles.line}>there’s a human who makes it work.</p>
          <span className={styles.progress} aria-hidden="true" />
        </>}
      </div>
    </div>
  )
}
