import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { CareersPage } from './CareersPage.tsx'
import { LandingPage } from '../Landing/LandingPage.tsx'
import { OPEN_ROLES, applicationLink } from '../../content/careers.ts'

const html = renderToStaticMarkup(<CareersPage />)

it('publishes all three roles with distinct experience bands and application requests', () => {
  expect(OPEN_ROLES.map(role => role.title)).toEqual(['GTM Intern', 'AI Forward Deployed Engineer', 'FDE Engineering Lead'])
  expect(html).toContain('0–1 years of experience')
  expect(html).toContain('3–4 years of experience')
  for (const role of OPEN_ROLES) {
    const url = new URL(applicationLink(role), 'https://eigi.ai')
    expect(url.pathname).toBe('/careers/')
    expect(url.searchParams.get('role')).toBe(role.id)
    expect(url.hash).toBe('#apply')
  }
  expect(html).toContain('name="resume"')
  expect(html).toContain('type="file"')
  expect(html).toContain('name="email"')
  expect(html).toContain('name="contact"')
  expect(html).toContain('Submit application')
  expect(html).not.toContain('open an email draft')
})

it('supports role navigation with unique ids, a single headline and working anchors', () => {
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  expect(new Set(ids).size).toBe(ids.length)
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) expect(ids).toContain(anchor)
  expect(html).toContain('href="/careers/" aria-current="page"')
  expect(html).toContain('href="/#about"')
})

it('makes hiring reachable from the homepage, with the past launch invitation gone', () => {
  const home = renderToStaticMarkup(<LandingPage />)
  expect(home).toContain('href="/careers/"')
  expect(home).toContain('We are hiring')
  expect(home).not.toContain('is launching')
  expect(home).not.toContain('id="sherpa-fde"')
})
