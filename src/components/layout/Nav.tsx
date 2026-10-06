import { useEffect, useRef, useState } from 'react'
import logo from '../../assets/brand/logo.png'
import { buddy, LINKS } from '../../content/site.ts'
import styles from './Nav.module.css'
import { LaunchAnnouncement } from './LaunchAnnouncement.tsx'

type Page = 'home' | 'stories' | 'humans' | 'club' | 'hiring'

/** The home page's chapters, in the order you scroll through them. */
const EXPLORE = [
  { href: '#why', label: 'Why Eigi' },
  { href: '#trap', label: 'The trap' },
  { href: '#computer', label: 'The Eigi computer' },
  { href: '#plate', label: 'Your plate' },
  { href: '#gateway', label: 'What Eigi is' },
  { href: '#climb', label: 'Your sherpas' },
]

/** The other pages. */
const COMPANY: { href: string; label: string; page: Page }[] = [
  { href: '/stories/', label: 'Success stories', page: 'stories' },
  { href: '/humans/', label: 'Humans at Eigi', page: 'humans' },
  { href: '/careers/', label: 'We are hiring', page: 'hiring' },
  { href: '/singularity-club/', label: 'Singularity Club', page: 'club' },
]

const TALK = buddy('I would like to meet my Eigi and hand over a first job.', 'nav')

/**
 * The menu bar keeps only what you need at a glance: the logo, the hiring call-out, Studio, Talk to Buddy,
 * and a Menu toggle. Everything else sits in the menu, grouped: the home page's chapters, the company's
 * pages, and ways to get started. Esc, a click outside, or picking a link closes it.
 */
export function Nav({ page = 'home' }: { page?: Page }) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const home = page === 'home' ? '' : '/'
  const current = (p: Page) => (page === p ? 'page' as const : undefined)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    const onClick = (e: MouseEvent) => { if (!header.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick) }
  }, [open])

  return (
    <header className={styles.nav} ref={header}>
      <a className={styles.brand} href={page === 'home' ? '#top' : '/'} aria-label="eigi.ai home" style={{ ['--logo' as string]: `url(${logo})` }} />

      <div className={styles.actions}>
        <a className={styles.hiring} href="/careers/" aria-label="We are hiring" aria-current={current('hiring')}><span>We are hiring</span></a>
        <a className={styles.studio} href={LINKS.studio}>Studio</a>
        <a className={`btn ink ${styles.talk}`} href={TALK} target="_blank" rel="noopener noreferrer">Talk to Buddy</a>
        <button ref={toggle} type="button" className={styles.toggle} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(o => !o)}>
          <span className={styles.bars} aria-hidden="true"><i /><i /></span>{open ? 'Close' : 'Menu'}
        </button>
      </div>

      <nav id="site-menu" className={styles.menu} data-open={open} aria-label="Site" onClick={e => { if ((e.target as Element).closest('a')) setOpen(false) }}>
        <div className={styles.group}>
          <p className={styles.groupName}>Explore Eigi</p>
          <ol>{EXPLORE.map((s, i) => <li key={s.href}><a href={home + s.href}><span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>{s.label}</a></li>)}</ol>
        </div>
        <div className={styles.group}>
          <p className={styles.groupName}>Company</p>
          <ul>{COMPANY.map(c => <li key={c.href}><a href={c.href} aria-current={current(c.page)}>{c.label}</a></li>)}</ul>
        </div>
        <div className={`${styles.group} ${styles.start}`}>
          <p className={styles.groupName}>Get started</p>
          <ul>
            <li><a href={TALK} target="_blank" rel="noopener noreferrer">Talk to Buddy on WhatsApp ↗</a></li>
            <li><a href={LINKS.email}>buddy@eigi.ai</a></li>
            <li><a href={LINKS.studio}>Studio ↗</a></li>
            <li><a href={LINKS.docs} target="_blank" rel="noopener noreferrer">Docs ↗</a></li>
          </ul>
        </div>
      </nav>
      {page === 'home' && <LaunchAnnouncement />}
    </header>
  )
}
