import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { FDE_BLOCKS, FDE_FAQ, FDE_STATIONS } from '../../content/fde.ts'
import { FdePage } from './FdePage.tsx'

const html = renderToStaticMarkup(<FdePage />)

it('carries the FDE page’s own content, in the site’s own components', () => {
  expect(html).toContain('Your mission.')
  expect(html).toContain('We go to your client.')
  expect(html).toContain('class="bg4')
  expect(html).toContain('class="pace"')
  for (const s of FDE_STATIONS) expect(html).toContain(s.title)
  for (const b of FDE_BLOCKS) expect(html).toContain(b.name)
  for (const f of FDE_FAQ) expect(html).toContain(f.q)
  expect(html).toContain('Project concept')
})

it('has no mascot, and shows the Sherpas as people', () => {
  expect(html).not.toMatch(/mascot|mz-svg|rope/i)
  expect(html).toContain('Sanchal Dongre')
  expect(html).toContain('Suit on, systems up.')
})

it('opens straight on its hero, with no breadcrumb', () => {
  expect(html).not.toContain('Back to Eigi')
})

it('has one headline, unique ids and working in-page links', () => {
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  expect(html).toContain('href="/fde/" aria-current="page"')
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) expect(ids).toContain(anchor)
})
