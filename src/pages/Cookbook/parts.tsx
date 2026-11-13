import { useState } from 'react'
import { track } from '../../lib/analytics.ts'
import { linkParts } from '../../lib/cookbook.ts'

/** A line of copy with its tool names and recipe numbers linked; the words are exactly the doc's. */
export function Linked({ text, self }: { text: string; self?: number }) {
  return <>{linkParts(text, self).map((p, i) => !p.href ? <span key={i}>{p.text}</span>
    : p.internal ? <a key={i} href={p.href}>{p.text}</a>
      : <a key={i} href={p.href} target="_blank" rel="noopener noreferrer">{p.text}</a>)}</>
}

/** A prompt to copy: the full text in a block (readable without JavaScript) and a one-click Copy button. */
export function Prompt({ label, text, id, recipe }: { label: string; text: string; id: string; recipe: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) } catch {
      const range = document.createRange(); range.selectNodeContents(document.getElementById(id)!)
      const sel = getSelection(); sel?.removeAllRanges(); sel?.addRange(range); document.execCommand('copy')
    }
    track('prompt_copy', { recipe, prompt: label })
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }
  return (
    <section id={`${id}-section`} className="prm" aria-labelledby={`${id}-label`}>
      <div className="prh">
        <h2 id={`${id}-label`}>{label}</h2>
        <button type="button" className="cpy" onClick={copy} aria-describedby={id}>{copied ? 'Copied ✓' : 'Copy prompt'}</button>
      </div>
      <pre><code id={id}>{text}</code></pre>
    </section>
  )
}
