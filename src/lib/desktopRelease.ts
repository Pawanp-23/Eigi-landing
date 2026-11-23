/*
 * What is published of the desktop app, read from the release feed.
 *
 * The publishing job writes one small file, stable/latest.json, and replaces it after every release:
 *   { schema, channel, platforms: { "macos-arm64": { version, url, sha256, bytes, source_commit }, ... }, updated_at }
 * Each platform is built and published on its own, so the file can hold one, two or all three, and before the
 * first release it is not there at all. Nothing about a release is written into this site: whatever the page
 * shows about a version, a size or a link, it read here.
 *
 * The file comes off a server, so it is treated as input, not as truth: an entry is used only if it is whole,
 * and only if its link is an https address on the same host the feed itself is served from. A feed that has
 * been tampered with therefore cannot put another address behind a download button.
 */
import { FEED_URL } from '../content/site.ts'
import type { PlatformId } from '../content/download.ts'
import { PLATFORMS } from '../content/download.ts'
import type { MacChip } from './visitorPlatform.ts'

/** One published build, as the page needs it. */
export type Build = {
  id: PlatformId
  version: string
  url: string
  sha256: string
  bytes: number
  /** the file's own name, which the apt lines and the checksum list say out loud */
  file: string
}

export type Release =
  /** the feed was read: these builds are out, newest first by nothing, keyed as published */
  | { state: 'ready'; builds: Build[]; updated?: Date }
  /** the feed is not there yet, or holds no usable build: the release has not happened */
  | { state: 'none' }
  /** we could not read it: offline, blocked, or the service is down */
  | { state: 'error' }

const VERSION = /^\d+\.\d+\.\d+$/
const SHA256 = /^[0-9a-f]{64}$/

/**
 * A download link is used only when it sits on the feed's own origin, so a feed that has been tampered with
 * cannot point a download button anywhere else. In production that origin is https; a loopback address is
 * allowed too, which is how the page is tried out against a made-up feed before a release exists.
 */
function sameOrigin(url: string, feed: string) {
  try {
    const link = new URL(url), home = new URL(feed, 'https://downloads.eigi.ai')
    if (link.origin !== home.origin) return false
    return link.protocol === 'https:' || link.hostname === 'localhost' || link.hostname === '127.0.0.1'
  } catch { return false }
}

/** One platform's entry, or null when anything about it is missing or malformed. */
function build(id: PlatformId, entry: unknown, feed: string): Build | null {
  if (!entry || typeof entry !== 'object') return null
  const { version, url, sha256, bytes } = entry as Record<string, unknown>
  if (typeof version !== 'string' || !VERSION.test(version)) return null
  if (typeof url !== 'string' || !sameOrigin(url, feed)) return null
  if (typeof sha256 !== 'string' || !SHA256.test(sha256)) return null
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return null
  const file = decodeURIComponent(new URL(url).pathname.split('/').pop() || '')
  return file ? { id, version, url, sha256, bytes, file } : null
}

/** Turns whatever the feed answered into the builds the page can show. */
export function readFeed(data: unknown, feed: string = FEED_URL): Release {
  if (!data || typeof data !== 'object') return { state: 'error' }
  const platforms = (data as Record<string, unknown>).platforms
  if (!platforms || typeof platforms !== 'object') return { state: 'error' }
  const builds = PLATFORMS
    .map(p => build(p.id, (platforms as Record<string, unknown>)[p.id], feed))
    .filter((b): b is Build => b !== null)
  if (!builds.length) return { state: 'none' }
  const at = (data as Record<string, unknown>).updated_at
  const updated = typeof at === 'string' ? new Date(at) : undefined
  return { state: 'ready', builds, updated: updated && !isNaN(updated.getTime()) ? updated : undefined }
}

/**
 * Reads the feed. Before the first release the file is simply not there, which the bucket answers with 403 or
 * 404: that is a release that has not happened, not a failure, and the page says so in those words.
 */
export async function fetchRelease(signal?: AbortSignal, feed: string = FEED_URL): Promise<Release> {
  try {
    const response = await fetch(feed, { signal, cache: 'no-store' })
    if (response.status === 403 || response.status === 404) return { state: 'none' }
    if (!response.ok) return { state: 'error' }
    return readFeed(await response.json(), feed)
  } catch {
    return { state: 'error' }
  }
}

/** The build for one machine, when that machine has one published. */
export const buildFor = (release: Release, id: PlatformId | null) =>
  release.state === 'ready' && id ? release.builds.find(b => b.id === id) ?? null : null

/** What the top of the page has to say. Every one of these really happens, so each has its own words. */
export type Lead =
  | 'waiting'           // the feed has not answered yet
  | 'download'          // this machine has a build out: the one button the visitor came for
  | 'no-intel'          // an Intel Mac, which no build will open
  | 'platform-missing'  // this machine's build is not published yet, though others are
  | 'other-machines'    // a phone, or a machine we could not place: the cards do the talking
  | 'not-yet'           // nothing is published at all
  | 'unreachable'       // the feed could not be read

/** Which of those it is. Kept apart from the page so each case can be checked on its own. */
export function leadFor(release: Release | null, you: PlatformId | null, chip: MacChip): Lead {
  if (!release) return 'waiting'
  if (release.state === 'none') return 'not-yet'
  if (release.state === 'error') return 'unreachable'
  if (you === 'macos-arm64' && chip === 'intel') return 'no-intel'
  if (buildFor(release, you)) return 'download'
  return you ? 'platform-missing' : 'other-machines'
}

/** A size people read at a glance. The installers are hundreds of megabytes, so megabytes is the useful unit. */
export const size = (bytes: number) =>
  bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(1)} GB` : `${Math.round(bytes / 1024 ** 2)} MB`

/** The day it went out, in the site's own date style. */
export const published = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** Enough of a checksum to compare at a glance; the whole thing is one tap away on the Copy button. */
export const shortSha = (sha256: string) => `${sha256.slice(0, 8)}…${sha256.slice(-4)}`

/**
 * The file the home page's one Download button can hand over directly, or null to send the visitor to /download/.
 * Only when it is sure to open: Windows, or a Mac whose browser says it has Apple Silicon. Ubuntu needs its two
 * commands, Safari never tells us the chip, and phones have no build, so they all get the full page.
 */
export function directBuild(release: Release | null, you: PlatformId | null, chip: MacChip): Build | null {
  if (!release || !(you === 'windows-x64' || (you === 'macos-arm64' && chip === 'apple'))) return null
  return buildFor(release, you)
}
