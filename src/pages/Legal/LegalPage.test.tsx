import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { DATA_DELETION, PRIVACY_POLICY, TERMS_OF_SERVICE } from '../../content/legal/index.ts'
import { LegalPage } from './LegalPage.tsx'

const docs = [
  { doc: PRIVACY_POLICY, crumb: 'Privacy policy', id: 'privacy-policy', fact: 'Razorpay' },
  { doc: TERMS_OF_SERVICE, crumb: 'Terms of service', id: 'terms-of-service', fact: 'Nagpur' },
  { doc: DATA_DELETION, crumb: 'Data deletion', id: 'data-deletion', fact: 'buddy@eigi.ai' },
]

it.each(docs)('renders $doc.title with an accessible heading and working section anchors', ({ doc, crumb, id, fact }) => {
  const html = renderToStaticMarkup(<LegalPage doc={doc} crumb={crumb} id={id} />)
  expect(html).toContain(doc.title)
  expect(html).toContain(fact)
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const s of doc.sections) expect(ids).toContain(s.id)
  expect(html).toContain(`href="${doc.path}" aria-current="page"`)
})

it('links each legal document to the other two', () => {
  const html = renderToStaticMarkup(<LegalPage doc={PRIVACY_POLICY} crumb="Privacy policy" id="privacy-policy" />)
  expect(html).toContain('href="/terms-of-service/"')
  expect(html).toContain('href="/data-deletion/"')
})
