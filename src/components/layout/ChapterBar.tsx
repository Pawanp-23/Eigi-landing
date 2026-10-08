import { useEffect, useRef, useState } from 'react'
import styles from './ChapterBar.module.css'

/** The landing page's chapters, top to bottom: the section id and what the bar calls it. */
const CHAPTERS = [
  ['try', 'Hand it over'],
  ['why', 'Sound familiar?'],
  ['trap', 'The trap'],
  ['computer', 'The Eigi computer'],
  ['plate', 'Your plate'],
  ['gateway', 'What Eigi is'],
  ['climb', 'Your sherpas'],
  ['faq', 'Questions'],
] as const

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * A loading bar for the page, one segment per chapter, under the menu. The current chapter's segment fills
 * as you scroll through it (sections that hold still while you scroll fill as they play), turns solid when
 * done, and the next one starts. Entering a chapter briefly shows its name. Purely visual: the menu and the
 * headings carry the same information for screen readers.
 */
export function ChapterBar() {
  const fills = useRef<(HTMLElement | null)[]>([])
  const [now, setNow] = useState(-1)

  useEffect(() => {
    let frame = 0, shown = -2
    const measure = () => {
      frame = 0
      const line = window.innerHeight * 0.45   // a chapter is "being read" where it crosses this line
      let active = -1
      CHAPTERS.forEach(([id], i) => {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (!r) return
        fills.current[i]?.style.setProperty('--p', clamp((line - r.top) / r.height).toFixed(4))
        if (r.top <= line && r.bottom > line) active = i
      })
      if (active !== shown) { shown = active; setNow(active) }
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  return (
    <div className={styles.bar} aria-hidden="true">
      <ol className={styles.segments}>
        {CHAPTERS.map(([id], i) => <li key={id} data-state={i < now ? 'done' : i === now ? 'now' : 'next'}><i ref={el => { fills.current[i] = el }} /></li>)}
      </ol>
      {now >= 0 && <p key={now} className={styles.tag}><b>{String(now + 1).padStart(2, '0')}</b> {CHAPTERS[now][1]}</p>}
    </div>
  )
}
