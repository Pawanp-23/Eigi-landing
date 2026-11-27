import { platform } from '../../content/download.ts'
import { track } from '../../lib/analytics.ts'
import { CHEVRON, menuHtml, type Machine, useRelease } from '../../lib/downloadMenu.ts'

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

/**
 * Download eigi with every other way in a chevron away: the menu opens while the pointer is on the button and when
 * the button or the chevron has focus (a click or a tap), so it needs no state of its own. `up` opens it upwards,
 * for a button near the foot of the screen; `split` adds the chevron (the top bar's button goes without one).
 */
export function DownloadMenu({ where, machine, up = false, split = true, align = 'left', className = 'btn acc' }: {
  where: string
  machine: Machine
  up?: boolean
  split?: boolean
  align?: 'left' | 'right'
  className?: string
}) {
  const release = useRelease()
  return (
    <div className={`dd${up ? ' up' : ''}${align === 'right' ? ' right' : ''}`} data-where={where}>
      {split
        ? <div className="dd-split">
            <DownloadEigi where={where} machine={machine} className={className} />
            <button className={`${className} dd-more`} type="button" aria-label="Other ways to get eigi" aria-haspopup="menu"
              dangerouslySetInnerHTML={{ __html: CHEVRON }} />
          </div>
        : <DownloadEigi where={where} machine={machine} className={className} />}
      <div className="dd-menu" dangerouslySetInnerHTML={{ __html: menuHtml(release) }} />
    </div>
  )
}
