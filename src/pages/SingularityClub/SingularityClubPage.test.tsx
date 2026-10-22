import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { SingularityClubPage } from './SingularityClubPage.tsx'
import { LaunchAnnouncement } from '../../components/layout/LaunchAnnouncement.tsx'

it('opens the homepage invitation with the correct date, venue and registration link', () => {
  const html = renderToStaticMarkup(<LaunchAnnouncement />)
  expect(html).toContain('aria-expanded="true"')
  expect(html).toContain('19 October 2026')
  expect(html).toContain('IIM Nagpur')
  expect(html).toContain('href="/singularity-club/#register"')
})

it('offers an accessible registration form for the five requested details', () => {
  const html = renderToStaticMarkup(<SingularityClubPage />)
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  expect(html).toContain('dateTime="2026-10-19"')
  expect(html).toContain('If you can attend our Singularity Club launch, please register.')
  for (const name of ['name', 'contact', 'email', 'company', 'position']) {
    expect(html).toContain(`for="${name}"`)
    const input = [...html.matchAll(/<input[^>]*>/g)].find(([tag]) => tag.includes(`name="${name}"`))?.[0]
    expect(input).toContain('required=""')
  }
  expect(html).not.toContain('You’re registered')
  expect(html).not.toContain('launch-invitation')
})
