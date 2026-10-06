import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig, useInView, useMotionValueEvent, useScroll } from 'motion/react'
import { GATEWAY } from '../content/gateway.ts'
import { buddy } from '../content/site.ts'
import { track } from '../lib/analytics.ts'
import { Approval, Door, Setup, Tools } from './GatewayArt.tsx'
import styles from './Gateway.module.css'

/** Where in the pinned scroll each panel switches on: you, the sherpas, your Eigis, then the gateway. */
const AT = [0.08, 0.3, 0.52, 0.74]
const stepFor = (p: number) => AT.filter(a => p >= a).length

/** The comic page is drawn on a 1000 x 600 grid: four panels split by two slanted gutters that cross at the middle. */
const PANELS = [
  '12,12 506,12 492,292 12,277',
  '523,12 988,12 988,306 508,292',
  '12,293 492,308 478,588 12,588',
  '508,308 988,322 988,588 494,588',
]
/** The rope that ties each part through the middle into the gateway, drawn once all three are in. */
const ROPES = ['M260 190 C 380 230, 440 270, 500 300', 'M760 180 C 640 230, 560 270, 500 300', 'M250 440 C 360 380, 440 330, 500 300', 'M500 300 C 580 360, 640 410, 700 450']

const WIDE = '(min-width: 901px)'
const subscribe = (cb: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }
/** True on screens wide enough for the pinned comic page; phones get a stack of panels instead. */
const useWide = () => useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => true)

/** One panel: its number and title always show; the words and the art come in when it switches on. */
function Panel({ on, title, n, body, color, tint, art, children }: {
  on: boolean; title: string; n: string; body?: string; color: string; tint: string; art: ReactNode; children?: ReactNode
}) {
  return <article className={styles.panel} data-on={on} style={{ '--c': color, '--t': tint } as CSSProperties}>
    <div className={styles.words}>
      <span className={styles.n}>{n}</span>
      <h3 className={styles.title}>{title}</h3>
      {body && <m.p className={styles.body} initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 6 }} transition={{ duration: 0.4 }}>{body}</m.p>}
      {children}
    </div>
    <div className={styles.art}>{art}</div>
  </article>
}

/**
 * What Eigi is, as a comic page. On wide screens the page holds still while you scroll, and the panels
 * switch on one by one (you, the sherpas, your Eigis), with speech bubbles at the crossing reacting to each.
 * When all three are in, a rope draws from each into the fourth panel: the gateway to singularity.
 */
export function Gateway() {
  const isWide = useWide()
  const scroller = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: scroller, offset: ['start start', 'end end'] })
  const [step, setStep] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', p => setStep(stepFor(p)))

  // on phones each panel switches on as it scrolls into view
  const r0 = useRef<HTMLDivElement>(null), r1 = useRef<HTMLDivElement>(null), r2 = useRef<HTMLDivElement>(null), r3 = useRef<HTMLDivElement>(null)
  const inView = { once: true, amount: 0.45 }
  const seen = [useInView(r0, inView), useInView(r1, inView), useInView(r2, inView), useInView(r3, inView)]
  const slots = [r0, r1, r2]
  const on = (i: number) => (isWide ? step > i : seen[i])
  const assembled = on(3)
  useEffect(() => { if (assembled) track('gateway_opened') }, [assembled])

  const [said, also] = GATEWAY.bubbles[step]
  const g = GATEWAY.gateway
  const arts = [Approval, Setup, Tools]

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section id="gateway" className={styles.gateway} aria-labelledby="gateway-title">
          <div className={styles.track} ref={scroller}>
            <div className={styles.stage} data-step={step}>
              <div className={`wrap ${styles.inner}`}>
                <header className={styles.top}>
                  <div>
                    <p className="eyebrow dot">{GATEWAY.eyebrow}</p>
                    <h2 id="gateway-title">{GATEWAY.title[0]} <span className="serif">{GATEWAY.title[1]}</span></h2>
                  </div>
                  <a className={styles.pill} href={buddy(g.text, g.ref)} target="_blank" rel="noopener noreferrer">{g.cta} ↗</a>
                </header>

                <div className={styles.page}>
                  {/* the panel shapes, gutters and rope (wide screens only) */}
                  <svg className={styles.frame} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                    {PANELS.map((pts, i) => <polygon key={pts} points={pts} data-on={on(i)} style={{ '--t': i < 3 ? GATEWAY.parts[i].tint : 'var(--yellow-t)' } as CSSProperties} />)}
                    {ROPES.map((d, i) => <m.path key={d} d={d} className={styles.rope} initial={false}
                      animate={{ pathLength: assembled ? 1 : 0, opacity: assembled ? 1 : 0 }} transition={{ duration: 0.6, delay: assembled ? i * 0.12 : 0, ease: 'easeInOut' }} />)}
                  </svg>

                  {GATEWAY.parts.map((part, i) => {
                    const Art = arts[i]
                    return <div key={part.id} ref={slots[i]} className={styles.slot} data-i={i}>
                      <Panel on={on(i)} title={part.title} n={part.n} body={part.body} color={part.color} tint={part.tint} art={<Art on={on(i)} />} />
                    </div>
                  })}
                  <div ref={r3} className={styles.slot} data-i={3}>
                    <Panel on={assembled} title={g.title} n={g.n} color="var(--yellow)" tint="var(--yellow-t)" art={<Door on={assembled} />}>
                      <m.p className={`serif ${styles.sub}`} initial={false} animate={{ opacity: assembled ? 1 : 0, y: assembled ? 0 : 6 }} transition={{ delay: assembled ? 0.9 : 0 }}>{g.sub}</m.p>
                      <m.a className={`btn ink ${styles.go}`} href={buddy(g.text, g.ref)} target="_blank" rel="noopener noreferrer" tabIndex={assembled ? 0 : -1}
                        initial={false} animate={{ opacity: assembled ? 1 : 0, scale: assembled ? 1 : 0.9 }} transition={{ delay: assembled ? 1.05 : 0 }}>{g.cta} ↗</m.a>
                    </Panel>
                  </div>

                  {/* the speech bubbles where the gutters cross */}
                  <div className={styles.bubbles} aria-live="polite">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <m.p key={`a${step}`} className={styles.bubble} initial={{ scale: 0.6, opacity: 0, rotate: -8 }} animate={{ scale: 1, opacity: 1, rotate: -3 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 20 }}>{said}</m.p>
                      {also && <m.p key={`b${step}`} className={`${styles.bubble} ${styles.bubble2}`} initial={{ scale: 0.6, opacity: 0, rotate: 8 }} animate={{ scale: 1, opacity: 1, rotate: 3 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 20, delay: 0.25 }}>{also}</m.p>}
                    </AnimatePresence>
                  </div>
                </div>

                <footer className={styles.strip}>
                  <span>Eigi · {GATEWAY.eyebrow}</span>
                  <b data-done={assembled}>{assembled ? 'Assembled ✓' : `${GATEWAY.hint} · ${Math.min(step, 3)}/3`}</b>
                </footer>
              </div>
            </div>
          </div>

          <div className={`wrap ${styles.foot}`}>
            <p className={styles.vision}>{GATEWAY.vision}</p>
            <ul className={styles.stats}>
              {GATEWAY.stats.map(s => <li key={s.figure}><b>{s.figure}</b><span>{s.claim} <a href={s.href} target="_blank" rel="noopener noreferrer">{s.source} ↗</a></span></li>)}
            </ul>
          </div>
        </section>
      </MotionConfig>
    </LazyMotion>
  )
}
