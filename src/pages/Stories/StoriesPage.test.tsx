import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { STORIES } from '../../content/stories.ts'
import { StoriesPage } from './StoriesPage.tsx'

const html = renderToStaticMarkup(<StoriesPage />)
const text = html.replace(/<[^>]+>/g, ' ')

it('shows the real stories, and only those', () => {
  expect(STORIES).toHaveLength(2)
  for (const s of STORIES) expect(text).toContain(s.title)
  expect(html.match(/data-kind="story"/g)).toHaveLength(STORIES.length)
  expect(text).not.toMatch(/use case/i)
})

it('has one headline, marks itself in the menu, and links home sections back to the landing page', () => {
  expect(html.match(/<h1\b/g)).toHaveLength(1)
  expect(html).toMatch(/href="\/stories\/" aria-current="page"/)
  expect(html).toContain('href="/#about"')
  for (const [tag] of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) expect(tag).toContain('noopener')
})

it('opens with our own story as a film, quiet until the visitor chooses to watch', () => {
  const hero = html.slice(0, html.indexOf('id="real-stories"'))
  const video = /<video\b[^>]*>/.exec(hero)?.[0] ?? ''
  expect(video).not.toBe('')
  expect(video).toMatch(/\bmuted\b/)
  expect(video).toMatch(/\bplaysinline\b/i)
  expect(video).toMatch(/\bposter="/)
  expect(video).toMatch(/aria-label="The Eigi story/)
  expect(video).not.toMatch(/\bautoplay\b/i)   // it plays only once it's on screen, or when asked
  expect(hero).toContain('Watch with sound')
  expect(hero).toContain('Story 00')
})
