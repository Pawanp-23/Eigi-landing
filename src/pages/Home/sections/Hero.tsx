import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import mark from '../../../assets/brand/eigi-mark.jpg'
import { Sherpie } from '../../../components/brand/Sherpie.tsx'
import { HERO, PARTS } from '../../../content/hero.ts'
import { buddy, ROLE_ORDER, ROLES } from '../../../content/site.ts'
import styles from './Hero.module.css'
import { track } from '../../../lib/analytics.ts'
import { prefersReducedMotion } from '../../../lib/motion.ts'

const SHERPIE_SAYS = ['Hand me something boring.', 'I set them up. They do the work.', 'Four parts. One team.', 'I don’t send anything without you.']
const pad = (n: number) => String(n).padStart(2, '0')
const DWELL_MS = 2800   // how long each part stays before the next one takes over
const RESUME_MS = 6000  // after a click, how long the card waits before it carries on by itself
const GREET_MS = 2500   // each greeting: up, a moment to read it, back down, then the other side

/**
 * Sherpie hides behind Talk to Buddy and pops up to greet you: left, then right, a new hello each time,
 * leaning out towards its side. Hovering or focusing the button keeps it up with an invitation.
 */
function Greeter({ children }: { children: React.ReactNode }) {
  const [n, setN] = useState(0)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (near || prefersReducedMotion()) return
    const t = setInterval(() => setN(v => v + 1), GREET_MS)
    return () => clearInterval(t)
  }, [near])
  const side = n % 2 ? 'left' : 'right'
  const said = near ? HERO.greetingHover : HERO.greetings[n % HERO.greetings.length]
  return (
    <span className={styles.sneak} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}
      onFocus={() => setNear(true)} onBlur={() => setNear(false)}>
      <span key={`${side}${n}${near}`} className={styles.peeker} data-side={side} data-near={near} aria-hidden="true"
        style={{ '--greet': `${GREET_MS}ms` } as CSSProperties}>
        <Sherpie /><b>{said}</b>
      </span>
      {children}
    </span>
  )
}

type Part = (typeof PARTS.items)[number]

/** What each part shows under its words: the four Eigis, the sherpa's path, who it's for, the first message. */
function Show({ part }: { part: Part }) {
  if (part.traits) return (
    <div className={styles.stack}>
      <ul className={styles.roles}>
        {ROLE_ORDER.map(r => <li key={r} style={{ '--role': ROLES[r].color, '--role-t': ROLES[r].tint } as CSSProperties}><i aria-hidden="true">{ROLES[r].mark}</i>{ROLES[r].short}</li>)}
      </ul>
      <ul className={styles.traits}>{part.traits.map(t => <li key={t}>{t}</li>)}</ul>
    </div>
  )
  if (part.steps && part.link) return (
    <div className={styles.path}>
      <ol>{part.steps.map(s => <li key={s}>{s}</li>)}</ol>
      {part.quote && <p className={styles.quote}><span>“{part.quote.from}”</span> to “{part.quote.to}”</p>}
      <a href={part.link.href} target="_blank" rel="noopener noreferrer">{part.link.label} ↗</a>
    </div>
  )
  if (part.signals) return <ul className={styles.signals}>{part.signals.map(s => <li key={s}>{s}</li>)}</ul>
  if (part.chat) return (
    <div className={styles.chat}>
      <p className={styles.me}>{part.chat.you}</p>
      <p className={styles.bot}><img src={mark} alt="" width="22" height="22" />{part.chat.buddy}</p>
      <a className="btn ink" href={buddy('I would like to meet my Eigi and hand over a first job.', 'hero-parts')} target="_blank" rel="noopener noreferrer">Talk to Buddy ↗</a>
    </div>
  )
  return null
}

/**
 * The hero: the promise on the left; on the right, Eigi as a whole in four tabs (the AI teammates, the
 * engineers who set them up, who it's for, how to start). The tabs advance on their own, pausing while the
 * pointer rests on the card; a click pauses them for a few seconds before they carry on.
 */
export function Hero() {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const count = PARTS.items.length

  // a click hands the visitor the wheel for a moment, then the card carries on by itself
  useEffect(() => {
    if (auto) return
    const t = setTimeout(() => setAuto(true), RESUME_MS)
    return () => clearTimeout(t)
  }, [auto, active])

  const choose = (i: number, focus = false) => {
    setAuto(false); setActive(i)
    if (focus) tabs.current[i]?.focus()
    track('hero_tab', { part: PARTS.items[i].id })
  }
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (step) { e.preventDefault(); choose((active + step + count) % count, true) }
  }

  return (
    <section id="try" className={styles.hero} aria-labelledby="hero-title">
      <svg className={styles.contours} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} transform={`translate(${-i * 26} ${i * 24})`} d="M-150 640C80 700 175 510 110 370S75 180 220 150 305-50 240-100M1180 980C1080 740 1430 770 1340 500S1330 275 1520 205" />)}
      </svg>

      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <p className="eyebrow dot">{HERO.eyebrow}</p>
          <h1 id="hero-title">{HERO.title[0]}<br />{HERO.title[1]} <span className="serif">{HERO.title[2]}</span></h1>
          <p className="lede">{HERO.sub}</p>
          <div className={styles.proof}>
            <p>{HERO.proof}</p>
            <Greeter>
              <a className="btn ink" href={buddy('I would like to meet my Eigi and hand over a first job.', 'hero')} target="_blank" rel="noopener noreferrer">Talk to Buddy ↗</a>
            </Greeter>
          </div>
        </div>

        <div className={styles.stage}>
          <Sherpie hands className={styles.peek} lines={SHERPIE_SAYS} />
          <div className={styles.card} style={{ '--dwell': `${DWELL_MS}ms` } as CSSProperties}>
            <div className={styles.chrome}>
              <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
              <span className={styles.label}>{PARTS.label}</span>
              <span className={styles.status}>{PARTS.status}</span>
            </div>

            <div className={styles.tabs} role="tablist" aria-label={PARTS.label} onKeyDown={onKey}>
              {PARTS.items.map((p, i) => <button key={p.id} ref={el => { tabs.current[i] = el }} type="button" role="tab"
                id={`part-tab-${p.id}`} aria-controls={`part-${p.id}`} aria-selected={i === active} tabIndex={i === active ? 0 : -1}
                onClick={() => choose(i)}>
                <span className={styles.num}>{pad(i + 1)}</span>{p.tab}
                {i === active && <i className={styles.bar} data-auto={auto} aria-hidden="true"
                  onAnimationEnd={() => { if (auto) setActive((active + 1) % count) }} />}
              </button>)}
            </div>

            <div className={styles.panels}>
              {PARTS.items.map((p, i) => <div key={p.id} id={`part-${p.id}`} role="tabpanel" aria-labelledby={`part-tab-${p.id}`}
                className={styles.panel} data-on={i === active} inert={i !== active}>
                <p className={styles.count}><b>{pad(i + 1)}</b> / {pad(count)}</p>
                <h2 className={styles.big}>{p.title[0]} <span className="serif">{p.title[1]}</span></h2>
                <p className={styles.body}>{p.body}</p>
                <Show part={p} />
              </div>)}
            </div>

            <p className={styles.foot}><i aria-hidden="true" />{PARTS.foot}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
