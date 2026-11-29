import { useEffect, useState } from 'react'
import { LINKS } from '../../content/site.ts'
import type { Machine } from '../../lib/downloadMenu.ts'
import { DownloadMenu } from './Downloads.tsx'
import './topbar.css'

const NAV = [
  { href: '/#layers', label: 'How it works' },
  { href: '/cookbook/', label: 'Cookbook' },
  { href: '/download/', label: 'Download' },
  { href: '/careers/', label: 'We are hiring', dot: true },
]

/**
 * The bar across the top of every page on a computer: the logo, the pages, Login and Download eigi, whose menu
 * holds every other way to get Eigi. It floats over the page and stays while the page scrolls. Phones keep the
 * slim row with Menu (Rail.tsx).
 */
export function TopBar({ current, machine }: { current?: string; machine: Machine }) {
  // once the page has moved, the bar settles at the top (on the download page it glides up out of the photo)
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const check = () => setMoved(scrollY > 8)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  return (
    <header className={moved ? 'tb moved' : 'tb'}>
      <div className="tb-bar">
        <a className="logo tb-logo" href="/" aria-label="Eigi home" />
        <nav className="tb-nav" aria-label="Main">
          {NAV.map(n => (
            <a key={n.href} className={n.dot ? 'tb-hire' : undefined} href={n.href}
              aria-current={n.href === current ? 'page' : undefined}>
              {n.dot && <span className="tb-dot" aria-hidden="true" />}{n.label}
            </a>
          ))}
        </nav>
        {/* the AI Workshop: opens the billboard, then registration */}
        <a className="tb-ws" href="/workshop/" aria-label="AI Workshop, registration open">
          <span className="tb-ws-dots" aria-hidden="true"><b /><b /><b /><b /></span>AI Workshop<span className="tb-ws-go" aria-hidden="true">&#8599;</span>
        </a>
        <a className="tb-login" href={LINKS.login} target="_blank" rel="noopener">Login</a>
        <DownloadMenu where="top-bar" machine={machine} split={false} align="right" className="btn acc tb-get" />
      </div>
    </header>
  )
}
