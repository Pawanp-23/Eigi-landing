import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { platform, type PlatformId } from '../../content/download.ts'
import { buddy, LINKS } from '../../content/site.ts'
import { track } from '../../lib/analytics.ts'
import { directBuild, fetchRelease, type Build } from '../../lib/desktopRelease.ts'
import { macChip, visitorPlatform } from '../../lib/visitorPlatform.ts'
import './rail.css'

/** The browser never changes its mind about the machine it runs on, so there is nothing to subscribe to. */
const noChange = () => () => {}

/** Talk to Buddy on WhatsApp, the site's other primary action. */
const whatsapp = (ref: string) => buddy('I would like to scope my first workflow with Eigi.', ref)

type Machine = { you: PlatformId | null; direct: Build | null }

/**
 * Which machine the visitor is on, and the file that will surely open there (Windows, or a Mac whose browser says
 * it has Apple Silicon). Everyone else, an Intel Mac, Safari's unknown chip, Ubuntu's two commands, a phone, gets
 * /download/ with every build.
 */
function useMachine(): Machine {
  const you = useSyncExternalStore(noChange, visitorPlatform, () => null)
  const [direct, setDirect] = useState<Build | null>(null)
  useEffect(() => {
    if (you !== 'windows-x64' && you !== 'macos-arm64') return
    const stop = new AbortController()
    Promise.all([fetchRelease(stop.signal), you === 'macos-arm64' ? macChip() : Promise.resolve('apple' as const)])
      .then(([release, chip]) => { if (!stop.signal.aborted) setDirect(directBuild(release, you, chip)) })
    return () => stop.abort()
  }, [you])
  return { you, direct }
}

/** The one "Download eigi" button, naming the visitor's machine. */
export function DownloadEigi({ where, machine, className = 'btn acc' }: { where: string; machine: Machine; className?: string }) {
  const { you, direct } = machine
  return (
    <a className={className} href={direct?.url ?? '/download/'}
      onClick={() => { if (direct) track('download_click', { platform: direct.id, version: direct.version, where }) }}>
      Download eigi{you && <small>for {platform(you).name}</small>}
    </a>
  )
}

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
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])
  return <>
    <a className="skip" href="#top" data-native="1">Skip to content</a>
    <aside className={open ? 'rail open' : 'rail'} aria-label="Eigi" onClick={e => { if (open && e.target === e.currentTarget) setOpen(false) }}>
      <div className="rail-top">
        <a className="logo rail-logo" href="/" aria-label="Eigi home" />
        <button className="rail-menu" type="button" aria-expanded={open} aria-controls="rail-more" onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Menu'}</button>
      </div>
      <p className="rail-line">AI teammates and the engineers who make them stick.</p>
      <div className={children ? 'rail-acts' : 'rail-acts home'}>
        {children ?? <DownloadEigi where="rail" machine={machine} />}
        {whatsappToo && <a className={children ? 'btn line' : 'btn acc-line'} href={whatsapp('rail')} target="_blank" rel="noopener noreferrer">Text eigi on WhatsApp</a>}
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
