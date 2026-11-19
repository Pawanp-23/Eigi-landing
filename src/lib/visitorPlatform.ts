/*
 * Which machine the visitor is reading on, so their own download can lead.
 *
 * This only ever decides what goes first. Every build stays on the page whatever we guess, because people
 * download for a machine they are not sitting at, and because a guess can be wrong.
 *
 * The one case where being wrong matters is an Intel Mac: only Apple Silicon is built, and that file will not
 * open on an Intel Mac at all. Chrome and Edge will tell us the chip if we ask; Safari and Firefox will not,
 * so the requirement is written beside the button every time rather than only when we detect a mismatch.
 */
import type { PlatformId } from '../content/download.ts'

/** What we know about a Mac's chip. 'unknown' is the honest answer in most browsers. */
export type MacChip = 'apple' | 'intel' | 'unknown'

type UaData = {
  platform?: string
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>
}

/** The machine, from what the browser says about itself. Phones and tablets have no build, and get null. */
export function platformFrom(ua: string, uaPlatform?: string): PlatformId | null {
  const name = (uaPlatform || '').toLowerCase()
  const agent = ua.toLowerCase()
  if (name === 'android' || /android/.test(agent)) return null
  if (name === 'ios' || /iphone|ipad|ipod/.test(agent)) return null
  if (name === 'macos' || /mac os x|macintosh/.test(agent)) return 'macos-arm64'
  if (name === 'windows' || /windows/.test(agent)) return 'windows-x64'
  if (name === 'linux' || /linux|ubuntu|x11/.test(agent)) return 'linux-x64'
  return null
}

/** An iPad that reports itself as a Mac still has a touch screen and no desktop app. */
const isIpad = (nav: Navigator) => /mac/i.test(nav.userAgent) && nav.maxTouchPoints > 2

/** The machine in front of us, or null when there is no build for it and the page should simply offer all three. */
export function visitorPlatform(nav: Navigator = navigator): PlatformId | null {
  if (isIpad(nav)) return null
  const data = (nav as Navigator & { userAgentData?: UaData }).userAgentData
  return platformFrom(nav.userAgent, data?.platform)
}

/**
 * The Mac's chip, asked of the browser. Only Chromium answers; everywhere else this is 'unknown' and the page
 * leans on the requirement line instead.
 */
export async function macChip(nav: Navigator = navigator): Promise<MacChip> {
  const data = (nav as Navigator & { userAgentData?: UaData }).userAgentData
  if (!data?.getHighEntropyValues) return 'unknown'
  try {
    const { architecture } = await data.getHighEntropyValues(['architecture'])
    if (architecture === 'arm') return 'apple'
    if (architecture === 'x86') return 'intel'
    return 'unknown'
  } catch {
    return 'unknown'
  }
}
