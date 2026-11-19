import { describe, expect, it } from 'vitest'
import { macChip, platformFrom, visitorPlatform } from './visitorPlatform.ts'

const UA = {
  macChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  macSafari: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  ubuntu: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
}

/** Just enough of a browser to ask it what it is. */
const nav = (userAgent: string, extra: Partial<Navigator> & { userAgentData?: unknown } = {}) =>
  ({ userAgent, maxTouchPoints: 0, ...extra }) as Navigator

describe('which machine is reading the page', () => {
  it('places the three machines Eigi is built for', () => {
    expect(platformFrom(UA.macChrome)).toBe('macos-arm64')
    expect(platformFrom(UA.macSafari)).toBe('macos-arm64')
    expect(platformFrom(UA.windows)).toBe('windows-x64')
    expect(platformFrom(UA.ubuntu)).toBe('linux-x64')
  })

  it('believes the browser over the user agent string when it offers to say', () => {
    // every Mac says "Intel Mac OS X" in its user agent, Apple Silicon included; the platform hint is the honest one
    expect(platformFrom(UA.macChrome, 'macOS')).toBe('macos-arm64')
    expect(platformFrom(UA.windows, 'Windows')).toBe('windows-x64')
    expect(platformFrom(UA.ubuntu, 'Linux')).toBe('linux-x64')
  })

  it('leads a phone with nothing, because there is no build for one', () => {
    expect(platformFrom(UA.iphone)).toBeNull()
    expect(platformFrom(UA.android)).toBeNull()
    expect(platformFrom(UA.android, 'Android')).toBeNull()
  })

  it('does not take an iPad for a Mac, however it describes itself', () => {
    expect(visitorPlatform(nav(UA.macSafari, { maxTouchPoints: 5 }))).toBeNull()
    expect(visitorPlatform(nav(UA.macSafari))).toBe('macos-arm64')
  })
})

describe('the chip in a Mac', () => {
  it('reads it when the browser will say', async () => {
    const asked = (architecture: string) => nav(UA.macChrome, {
      userAgentData: { platform: 'macOS', getHighEntropyValues: async () => ({ architecture }) },
    })
    expect(await macChip(asked('arm'))).toBe('apple')
    expect(await macChip(asked('x86'))).toBe('intel')
  })

  it('does not guess where the browser will not say, which is Safari and Firefox', async () => {
    expect(await macChip(nav(UA.macSafari))).toBe('unknown')
    expect(await macChip(nav(UA.macChrome, {
      userAgentData: { platform: 'macOS', getHighEntropyValues: async () => { throw new Error('denied') } },
    }))).toBe('unknown')
  })
})
