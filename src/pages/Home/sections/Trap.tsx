import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, domAnimation, LazyMotion, m, MotionConfig, useMotionValueEvent, useScroll } from 'motion/react'
import { Sherpie } from '../../../components/brand/Sherpie.tsx'
import { buddy, ROLE_ORDER, ROLES } from '../../../content/site.ts'
import { appsFor, CUSTOMER_STOPS as CUSTOMERS, CUSTOMERS_PER_EIGI, eigisFor, WHY } from '../../../content/why.ts'
import { track } from '../../../lib/analytics.ts'
import { useWide } from '../../../lib/useWide.ts'
import styles from './Trap.module.css'

const T = WHY.trap
const EIGI_COLOURS = ['var(--green)', 'var(--blue)', 'var(--red)', 'var(--yellow)']
const pop = { type: 'spring', stiffness: 320, damping: 20 } as const

/** The comic page on a 1000 x 600 grid: customers across the top, then the two roads, split by slanted gutters. */
const PANELS = ['12,12 988,12 988,168 12,150', '12,166 468,174 448,588 12,588', '486,175 988,184 988,588 466,588']


/** The things you juggle doing it yourself: apps, chat tabs, sheets, inboxes. Simple marks, not anyone's logo, drawn alike: the amount is the point. */
const JUGGLE = [
  { d: 'M5 18l1.2-3.4A7 7 0 1 1 9 17.4z' },
  { d: 'M4 7h16v10H4zM4 7l8 6 8-6' },
  { d: 'M5 5h14v14H5zM5 10h14M5 14.5h14M10 5v14' },
  { d: 'M9 4l-2 16M17 4l-2 16M4 9h16M3 15h16' },
  { d: 'M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 17l-5.6 3.2L8 13.8 3 9.5 9.5 9z' },
  { d: 'M6 4h9l3 3v13H6zM9 11h6M9 15h6' },
]
const tilt = (i: number) => (((i * 37) % 15) - 7) / 2

/** A comic speech bubble whose words swap with a little pop when they change. */
function Said({ text, className }: { text: string; className?: string }) {
  return <AnimatePresence mode="popLayout" initial={false}>
    <m.p key={text} className={`${styles.said} ${className ?? ''}`} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }} transition={pop}>{text}</m.p>
  </AnimatePresence>
}

/**
 * The trap, as a comic page. On wide screens the page holds still while you scroll, and scrolling grows your
 * customers from 10 to 40. Doing it yourself, one more app or chat tab piles up for every customer, and your week
 * goes to being the glue. With Eigi + sherpas, the sherpa sets up one Eigi for every ten customers and your Eigis
 * do the work: ten times less to juggle, and your week stays on building. Then the promise.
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
  const apps = appsFor(customers)
  const eigis = eigisFor(customers)
  const juggling = 15 + step * 25
  const building = 72 + step * 6
  const hurting = step >= 2
  const done = step === CUSTOMERS.length - 1
  // prompts a day, copy-pastes, logins: all growing with the apps
  const chores = [apps * 3, apps * 5, apps]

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
                      <div className={styles.growth}>
                        <AnimatePresence mode="popLayout" initial={false}>
                          <m.p key={step} className={styles.react} aria-live="polite" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>“{T.bubbles[step]}”</m.p>
                        </AnimatePresence>
                        <ol className={styles.dots} aria-label={`${customers} customers`}>
                          {Array.from({ length: CUSTOMERS[CUSTOMERS.length - 1] }, (_, i) => <m.li key={i} initial={false}
                            animate={i < customers ? { scale: 1, backgroundColor: '#17211f' } : { scale: 0.8, backgroundColor: '#e3e2dc' }}
                            transition={{ ...pop, delay: i < customers ? (i % 10) * 0.025 : 0 }} />)}
                        </ol>
                      </div>
                    </div>
                  </div>

                  {/* road A: doing it yourself */}
                  <div className={`${styles.slot} ${styles.slotHire}`}>
                    <article className={styles.road} data-kind="hire" data-hurt={hurting}>
                      <p className={styles.roadHead}><span className={styles.n}>A</span>{T.diy.name}</p>
                      <p className={styles.small}>You juggle <b>{apps}</b> apps and chat tabs</p>
                      <ul className={styles.pile} aria-label={`${apps} apps and chat tabs`}>
                        <AnimatePresence initial={false}>
                          {Array.from({ length: apps }, (_, i) => {
                            const j = JUGGLE[i % JUGGLE.length]
                            return <m.li key={i} initial={{ scale: 0, y: -24, rotate: tilt(i) * 3 }} animate={{ scale: 1, y: 0, rotate: tilt(i) }} exit={{ scale: 0 }} transition={{ ...pop, delay: (i % 10) * 0.035 }}>
                              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={j.d} /></svg>
                            </m.li>
                          })}
                        </AnimatePresence>
                      </ul>
                      <p className={styles.chores}>{T.chores.map((c, i) => <span key={c}><b>{chores[i]}</b> {c.toLowerCase()}</span>)}</p>
                      <p className={styles.bar}><span>Your week on being the glue</span><i style={{ '--w': `${juggling}%`, '--c': 'var(--red)' } as CSSProperties} /></p>
                      <div className={styles.you}><span className={styles.youFace} aria-hidden="true">You</span><Said text={T.you[step]} /></div>
                    </article>
                  </div>

                  {/* road B: Eigi + sherpas, the sherpa sets it up and your Eigis do the work */}
                  <div className={`${styles.slot} ${styles.slotEigi}`}>
                    <article className={styles.road} data-kind="eigi">
                      <p className={styles.roadHead}><span className={styles.n}>B</span>{T.eigi.name}</p>
                      <div className={styles.manage}>
                        <p className={styles.small}>You manage <b>{eigis}</b> {eigis === 1 ? 'Eigi' : 'Eigis'}</p>
                        {/* at 40 customers, the verdict lands like a rubber stamp */}
                        <AnimatePresence>
                          {done && <m.p className={styles.stamp} initial={{ scale: 1.8, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: -4 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}>{T.stamp}</m.p>}
                        </AnimatePresence>
                      </div>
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
                          </m.li>)}
                        </AnimatePresence>
                      </ul>
                      <p className={styles.caption}>Each Eigi takes {CUSTOMERS_PER_EIGI} customers’ worth of work, around the clock.</p>
                      <p className={styles.bar}><span>Your week on building</span><i style={{ '--w': `${building}%`, '--c': 'var(--green)' } as CSSProperties} /></p>
                    </article>
                  </div>

                </div>

                <footer className={styles.strip}>
                  <span>{T.note}</span>
                  <b data-done={done}>{done ? `${customers} customers ✓` : `${T.hint} · ${customers}/${CUSTOMERS[CUSTOMERS.length - 1]}`}</b>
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
