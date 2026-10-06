import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { JOBS, PAINS, PLATE, WAVES } from '../content/plate.ts'
import { buddy, ROLE_ORDER, ROLES } from '../content/site.ts'
import { track } from '../lib/analytics.ts'
import { prefersReducedMotion } from '../lib/motion.ts'
import styles from './Plate.module.css'

/** How long a group of jobs takes to fly to its Eigi (each card a beat after the last), and the pause before the next group. */
const FLIGHT = 620
const STAGGER = 80
const LANDED = FLIGHT + STAGGER * 2
const BREATH = 260
const tilt = (i: number) => ((i * 47) % 11) - 5

interface Flight { i: number; x: number; y: number; w: number; dx: number; dy: number }

/**
 * Sound familiar? + First jobs: the founder's plate is piled with jobs. Once the plate is on screen,
 * the jobs leave by themselves, one Eigi's group at a time, for the Eigi who should own them. When the plate
 * is clear, the visitor is invited to start. It pauses while scrolled away, so nobody misses it.
 */
export function Plate() {
  const [sent, setSent] = useState(() => (prefersReducedMotion() ? WAVES.length : 0))
  const [flights, setFlights] = useState<Flight[] | null>(null)
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  const board = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = board.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // One group per step: lift its jobs off the plate, fly them to their Eigi, then land them there.
  useEffect(() => {
    if (!inView || flights || sent >= WAVES.length) return
    const t = window.setTimeout(() => {
      const root = board.current
      const dock = root?.querySelector(`[data-dock="${JOBS[WAVES[sent][0]].role}"]`)
      if (!root || !dock) { setSent(s => s + 1); return }
      const b = root.getBoundingClientRect(), d = dock.getBoundingClientRect()
      setFlights(WAVES[sent].flatMap(i => {
        const job = root.querySelector(`[data-job="${i}"]`)
        if (!job) return []
        const j = job.getBoundingClientRect()
        return [{
          i, x: j.left - b.left, y: j.top - b.top, w: j.width,
          dx: d.left + d.width / 2 - (j.left + j.width / 2), dy: d.top + d.height / 2 - (j.top + j.height / 2),
        }]
      }))
    }, sent === 0 ? 450 : BREATH)
    return () => clearTimeout(t)
  }, [inView, flights, sent])

  // Land the group when its flight ends. This isn't tied to the animation finishing, which a hidden tab can hold back.
  useEffect(() => {
    if (!flights) return
    const t = window.setTimeout(() => {
      setFlights(null)
      setSent(s => {
        if (s + 1 === WAVES.length) track('plate_cleared')
        return s + 1
      })
    }, LANDED)
    return () => clearTimeout(t)
  }, [flights])

  const landed = WAVES.slice(0, sent).flat()
  const gone = new Set([...landed, ...(flights ?? []).map(f => f.i)])
  const left = JOBS.length - landed.length
  const done = left === 0

  return (
    <section id="plate" className={`section ${styles.section}`} aria-labelledby="plate-title">
      <div className="wrap">
        <div className={styles.head}>
          <div>
            <p className="eyebrow dot">{PLATE.eyebrow}</p>
            <h2 id="plate-title">{PLATE.title[0]} <span className="serif">{PLATE.title[1]}</span></h2>
          </div>
          <div>
            <p className="lede">{PLATE.lede}</p>
            <p className={styles.meter} aria-live="polite">
              <span>Jobs still on your plate</span>
              <b>{left}</b>
              <i style={{ '--fill': `${(left / JOBS.length) * 100}%` } as CSSProperties} />
            </p>
          </div>
        </div>

        <div className={styles.board} ref={board}>
          <div className={styles.plate} data-done={done}>
            {done
              ? <div className={styles.clear}>
                  <span className={styles.tick} aria-hidden="true">✓</span>
                  <p>{PLATE.done} <span className="serif">you.</span></p>
                  <div className={styles.actions}>
                    <a className="btn ink" href={buddy(PLATE.cta.text, PLATE.cta.ref)} target="_blank" rel="noopener noreferrer">{PLATE.cta.label} ↗</a>
                    <button type="button" className={styles.again} onClick={() => setSent(0)}>{PLATE.again} ↺</button>
                  </div>
                </div>
              : <>
                  <p className={styles.thought}>“{PAINS[left % PAINS.length]}”</p>
                  <ul className={styles.pile}>
                    {JOBS.map((job, i) =>
                      <li key={i} data-job={i} data-gone={gone.has(i)} style={{ '--r': `${tilt(i)}deg` } as CSSProperties}>
                        <span className={styles.job}>{job.task}</span>
                      </li>)}
                  </ul>
                </>}
          </div>

          {flights?.map((f, n) => <span
            key={f.i}
            className={`${styles.job} ${styles.flying}`}
            aria-hidden="true"
            style={{
              left: f.x, top: f.y, width: f.w,
              '--r': `${tilt(f.i)}deg`, '--dx': `${f.dx}px`, '--dy': `${f.dy}px`,
              '--c': ROLES[JOBS[f.i].role].color, '--flight': `${FLIGHT}ms`, '--delay': `${n * STAGGER}ms`,
            } as CSSProperties}
          >{JOBS[f.i].task}</span>)}

          <ul className={styles.docks} aria-label="Your Eigis">
            {ROLE_ORDER.map(role => {
              const mine = landed.filter(i => JOBS[i].role === role).map(i => JOBS[i].task)
              return <li key={role}>
                <div
                  data-dock={role}
                  data-busy={mine.length > 0}
                  className={styles.dock}
                  style={{ '--c': ROLES[role].color, '--t': ROLES[role].tint } as CSSProperties}
                  aria-label={`${ROLES[role].name}, ${mine.length} of 3 jobs`}
                >
                  <span className={styles.avatar} aria-hidden="true">{ROLES[role].mark}</span>
                  <span className={styles.name}>{ROLES[role].name}</span>
                  <span key={mine.length} className={styles.count}>{mine.length}/3</span>
                  <span className={styles.taken}>{mine.map(t => <em key={t}>{t}</em>)}</span>
                </div>
              </li>
            })}
          </ul>
        </div>
        <p className="fine">Illustrative first jobs. Your Eigi checks with you before anything goes out in your name.</p>
      </div>
    </section>
  )
}
