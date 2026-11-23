import type { LegalDoc } from '../../content/legal/types.ts'
import { SitePage } from '../Landing/SitePage.tsx'
import { inline } from './inline.tsx'

const DOCS: { path: string; label: string }[] = [
  { path: '/terms-of-service/', label: 'Terms of service' },
  { path: '/privacy-policy/', label: 'Privacy policy' },
  { path: '/data-deletion/', label: 'Data deletion' },
]

/**
 * One page of a legal document: Privacy Policy, Terms of Service or Data Deletion. Built on landing.css's own
 * `.lgl` legal-document styles (headings, lists, the `.toc` box, the `.pal` callout and the `.lgn` document
 * tabs), carried over from the Halo Pro v3 artifact but never wired to a page until now, so this reads exactly
 * like the rest of the site in both themes.
 */
export function LegalPage({ doc, crumb, id }: { doc: LegalDoc; crumb: string; id: string }) {
  // the left column: the three documents, the current one marked
  const rail = (
    <nav className="ridx" aria-label="Legal documents">
      <span className="ridx-h">Legal</span>
      {DOCS.map((d, i) => (
        <a key={d.path} href={d.path} aria-current={d.path === doc.path ? 'page' : undefined}>
          <b>{String(i + 1).padStart(2, '0')}</b><span>{d.label}</span>
        </a>
      ))}
    </nav>
  )
  return (
    <SitePage id={id} path={doc.path} crumb={crumb} labelledBy="leg-title" closing="Questions about your data?" rail={rail} railWhatsapp={false}>
      <div className="w pgh">
        <span className="lab">Legal</span>
        <h1 className="big" id="leg-title">{doc.title}</h1>
        <nav className="lgn" aria-label="Legal documents">
          {DOCS.map(d => <a key={d.path} href={d.path} aria-current={d.path === doc.path ? 'page' : undefined}>{d.label}</a>)}
        </nav>
      </div>
      <div className="rail-echo">{rail}</div>

      <div className="w lgl">
        <p>Effective {doc.effective} &middot; Last modified {doc.modified}</p>

        {doc.notice && <div className="pal warn"><p>{inline(doc.notice)}</p></div>}
        {doc.intro.map((t, i) => <p key={i}>{inline(t)}</p>)}

        <div className="toc">
          <p>On this page</p>
          <div>{doc.sections.map(s => <a key={s.id} href={`#${s.id}`}>{s.title.replace(/^\d+[.)]\s*/, '')}</a>)}</div>
        </div>

        {doc.sections.map(s => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{s.title}</h2>
            {s.blocks.map((b, i) => {
              if (b.kind === 'p') return <p key={i}>{inline(b.text)}</p>
              if (b.kind === 'h') return <h3 key={i}>{b.text}</h3>
              if (b.kind === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>
              const cls = b.kind === 'warn' ? 'pal warn' : 'pal'
              return <div key={i} className={cls}>{b.title && <p><strong>{b.title}</strong></p>}<p>{inline(b.text)}</p></div>
            })}
          </section>
        ))}

        <hr />
        <p>Questions about this {doc.title.toLowerCase()}? Write to <a href="mailto:buddy@eigi.ai">buddy@eigi.ai</a>.</p>
      </div>
    </SitePage>
  )
}
