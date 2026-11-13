import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { HumansPage } from './HumansPage.tsx'

const html = renderToStaticMarkup(<HumansPage />)

it('introduces the mission and the leadership and FDE members of one tribe', () => {
  expect(html).toContain('make AI work for everyone')
  expect(html).toContain('better our society')
  expect(html).toContain('Our Sensei and Sherpas are all members of this tribe')
  expect(html).toContain('Sensei. ')
  expect(html).toContain('Aman Khandelwal')
  expect(html).toContain('Co-founder &amp; CEO')
  expect(html).toContain('Mrunmay Chichkhede')
  expect(html).toContain('Co-founder &amp; CTO')
  expect(html).toContain('Our forward-deployed engineers')
})

it('has an accessible headline and working page and home navigation', () => {
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  expect(html).toContain('href="/humans/" aria-current="page"')
  expect(html).toContain('href="/#about"')
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) expect(ids).toContain(anchor)
})
