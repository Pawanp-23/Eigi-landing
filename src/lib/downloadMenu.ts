/*
 * The Download eigi menu: every way to get Eigi in one short list (the three desktop builds, the Chrome extension
 * and the full download page). It opens under any Download eigi button with a chevron, on hover and on click.
 *
 * It is written once, as HTML, so the home page's own markup (which React does not render) and the React parts of
 * the site show the very same list. Until the release feed answers, the desktop rows lead to /download/; once it
 * has, `applyRelease` points each row at its file.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { PLATFORMS, type PlatformId } from '../content/download.ts'
import { LINKS } from '../content/site.ts'
import { track } from './analytics.ts'
import { directBuild, fetchRelease, type Build, type Release } from './desktopRelease.ts'
import { macChip, visitorPlatform } from './visitorPlatform.ts'

const APPLE = '<path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>'
const WINDOWS = '<path d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z"/>'

/** The marks for each machine, as inline SVG that takes the text colour. */
export function machineIcon(kind: PlatformId | 'chrome', size = 16, hole = 'var(--paper)') {
  const open = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"`
  if (kind === 'macos-arm64') return `${open} fill="currentColor">${APPLE}</svg>`
  if (kind === 'windows-x64') return `${open} fill="currentColor">${WINDOWS}</svg>`
  if (kind === 'linux-x64') return `${open} fill="none"><circle cx="12" cy="12" r="6.4" stroke="currentColor" stroke-width="2.3" stroke-dasharray="9.2 4.2" transform="rotate(-8 12 12)"/><circle cx="20.4" cy="12" r="2.4" fill="currentColor"/><circle cx="7.8" cy="4.73" r="2.4" fill="currentColor"/><circle cx="7.8" cy="19.27" r="2.4" fill="currentColor"/></svg>`
  return `${open}><circle cx="12" cy="12" r="11" fill="currentColor"/><circle cx="12" cy="12" r="5.2" fill="${hole}"/><circle cx="12" cy="12" r="3.7" fill="currentColor"/><g stroke="${hole}" stroke-width="1.5" stroke-linecap="round"><path d="M12 6.8H22"/><path d="M16.5 14.6L11.5 23.2"/><path d="M7.5 14.6L2.5 6"/></g></svg>`
}

/** The chevron on a split button. */
export const CHEVRON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'

/** How each machine is named in the menu, and what the visitor ends up with. */
const ROWS: Record<PlatformId, { label: string; tail: string }> = {
  'macos-arm64': { label: 'macOS, Apple Silicon', tail: '.dmg ↓' },
  'windows-x64': { label: 'Windows 10 and 11', tail: '.exe ↓' },
  'linux-x64': { label: 'Ubuntu 24.04 and later', tail: '.deb ↓' },
}

/** Where a desktop row leads before the feed has answered, or when its build is not out. */
const FALLBACK = '/download/#machines'

/** The menu's box: one row per machine, the extension, then every download. */
export function menuHtml(release: Release | null = null) {
  const rows = PLATFORMS.map(p => {
    const build = release?.state === 'ready' ? release.builds.find(b => b.id === p.id) : undefined
    return `<a role="menuitem" data-dl="${p.id}" href="${build?.url ?? FALLBACK}">${machineIcon(p.id)}${ROWS[p.id].label}<small>${ROWS[p.id].tail}</small></a>`
  }).join('')
  return `<div class="dd-box" role="menu" aria-label="Download eigi">${rows}`
    + `<a role="menuitem" data-dl="chrome" href="${LINKS.chrome}" target="_blank" rel="noopener">${machineIcon('chrome')}Chrome extension<small>Web Store ↗</small></a>`
    + `<hr><a class="all" role="menuitem" href="/download/">All downloads →</a></div>`
}

/** Points every desktop row already in the page (the home page's markup included) at its file. */
export function applyRelease(release: Release | null) {
  if (release?.state !== 'ready') return
  for (const b of release.builds) {
    document.querySelectorAll<HTMLAnchorElement>(`a[data-dl="${b.id}"]`).forEach(a => { a.href = b.url })
  }
}

// one read of the feed per page load, shared by the bar, the menus and the closing call
let once: Promise<Release> | null = null
export const releaseOnce = () => (once ??= fetchRelease())

/** The release, once the feed has answered (null until then, and while the page is pre-rendered). */
export function useRelease() {
  const [release, setRelease] = useState<Release | null>(null)
  useEffect(() => {
    let live = true
    void releaseOnce().then(r => { if (live) setRelease(r) })
    return () => { live = false }
  }, [])
  return release
}

/**
 * Clicks on a menu row are counted like any other download (the row's machine, the version and where on the page
 * it was), wherever the menu is. One listener for the whole page.
 */
export function useMenuTracking() {
  useEffect(() => {
    const off = new AbortController()
    document.addEventListener('click', e => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-dl]')
      if (!a) return
      const id = a.dataset.dl as PlatformId | 'chrome'
      const where = a.closest('[data-where]')?.getAttribute('data-where') || 'menu'
      // the extension's row is an outside link, which the site's own click tracking already counts
      if (id !== 'chrome' && !a.href.includes(FALLBACK)) {
        const version = a.href.match(/(\d+\.\d+\.\d+)/)?.[1] ?? ''
        track('download_click', { platform: id, version, where })
      }
    }, { signal: off.signal })
    return () => off.abort()
  }, [])
}

/** The browser never changes its mind about the machine it runs on, so there is nothing to subscribe to. */
const noChange = () => () => {}

export type Machine = { you: PlatformId | null; direct: Build | null }

/**
 * Which machine the visitor is on, and the file that will surely open there (Windows, or a Mac whose browser says
 * it has Apple Silicon). Everyone else, an Intel Mac, Safari's unknown chip, Ubuntu's two commands, a phone, gets
 * /download/ with every build.
 */
export function useMachine(): Machine {
  const you = useSyncExternalStore(noChange, visitorPlatform, () => null)
  const [direct, setDirect] = useState<Build | null>(null)
  useEffect(() => {
    if (you !== 'windows-x64' && you !== 'macos-arm64') return
    let live = true
    Promise.all([releaseOnce(), you === 'macos-arm64' ? macChip() : Promise.resolve('apple' as const)])
      .then(([release, chip]) => { if (live) setDirect(directBuild(release, you, chip)) })
    return () => { live = false }
  }, [you])
  return { you, direct }
}

/** The same split button as plain HTML, for the home page's markup (React does not render that part). */
export const downloadMenuHtml = (where: string, up = false) =>
  `<div class="dd${up ? ' up' : ''}" data-where="${where}"><div class="dd-split"><a class="btn acc" href="/download/" data-download>Download eigi</a>`
  + `<button class="btn acc dd-more" type="button" aria-label="Other ways to get eigi" aria-haspopup="menu">${CHEVRON}</button></div>`
  + `<div class="dd-menu">${menuHtml()}</div></div>`
