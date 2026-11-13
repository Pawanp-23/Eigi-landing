import { expect, it, vi } from 'vitest'
import { skipIntoFde } from './fdeTransition.ts'

/** A view transition as the browser gives it: skipping it rejects `ready` with an AbortError. */
function transition() {
  let reject!: (e: unknown) => void
  const ready = new Promise((_, r) => { reject = r })
  return { ready, skipTransition: vi.fn(() => reject(new DOMException('Transition was skipped', 'AbortError'))) }
}
const swap = (url: string, viewTransition = transition()) => ({ activation: { entry: { url } }, viewTransition })

// Vitest fails the run on any unhandled rejection, so an unhandled AbortError here fails this test file.
it('skips the page-to-page transition into the FDE page without an unhandled AbortError', async () => {
  const e = swap('https://eigi.ai/fde/')
  skipIntoFde(e)
  expect(e.viewTransition.skipTransition).toHaveBeenCalledOnce()
  await new Promise(r => setTimeout(r, 0))   // let the rejection settle
})

it('leaves every other transition alone', () => {
  for (const url of ['https://eigi.ai/', 'https://eigi.ai/stories/', 'https://eigi.ai/cookbook/']) {
    const e = swap(url)
    skipIntoFde(e)
    expect(e.viewTransition.skipTransition).not.toHaveBeenCalled()
  }
})

it('does nothing when the browser gives no transition or no destination', () => {
  expect(() => skipIntoFde({ activation: { entry: { url: 'https://eigi.ai/fde/' } }, viewTransition: null })).not.toThrow()
  expect(() => skipIntoFde({ activation: null, viewTransition: transition() })).not.toThrow()
})
