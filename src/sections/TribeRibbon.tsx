import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { TEAM_LABEL, TRIBE, TRIBE_FILTERS, type Teammate } from '../content/people.ts'
import { prefersReducedMotion } from '../lib/motion.ts'
import styles from './TribeRibbon.module.css'

/** Every photo in assets/team, by file name without the extension (riya-sharma.webp -> riya-sharma). */
const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/team/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]),
)
const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')

const DRIFT = 38          // px per second, the ribbon's calm pace
const SCROLL_PUSH = 0.9   // how much page scrolling pushes the ribbon along
const DRAG_THRESHOLD = 6  // px of movement before a press counts as a drag, not a tap

type Filter = (typeof TRIBE_FILTERS)[number]['id']

function Card({ person, i, flipped, dim, copy = false, onFlip }: { person: Teammate; i: number; flipped: boolean; dim: boolean; copy?: boolean; onFlip: (e: ReactMouseEvent) => void }) {
  const photo = person.name ? PHOTOS[slug(person.name)] : undefined
  const name = person.name ?? 'Name'
  return (
    <li className={styles.slot} data-team={person.team} data-dim={dim} style={{ '--tilt': `${i % 2 ? 1.2 : -1.2}deg` } as CSSProperties}>
      <button type="button" className={styles.card} aria-pressed={flipped} tabIndex={copy ? -1 : 0}
        aria-label={copy ? undefined : `${name}, ${person.role}. Turn the card over`} onClick={onFlip}>
        <span className={styles.front}>
          <span className={styles.photo}>
            {photo
              ? <img src={photo} alt="" width="240" height="300" loading="lazy" decoding="async" draggable={false} />
              : <span className={styles.empty} aria-hidden="true">
                  <svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="8" /><path d="M9 42c1.5-8.5 7.5-13 15-13s13.5 4.5 15 13" /></svg>
                  <small>Photo</small>
                </span>}
          </span>
          <span className={styles.tag}>{TEAM_LABEL[person.team]}</span>
          <b className={person.name ? undefined : styles.pending}>{name}</b>
          <span className={styles.role}>{person.role}</span>
        </span>
        <span className={styles.back} aria-hidden={!flipped}>
          <span className={styles.backTag}>{TEAM_LABEL[person.team]}</span>
          <span className={styles.backLabel}>Superpower</span>
          <span className={styles.backText}>{person.superpower ?? 'Their superpower goes here.'}</span>
          <span className={styles.backLabel}>Ask me about</span>
          <span className={styles.backText}>{person.askMe ?? 'Something they love talking about.'}</span>
          <span className={styles.backName}>{name}</span>
        </span>
      </button>
    </li>
  )
}

/**
 * The tribe, on a ribbon you can play with: it drifts on its own, page scrolling pushes it along (up scrolls run
 * it backwards), you can grab and fling it, cards turn over to show a superpower, and chips pick out a team.
 * With less motion it holds still, but dragging and turning cards still work.
 */
export function TribeRibbon() {
  const [filter, setFilter] = useState<Filter>('all')
  const [flipped, setFlipped] = useState<number | null>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const motion = useRef({ x: 0, push: 0, dragging: false, startX: 0, lastX: 0, lastT: 0, fling: 0, moved: 0, hover: false, visible: true })

  useEffect(() => {
    const v = viewport.current, t = track.current
    if (!v || !t) return
    const m = motion.current
    const calm = prefersReducedMotion()
    let frame = 0, last = performance.now(), lastScroll = window.scrollY

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!m.dragging) {
        const drift = calm || m.hover ? 0 : DRIFT
        m.x -= (drift + m.push + m.fling) * dt
        // scroll pushes and flings fade back to the calm drift, over about half a second
        m.push *= Math.pow(0.2, dt); m.fling *= Math.pow(0.05, dt)
        if (Math.abs(m.fling) < 1) m.fling = 0
      }
      const half = t.scrollWidth / 2             // the second copy starts here, so wrapping is seamless
      if (half > 0) { m.x %= half; if (m.x > 0) m.x -= half }
      t.style.transform = `translate3d(${m.x}px, 0, 0)`
      frame = m.visible ? requestAnimationFrame(tick) : 0
    }
    const onScroll = () => {
      const y = window.scrollY, d = y - lastScroll; lastScroll = y
      if (!calm && m.visible) m.push = Math.max(-420, Math.min(420, m.push + d * SCROLL_PUSH * 6))   // only while it's on screen
    }
    // only run while the ribbon is on screen
    const io = new IntersectionObserver(([e]) => {
      m.visible = e.isIntersecting
      if (m.visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
    })
    io.observe(v)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { cancelAnimationFrame(frame); io.disconnect(); window.removeEventListener('scroll', onScroll) }
  }, [])

  // grab and fling
  const down = (e: ReactPointerEvent) => {
    if (e.button !== 0) return
    const m = motion.current
    Object.assign(m, { dragging: true, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), fling: 0, moved: 0 })
  }
  const move = (e: ReactPointerEvent) => {
    const m = motion.current
    if (!m.dragging) return
    const dx = e.clientX - m.lastX, now = performance.now()
    m.moved = Math.max(m.moved, Math.abs(e.clientX - m.startX))
    if (m.moved > DRAG_THRESHOLD && !viewport.current?.hasPointerCapture(e.pointerId)) viewport.current?.setPointerCapture(e.pointerId)
    m.x += dx
    m.fling = -dx / Math.max(1, now - m.lastT) * 1000 * 0.6   // px/s, turned into a glide on release
    m.lastX = e.clientX; m.lastT = now
  }
  const up = () => { motion.current.dragging = false }

  const flip = (i: number, e: ReactMouseEvent) => {
    // a mouse or touch press that moved was a drag, not a tap; a key press (detail 0) always turns the card
    if (e.detail !== 0 && motion.current.moved > DRAG_THRESHOLD) return
    setFlipped(f => (f === i ? null : i))
  }
  const count = (id: Filter) => (id === 'all' ? TRIBE.length : TRIBE.filter(p => p.team === id).length)

  return (
    <div className={styles.ribbon} style={{ '--count': TRIBE.length } as CSSProperties}>
      <div className={`wrap ${styles.bar}`}>
        <p className="eyebrow dot">The tribe</p>
        <div className={styles.chips} role="group" aria-label="Show a team">
          {TRIBE_FILTERS.map(f => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}<span>{count(f.id)}</span>
          </button>)}
        </div>
        <p className={styles.hint} aria-hidden="true">Drag it · tap a card</p>
      </div>
      <div className={styles.viewport} ref={viewport} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerEnter={() => { motion.current.hover = true }} onPointerLeave={() => { motion.current.hover = false; up() }}>
        <div className={styles.track} ref={track}>
          <ul aria-label="Everyone at Eigi">
            {TRIBE.map((p, i) => <Card key={i} person={p} i={i} flipped={flipped === i} dim={filter !== 'all' && p.team !== filter} onFlip={e => flip(i, e)} />)}
          </ul>
          {/* a second copy so the ribbon loops without a gap; hidden from screen readers and the keyboard */}
          <ul aria-hidden="true">
            {TRIBE.map((p, i) => <Card key={i} person={p} i={i} copy flipped={flipped === i} dim={filter !== 'all' && p.team !== filter} onFlip={e => flip(i, e)} />)}
          </ul>
        </div>
      </div>
    </div>
  )
}
