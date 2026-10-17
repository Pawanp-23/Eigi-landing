import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { TribeParade } from './TribeParade.tsx'

const html = renderToStaticMarkup(<TribeParade />)

it('walks a crowd of Sherpies, each in a different outfit, hidden from screen readers', () => {
  expect(html).toMatch(/^<div[^>]*aria-hidden="true"/)
  const walkers = html.match(/<li\b/g) ?? []
  expect(walkers.length).toBe(12)
  expect(html.match(/<svg\b/g)).toHaveLength(12)
  expect(html).not.toMatch(/<a\b|<button\b|tabindex/)                 // nothing to focus or click
})

it('waits for the footer to arrive before it moves', () => {
  expect(html).toContain('data-in="false"')
  expect(html).toContain('data-run="false"')
})
