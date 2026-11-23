import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildFor, directBuild, fetchRelease, leadFor, published, readFeed, shortSha, size, type Release } from './desktopRelease.ts'

const FEED = 'https://downloads.eigi.ai/desktop/stable/latest.json'
const sha = (n: string) => n.repeat(64).slice(0, 64)

const entry = (name: string, over: Record<string, unknown> = {}) => ({
  version: '1.0.0',
  url: `https://downloads.eigi.ai/desktop/stable/${name}`,
  sha256: sha('a'),
  bytes: 326520570,
  source_commit: '879eedd95ebddef08079b5c936e70b67f56bf320',
  ...over,
})

const feed = (platforms: Record<string, unknown>) => ({
  schema: 1, channel: 'stable', platforms, updated_at: '2026-11-19T09:12:04Z',
})

const ALL = feed({
  'macos-arm64': entry('macos-arm64/Eigi-1.0.0-mac-arm64.dmg'),
  'windows-x64': entry('windows-x64/Eigi-Setup-1.0.0-x64.exe', { bytes: 333000000 }),
  'linux-x64': entry('../apt/pool/main/e/eigi/eigi_1.0.0_amd64.deb', { bytes: 310000000 }),
})

describe('reading what is published', () => {
  it('takes the version, the link, the size and the file name from the feed', () => {
    const release = readFeed(ALL, FEED)
    expect(release.state).toBe('ready')
    if (release.state !== 'ready') return
    expect(release.builds.map(b => b.id)).toEqual(['macos-arm64', 'windows-x64', 'linux-x64'])
    expect(release.builds[0].file).toBe('Eigi-1.0.0-mac-arm64.dmg')
    expect(release.builds[2].file).toBe('eigi_1.0.0_amd64.deb')
    expect(release.updated?.getUTCFullYear()).toBe(2026)
  })

  it('is happy with one platform, because each is published on its own', () => {
    const release = readFeed(feed({ 'macos-arm64': entry('macos-arm64/Eigi-1.0.0-mac-arm64.dmg') }), FEED)
    expect(release.state).toBe('ready')
    expect(buildFor(release, 'macos-arm64')).not.toBeNull()
    expect(buildFor(release, 'windows-x64')).toBeNull()
  })

  it('says nothing is out when the feed holds no platform', () => {
    expect(readFeed(feed({}), FEED).state).toBe('none')
  })

  it('treats a feed it cannot make sense of as a failure, not as an empty release', () => {
    expect(readFeed(null, FEED).state).toBe('error')
    expect(readFeed('<html>404</html>', FEED).state).toBe('error')
    expect(readFeed({ schema: 1 }, FEED).state).toBe('error')
  })
})

describe('an entry that cannot be trusted is dropped, not shown', () => {
  const only = (over: Record<string, unknown>) => readFeed(feed({ 'macos-arm64': entry('macos-arm64/a.dmg', over) }), FEED)

  it('refuses a link to any other host', () => {
    expect(only({ url: 'https://downloads.evil.example/a.dmg' }).state).toBe('none')
    expect(only({ url: 'https://downloads.eigi.ai.evil.example/a.dmg' }).state).toBe('none')
  })

  it('refuses a link that is not https, a javascript: one above all', () => {
    expect(only({ url: 'javascript:alert(1)' }).state).toBe('none')
    expect(only({ url: 'http://downloads.eigi.ai/desktop/stable/a.dmg' }).state).toBe('none')
    expect(only({ url: 'data:text/html,hi' }).state).toBe('none')
  })

  it('allows a made-up feed on this computer, so the page can be tried before a release exists', () => {
    const local = 'http://127.0.0.1:8232/latest.json'
    const made = { 'macos-arm64': entry('a.dmg', { url: 'http://127.0.0.1:8232/Eigi-1.0.0-mac-arm64.dmg' }) }
    expect(readFeed(feed(made), local).state).toBe('ready')
    // and even there, only its own origin
    expect(readFeed(feed({ 'macos-arm64': entry('a.dmg', { url: 'http://127.0.0.1:9999/x.dmg' }) }), local).state).toBe('none')
  })

  it('refuses a version, a checksum or a size that is not one', () => {
    expect(only({ version: 'latest' }).state).toBe('none')
    expect(only({ sha256: 'deadbeef' }).state).toBe('none')
    expect(only({ bytes: 0 }).state).toBe('none')
    expect(only({ bytes: '326520570' }).state).toBe('none')
  })

  it('keeps the platforms that are whole when one of them is not', () => {
    const release = readFeed(feed({
      'macos-arm64': entry('macos-arm64/a.dmg', { sha256: 'nope' }),
      'windows-x64': entry('windows-x64/b.exe'),
    }), FEED)
    expect(release.state).toBe('ready')
    if (release.state !== 'ready') return
    expect(release.builds.map(b => b.id)).toEqual(['windows-x64'])
  })
})

describe('asking the download service', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reads a published feed', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(ALL), { status: 200 })))
    expect((await fetchRelease(undefined, FEED)).state).toBe('ready')
  })

  it('treats a file that is not there yet as a release that has not happened', async () => {
    for (const status of [403, 404]) {
      vi.stubGlobal('fetch', vi.fn(async () => new Response('<Error/>', { status })))
      expect((await fetchRelease(undefined, FEED)).state, String(status)).toBe('none')
    }
  })

  it('treats a server that is unwell, or no network at all, as a failure we own', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })))
    expect((await fetchRelease(undefined, FEED)).state).toBe('error')
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))
    expect((await fetchRelease(undefined, FEED)).state).toBe('error')
  })
})

describe('what the top of the page says', () => {
  const ready = readFeed(ALL, FEED)
  const mac = readFeed(feed({ 'macos-arm64': entry('macos-arm64/a.dmg') }), FEED)

  it('leads with the visitor’s own machine when it is out', () => {
    expect(leadFor(ready, 'windows-x64', 'unknown')).toBe('download')
  })

  it('never offers an Apple Silicon file to a Mac the browser says is Intel', () => {
    expect(leadFor(ready, 'macos-arm64', 'intel')).toBe('no-intel')
    expect(leadFor(ready, 'macos-arm64', 'apple')).toBe('download')
    expect(leadFor(ready, 'macos-arm64', 'unknown')).toBe('download')
  })

  it('says so when this machine is the one that is not out yet', () => {
    expect(leadFor(mac, 'windows-x64', 'unknown')).toBe('platform-missing')
  })

  it('lets the cards do the talking on a phone, or a machine it cannot place', () => {
    expect(leadFor(ready, null, 'unknown')).toBe('other-machines')
  })

  it('tells the truth before the first release, and when it cannot look', () => {
    expect(leadFor({ state: 'none' }, 'macos-arm64', 'unknown')).toBe('not-yet')
    expect(leadFor({ state: 'error' }, 'macos-arm64', 'unknown')).toBe('unreachable')
    expect(leadFor(null, 'macos-arm64', 'unknown')).toBe('waiting')
  })

  it('does not hand an Intel Mac a download even while nothing is published', () => {
    const silent: Release = { state: 'none' }
    expect(leadFor(silent, 'macos-arm64', 'intel')).toBe('not-yet')
  })
})

describe('the small print people read', () => {
  it('gives a size in the unit that means something for an installer', () => {
    expect(size(326520570)).toBe('311 MB')
    expect(size(1_288_490_189)).toBe('1.2 GB')
  })

  it('shortens a checksum so it can be compared at a glance', () => {
    expect(shortSha(sha('a'))).toBe('aaaaaaaa…aaaa')
  })

  it('says the date the way the rest of the site does', () => {
    expect(published(new Date('2026-11-19T09:12:04Z'))).toBe('19 November 2026')
  })
})

describe('the home page’s one Download button', () => {
  const release = readFeed(ALL, FEED)
  it('hands over the file only where it is sure to open', () => {
    expect(directBuild(release, 'windows-x64', 'unknown')?.file).toMatch(/\.exe$/)
    expect(directBuild(release, 'macos-arm64', 'apple')?.file).toMatch(/\.dmg$/)
  })
  it('sends everyone else to the download page', () => {
    expect(directBuild(release, 'macos-arm64', 'unknown')).toBeNull()   // Safari never says which chip
    expect(directBuild(release, 'macos-arm64', 'intel')).toBeNull()
    expect(directBuild(release, 'linux-x64', 'unknown')).toBeNull()     // Ubuntu needs its two commands
    expect(directBuild(release, null, 'unknown')).toBeNull()            // a phone
    expect(directBuild(null, 'windows-x64', 'unknown')).toBeNull()      // the feed has not answered
  })
})
