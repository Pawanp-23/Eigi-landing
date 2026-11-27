import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { readFeed, type Release } from '../../lib/desktopRelease.ts'
import type { MacChip } from '../../lib/visitorPlatform.ts'
import type { PlatformId } from '../../content/download.ts'
import { DownloadPage, Lead } from './DownloadPage.tsx'

const sha = 'a'.repeat(64)
const FEED = 'https://downloads.eigi.ai/desktop/stable/latest.json'
const at = (name: string) => `https://downloads.eigi.ai/desktop/stable/${name}`
const ALL = readFeed({
  schema: 1, channel: 'stable', updated_at: '2026-11-19T09:12:04Z',
  platforms: {
    'macos-arm64': { version: '1.0.0', url: at('macos-arm64/Eigi-1.0.0-mac-arm64.dmg'), sha256: sha, bytes: 326520570 },
    'windows-x64': { version: '1.0.0', url: at('windows-x64/Eigi-Setup-1.0.0-x64.exe'), sha256: sha, bytes: 333000000 },
    'linux-x64': { version: '1.0.0', url: at('../apt/pool/main/e/eigi/eigi_1.0.0_amd64.deb'), sha256: sha, bytes: 310000000 },
  },
}, FEED)
const MAC_ONLY = readFeed({
  schema: 1, channel: 'stable', platforms: { 'macos-arm64': { version: '1.0.0', url: at('macos-arm64/a.dmg'), sha256: sha, bytes: 326520570 } },
}, FEED)

const lead = (release: Release | null, you: PlatformId | null, chip: MacChip = 'unknown') =>
  renderToStaticMarkup(<Lead release={release} you={you} chip={chip} />)

/** What a visitor can click. A state that offers nothing to click is a dead end, which is what we are checking for. */
const actions = (html: string) => [...html.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m => m[2].replace(/<[^>]+>/g, ''))

describe('the top of the download page', () => {
  it('gives a Mac visitor the Mac file, with what it needs beside it', () => {
    const html = lead(ALL, 'macos-arm64', 'apple')
    expect(html).toContain('Download for Mac')
    expect(html).toContain(at('macos-arm64/Eigi-1.0.0-mac-arm64.dmg'))
    expect(html).toContain('Apple Silicon, M1 and later. 1.0.0, 311 MB.')
    expect(html).toContain('Signed and notarised by Eigi.')
  })

  it('warns every Mac about Intel, even the ones whose chip we could not read', () => {
    expect(lead(ALL, 'macos-arm64', 'unknown')).toContain('There is no Intel build')
  })

  it('offers an Intel Mac no file at all, and a way on instead', () => {
    const html = lead(ALL, 'macos-arm64', 'intel')
    expect(html).toContain('Eigi needs a Mac with Apple Silicon, an M1 or later. There is no Intel build.')
    expect(html).not.toContain('.dmg')
    expect(actions(html)).toEqual(['Open Eigi Studio'])
  })

  it('says plainly when this machine is the one still to come', () => {
    const html = lead(MAC_ONLY, 'windows-x64')
    expect(html).toContain('Eigi for Windows is not out yet.')
    expect(html).not.toContain('.exe')
    expect(actions(html)).toEqual(['Open Eigi Studio'])
  })

  it('leaves a phone to the cards rather than pushing a file at it', () => {
    const html = lead(ALL, null)
    expect(html).toContain('Every machine Eigi runs on is below.')
    expect(actions(html)).toEqual([])
  })

  it('says the release has not happened yet, and still leaves two things to do', () => {
    const html = lead({ state: 'none' }, 'macos-arm64')
    expect(html).toContain('The desktop app is not out yet.')
    expect(actions(html)).toEqual(['Check again', 'Open Eigi Studio'])
  })

  it('owns a download service it cannot reach', () => {
    const html = lead({ state: 'error' }, 'windows-x64')
    expect(html).toContain('We could not reach the download service just now.')
    expect(actions(html)).toEqual(['Check again', 'Open Eigi Studio'])
  })

  it('holds the space while the feed is being read, and offers nothing half-made', () => {
    const html = lead(null, 'macos-arm64')
    expect(html).toContain('dl-wait')
    expect(actions(html)).toEqual([])
    expect(html).not.toMatch(/href="http/)
  })
})

describe('the page itself, as it is first served', () => {
  const html = renderToStaticMarkup(<DownloadPage />)

  it('is readable before any of it has run: the headline, the machines, and no false promise', () => {
    expect(html).toContain('Eigi, on your own machine.')
    expect(html).toContain('macOS')
    expect(html).toContain('Windows')
    expect(html).toContain('Ubuntu')
    expect(html).not.toContain('Download for Mac')   // nothing is offered until the feed has been read
  })

  it('shows a machine with nothing published as a card you cannot click', () => {
    // the three machines, once each, in the cards under the hero
    expect(html.match(/Not out yet/g)).toHaveLength(3)
    expect(html).not.toMatch(/<a[^>]*href[^>]*>(?:(?!<\/a>)[\s\S])*Not out yet/)
  })

  it('offers the Chrome extension beside the three machines', () => {
    expect(html).toContain('Add to Chrome')
    expect(html).toContain('https://chromewebstore.google.com/detail/eigi/fkddjdeohepbcdhapflholpobpbnohfg')
  })

  it('keeps the Ubuntu commands and the checksums off the page until there is something to say', () => {
    expect(html).not.toContain('sudo apt install')
    expect(html).not.toContain('Check what you downloaded')
  })
})
