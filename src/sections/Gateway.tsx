import { useEffect, useRef, useState, type CSSProperties } from 'react'
import mark from '../assets/brand/eigi-mark.jpg'
import { GATEWAY } from '../content/gateway.ts'
import styles from './Gateway.module.css'
import { track } from '../lib/analytics.ts'

type Part = 'you' | 'sherpa' | 'eigi'

/** A tiny icon per part: a person, a rope team, and the Eigi mark. */
function Icon({ id }: { id: Part }) {
  if (id === 'eigi') return <img src={mark} alt="" width="44" height="44" />
  return <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    {id === 'you'
      ? <><circle cx="24" cy="16" r="7" /><path d="M10 40c2-9 8-13 14-13s12 4 14 13" /></>
      : <><circle cx="15" cy="17" r="5.5" /><circle cx="33" cy="17" r="5.5" /><path d="M5 38c1.5-7 5.5-10 10-10s8.5 3 10 10M23 38c1.5-7 5.5-10 10-10s8.5 3 10 10" /><path d="M20 22c3 3 5 3 8 0" strokeDasharray="2 3" /></>}
  </svg>
}

/** Where each step starts, as a share of the pinned scroll: closed, you, + engineers, + Eigis, through the door. */
const STEPS = [0, 0.12, 0.34, 0.56, 0.78]
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * You + forward-deployed engineers + your Eigis = a gateway. The section pins while you scroll and the parts
 * switch on one by one, each opening the doors a third. Once all three are on, the light floods out of the door
 * and the promise takes the screen: "Gateway to singularity. Your business, AI-first."
 */
export function Gateway() {
  const scroller = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let frame = 0
    const measure = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight))
      // the flood is continuous, so it follows the scroll; the steps snap
      stage.current?.style.setProperty('--z', String(clamp((p - STEPS[4]) / (1 - STEPS[4]) * 1.6)))
      setStep(STEPS.filter(s => p >= s).length - 1)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  const parts = GATEWAY.parts.map(p => p.id as Part)
  const on = parts.slice(0, Math.min(step, 3))
  const open = on.length === 3
  useEffect(() => { if (open) track('gateway_opened') }, [open])
  const rail = [...GATEWAY.parts.map(p => p.step), GATEWAY.final.step]

  return (
    <section id="gateway" className={styles.gateway} aria-labelledby="gateway-title">
      <div className={styles.track} ref={scroller}>
        <div className={styles.stage} ref={stage} data-step={step} style={{ '--open': on.length / 3 } as CSSProperties}>
          <div className={`wrap ${styles.inner}`}>
            <div className={styles.head}>
              <p className="eyebrow dot">{GATEWAY.eyebrow}</p>
              <h2 id="gateway-title">Your gateway <span className="serif">to singularity.</span></h2>
              <p className="lede">{GATEWAY.lede}</p>
            </div>

            <ol className={styles.rail} aria-label="Steps">
              {rail.map((label, i) => <li key={label} data-on={step > i} aria-current={step === i + 1 ? 'step' : undefined}>
                <span>{String(i + 1).padStart(2, '0')}</span>{label}
              </li>)}
            </ol>

            <div className={styles.equation}>
              <div className={styles.parts} role="group" aria-label="The three parts of Eigi">
                {GATEWAY.parts.map((p, i) => {
                  const lit = on.includes(p.id as Part)
                  return <div key={p.id} className={styles.slot}>
                    {i > 0 && <span className={styles.op} data-on={lit} aria-hidden="true">+</span>}
                    <div className={styles.part} data-on={lit}>
                      <span className={styles.icon}><Icon id={p.id as Part} /></span>
                      <span className={styles.title}>{p.title}</span>
                      <span className={styles.note}>{p.note}</span>
                      <span className={styles.switch} aria-hidden="true"><i /></span>
                    </div>
                  </div>
                })}
              </div>

              <span className={styles.op} data-on={open} aria-hidden="true">=</span>

              <div className={styles.portal} data-open={open}>
                <div className={styles.frame} aria-hidden="true">
                  <svg className={styles.rings} viewBox="0 0 100 100">{[46, 38, 30, 22, 14].map(r => <circle key={r} cx="50" cy="50" r={r} />)}</svg>
                  <span className={styles.infinity}>∞</span>
                  <span className={styles.doorL} />
                  <span className={styles.doorR} />
                </div>
                <span className={styles.flood} aria-hidden="true" />
                <p className={styles.outcome} aria-live="polite">{GATEWAY.outcomes[on.join('+')]}</p>
              </div>
            </div>
          </div>

          <p className={styles.final} aria-hidden={step < 4}>
            <b>{GATEWAY.final.title}</b>
            <span className="serif">{GATEWAY.final.sub}</span>
          </p>
        </div>
      </div>

      <div className={`wrap ${styles.foot}`}>
        <p className={styles.vision}>{GATEWAY.vision}</p>
        <ul className={styles.stats}>
          {GATEWAY.stats.map(s => <li key={s.figure}><b>{s.figure}</b><span>{s.claim} <a href={s.href} target="_blank" rel="noopener noreferrer">{s.source} ↗</a></span></li>)}
        </ul>
      </div>
    </section>
  )
}
