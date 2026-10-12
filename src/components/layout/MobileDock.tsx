import { useEffect, useState } from 'react'
import { buddy } from '../../content/site.ts'
import styles from './MobileDock.module.css'

/**
 * On phones, Talk to Buddy lives in one dock at the bottom, under the thumb, instead of being repeated up and
 * down the page. It arrives once the visitor scrolls past the first screen and steps aside when the footer's
 * own call to action is in view. Wide screens never see it.
 */
export function MobileDock({ page }: { page: string }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    let past = false, footer = false
    const update = () => setShown(past && !footer)
    const onScroll = () => { const p = window.scrollY > window.innerHeight * 0.7; if (p !== past) { past = p; update() } }
    const cta = [...document.querySelectorAll('footer')].pop()   // the page's own footer (the last one), which has its own Talk to Buddy
    const io = cta && typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([e]) => { footer = e.isIntersecting; update() }, { rootMargin: '0px' })
      : null
    if (cta && io) io.observe(cta)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); io?.disconnect() }
  }, [])

  return (
    <div className={styles.dock} data-shown={shown} aria-hidden={!shown}>
      <a href={buddy('I would like to meet my Eigi and hand over a first job.', `dock-${page}`)} target="_blank" rel="noopener noreferrer" tabIndex={shown ? 0 : -1}>
        <span className={styles.dot} aria-hidden="true" />Talk to Buddy<span className={styles.sub}>on WhatsApp ↗</span>
      </a>
    </div>
  )
}
