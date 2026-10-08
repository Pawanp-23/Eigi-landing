import type { CSSProperties } from 'react'
import { TEAM_LABEL, TRIBE } from '../content/people.ts'
import styles from './TribeRibbon.module.css'

/** Every photo in assets/team, by file name without the extension (riya-sharma.webp -> riya-sharma). */
const PHOTOS = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/team/*.{webp,jpg,jpeg,png}', { eager: true, import: 'default' }))
    .map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]),
)
const slug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')

function Card({ person, i }: { person: (typeof TRIBE)[number]; i: number }) {
  const photo = person.name ? PHOTOS[slug(person.name)] : undefined
  return (
    <li className={styles.card} data-team={person.team} style={{ '--tilt': `${i % 2 ? 1.2 : -1.2}deg` } as CSSProperties}>
      <figure className={styles.photo}>
        {photo
          ? <img src={photo} alt={`${person.name}, ${person.role}`} width="240" height="300" loading="lazy" decoding="async" />
          : <span className={styles.empty} aria-hidden="true">
              <svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="8" /><path d="M9 42c1.5-8.5 7.5-13 15-13s13.5 4.5 15 13" /></svg>
              <small>Photo</small>
            </span>}
      </figure>
      <span className={styles.tag}>{TEAM_LABEL[person.team]}</span>
      <b className={person.name ? undefined : styles.pending}>{person.name ?? 'Name'}</b>
      <span className={styles.role}>{person.role}</span>
    </li>
  )
}

/**
 * The tribe, on a slow ribbon: everyone at Eigi, Sherpas and the Eigi team, drifting past in one line.
 * It pauses while you point at it, and holds still (scrollable instead) for anyone who prefers less motion.
 */
export function TribeRibbon() {
  const people = TRIBE.filter(p => p.name)
  const named = people.length
  return (
    <div className={styles.ribbon} style={{ '--count': TRIBE.length } as CSSProperties}>
      <p className={`wrap ${styles.label}`}><span className="eyebrow dot">The tribe</span><span className={styles.count}>{named ? `${named} of us and growing` : 'Everyone at Eigi'}</span></p>
      <div className={styles.viewport}>
        <div className={styles.track}>
          <ul aria-label="Everyone at Eigi">{TRIBE.map((p, i) => <Card key={i} person={p} i={i} />)}</ul>
          {/* a second copy so the ribbon loops without a gap; hidden from screen readers */}
          <ul aria-hidden="true" className={styles.copy}>{TRIBE.map((p, i) => <Card key={i} person={p} i={i} />)}</ul>
        </div>
      </div>
    </div>
  )
}
