import type { ReactNode } from 'react'

/** Splits "**bold**" and "[label](href)" out of a legal-content string, in order, left to right. */
const TOKEN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g

/** Renders a legal-content string's markdown-lite: **bold**, [label](href), and line breaks. */
export function inline(text: string): ReactNode {
  return text.split('\n').map((line, li, lines) => {
    const parts: ReactNode[] = []
    let last = 0, m: RegExpExecArray | null, key = 0
    TOKEN.lastIndex = 0
    while ((m = TOKEN.exec(line))) {
      if (m.index > last) parts.push(line.slice(last, m.index))
      if (m[1] !== undefined) parts.push(<strong key={key++}>{m[1]}</strong>)
      else parts.push(<a key={key++} className="ul" href={m[3]} target={m[3].startsWith('http') ? '_blank' : undefined} rel={m[3].startsWith('http') ? 'noopener noreferrer' : undefined}>{m[2]}</a>)
      last = TOKEN.lastIndex
    }
    if (last < line.length) parts.push(line.slice(last))
    return <span key={li}>{parts}{li < lines.length - 1 && <br />}</span>
  })
}
