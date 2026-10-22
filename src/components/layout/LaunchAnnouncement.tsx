import { useEffect, useState } from 'react'
import styles from './LaunchAnnouncement.module.css'

const KEY = 'launch-collapsed'
const wasCollapsed = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }

/**
 * The launch invitation greets a visitor on the homepage, then folds into its tab as soon as they start
 * scrolling, so it never sits over the page they're reading. Once folded it stays folded for the visit;
 * the tab opens it again.
 */
export function LaunchAnnouncement() {
  const [open, setOpen] = useState(() => !wasCollapsed())
  const [atTop, setAtTop] = useState(true)   // the tab only shows at the top of the page, never over the content
  const fold = () => { setOpen(false); try { sessionStorage.setItem(KEY, '1') } catch { /* private mode: it still folds */ } }

  useEffect(() => {
    if (!open) return
    const start = window.scrollY
    const onScroll = () => { if (Math.abs(window.scrollY - start) > 120) fold() }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [open])

  useEffect(() => {
    const onScroll = () => setAtTop(t => { const now = window.scrollY < 80; return now === t ? t : now })
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return <div className={styles.launch} data-away={!atTop && !open} aria-hidden={!atTop && !open ? true : undefined}>
    <button className={styles.tab} aria-expanded={open} aria-controls="launch-invitation" onClick={() => (open ? fold() : setOpen(true))}>
      <span className={styles.spark} aria-hidden="true">✦</span> Singularity starts here <span aria-hidden="true">{open ? '−' : '+'}</span>
    </button>
    {open && <div id="launch-invitation" className={styles.panel} role="region" aria-label="Eigi Singularity Club launch">
      <button className={styles.close} aria-label="Collapse launch announcement" onClick={fold}>×</button>
      <p className={styles.kicker}>For founders & independent builders</p>
      <p className={styles.title}>Eigi Singularity Club <span>is launching.</span></p>
      <p className={styles.tagline}>Unlock the abundance mindset.</p>
      <div className={styles.bottom}>
        <p><strong>19 October 2026</strong><span>IIM Nagpur · Nagpur</span></p>
        <a href="/singularity-club/#register" className={styles.register}>Be there. Register ↗</a>
      </div>
    </div>}
  </div>
}
