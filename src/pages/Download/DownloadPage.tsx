import { useCallback, useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { aptCommands, PLATFORMS, platform, SIGNING, type PlatformId } from '../../content/download.ts'
import { LINKS } from '../../content/site.ts'
import { track } from '../../lib/analytics.ts'
import { buildFor, fetchRelease, leadFor, published, shortSha, size, type Build, type Release } from '../../lib/desktopRelease.ts'
import { macChip, visitorPlatform, type MacChip } from '../../lib/visitorPlatform.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import './download.css'

/** Copies something to the clipboard and says so for a moment. */
function Copy({ text, what }: { text: string; what: string }) {
  const [done, setDone] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(text).then(() => {
      setDone(true)
      setTimeout(() => setDone(false), 1600)
    }, () => {})
  }
  return <button className="btn line dl-copy" type="button" onClick={copy} aria-label={`Copy ${what}`}>{done ? 'Copied' : 'Copy'}</button>
}

/** The way on for anyone the desktop app cannot serve right now. */
function ToStudio({ primary }: { primary?: boolean }) {
  return (
    <a className={primary ? 'btn' : 'btn line'} href={LINKS.studio} target="_blank" rel="noopener"
      onClick={() => track('cta_click', { section: 'download', cta: 'studio' })}>Open Eigi Studio</a>
  )
}

/** The one button this visitor came for, or the honest sentence that takes its place. */
export function Lead({ release, you, chip, onRetry }: {
  release: Release | null
  you: PlatformId | null
  chip: MacChip
  onRetry?: () => void
}) {
  const lead = leadFor(release, you, chip)

  // still reading the feed: hold the space so nothing jumps when the numbers land
  if (lead === 'waiting') return <p className="dl-wait" aria-hidden="true"><span /><span /></p>

  if (lead === 'not-yet' || lead === 'unreachable') {
    return <>
      <p className="dl-say">{lead === 'not-yet'
        ? 'The desktop app is not out yet. The download appears here the moment it is.'
        : 'We could not reach the download service just now.'}</p>
      <p className="dl-acts">
        <button className="btn line" type="button" onClick={onRetry}>Check again</button>
        <ToStudio primary />
      </p>
    </>
  }

  // an Intel Mac, told by its own browser: there is no build it can open, so it is never offered one
  if (lead === 'no-intel') {
    return <>
      <p className="dl-say">Eigi needs a Mac with Apple Silicon, an M1 or later. There is no Intel build.</p>
      <p className="dl-acts"><ToStudio primary /><span className="dl-meta">The same Eigi in your browser, nothing to install</span></p>
    </>
  }

  if (lead === 'platform-missing' || lead === 'other-machines') {
    return <>
      <p className="dl-say">{you
        ? `Eigi for ${platform(you).name} is not out yet.`
        : 'Every machine Eigi runs on is below.'}</p>
      {you && <p className="dl-acts"><ToStudio primary /><span className="dl-meta">Eigi runs in the browser on any machine</span></p>}
    </>
  }

  const mine = buildFor(release as Release, you) as Build
  const it = platform(mine.id)
  return <>
    <p className="dl-acts">
      <a className="btn acc dl-get" href={mine.url} onClick={() => track('download_click', { platform: mine.id, version: mine.version })}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12" /><path d="M6 11l6 6 6-6" /><path d="M4 21h16" />
          </svg>
        {it.action}
      </a>
      <span className="dl-meta">{it.needs}. {mine.version}, {size(mine.bytes)}. {SIGNING[mine.id]}</span>
    </p>
    {mine.id === 'macos-arm64' && <p className="dl-note">There is no Intel build. On an Intel Mac, Eigi runs in your browser instead.</p>}
  </>
}

/**
 * One machine, in the card the rest of the site uses. A machine with nothing published keeps the same card
 * without an address, so it is read out as plain words and the keyboard walks past it instead of landing on
 * something that does nothing.
 */
function Card({ id, build, mine }: { id: PlatformId; build: Build | null; mine: boolean }) {
  const it = platform(id)
  // Ubuntu is not a file you double click: its card goes to the two lines that also keep it up to date
  const ubuntu = id === 'linux-x64'
  return (
    <a className={`${mine ? 'dl-mine ' : ''}${build ? '' : 'dl-soon'}`} href={build ? (ubuntu ? '#ubuntu' : build.url) : undefined}
      onClick={() => { if (build && !ubuntu) track('download_click', { platform: id, version: build.version }) }}>
      <span>{it.needs}</span>
      <b>{it.name}</b>
      <small>{build ? `${build.version} · ${size(build.bytes)} · ${it.kind}` : 'Not out yet'}</small>
      {build && <em aria-hidden="true">{ubuntu ? '→' : '↓'}</em>}
    </a>
  )
}

/**
 * Download (/download/): where a person gets the desktop app. Everything about a release is read in the
 * browser from the publishing job's own feed, so this page is right the moment a release goes out and says
 * so plainly when one has not.
 */
/** The browser never changes its mind about the machine it runs on, so there is nothing to subscribe to. */
const noChange = () => () => {}

export function DownloadPage() {
  const [release, setRelease] = useState<Release | null>(null)
  const [chip, setChip] = useState<MacChip>('unknown')
  const [tries, setTries] = useState(0)
  /** Nothing is known about the machine while the page is being pre-rendered, so the server's answer is null. */
  const you = useSyncExternalStore(noChange, visitorPlatform, () => null)

  useEffect(() => {
    const stop = new AbortController()
    fetchRelease(stop.signal).then(r => { if (!stop.signal.aborted) setRelease(r) })
    return () => stop.abort()
  }, [tries])

  useEffect(() => {
    if (you !== 'macos-arm64') return
    let live = true
    macChip().then(c => { if (live) setChip(c) })
    return () => { live = false }
  }, [you])

  // checking again starts the whole read over, waiting line and all
  const retry = useCallback(() => { setRelease(null); setTries(n => n + 1) }, [])
  const out = release?.state === 'ready' ? release.builds : []
  const ubuntu = out.find(b => b.id === 'linux-x64')

  // the left column: the one button for this machine, then every machine
  const rail = <>
    <div className="dl-lead"><Lead release={release} you={you} chip={chip} onRetry={retry} /></div>
    <section className="dl-machines" aria-label="Every machine">
      <span className="lab">Every machine</span>
      <h2>Pick yours.</h2>
      <div className="dl-cards">
        {PLATFORMS.map(p => <Card key={p.id} id={p.id} build={out.find(b => b.id === p.id) ?? null} mine={p.id === you} />)}
      </div>
    </section>
  </>

  return (
    <SitePage id="download" path="/download/" crumb="Download" labelledBy="download-title" rail={rail}>
      <div className="photo dl-hero" style={{ '--ph': 'url(/lp/climb/switchback.jpg)', '--ph-s': 'url(/lp/climb/switchback-960.jpg)' } as CSSProperties}>
        <div className="sheet pgh">
          <span className="lab">Eigi desktop</span>
          <h1 className="big" id="download-title">Eigi, on your own machine. <span className="mu">The whole thing, at your desk.</span></h1>
          <p>Your chats, your files, your terminal and the apps you already use, in one app. It runs on your machine, so it works with what is already there.</p>
        </div>
      </div>
      <figure className="w dl-shot">
        <img src="/lp/desktop-app.webp" width="1700" height="862" loading="lazy" decoding="async"
          alt="The Eigi desktop app planning the day: it read the calendar and inbox, drafted two invoice reminders and waits for approval" />
      </figure>
      {/* phones: the downloads follow the hero (on a computer they sit in the left column) */}
      <div className="rail-echo">{rail}</div>

      {ubuntu && (
        <section className="sec" id="ubuntu" aria-labelledby="ubuntu-title">
          <div className="w">
            <div className="hair" /><span className="lab">Ubuntu</span>
            <h2 className="big" id="ubuntu-title">Install it once.</h2>
            <p className="sec-p">Eigi brings its own signed repository, so <code>apt upgrade</code> keeps it current with everything else on the machine.</p>
            <div className="dl-cmd">
              <pre><code>{aptCommands(ubuntu.url)}</code></pre>
              <Copy text={aptCommands(ubuntu.url)} what="the two Ubuntu commands" />
            </div>
            <p className="sec-p dl-note">Or <a className="ul" href={ubuntu.url}>download the .deb</a> ({size(ubuntu.bytes)}) and open it with your package installer. Updates then will not come through apt.</p>
          </div>
        </section>
      )}

      {release?.state === 'ready' && (
        <section className="sec" id="checksums" aria-labelledby="checksums-title">
          <div className="w">
            <div className="hair" /><span className="lab" id="checksums-title">Checksums and signing</span>
            <details className="dl-sums">
              <summary>Check what you downloaded<em aria-hidden="true">↓</em></summary>
              <p className="sec-p">Signed and notarised for macOS, signed for Windows, and the Ubuntu repository is signed with Eigi’s release key. The SHA-256 of each file:</p>
              <ul>
                {out.map(b => (
                  <li key={b.id}>
                    <span>{b.file}</span>
                    <code>{shortSha(b.sha256)}</code>
                    <Copy text={b.sha256} what={`the checksum for ${b.file}`} />
                  </li>
                ))}
              </ul>
            </details>
            <p className="dl-fine">
              {out[0]?.version ? `Version ${out[0].version}` : null}
              {release.updated ? `, published ${published(release.updated)}` : null}
            </p>
          </div>
        </section>
      )}
    </SitePage>
  )
}
