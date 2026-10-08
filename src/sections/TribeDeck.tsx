import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { SherpieScene } from '../components/brand/SherpieScene.tsx'
import { ACTIVITY_LABEL, TEAM_LABEL, TRIBE, TRIBE_FILTERS, type Teammate } from '../content/people.ts'
import { prefersReducedMotion } from '../lib/motion.ts'
import styles from './TribeDeck.module.css'

/** Every photo in assets/team, by file name without the extension (riya-sharma.webp -> riya-sharma). */
const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/team/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]),
)
const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
const pad = (n: number) => String(n).padStart(2, '0')

const STAY_MS = 4200     // how long each teammate stays in front before the next one comes forward
const RESUME_MS = 7000   // after the visitor steers, how long before the deck carries on by itself
const SWIPE = 45         // px of horizontal drag that counts as a swipe

type Filter = (typeof TRIBE_FILTERS)[number]['id']

function Front({ person }: { person: Teammate }) {
  const photo = person.name ? PHOTOS[slug(person.name)] : undefined
  return (
    <span className={styles.front}>
      <span className={styles.photo}>
        {photo
          ? <img src={photo} alt="" width="280" height="350" loading="lazy" decoding="async" draggable={false} />
          : <span className={styles.empty} aria-hidden="true">
              <svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="8" /><path d="M9 42c1.5-8.5 7.5-13 15-13s13.5 4.5 15 13" /></svg>
              <small>Photo</small>
            </span>}
      </span>
      <span className={styles.tag}>{TEAM_LABEL[person.team]}</span>
      <b className={person.name ? undefined : styles.pending}>{person.name ?? 'Name'}</b>
      <span className={styles.role}>{person.role}</span>
      <span className={styles.flipHint} aria-hidden="true">Flip me ↻</span>
    </span>
  )
}

function Back({ person }: { person: Teammate }) {
  return (
    <span className={styles.back}>
      <span className={styles.scene}>
        <SherpieScene activity={person.activity} className={styles.sceneArt} />
        <span className={styles.sceneLabel}>{ACTIVITY_LABEL[person.activity]}</span>
      </span>
      <span className={styles.backLabel}>Speciality</span>
      <span className={styles.backText}>{person.speciality ?? 'What they’re brilliant at goes here.'}</span>
      <span className={styles.backLabel}>Ask me about</span>
      <span className={styles.backSmall}>{person.askMe ?? 'Something they love talking about.'}</span>
      <span className={styles.backName}>{person.name ?? 'Name'}<i>{TEAM_LABEL[person.team]}</i></span>
    </span>
  )
}

/**
 * The tribe as a deck: one teammate in front, the rest fanned out behind. Sherpie stands on the front card
 * keeping a ball up; when the deck moves on, the front card slides back and Sherpie jumps onto the next one.
 * It moves on by itself (pausing while you point at it), and arrows, dots, swipes, arrow keys and the cards
 * behind all steer it. The front card turns over to show a speciality and that teammate's Sherpie.
 */
export function TribeDeck() {
  const [filter, setFilter] = useState<Filter>('all')
  const [active, setActive] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [hop, setHop] = useState(0)            // bumps on every move, to replay Sherpie's jump
  const [dir, setDir] = useState(1)
  const [held, setHeld] = useState(false)      // pointer resting on the deck, or the visitor just steered
  const [inView, setInView] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; id: number } | null>(null)
  const swipedAt = useRef(0)                   // a swipe ends in a click; that click mustn't turn a card
  const calm = useRef(false)

  const people = TRIBE.filter(p => filter === 'all' || p.team === filter)
  const n = people.length
  const at = n ? ((active % n) + n) % n : 0

  const go = (to: number, d = to > active ? 1 : -1) => {
    if (!n) return
    setActive(((to % n) + n) % n); setDir(d); setFlipped(false); setHop(h => h + 1)
  }
  const steer = (to: number, d?: number) => { go(to, d); setHeld(true) }

  useEffect(() => { calm.current = prefersReducedMotion() }, [])
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  // by itself: the next teammate every few seconds, while the deck is on screen and nobody is steering
  useEffect(() => {
    if (calm.current || held || flipped || !inView || n < 2) return
    const t = setTimeout(() => go(at + 1, 1), STAY_MS)
    return () => clearTimeout(t)
  })
  // after steering, hand the wheel back after a while
  useEffect(() => {
    if (!held) return
    const t = setTimeout(() => setHeld(false), RESUME_MS)
    return () => clearTimeout(t)
  }, [held, hop])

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
  const pick = (f: Filter) => { setFilter(f); setActive(0); setFlipped(false); setHop(h => h + 1) }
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
              style={{ '--k': k, '--abs': Math.abs(k) } as CSSProperties} aria-hidden={!front}>
              <button type="button" className={styles.card} tabIndex={front ? 0 : -1}
                aria-pressed={front ? flipped : undefined}
                aria-label={front ? `${p.name ?? 'Teammate'}, ${p.role}. Turn the card over` : undefined}
                onClick={() => { if (performance.now() - swipedAt.current < 350) return; if (front) setFlipped(f => !f); else steer(i, k > 0 ? 1 : -1) }}>
                <span className={styles.inner} data-flipped={front && flipped}>
                  <Front person={p} />
                  <Back person={p} />
                </span>
              </button>
            </li>
          })}
        </ul>

        {/* Sherpie, keeping the ball up on the front card, and jumping across whenever the deck moves */}
        {n > 0 && <div key={hop} className={styles.runner} data-hop={hop > 0} style={{ '--dir': dir } as CSSProperties} aria-hidden="true">
          <SherpieScene activity="runner" className={styles.runnerArt} footClass={[styles.footL, styles.footR]} armClass={[styles.armL, styles.armR]} ballClass={styles.ball} />
        </div>}

        <button type="button" className={`${styles.arrow} ${styles.prev}`} aria-label="Previous teammate" onClick={() => steer(at - 1, -1)}>←</button>
        <button type="button" className={`${styles.arrow} ${styles.next}`} aria-label="Next teammate" onClick={() => steer(at + 1, 1)}>→</button>
      </div>

      <div className={styles.dots} role="group" aria-label="Choose a teammate">
        {people.map((p, i) => <button key={`${filter}-${i}`} type="button" aria-label={`${p.name ?? `Teammate ${i + 1}`}, ${p.role}`} aria-current={i === at}
          data-team={p.team} onClick={() => steer(i)} />)}
      </div>
      <p className="sr-only" aria-live="polite">{person ? `${at + 1} of ${n}: ${person.name ?? 'Teammate'}, ${person.role}` : ''}</p>
    </div>
  )
}
