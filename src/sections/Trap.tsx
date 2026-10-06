import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig, useMotionValueEvent, useScroll } from 'motion/react'
import { Sherpie } from '../components/brand/Sherpie.tsx'
import { buddy, ROLE_ORDER, ROLES } from '../content/site.ts'
import { CUSTOMER_STOPS as CUSTOMERS, CUSTOMERS_PER_EIGI, eigisFor, hiresFor, WHY } from '../content/why.ts'
import { track } from '../lib/analytics.ts'
import styles from './Trap.module.css'

const T = WHY.trap
const EIGI_COLOURS = ['var(--green)', 'var(--blue)', 'var(--red)', 'var(--yellow)']
const pop = { type: 'spring', stiffness: 320, damping: 20 } as const

/** The comic page on a 1000 x 600 grid: customers across the top, then the two roads, split by slanted gutters. */
const PANELS = ['12,12 988,12 988,168 12,150', '12,166 468,174 448,588 12,588', '486,175 988,184 988,588 466,588']

const WIDE = '(min-width: 901px)'
const subscribe = (cb: () => void) => { const q = matchMedia(WIDE); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb) }
const useWide = () => useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches, () => true)

/** A tiny person, for headcount. */
const Person = () => <svg viewBox="0 0 20 24" className={styles.person} aria-hidden="true"><circle cx="10" cy="6" r="5" /><path d="M1 24c0-6 4-10 9-10s9 4 9 10Z" /></svg>

/** A comic speech bubble whose words swap with a little pop when they change. */
function Said({ text, className }: { text: string; className?: string }) {
  return <AnimatePresence mode="popLayout" initial={false}>
    <m.p key={text} className={`${styles.said} ${className ?? ''}`} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }} transition={pop}>{text}</m.p>
  </AnimatePresence>
}

/**
 * The trap, as a comic page. On wide screens the page holds still while you scroll, and scrolling grows your
 * customers from 10 to 40. Growing by hiring, the team and its chores pile up and your week goes to running it.
 * Growing with Eigi, the sherpa sets up one more Eigi for every ten customers and your Eigis do the work,
 * so your week stays on building. Then the promise.
 */
export function Trap() {
  const isWide = useWide()
  const scroller = useRef<HTMLDivElement>(null)
  // wide screens: progress through the pinned scroll; phones: the section passing through the screen
  const { scrollYProgress } = useScroll({ target: scroller, offset: isWide ? ['start start', 'end end'] : ['start 0.75', 'end 0.55'] })
  const [step, setStep] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', p => setStep(Math.min(CUSTOMERS.length - 1, Math.floor(Math.max(0, p - 0.06) / 0.22))))

  const last = useRef(0)
  useEffect(() => { if (step > last.current) { last.current = step; track('trap_slider', { customers: CUSTOMERS[step] }) } }, [step])

  const customers = CUSTOMERS[step]
  const hired = hiresFor(customers)
  const eigis = eigisFor(customers)
  const running = 15 + step * 25
  const building = 72 + step * 6
  const hurting = step >= 2
  // open roles, people onboarding, and your 1:1s a week, all growing with the team
  const chores = [step + 1, step * 2, hired - 1]

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section id="trap" className={styles.trapSection} aria-labelledby="trap-title">
          <div className={styles.track} ref={scroller}>
            <div className={styles.stage} data-step={step}>
              <div className={`wrap ${styles.inner}`}>
                <header className={styles.top}>
                  <div>
                    <p className="eyebrow dot">{T.eyebrow}</p>
                    <h2 id="trap-title">{T.title[0]} <span className="serif">{T.title[1]}</span></h2>
                  </div>
                  <p className={styles.lede}>{T.lede}</p>
                </header>

                <div className={styles.page}>
                  <svg className={styles.frame} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                    {PANELS.map((pts, i) => <polygon key={pts} points={pts} data-kind={['customers', 'hire', 'eigi'][i]} data-hurt={i === 1 && hurting} />)}
                  </svg>

                  {/* your customers */}
                  <div className={`${styles.slot} ${styles.slotCustomers}`}>
                    <div className={styles.customers}>
                      <div className={styles.count}>
                        <span className={styles.label}>Your customers</span>
                        <AnimatePresence mode="popLayout" initial={false}>
                          <m.b key={customers} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={pop}>{customers}</m.b>
                        </AnimatePresence>
                      </div>
                      <ol className={styles.dots} aria-label={`${customers} customers`}>
                        {Array.from({ length: CUSTOMERS[CUSTOMERS.length - 1] }, (_, i) => <m.li key={i} initial={false}
                          animate={i < customers ? { scale: 1, backgroundColor: '#17211f' } : { scale: 0.7, backgroundColor: '#e3e2dc' }}
                          transition={{ ...pop, delay: i < customers ? (i % 10) * 0.025 : 0 }} />)}
                      </ol>
                    </div>
                  </div>

                  {/* road A: growing by hiring */}
                  <div className={`${styles.slot} ${styles.slotHire}`}>
                    <article className={styles.road} data-kind="hire" data-hurt={hurting}>
                      <p className={styles.roadHead}><span className={styles.n}>A</span>{T.hire.name}</p>
                      <p className={styles.small}>Team <b>{hired}</b> people</p>
                      <div className={styles.crowd} aria-label={`${hired} people`}>
                        <AnimatePresence initial={false}>
                          {Array.from({ length: hired }, (_, i) => <m.span key={i} initial={{ scale: 0, y: -10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }} transition={{ ...pop, delay: (i % 3) * 0.06 }}><Person /></m.span>)}
                        </AnimatePresence>
                      </div>
                      <ul className={styles.chores}>
                        {T.chores.map((c, i) => <li key={c}>{c} <b>{chores[i]}</b></li>)}
                      </ul>
                      <p className={styles.bar}><span>Your week on running the team</span><i style={{ '--w': `${running}%`, '--c': 'var(--red)' } as CSSProperties} /></p>
                      <div className={styles.you}><span className={styles.youFace} aria-hidden="true">You</span><Said text={T.you[step]} /></div>
                    </article>
                  </div>

                  {/* road B: growing with Eigi, the sherpa sets it up and your Eigis do the work */}
                  <div className={`${styles.slot} ${styles.slotEigi}`}>
                    <article className={styles.road} data-kind="eigi">
                      <p className={styles.roadHead}><span className={styles.n}>B</span>{T.eigi.name}</p>
                      <div className={styles.sherpa}>
                        <div className={styles.sherpie}><Sherpie cheek="#2e855c" /></div>
                        <div>
                          <p className={styles.role}>{T.roles.sherpa}</p>
                          <Said text={T.sherpa[step]} className={styles.sherpaSaid} />
                        </div>
                      </div>
                      <p className={styles.role}>{T.roles.eigis}</p>
                      <ul className={styles.eigis} aria-label={`${eigis} ${eigis === 1 ? 'Eigi' : 'Eigis'}`}>
                        <AnimatePresence initial={false}>
                          {ROLE_ORDER.slice(0, eigis).map(role => <m.li key={role} style={{ '--c': ROLES[role].color, '--t': ROLES[role].tint } as CSSProperties}
                            initial={{ scale: 0.5, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={pop}>
                            <span className={styles.mark} aria-hidden="true">{ROLES[role].mark}</span>
                            <span className={styles.eigiName}>{ROLES[role].short}</span>
                            <span className={styles.eigiLoad}>{CUSTOMERS_PER_EIGI} customers · 24/7</span>
                          </m.li>)}
                        </AnimatePresence>
                      </ul>
                      <p className={styles.bar}><span>Your week on building</span><i style={{ '--w': `${building}%`, '--c': 'var(--green)' } as CSSProperties} /></p>
                    </article>
                  </div>

                  {/* the bubble where the gutters meet */}
                  <div className={styles.bubbles} aria-live="polite"><Said text={T.bubbles[step]} className={styles.bubble} /></div>
                </div>

                <footer className={styles.strip}>
                  <span>{T.note}</span>
                  <b data-done={step === CUSTOMERS.length - 1}>{step === CUSTOMERS.length - 1 ? `${customers} customers ✓` : `${T.hint} · ${customers}/${CUSTOMERS[CUSTOMERS.length - 1]}`}</b>
                </footer>
              </div>
            </div>
          </div>

          {/* the promise, as one compact band */}
          <div className="wrap">
            <div className={styles.promise}>
              <h3>{WHY.promise.title[0]} <span className="serif">{WHY.promise.title[1]}</span></h3>
              <ul className={styles.points}>
                {WHY.promise.points.map((p, i) => <li key={p.title} style={{ '--c': EIGI_COLOURS[i] } as CSSProperties}><strong>{p.title}</strong><span>{p.body}</span></li>)}
              </ul>
              <div className={styles.close}>
                <p>{WHY.promise.close}</p>
                <a className="btn ink" href={buddy('I’m ambitious and want to move faster. Where should Eigi start?', 'promise')} target="_blank" rel="noopener noreferrer">Talk to Buddy ↗</a>
              </div>
            </div>
          </div>
        </section>
      </MotionConfig>
    </LazyMotion>
  )
}
