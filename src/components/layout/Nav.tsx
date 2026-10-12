import { useEffect, useRef, useState } from 'react'
import logo from '../../assets/brand/logo.png'
import { buddy, LINKS, SITE_NAV, type Page } from '../../content/site.ts'
import styles from './Nav.module.css'
import { LaunchAnnouncement } from './LaunchAnnouncement.tsx'
import { MobileDock } from './MobileDock.tsx'

const TALK = buddy('I would like to meet my Eigi and hand over a first job.', 'nav')

/**
 * The menu bar keeps only what you need at a glance: the logo, the hiring call-out, our engineers, Studio, Talk to Buddy,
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
        <a className={styles.hiring} href="/careers/" aria-label="We are hiring" aria-current={current('careers')}><span>We are hiring</span></a>
        <a className={styles.studio} href={LINKS.fde} target="_blank" rel="noopener noreferrer">Engineers</a>
        <a className={styles.studio} href={LINKS.studio}>Studio</a>
        <a className={`btn ink ${styles.talk}`} href={TALK} target="_blank" rel="noopener noreferrer">Talk to Buddy</a>
        <button ref={toggle} type="button" className={styles.toggle} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(o => !o)}>
          <span className={styles.bars} aria-hidden="true"><i /><i /></span>{open ? 'Close' : 'Menu'}
        </button>
      </div>

      <nav id="site-menu" className={styles.menu} data-open={open} aria-label="Site" onClick={e => { if ((e.target as Element).closest('a')) setOpen(false) }}>
        <div className={styles.group}>
          <p className={styles.groupName}>Explore Eigi</p>
          <ol>{SITE_NAV.explore.map((s, i) => <li key={s.href} data-wide-only={s.wide || undefined}><a href={home + s.href}><span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>{s.label}</a></li>)}</ol>
        </div>
        <div className={styles.group}>
          <p className={styles.groupName}>Company</p>
          <ul>
            {SITE_NAV.company.map(c => <li key={c.href}><a href={c.href} aria-current={current(c.page)}>{c.label}</a></li>)}
            <li><a href={LINKS.fde} target="_blank" rel="noopener noreferrer">Our engineers (FDE) ↗</a></li>
          </ul>
        </div>
        <div className={`${styles.group} ${styles.start}`}>
          <p className={styles.groupName}>Get started</p>
          <ul>
            <li><a href={buddy('I would like to meet my Eigi and hand over a first job.', 'menu')} target="_blank" rel="noopener noreferrer">Talk to Buddy on WhatsApp ↗</a></li>
            <li><a href={LINKS.email}>buddy@eigi.ai</a></li>
            <li><a href={LINKS.studio}>Studio ↗</a></li>
            <li><a href={LINKS.docs} target="_blank" rel="noopener noreferrer">Docs ↗</a></li>
          </ul>
        </div>
      </nav>
      {page === 'home' && <LaunchAnnouncement />}
      <MobileDock page={page} />
    </header>
  )
}
