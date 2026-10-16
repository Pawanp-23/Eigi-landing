import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import { animate, domAnimation, LazyMotion, m, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react'
import { REVEAL } from '../../content/reveal.ts'
import styles from './RevealScene.module.css'

/** How long each line stays and how long a glide to the next takes (s). */
export type Pace = { stay: number; glide: number }
/** A smooth in-and-out glide: slow off the mark, quick through the middle, a soft landing. */
const GLIDE_EASE = [0.83, 0, 0.17, 1] as const
/** The fade at the end, in ms (matches the CSS): the scene settles to the page colour before the FDE page opens. */
const FADE_MS = 450

/** Gusts of wind across the screen, in fixed places so every play looks the same. */
const GUSTS = [[12, 1.1, 0], [23, 0.8, 0.3], [31, 1.3, 0.6], [44, 0.9, 0.1], [52, 1.2, 0.45], [63, 0.7, 0.2], [71, 1, 0.7], [82, 1.15, 0.35], [90, 0.85, 0.55]]

/** A line split into words, each rising into place in turn when its page is showing. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  // the spaces sit between the word boxes: inside one, the browser would drop them
  return <>{text.split(' ').map((w, i) => <Fragment key={i}>
    {i > 0 && ' '}<span className={styles.word}><span style={{ '--w': from + i } as CSSProperties}>{w}</span></span>
  </Fragment>)}</>
}

/**
 * The doorway to the FDE page. Once `play` is set it runs on its own: each line's words rise in and the page
 * glides sideways to the next (the words lean into the wind, streaks cross the screen). After the third it
 * fades softly to the page colour and `onArrive` fires.
 */
export function RevealScene({ play, pace, onArrive }: { play: boolean; pace: Pace; onArrive?: () => void }) {
  const { panels } = REVEAL
  const count = panels.length
  const [active, setActive] = useState(-1)                          // the page whose words are up
  const [done, setDone] = useState(false)                         // the lines have played: fade out

  const pos = useMotionValue(0)                                     // where the track stands, in % of its width
  const trackX = useTransform(pos, v => `${v}%`)
  // the wind: how fast the track is gliding, smoothed, leans the words and shows the streaks
  const speed = useSpring(useVelocity(pos), { stiffness: 220, damping: 34 })
  const lean = useTransform(speed, [-60, 0, 60], [10, 0, -10], { clamp: true })
  const gust = useTransform(speed, v => Math.min(1, Math.abs(v) / 28))


  // the callback lives in a ref: a parent re-rendering mid-scene mustn't restart it
  const arrive = useRef(onArrive)
  useEffect(() => { arrive.current = onArrive })
  const { stay, glide } = pace

  useEffect(() => {
    if (!play) return
    let stop = false
    const running: { stop: () => void }[] = []
    const run = <T extends { stop: () => void }>(c: T) => { running.push(c); return c }
    const wait = (s: number) => new Promise(r => setTimeout(r, s * 1000))
    ;(async () => {
      setActive(0)
      for (let k = 1; k < count; k++) {
        await wait(stay)
        if (stop) return
        setTimeout(() => !stop && setActive(k), glide * 450)        // the next words start rising mid-glide
        await run(animate(pos, (-k * 100) / count, { duration: glide, ease: GLIDE_EASE }))
      }
      await wait(stay)
      if (stop) return
      setDone(true)
      await wait(FADE_MS / 1000)
      if (!stop) arrive.current?.()
    })()
    return () => { stop = true; running.forEach(c => c.stop()) }
  }, [play, count, pos, stay, glide])

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={styles.scene} data-done={done || undefined} style={{ '--n': count } as CSSProperties}>
        <div className={styles.lines}>
          <m.div className={styles.track} style={{ x: trackX }}>
            {panels.map((p, i) => (
              <div key={p.line} className={styles.panel} data-on={i <= active}>
                <p className={styles.count} aria-hidden="true">{String(i + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</p>
                <m.p className={styles.line} style={{ skewX: lean }}>
                  <Words text={p.line} /> <span className="serif"><Words text={p.em} from={p.line.split(' ').length} /></span>
                </m.p>
              </div>
            ))}
          </m.div>
          <m.div className={styles.wind} style={{ opacity: gust }} aria-hidden="true">
            {GUSTS.map(([top, d, delay]) => <i key={top} style={{ top: `${top}%`, '--d': `${d}s`, '--delay': `${-delay}s` } as CSSProperties} />)}
          </m.div>
        </div>

      </div>
    </LazyMotion>
  )
}
