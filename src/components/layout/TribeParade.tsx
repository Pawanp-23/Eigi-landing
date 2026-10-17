import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SherpieWalker, type WalkerLook as Look } from '../brand/SherpieScene.tsx'
import styles from './TribeParade.module.css'

/**
 * Who walks, and how. Three lanes give depth (the back lane smaller and slower), walkers go both ways at
 * their own pace, and `at` spreads them out so the ground is never empty. Fixed values, not random: the
 * footer looks the same on every visit and every render.
 */
const WALKERS: { look: Look; lane: 0 | 1 | 2; left?: boolean; secs: number; at: number }[] = [
  { look: 'runner', lane: 2, secs: 22, at: 0.08 },
  { look: 'laptop', lane: 1, left: true, secs: 30, at: 0.22 },
  { look: 'coffee', lane: 0, secs: 38, at: 0.5 },
  { look: 'football', lane: 2, left: true, secs: 25, at: 0.63 },
  { look: 'elder', lane: 1, secs: 34, at: 0.71 },
  { look: 'music', lane: 0, left: true, secs: 41, at: 0.9 },
  { look: 'call', lane: 2, secs: 27, at: 0.4 },
  { look: 'paint', lane: 1, left: true, secs: 32, at: 0.02 },
  { look: 'gaming', lane: 0, secs: 36, at: 0.27 },
  { look: 'lab', lane: 2, left: true, secs: 29, at: 0.95 },
  { look: 'sleepy', lane: 1, secs: 44, at: 0.84 },
  { look: 'yap', lane: 0, left: true, secs: 39, at: 0.58 },
]

/** Width of a walker in each lane (px): the back lane smaller, so the crowd has depth. */
const LANES = [{ size: 38 }, { size: 46 }, { size: 54 }]

/**
 * The tribe on the move along the bottom of every page: Sherpies in their own outfits walking across the
 * footer, both ways, in three lanes. When the footer comes into view the ground line draws in and they step
 * up one after another; off screen they pause. With reduced motion they stand in a calm row instead.
 */
export function TribeParade() {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => {
      setRunning(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={styles.parade} data-in={seen} data-run={running} aria-hidden="true">
      <ul>
        {WALKERS.map((w, i) => {
          const lane = LANES[w.lane]
          return (
            <li key={w.look} data-left={w.left || undefined} data-wide={i >= 7 || undefined} style={{
              '--size': `${lane.size}px`, '--z': w.lane, '--i': i,
              '--secs': `${w.secs}s`, '--at': w.at, '--rest': (i + 0.5) / WALKERS.length,
              '--step': `${(0.5 + w.secs / 90).toFixed(2)}s`,
            } as CSSProperties}>
              <span><SherpieWalker look={w.look} /></span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
