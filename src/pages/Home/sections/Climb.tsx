import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Sherpie } from '../../../components/brand/Sherpie.tsx'
import { CLIMB } from '../../../content/climb.ts'
import { buddy, LINKS } from '../../../content/site.ts'
import { AT, CAMP_AT, H, line, pointAt, ROUTE, W } from '../../../lib/route.ts'
import styles from './Climb.module.css'
import { track } from '../../../lib/analytics.ts'
import { prefersReducedMotion } from '../../../lib/motion.ts'

/** Where the climb starts and ends, as a share of the pinned scroll: a moment at base camp first, and at the summit last. */
const START = 0.06
const END = 0.84
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * Meet your AI sherpas: the mountain holds still while you scroll, and Sherpie climbs the rope as you go,
 * camp by camp, with each camp saying what happens there. Sherpie eases towards where the scroll says
 * it should be, so the climb stays smooth however the page is scrolled.
 */
export function Climb() {
  const [v, setV] = useState(0)
  const climb = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  /** How far the visitor has scrolled through the climb (0 to 1), and the page offset where a given share is reached. */
  const geometry = () => {
    const el = climb.current, st = stage.current
    if (!el || !st) return null
    const r = el.getBoundingClientRect(), pin = parseFloat(getComputedStyle(st).top) || 0
    const run = Math.max(1, r.height - st.offsetHeight)
    return { p: clamp((pin - r.top) / run), at: (p: number) => r.top + window.scrollY - pin + p * run }
  }

  useEffect(() => {
    let target = 0, current = 0, frame = 0
    const calm = prefersReducedMotion()
    const step = () => {
      current = calm ? target : current + (target - current) * 0.09
      if (Math.abs(target - current) < 0.05) current = target
      setV(current)
      frame = current === target ? 0 : requestAnimationFrame(step)
    }
    const onScroll = () => {
      // the stage is centred in the space under the menu, which needs its height
      climb.current?.style.setProperty('--stage-h', `${stage.current?.offsetHeight ?? 640}px`)
      const g = geometry()
      if (!g) return
      target = clamp((g.p - START) / (END - START)) * 100
      if (!frame) frame = requestAnimationFrame(step)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  const summitOnce = useRef(false)
  useEffect(() => { if (v >= 99.5 && !summitOnce.current) { summitOnce.current = true; track('climb_summit') } }, [v])

  /** The camp buttons scroll the page to that point of the climb, and Sherpie climbs there. */
  const goTo = (at: number) => {
    const g = geometry()
    if (g) window.scrollTo({ top: g.at(START + (at / 100) * (END - START)), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  const reached = CAMP_AT.filter(i => v >= AT[i] - 0.5).length
  const camp = CLIMB.camps[Math.max(0, reached - 1)]
  const summit = v >= 99.5
  const [x, y] = pointAt(v)

  return (
    <section id="climb" className={`section ${styles.section}`} aria-labelledby="climb-title">
      <div className="wrap">
        <div className={styles.head}>
          <div>
            <p className="eyebrow dot">{CLIMB.eyebrow}</p>
            <h2 id="climb-title">{CLIMB.title[0]} <span className="serif">{CLIMB.title[1]}</span></h2>
          </div>
          <div>
            <p className="lede">{CLIMB.lede}</p>
            <ul className={styles.principles}>{CLIMB.principles.map(p => <li key={p}>{p}</li>)}</ul>
            <a className={`btn ink ${styles.more}`} href={LINKS.fde}>{CLIMB.more} <span aria-hidden="true">→</span></a>
          </div>
        </div>

        <div className={styles.climb} ref={climb}>
          <div className={styles.stage} ref={stage}>
            <div className={styles.mountain}>
              {/* Sherpie is placed in percentages of this box, so it holds only the picture: on phones the
                  camp card sits below inside .mountain, and must not change what those percentages mean. */}
              <div className={styles.scene}>
                <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden="true">
                  {/* the sky: a sun and two clouds, drawn in ink like the rest of the page */}
              <g className={styles.sky}>
                <circle className={styles.sun} cx="470" cy="70" r="30" />
                {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} className={styles.ray} x1="470" y1="70" x2={470 + Math.cos(i * Math.PI / 4) * 46} y2={70 + Math.sin(i * Math.PI / 4) * 46} />)}
                <path className={styles.cloud} transform="translate(440 -52)" d="M120 92a18 18 0 0 1 34-8 14 14 0 0 1 24 10 12 12 0 0 1-2 24h-52a14 14 0 0 1-4-26z" />
                <path className={styles.cloud} d="M610 150a14 14 0 0 1 26-6 11 11 0 0 1 19 8 9 9 0 0 1-2 19h-40a11 11 0 0 1-3-21z" />
              </g>
              <path className={styles.far} d="M0 420 L120 250 L210 300 L330 150 L420 230 L540 90 L640 170 L800 60 L800 420 Z" />
                  <polygon className={styles.near} points={`0,420 ${line} 800,140 800,420`} />
                  <path className={styles.snow} d="M655 112 L722 46 L790 120 L760 112 L735 128 L705 105 L680 122 Z" />
                  <polyline className={styles.rope} points={line} />
                  <polyline className={styles.climbed} points={line} pathLength={100} style={{ strokeDasharray: `${v} 100` }} />
                  {CAMP_AT.map((i, n) => <g key={i} className={styles.flag} data-on={n < reached} transform={`translate(${ROUTE[i][0]} ${ROUTE[i][1]})`}>
                    <line y1="0" y2="-34" /><path d="M0 -34 L20 -28 L0 -21 Z" /><text y="18" textAnchor="middle">{CLIMB.camps[n].name}</text>
                  </g>)}
                </svg>

                <div className={styles.climber} data-summit={summit} style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` } as CSSProperties}>
                  <Sherpie />
                </div>
              </div>

              <div className={styles.camp} aria-live="polite">
                {reached === 0
                  ? <p className={styles.start}><b>Base camp.</b> “Where do we start?” Keep scrolling, and Sherpie starts the climb.</p>
                  : <>
                      <span className={styles.campName}>{camp.name}</span>
                      <h3>{camp.title}</h3>
                      <p>{camp.body}</p>
                      <span className={styles.output}>↳ {camp.output}</span>
                    </>}
              </div>

              {summit && <div className={styles.summit}>
                <p>“How did we work without this?”</p>
                <a className="btn ink" href={buddy('I would like help finding the first AI workflow for my business.', 'summit')} target="_blank" rel="noopener noreferrer">Let’s find your first workflow ↗</a>
              </div>}
            </div>

            <div className={styles.jumps}>
              <button type="button" onClick={() => goTo(0)} aria-pressed={reached === 0}>Base</button>
              {CAMP_AT.map((i, n) => <button key={i} type="button" onClick={() => goTo(AT[i])} aria-pressed={reached === n + 1 && !summit}>{CLIMB.camps[n].name}</button>)}
              <button type="button" onClick={() => goTo(100)} aria-pressed={summit}>Summit</button>
            </div>
          </div>
        </div>

        {/* phones: the four camps as a short path, instead of the pinned mountain */}
        <ol className={styles.path}>
          {CLIMB.camps.map((c, i) => <li key={c.name}>
            <span className={styles.pathNum}>{String(i + 1).padStart(2, '0')}</span>
            <div><p className={styles.pathCamp}>{c.name}</p><h3>{c.title}</h3><p>{c.body}</p><span className={styles.output}>↳ {c.output}</span></div>
          </li>)}
          <li className={styles.pathSummit}><span className={styles.pathNum}>▲</span><div><h3>“How did we work without this?”</h3></div></li>
        </ol>
      </div>
    </section>
  )
}
