import logo from '../../assets/brand/logo.png'
import { buddy, LINKS, SITE_NAV, type Page } from '../../content/site.ts'
import { Sherpie } from '../brand/Sherpie.tsx'
import styles from './Footer.module.css'
import { TribeParade } from './TribeParade.tsx'

const YEAR = new Date().getFullYear()

/**
 * The end of every page: one last ask in a dark inked card, then the site's map in the same groups as the
 * menu (from SITE_NAV, so the two never drift apart), the tribe walking along the ground, and a strip with
 * the year and a way back up.
 */
export function Footer({ page = 'home' }: { page?: Page }) {
  const home = page === 'home' ? '' : '/'
  const current = (p: Page) => (page === p ? 'page' as const : undefined)
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <section className={styles.cta} aria-labelledby="footer-cta">
          <Sherpie hands className={styles.peek} lines={['Ready when you are.', 'One workflow is a good place to begin.', 'Buddy’s really nice. I promise.']} />
          <p className={styles.eyebrow}>Your next chapter</p>
          <h2 id="footer-cta">Keep the ambition. <span className="serif">Lose the busywork.</span></h2>
          <p className={styles.lede}>You don’t need an AI roadmap to start. Tell Buddy the job you’d hand over first.</p>
          <div className={styles.ctas}>
            <a className={styles.whatsapp} href={buddy('I want to start using AI in my business.', 'footer')} target="_blank" rel="noopener noreferrer">Talk to Buddy on WhatsApp ↗</a>
            <a className={styles.mail} href={LINKS.email}>buddy@eigi.ai</a>
          </div>
        </section>

        <nav className={styles.map} aria-label="Site map">
          <div className={styles.brand}>
            <a className={styles.logo} href={page === 'home' ? '#top' : '/'} aria-label="eigi.ai home" style={{ ['--logo' as string]: `url(${logo})` }} />
            <p>AI teammates that do the real work, and a real engineer who sets them up and stays.</p>
          </div>
          <div className={`${styles.group} ${styles.explore}`}>
            <p className={styles.groupName}>Explore Eigi</p>
            <ul>{SITE_NAV.explore.map(s => <li key={s.href}><a href={home + s.href}>{s.label}</a></li>)}</ul>
          </div>
          <div className={styles.group}>
            <p className={styles.groupName}>Company</p>
            <ul>
              {SITE_NAV.company.map(c => <li key={c.href}><a href={c.href} aria-current={current(c.page)}>{c.label}</a></li>)}
              <li><a href={LINKS.fde}>Our engineers (FDE)</a></li>
            </ul>
          </div>
          <div className={styles.group}>
            <p className={styles.groupName}>Get started</p>
            <ul>
              <li><a href={LINKS.studio}>Go to Studio</a></li>
              <li><a href={LINKS.docs} target="_blank" rel="noopener noreferrer">Documentation ↗</a></li>
              <li><a href={LINKS.email}>buddy@eigi.ai</a></li>
            </ul>
          </div>
          <div className={styles.group}>
            <p className={styles.groupName}>Legal</p>
            <ul>{SITE_NAV.legal.map(l => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}</ul>
          </div>
        </nav>

        <TribeParade />

        {/* the people who make it happen, who just walked past */}
        <p className={styles.meet}>
          <span>You’ve seen what Eigi does. <span className="serif">Now meet who makes it happen.</span></span>
          <a href={LINKS.fde}>Visit our engineers <span aria-hidden="true">→</span></a>
        </p>

        <div className={styles.strip}>
          <span>© {YEAR} Eigi</span>
          <a className={styles.top} href="#top">Back to the top ↑</a>
        </div>
      </div>
    </footer>
  )
}
