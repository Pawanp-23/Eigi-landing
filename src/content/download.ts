/*
 * The desktop app, as the download page talks about it. The version, the link, the size and the checksum are
 * never written here: they come from the release feed the publishing job writes (src/lib/desktopRelease.ts).
 * What lives here is what the app needs from a machine, and the words that go around the download.
 */

/** The three builds the release job publishes, keyed as the feed keys them. */
export type PlatformId = 'macos-arm64' | 'windows-x64' | 'linux-x64'

export type Platform = {
  id: PlatformId
  /** what people call the machine */
  name: string
  /** what the build needs, in the words a visitor would use */
  needs: string
  /** the file they end up with */
  kind: '.dmg' | '.exe' | '.deb'
  /** the button, when this is the machine they are reading on */
  action: string
}

/** In the order they appear when we cannot tell what the visitor is on. */
export const PLATFORMS: readonly Platform[] = [
  { id: 'macos-arm64', name: 'macOS', needs: 'Apple Silicon, M1 and later', kind: '.dmg', action: 'Download for Mac' },
  { id: 'windows-x64', name: 'Windows', needs: 'Windows 10 and 11, 64-bit', kind: '.exe', action: 'Download for Windows' },
  { id: 'linux-x64', name: 'Ubuntu', needs: '24.04 and later, 64-bit', kind: '.deb', action: 'Get it for Ubuntu' },
]

export const platform = (id: PlatformId): Platform => PLATFORMS.find(p => p.id === id) as Platform

/** Said under the button, once we know which machine is in front of us. */
export const SIGNING: Record<PlatformId, string> = {
  'macos-arm64': 'Signed and notarised by Eigi.',
  'windows-x64': 'Signed by Eigi.',
  'linux-x64': 'From Eigi’s signed repository.',
}

/**
 * The two lines an Ubuntu visitor runs. The package registers Eigi’s own signed repository as it installs, so
 * every later version arrives with `apt upgrade` like anything else on the machine.
 */
export const aptCommands = (url: string) => `curl -fLO ${url}\nsudo apt install ./${url.split('/').pop()}`
