import logo from '../../assets/brand/logo.png'
import { buddy, LINKS } from '../../content/site.ts'
import styles from './Nav.module.css'
import { LaunchAnnouncement } from './LaunchAnnouncement.tsx'

const SECTIONS = [
  { href: '#why', label: 'Why Eigi' },
  { href: '#computer', label: 'Computer' },
  { href: '#plate', label: 'Your plate' },
  { href: '#gateway', label: 'Gateway' },
  { href: '#climb', label: 'Sherpas' },
]

/** Secondary pages link back to sections on the home page. */
export function Nav({ page = 'home' }: { page?: 'home' | 'stories' | 'humans' | 'club' | 'hiring' }) {
  const home = page === 'home' ? '' : '/'
  const links = <>
    {SECTIONS.map(s => <li key={s.href}><a href={home + s.href}>{s.label}</a></li>)}
    <li><a className={styles.hiring} href="/careers/" aria-current={page === 'hiring' ? 'page' : undefined}>We are hiring</a></li>
    <li><a href="/humans/" aria-current={page === 'humans' ? 'page' : undefined}>Humans at Eigi</a></li>
    <li><a href="/stories/" aria-current={page === 'stories' ? 'page' : undefined}>Success stories</a></li>
  </>
  return (
    <header className={styles.nav}>
      <a className={styles.brand} href={page === 'home' ? '#top' : '/'} aria-label="eigi.ai home" style={{ ['--logo' as string]: `url(${logo})` }} />
      <a className={styles.mobileHiring} href="/careers/" aria-label="We are hiring" aria-current={page === 'hiring' ? 'page' : undefined}>Hiring</a>
      <nav className={styles.desktopMenu} aria-label="Sections"><ul>{links}</ul></nav>
      <div className={styles.actions}>
        <a className={styles.studio} href={LINKS.studio}>Studio</a>
        <a className="btn ink" href={buddy('I would like to meet my Eigi and hand over a first job.', 'nav')} target="_blank" rel="noopener noreferrer">Talk to Buddy</a>
      </div>
      <details className={styles.mobileMenu}>
        <summary>Menu</summary>
        <nav aria-label="Mobile sections"><ul>{links}</ul></nav>
      </details>
      {page === 'home' && <LaunchAnnouncement />}
    </header>
  )
}
