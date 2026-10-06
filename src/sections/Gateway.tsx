import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { GATEWAY } from '../content/gateway.ts'
import { buddy } from '../content/site.ts'
import { track } from '../lib/analytics.ts'
import styles from './Gateway.module.css'

/** Each part's colour, and where it starts: you above, the engineers below left, the Eigis below right. */
const LOOK: Record<string, { c: string; x: number; y: number }> = {
  you: { c: 'var(--red)', x: 0, y: -1 },
  sherpa: { c: 'var(--green)', x: -0.866, y: 0.5 },
  eigi: { c: 'var(--blue)', x: 0.866, y: 0.5 },
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
/** How far through the stretch of scroll from a to b we are, eased. */
const phase = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)))

/**
 * You + forward-deployed engineers + your Eigis. The section holds still while you scroll: three circles
 * drift together, overlap (any two still leave a gap), meet exactly, and collapse into one point, which
 * blooms into the promise: "Gateway to singularity. Your business, AI-first." The scroll sets three values
 * on the stage, and the CSS draws everything from them: --d (how far apart), --k (collapse), --b (bloom).
 */
export function Gateway() {
  const scroller = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = scroller.current, st = stage.current
    if (!el || !st) return
    let frame = 0
    const measure = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const p = clamp((parseFloat(getComputedStyle(st).top) - r.top) / Math.max(1, r.height - st.offsetHeight))
      const come = phase(p, 0.08, 0.5), k = phase(p, 0.5, 0.64), b = phase(p, 0.62, 0.82)
      st.style.setProperty('--d', (1 - come).toFixed(4))
      st.style.setProperty('--k', k.toFixed(4))
      st.style.setProperty('--b', b.toFixed(4))
      setStep(b > 0.35 ? 3 : come > 0.97 ? 2 : come > 0.3 ? 1 : 0)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [])

  const done = step === 3
  useEffect(() => { if (done) track('gateway_opened') }, [done])

  return (
    <section id="gateway" className={styles.gateway} aria-labelledby="gateway-title">
      <div className={styles.track} ref={scroller}>
        <div className={styles.stage} ref={stage} data-step={step}>
          <svg className={styles.contours} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map(i => <ellipse key={i} cx="1020" cy="470" rx={140 + i * 95} ry={100 + i * 70} transform={`rotate(${-8 + i * 3} 1020 470)`} />)}
          </svg>

          <div className={`wrap ${styles.inner}`}>
            <div className={styles.copy}>
              <p className="eyebrow dot">{GATEWAY.eyebrow}</p>
              <h2 id="gateway-title">{GATEWAY.title[0]} <span className="serif">{GATEWAY.title[1]}</span></h2>
              <p className="lede">{GATEWAY.lede}</p>
              <ol className={styles.steps} aria-label="From three parts to one">
                {GATEWAY.steps.map((s, i) => <li key={s.label} data-state={i < step ? 'past' : i === step ? 'now' : 'next'} aria-current={i === step ? 'step' : undefined}>
                  <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.label}>{s.label}</span>
                  <span className={styles.text}>{s.text}</span>
                </li>)}
              </ol>
            </div>

            <div className={styles.field}>
              {GATEWAY.parts.map(p => {
                const look = LOOK[p.id]
                return <div key={p.id} className={styles.circle} style={{ '--c': look.c, '--x': look.x, '--y': look.y } as CSSProperties}>
                  <span className={styles.part}>
                    <b>{p.title}</b>
                    <span>{p.note}</span>
                    <i>“{p.alone}”</i>
                  </span>
                </div>
              })}
              <span className={styles.halo} aria-hidden="true" />
              <span className={styles.ripple} aria-hidden="true" />
              <span className={`${styles.ripple} ${styles.ripple2}`} aria-hidden="true" />
              <span className={styles.point} aria-hidden="true" />
              <div className={styles.promise} aria-hidden={!done}>
                <p className={styles.promiseTitle}>{GATEWAY.final.title}</p>
                <p className={`serif ${styles.promiseSub}`}>{GATEWAY.final.sub}</p>
                <a className="btn ink" href={buddy(GATEWAY.final.text, GATEWAY.final.ref)} target="_blank" rel="noopener noreferrer" tabIndex={done ? 0 : -1}>{GATEWAY.final.cta} ↗</a>
              </div>
            </div>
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
  )
}
