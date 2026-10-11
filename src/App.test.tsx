import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App.tsx'
import { ROUTES } from './routes.tsx'
import { ENDPOINTS } from './lib/api.ts'
import { SINGULARITY_CLUB_EVENT } from './pages/SingularityClub/SingularityClubPage.tsx'

const at = (path: string) => renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('the router', () => {
  it.each([
    ['/', '<section id="try"'],
    ['/stories/', 'id="stories-title"'],
    ['/humans/', 'id="humans-title"'],
    ['/careers/', 'id="hiring-title"'],
    ['/singularity-club/', 'id="club-title"'],
  ])('serves %s', (path, marker) => {
    const html = at(path)
    expect(html).toContain(marker)
    expect(html.match(/<h1\b/g)).toHaveLength(1)
  })

  it('serves each page with or without the trailing slash', () => {
    for (const { path } of ROUTES.filter(r => r.path !== '/')) expect(at(path.replace(/\/$/, ''))).toBe(at(path))
  })

  it('answers unknown paths with the not-found page', () => {
    expect(at('/no-such-page')).toContain('id="not-found-title"')
    expect(at('/careers/')).not.toContain('not-found-title')
  })

  it('gives every route its own title and description', () => {
    expect(new Set(ROUTES.map(r => r.title)).size).toBe(ROUTES.length)
    for (const route of ROUTES) expect(route.description.length).toBeGreaterThan(20)
  })
})

describe('the Agent360 endpoints', () => {
  it('match the backend routes', () => {
    expect(ENDPOINTS.eventRegistrations(SINGULARITY_CLUB_EVENT)).toBe('/v1/events/eigi-singularity-club-2026-10-19/registrations')
    expect(ENDPOINTS.careerApplications('sherpa-fde')).toBe('/v1/careers/openings/sherpa-fde/applications')
  })
})
