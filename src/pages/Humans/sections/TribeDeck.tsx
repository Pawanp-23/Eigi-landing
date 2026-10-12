import { memo, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { SherpieScene } from '../../../components/brand/SherpieScene.tsx'
import { ACTIVITY_LABEL, TEAM_LABEL, TRIBE, TRIBE_COLORS, TRIBE_FILTERS, TRICK_LINES, type Teammate } from '../../../content/people.ts'
import { LINKS } from '../../../content/site.ts'
import { prefersReducedMotion } from '../../../lib/motion.ts'
import styles from './TribeDeck.module.css'

/** Every photo in assets/team, by file name without the extension (riya-sharma.webp -> riya-sharma). */
const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../../../assets/team/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]),
)
const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
const pad = (n: number) => String(n).padStart(2, '0')
/** a teammate keeps their colour whichever chip is picked */
const colorOf = (p: Teammate) => TRIBE_COLORS[TRIBE.indexOf(p) % TRIBE_COLORS.length]

const STAY_MS = 4200     // how long each teammate stays in front before the next one comes forward
const RESUME_MS = 7000   // after the visitor steers, how long before the deck carries on by itself
const SWIPE = 45         // px of horizontal drag that counts as a swipe
const TILT = 7           // degrees the front card leans towards the pointer

type Filter = (typeof TRIBE_FILTERS)[number]['id']

/** The front: a full-bleed portrait (or, until a photo arrives, their own Sherpie), name, role and hook over a soft fade. */
const Front = memo(function Front({ person }: { person: Teammate }) {
  const key = person.photo ?? (person.name ? slug(person.name) : undefined)
  const photo = key ? PHOTOS[key] : undefined
  return (
    <span className={styles.front}>
      <span className={styles.photo}>
        {photo
          ? <img src={photo} alt="" width="300" height="400" loading="lazy" decoding="async" draggable={false} />
          : <span className={styles.stand} aria-hidden="true"><SherpieScene activity={person.activity} /></span>}
      </span>
      <span className={styles.fade} aria-hidden="true" />
      <span className={styles.tag}><i aria-hidden="true" />{TEAM_LABEL[person.team]}</span>
      {person.badge && <span className={styles.badge}>✦ {person.badge}</span>}
      <span className={styles.flip} aria-hidden="true">↻</span>
      <span className={styles.caption}>
        <b>{person.name ?? 'Name coming soon'}</b>
        <span className={styles.role}><i aria-hidden="true" />{person.role}</span>
        {person.hook && <span className={styles.hook}>“{person.hook}”</span>}
      </span>
    </span>
  )
})

/** A teammate's profile as a little JSON file, keys and strings coloured like an editor, a cursor blinking at the end. */
/* only the front card draws its Sherpie: eleven animated drawings nobody can see would make every flip stutter */
const Back = memo(function Back({ person, live }: { person: Teammate; live: boolean }) {
  const rows: [string, string][] = [
    ['name', person.name ?? 'coming soon'],
    ['role', person.role],
    ['tribe', person.team],
    ['status', person.status ?? 'always on'],
    ['blood_type', person.bloodType ?? 'coffee'],
  ]
  return (
    <span className={styles.back}>
      <span className={styles.scene}>
        {live ? <SherpieScene activity={person.activity} className={styles.sceneArt} /> : <span className={styles.sceneArt} />}
        <span className={styles.sceneLabel}>{ACTIVITY_LABEL[person.activity]}</span>
      </span>
      <span className={styles.file}><i aria-hidden="true" />{slug(person.name ?? 'teammate')}.json</span>
      <code className={styles.json}>
        <span className={styles.brace}>{'{'}</span>
        {rows.map(([k, v], i) => <span key={k} className={styles.row}>
          <span className={styles.key}>"{k}"</span><span className={styles.punct}>: </span>
          <span className={styles.str}>"{v}"</span>{i < rows.length - 1 && <span className={styles.punct}>,</span>}
        </span>)}
        <span className={styles.brace}>{'}'}<span className={styles.cursor} aria-hidden="true" /></span>
      </code>
    </span>
  )
})

/**
 * The tribe as a deck: one teammate in front, the rest fanned out behind. Sherpie stands on the front card
 * keeping a ball up; when the deck moves on, the front card slides back and Sherpie jumps onto the next one,
 * and a tap on him gets a trick. It moves on by itself (a line under the dots shows when), pausing while you
 * point at it; arrows, dots, swipes, arrow keys, the cards behind and "Surprise me" steer it. The front card
 * leans towards the pointer and turns over to that teammate's Sherpie, their profile as JSON and a "Say hi".
 */
export function TribeDeck() {
  const [filter, setFilter] = useState<Filter>('all')
  const [active, setActive] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [move, setMove] = useState<{ kind: 'idle' | 'hop' | 'trick'; n: number }>({ kind: 'idle', n: 0 })  // replays Sherpie's jump or trick
  const [line, setLine] = useState('')
  const [dir, setDir] = useState(1)
  const [held, setHeld] = useState(false)      // pointer resting on the deck, or the visitor just steered
  const [inView, setInView] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; id: number } | null>(null)
  const swipedAt = useRef(0)                   // a swipe ends in a click; that click mustn't turn a card
  const [calm] = useState(prefersReducedMotion)   // the visitor's motion preference, read once

  const people = TRIBE.filter(p => filter === 'all' || p.team === filter)
  const n = people.length
  const at = n ? ((active % n) + n) % n : 0
  const running = !calm && !held && !flipped && inView && n > 1

  const go = (to: number, d = to > active ? 1 : -1) => {
    if (!n) return
    setActive(((to % n) + n) % n); setDir(d); setFlipped(false); setMove(m => ({ kind: 'hop', n: m.n + 1 }))
  }
  const steer = (to: number, d?: number) => { go(to, d); setHeld(true) }

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // by itself: the next teammate every few seconds, while the deck is on screen and nobody is steering
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => go(at + 1, 1), STAY_MS)
    return () => clearTimeout(t)
  })
  // after steering, hand the wheel back after a while
  useEffect(() => {
    if (!held) return
    const t = setTimeout(() => setHeld(false), RESUME_MS)
    return () => clearTimeout(t)
  }, [held, move.n])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); steer(at + 1, 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); steer(at - 1, -1) }
  }
  const down = (e: ReactPointerEvent) => { swipe.current = { x: e.clientX, id: e.pointerId } }
  const up = (e: ReactPointerEvent) => {
    const s = swipe.current; swipe.current = null
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > SWIPE) { swipedAt.current = performance.now(); steer(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1) }
  }
  // the front card leans towards the pointer (mice only)
  const lean = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || calm) return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 2 * TILT}deg`)
    e.currentTarget.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 2 * TILT}deg`)
  }
  const unlean = (e: ReactPointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry') }

  const pick = (f: Filter) => { setFilter(f); setActive(0); setFlipped(false); setMove(m => ({ kind: 'hop', n: m.n + 1 })) }
  const surprise = () => {
    if (n < 2) return
    let i = at
    while (i === at) i = Math.floor(Math.random() * n)
    steer(i, i > at ? 1 : -1)
  }
  const trick = () => {
    setLine(TRICK_LINES[Math.floor(Math.random() * TRICK_LINES.length)])
    setMove(m => ({ kind: 'trick', n: m.n + 1 })); setHeld(true)
  }
  const count = (id: Filter) => (id === 'all' ? TRIBE.length : TRIBE.filter(p => p.team === id).length)
  const person = people[at]

  return (
    <div className={styles.deck}>
      <div className={`wrap ${styles.bar}`}>
        <p className="eyebrow dot">The tribe</p>
        <div className={styles.chips} role="group" aria-label="Show a team">
          {TRIBE_FILTERS.map(f => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pick(f.id)}>
            {f.label}<span>{count(f.id)}</span>
          </button>)}
        </div>
        <button type="button" className={styles.surprise} onClick={surprise}><span aria-hidden="true">🎲</span> Surprise me</button>
        <p className={styles.counter} aria-hidden="true"><b>{pad(at + 1)}</b> / {pad(n)}</p>
      </div>

      <div className={styles.stage} ref={stage} role="region" aria-roledescription="carousel" aria-label="The tribe" onKeyDown={onKey}
        onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null }}>
        <ul className={styles.cards}>
          {people.map((p, i) => {
            let k = i - at
            if (k > n / 2) k -= n
            if (k < -n / 2) k += n
            const front = k === 0
            return <li key={`${filter}-${i}`} className={styles.slot} data-team={p.team} data-front={front} data-far={Math.abs(k) > 2}
              style={{ '--k': k, '--abs': Math.abs(k), '--c': colorOf(p), '--on': colorOf(p) === '#e2a630' ? 'var(--ink)' : '#fff' } as CSSProperties} aria-hidden={!front}>
              <button type="button" className={styles.card} tabIndex={front ? 0 : -1}
                aria-pressed={front ? flipped : undefined}
                aria-label={front ? `${p.name ?? 'Teammate'}, ${p.role}. Turn the card over` : undefined}
                onPointerMove={front ? lean : undefined} onPointerLeave={front ? unlean : undefined}
                onClick={() => { if (performance.now() - swipedAt.current < 350) return; if (front) setFlipped(f => !f); else steer(i, k > 0 ? 1 : -1) }}>
                <span className={styles.inner} data-flipped={front && flipped}>
                  <Front person={p} />
                  <Back person={p} live={front} />
                </span>
              </button>
              {/* outside the card button, so it's its own link: shown on the turned front card */}
              {front && flipped && <a className={styles.hello} href={p.hello ?? LINKS.email} target={p.hello?.startsWith('http') ? '_blank' : undefined}
                rel="noopener noreferrer">Say hi <span aria-hidden="true">↗</span></a>}
            </li>
          })}
        </ul>

        {/* Sherpie, keeping the ball up on the front card, jumping across when the deck moves; tap him for a trick */}
        {n > 0 && <button type="button" key={move.n} className={styles.runner} data-move={move.kind} style={{ '--dir': dir } as CSSProperties}
          aria-label="Tap Sherpie for a trick" onClick={trick}>
          <SherpieScene activity="runner" className={styles.runnerArt} footClass={[styles.footL, styles.footR]} armClass={[styles.armL, styles.armR]} ballClass={styles.ball} />
          {move.kind === 'trick' && <span className={styles.shout} role="status">{line}</span>}
        </button>}

        <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-label="Previous teammate" onClick={() => steer(at - 1, -1)}>←</button>
        <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next teammate" onClick={() => steer(at + 1, 1)}>→</button>
      </div>

      <div className={styles.dots} role="group" aria-label="Choose a teammate">
        {people.map((p, i) => <button key={`${filter}-${i}`} type="button" aria-label={`${p.name ?? `Teammate ${i + 1}`}, ${p.role}`} aria-current={i === at}
          style={{ '--c': colorOf(p) } as CSSProperties} onClick={() => steer(i)} />)}
      </div>
      {/* when the next teammate comes forward */}
      <div className={styles.progress} aria-hidden="true"><i key={`${move.n}-${running}`} data-run={running} style={{ '--stay': `${STAY_MS}ms` } as CSSProperties} /></div>
      <p className="sr-only" aria-live="polite">{person ? `${at + 1} of ${n}: ${person.name ?? 'Teammate'}, ${person.role}` : ''}</p>
    </div>
  )
}
