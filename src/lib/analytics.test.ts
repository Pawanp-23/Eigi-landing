import { describe, expect, it, vi } from 'vitest'
import { buddy } from '../content/site.ts'
import { aiSource, buddyRef, ctaOf, refFrom } from './analytics.ts'

describe('which section a WhatsApp click came from', () => {
  it('reads the section tag from a Buddy link', () => {
    expect(refFrom(buddy('I want to start using AI in my business.', 'footer'))).toBe('footer')
  })

  it('survives messages with a % in them (visitors type these into the hero)', () => {
    expect(refFrom(buddy('I would like an Eigi to do this for real: Increase sales by 10%', 'hero-try'))).toBe('hero-try')
    expect(refFrom(buddy('Cut 100% of the busywork, 50 % faster', 'why'))).toBe('why')
  })

  it('falls back to "unknown" instead of failing', () => {
    expect(refFrom('https://wa.me/918956086025')).toBe('unknown')
    expect(refFrom('not a url')).toBe('unknown')
  })
})

describe('which AI answer engine sent a visitor', () => {
  it('reads the engine from the referrer', () => {
    expect(aiSource('https://chatgpt.com/', '')).toBe('chatgpt')
    expect(aiSource('https://www.perplexity.ai/search/abc', '')).toBe('perplexity')
    expect(aiSource('https://claude.ai/chat/1', '')).toBe('claude')
    expect(aiSource('https://gemini.google.com/app', '')).toBe('gemini')
    expect(aiSource('https://copilot.microsoft.com/', '')).toBe('copilot')
    expect(aiSource('https://www.meta.ai/', '')).toBe('meta-ai')
    expect(aiSource('https://grok.com/', '')).toBe('grok')
  })

  it('reads it from the utm_source ChatGPT adds when the referrer is gone', () => {
    expect(aiSource('', '?utm_source=chatgpt.com')).toBe('chatgpt')
    expect(aiSource('', '?utm_source=perplexity.ai&utm_medium=x')).toBe('perplexity')
  })

  it('ignores everyone else, and lookalike domains', () => {
    expect(aiSource('https://www.google.com/', '')).toBeNull()
    expect(aiSource('', '?utm_source=newsletter')).toBeNull()
    expect(aiSource('https://notchatgpt.com/', '')).toBeNull()
    expect(aiSource('', '')).toBeNull()
  })
})

describe('which clicks on a Buddy link count', () => {
  const link = { closest: () => ({ href: buddy('Hi Buddy', 'hero') }) } as unknown as Element
  const other = { closest: () => null } as unknown as Element
  const click = (type: string, button: number, target = link) => buddyRef({ type, button, target })

  it('counts a click, and a middle click that opens WhatsApp in a new tab', () => {
    expect(click('click', 0)).toBe('hero')
    expect(click('auxclick', 1)).toBe('hero')
  })

  it('ignores the right button and clicks anywhere else', () => {
    expect(click('auxclick', 2)).toBeNull()
    expect(click('click', 0, other)).toBeNull()
  })
})

describe('which call to action a click opened, and where', () => {
  vi.stubGlobal('location', new URL('https://eigi.ai/'))
  /** A link at `href`, sitting inside the given landmarks (selectors it matches with closest()). */
  const at = (href: string, inside: Record<string, unknown> = {}) => {
    const a = { href, closest: (s: string) => (s === 'a[href]' ? a : Object.entries(inside).find(([k]) => s.split(', ').includes(k))?.[1] ?? null) }
    return a as unknown as Element
  }
  const cta = (target: Element, type = 'click', button = 0) => ctaOf({ type, button, target })

  it('names Studio, docs, email and the site’s own pages', () => {
    expect(cta(at('https://studio.eigi.ai/', { '#nav': {} }))).toEqual({ cta: 'studio', where: 'nav', target: 'studio.eigi.ai/' })
    expect(cta(at('https://docs.eigi.ai/', { footer: {} }))?.cta).toBe('docs')
    expect(cta(at('mailto:buddy@eigi.ai'))).toMatchObject({ cta: 'email', target: 'email' })
    expect(cta(at('https://eigi.ai/cookbook/get-paid-on-time/', { 'section[id]': { id: 'explore' } }))).toMatchObject({ cta: 'cookbook', where: 'explore' })
    expect(cta(at('https://eigi.ai/careers/', { '.tick': {} }))?.where).toBe('ticker')
  })

  it('ignores other links, other sites and the right button', () => {
    expect(cta(at('https://eigi.ai/#layers'))).toBeNull()
    expect(cta(at('https://example.com/cookbook/'))).toBeNull()
    expect(cta(at('https://studio.eigi.ai/'), 'auxclick', 2)).toBeNull()
  })
})
