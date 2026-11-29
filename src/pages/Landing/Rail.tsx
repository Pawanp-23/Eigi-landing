import { useEffect, useState, type ReactNode } from 'react'
import { platform } from '../../content/download.ts'
import { buddy, LINKS } from '../../content/site.ts'
import { track } from '../../lib/analytics.ts'
import { applyRelease, type Machine, useMachine, useMenuTracking, useRelease } from '../../lib/downloadMenu.ts'
import { DownloadEigi } from './Downloads.tsx'
import './rail.css'
// after rail.css: on a computer the bar takes over the column's logo and links
import { TopBar } from './TopBar.tsx'

/** Talk to Buddy on WhatsApp, the site's other primary action. */
const whatsapp = (ref: string) => buddy('I would like to scope my first workflow with Eigi.', ref)

/** The page's other Download eigi links (written as plain markup with data-download) get the same machine. */
function useDownloadLinks({ you, direct }: Machine) {
  useEffect(() => {
    if (!you) return
    const off = new AbortController()
    document.querySelectorAll<HTMLAnchorElement>('a[data-download]').forEach(a => {
      if (direct) a.href = direct.url
      if (!a.querySelector('small')) a.insertAdjacentHTML('beforeend', `<small>for ${platform(you).name}</small>`)
      if (direct) a.addEventListener('click', () => track('download_click', { platform: direct.id, version: direct.version, where: a.closest('section[id], footer')?.id || 'footer' }), { signal: off.signal })
    })
    return () => off.abort()
  }, [you, direct])
}

const NAV = [
  { href: '/#layers', label: 'How it works' },
  { href: '/cookbook/', label: 'Cookbook' },
  { href: '/download/', label: 'Download' },
  { href: LINKS.login, label: 'Login', external: true },
  { href: '/careers/', label: 'We are hiring' },
  { href: '/workshop/', label: 'AI Workshop' },
]

/**
 * The left column, after exe.dev: it stays put while the page scrolls past, so the name, the one line and the
 * ways in are always in view. `children` is the page's own block (the downloads on /download/, applying on
 * /careers/, building together on /fde/); without it the column leads with Download eigi. A page whose own block
 * already opens WhatsApp leaves out the second WhatsApp button (`whatsappToo`).
 */
export function Rail({ current, children, whatsappToo = true }: { current?: string; children?: ReactNode; whatsappToo?: boolean }) {
  // phones: the column folds into one row (logo and Menu); the links and the Discord link open from Menu
  const [open, setOpen] = useState(false)
  // the phone menu is a drawer: Escape closes it
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])
  const machine = useMachine()
  useDownloadLinks(machine)
  // the menus written as plain markup (the home page's) get their files once the feed answers
  const release = useRelease()
  useEffect(() => applyRelease(release), [release])
  useMenuTracking()
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])
  return <>
    <a className="skip" href="#top" data-native="1">Skip to content</a>
    <TopBar current={current} machine={machine} />
    <aside className={`rail${open ? ' open' : ''}${children ? '' : ' bare'}`} aria-label="Eigi" onClick={e => { if (open && e.target === e.currentTarget) setOpen(false) }}>
      <div className="rail-top">
        <a className="logo rail-logo" href="/" aria-label="Eigi home" />
        {/* phones: the AI Workshop stays in view beside Menu */}
        <a className="rail-ws" href="/workshop/" aria-label="AI Workshop"><b>AI&nbsp;</b>Workshop<span aria-hidden="true">&#8599;</span></a>
        <button className="rail-menu" type="button" aria-expanded={open} aria-controls="rail-more" onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Menu'}</button>
      </div>
      <p className="rail-line">AI teammates and the engineers who make them stick.</p>
      <div className={children ? 'rail-acts' : 'rail-acts home'}>
        {children ?? <DownloadEigi where="rail" machine={machine} />}
        {whatsappToo && <a className={children ? 'btn line rail-wa' : 'btn acc-line rail-wa'} href={whatsapp('rail')} target="_blank" rel="noopener noreferrer">Text eigi on WhatsApp</a>}
      </div>
      <div className="rail-more" id="rail-more" onClick={e => { if ((e.target as Element).closest('a')) setOpen(false) }}>
      <a className="rail-discord" href={LINKS.discord} target="_blank" rel="noopener noreferrer">Join the eigi Discord<span aria-hidden="true"> ↗</span></a>
      <nav className="rail-nav" aria-label="Main">
        <ul>{NAV.map(n => (
          <li key={n.href}><a href={n.href} aria-current={n.href === current ? 'page' : undefined}
            {...(n.external ? { target: '_blank', rel: 'noopener' } : {})}>{n.label}</a></li>
        ))}</ul>
      </nav>
      </div>
    </aside>
    {/* phones: the two primary actions stay at the bottom of the screen */}
    <div className="act-bar" role="region" aria-label="Get started">
      <DownloadEigi where="action-bar" machine={machine} />
      <a className="btn acc-line" href={whatsapp('action-bar')} target="_blank" rel="noopener noreferrer">Text eigi on WhatsApp</a>
    </div>
  </>
}
