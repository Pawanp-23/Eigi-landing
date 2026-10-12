import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { TRIBE } from '../../../content/people.ts'
import { TribeDeck } from './TribeDeck.tsx'

// the photos are found by a glob relative to this file: if it moves, the glob silently finds nothing
it('shows every teammate with a photo, not the drawing that stands in for a missing one', () => {
  const html = renderToStaticMarkup(<TribeDeck />)
  const photos = html.match(/<img\b[^>]*src="[^"]+"/g) ?? []
  expect(photos.length).toBeGreaterThan(0)
  expect(photos.length).toBe(TRIBE.length)
})
