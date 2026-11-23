import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { buddy } from '../../content/site.ts'
import { Rail } from './Rail.tsx'
import { SiteFooter, SiteHeader } from './SiteChrome.tsx'
import './pages.css'

/** The site's pages, as the "Go deeper" cards at the foot of each page show them. */
const PAGES = [
  { path: '/download/', name: 'Eigi desktop', line: 'The whole of Eigi, in one app on your own machine.', img: 'terraces' },
  { path: '/stories/', name: 'Success stories', line: 'Real businesses with Eigis and our engineers at work.', img: 'terraces-down' },
  { path: '/humans/', name: 'Humans at Eigi', line: 'The engineers who set it up and stay.', img: 'stairway' },
  { path: '/cookbook/', name: 'The Cookbook', line: 'Copyable recipes for running a business on AI.', img: 'steps' },
  { path: '/careers/', name: 'We are hiring', line: 'Sherpa, Sensei and GTM roles.', img: 'switchback' },
  { path: '/fde/', name: 'Our engineers', line: 'Forward-deployed engineers who make AI work in the real world.', img: 'cairn' },
] as const

/** What rises in as it scrolls into view, on every page built on SitePage. */
const REVEAL = '.pgh > *, .sec h2, .sec .sec-p, .rbl li, .pc, .ric, .role, .gdg a, .pf-card, .mos img'

/** A row of figures in the home page's numbers band. Only real numbers, each with where it comes from. */
export function Stats({ items, label }: { items: { value: string; what: string; source: ReactNode }[]; label: string }) {
  return (
    <section className="rb" aria-label={label}>
      <div className="w"><ul className="rbl">
        {items.map(s => <li key={s.what}><b>{s.value}</b><span>{s.what}</span><small>{s.source}</small></li>)}
      </ul></div>
    </section>
  )
}

/**
 * A page of the site in the home page's design: its header and footer, a breadcrumb back to Eigi, the page itself,
 * then "Go deeper" (cards to the other pages) and the home page's closing call to action.
 */
export function SitePage({ id, path, crumb, labelledBy, closing = 'Start with one job.', rail, railWhatsapp = true, sectionClass, children }: {
  /** the section's id (analytics names clicks by it) */
  id: string
  /** the page's own path, so "Go deeper" shows the others */
  path?: string
  /** the breadcrumb back to Eigi; leave it out for a page that opens straight on its hero */
  crumb?: string
  labelledBy: string
  /** the closing band's headline */
  closing?: string
  /** the page's own block in the left column; a page with one is laid out in the site's two-column frame */
  rail?: ReactNode
  /** false when the page's own block already opens WhatsApp */
  railWhatsapp?: boolean
  /** an extra class on the page's section, for a page that changes its own layout (a recipe's reading view) */
  sectionClass?: string
  children: ReactNode
}) {
  useEffect(() => {
    // things rise in as they arrive; without JavaScript, or with reduced motion, they are simply there
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const items = [...document.querySelectorAll<HTMLElement>(REVEAL)]
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -8% 0px' })
    items.forEach(el => {
      const siblings = el.parentElement ? [...el.parentElement.children] : []
      el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 60}ms`)
      // only what is being watched starts hidden: parts that render later (the download page's feed) just appear
      el.classList.add('rv-w')
      io.observe(el)
    })
    document.documentElement.classList.add('rv-on')
    return () => { io.disconnect(); document.documentElement.classList.remove('rv-on') }
  }, [])

  const deeper = PAGES.filter(p => p.path !== path).slice(0, 3)
  const page = <>
    <main id="top" tabIndex={-1}>
      <section className={`pgv pgx${sectionClass ? ` ${sectionClass}` : ''}`} id={id} aria-labelledby={labelledBy}>
        {crumb && !rail && <div className="w pgb"><a className="back" href="/">&larr; Back to Eigi</a><span>{crumb}</span></div>}
        {children}

        <section className="sec gd" aria-labelledby={`${id}-deeper`}>
          <div className="w">
            <div className="hair" /><span className="lab">Go deeper</span>
            <h2 className="big" id={`${id}-deeper`}>Keep exploring.</h2>
            <div className="gdg">
              {deeper.map(p => <a key={p.path} href={p.path} style={{ '--card': `url(/lp/climb/${p.img}-960.jpg)` } as CSSProperties}><span>{p.name}</span><b>{p.line}</b><em aria-hidden="true">&rarr;</em></a>)}
            </div>
          </div>
        </section>
      </section>

      {/* in the two-column frame the closing call is the home page's: a photograph, the words on a sheet of paper */}
      <section className={rail ? 'book photo' : 'book'} aria-labelledby={`${id}-book`}
        style={rail ? { '--ph': 'url(/lp/climb/terraces-down.jpg)', '--ph-s': 'url(/lp/climb/terraces-down-960.jpg)' } as CSSProperties : undefined}>
        <div className={rail ? 'sheet' : 'w'}>
          <h2 className="big" id={`${id}-book`}>{closing}</h2>
          <p>Tell Buddy what eats your week. A real person picks it up from there.</p>
          <div className="acts">
            {/* the site's two actions; the left column's machine check upgrades data-download links */}
            <a className={rail ? 'btn acc' : 'pill'} href="/download/" data-download="">Download eigi</a>
            <a className={rail ? 'btn acc-line' : 'pill o'} href={buddy('I would like to scope my first workflow with Eigi.', id)} target="_blank" rel="noopener noreferrer">Text eigi on WhatsApp</a>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter current={path} />
  </>
  if (rail) return <div className="frame"><Rail current={path} whatsappToo={railWhatsapp}>{rail}</Rail><div className="frame-main">{page}</div></div>
  return <><SiteHeader current={path} />{page}</>
}
