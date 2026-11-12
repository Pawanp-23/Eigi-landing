import { useId, useState } from 'react'
import { COOKBOOK } from '../../content/cookbook.ts'
import { linkParts } from '../../lib/cookbook.ts'
import styles from './Cookbook.module.css'

/** A line of copy with its tool names and recipe numbers linked; the words are exactly the doc's. */
export function Linked({ text, self }: { text: string; self?: number }) {
  return <>{linkParts(text, self).map((p, i) => !p.href ? <span key={i}>{p.text}</span>
    : p.internal ? <a key={i} href={p.href}>{p.text}</a>
      : <a key={i} href={p.href} target="_blank" rel="noopener noreferrer">{p.text}</a>)}</>
}

const ICONS = {
  clock: 'M12 7.5V12l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM14.8 9.3c-.5-.8-1.5-1.3-2.8-1.3-1.6 0-2.8.8-2.8 1.9 0 2.6 5.6 1.4 5.6 4.1 0 1.1-1.2 2-2.8 2-1.3 0-2.4-.5-2.9-1.4M12 6.5V8m0 8v1.5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0',
  check: 'M5 12.5 9.5 17 19 7.5',
  shield: 'M12 3 19 6v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3ZM9 12l2 2 4-4',
  flag: 'M5 21V4h11l-2 4 2 4H5',
  up: 'M7 17 17 7M9 7h8v8',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  terminal: 'M3.5 5h17v14h-17zM7.5 10l2.5 2-2.5 2M12.5 14h4',
  target: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  tool: 'M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2Z',
  steps: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  mail: 'M3.5 6h17v12h-17zM4 7l8 6 8-6',
} as const
export type IconName = keyof typeof ICONS

/** A small line icon, decorative only. */
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={ICONS[name]} /></svg>
  )
}

/** A prompt to copy: the full text in a code block (readable without JavaScript) and a one-click Copy button. */
export function Prompt({ label, text, id }: { label: string; text: string; id: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch {
      const range = document.createRange(); range.selectNodeContents(document.getElementById(id)!)
      const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range); document.execCommand('copy')
    }
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }
  return (
    <section id={`${id}-section`} className={styles.prompt} aria-labelledby={`${id}-label`}>
      <div className={styles.promptBar}>
        <span className={styles.promptIcon}><Icon name="terminal" size={16} /></span>
        <h2 id={`${id}-label`}>{label}</h2>
        <button type="button" onClick={copy} aria-describedby={id} data-copied={copied || undefined}>
          <Icon name={copied ? 'check' : 'copy'} size={15} />{copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre><code id={id}>{text}</code></pre>
    </section>
  )
}

const SUBSTACK = (import.meta.env.VITE_SUBSTACK_URL as string | undefined)?.replace(/\/$/, '')

/**
 * "Get new recipes weekly": email only, sent to our Substack (which keeps the list and sends the emails). It
 * never covers or blocks the content. The form opens Substack's own confirmation in a new tab, then shows our
 * success line here.
 */
export function EmailBox({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const id = useId()
  const [done, setDone] = useState(false)
  const e = COOKBOOK.email
  return (
    <section className={styles.email} data-tone={tone} aria-labelledby={`${id}-h`}>
      <span className={styles.emailIcon}><Icon name="mail" size={20} /></span>
      <div className={styles.emailCopy}>
        <h2 id={`${id}-h`} className={styles.emailHeading}>{e.heading}</h2>
        <p>{e.sub}</p>
      </div>
      {done ? <p className={styles.emailDone} role="status">{e.success}</p> : (
        <form action={SUBSTACK ? `${SUBSTACK}/api/v1/free?nojs=true` : undefined} method="post" target="_blank"
          onSubmit={ev => { if (!SUBSTACK) { ev.preventDefault(); return } setDone(true) }}>
          <label htmlFor={`${id}-email`} className="sr-only">Email</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="email" placeholder={e.placeholder} />
          <button type="submit" className={styles.primary} disabled={!SUBSTACK}>{e.button}</button>
        </form>
      )}
    </section>
  )
}
