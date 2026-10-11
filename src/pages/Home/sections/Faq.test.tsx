import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HomePage } from '../HomePage.tsx'
import { FAQ } from '../../../content/faq.ts'
import { SITE_NAV } from '../../../content/site.ts'

const html = renderToStaticMarkup(<HomePage />)
const faq = html.slice(html.indexOf('id="faq"'), html.indexOf('</section>', html.indexOf('id="faq"')) + 10)
const decode = (s: string) => s.replace(/&#x27;|&#39;/g, '\'').replace(/&amp;/g, '&').replace(/&quot;/g, '"')

describe('the questions section', () => {
  it('asks every question as its own card that opens without any script', () => {
    expect(faq.match(/<details\b/g)).toHaveLength(FAQ.items.length)
    expect(faq.match(/<summary\b/g)).toHaveLength(FAQ.items.length)
    for (const { q, a } of FAQ.items) { expect(decode(faq)).toContain(q); expect(decode(faq)).toContain(a) }
  })

  it('gives search engines the same questions and answers, word for word', () => {
    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(faq)?.[1] ?? ''
    const data = JSON.parse(json)
    expect(data['@type']).toBe('FAQPage')
    expect(data.mainEntity.map((e: { name: string; acceptedAnswer: { text: string } }) => [e.name, e.acceptedAnswer.text])).toEqual(FAQ.items.map(i => [i.q, i.a]))
  })

  it('keeps answers to what the site already promises: no prices, timelines or guarantees', () => {
    for (const { a } of FAQ.items) expect(a).not.toMatch(/₹|\$|\bprice|\bcost|\bfree\b|guarantee|\bdays?\b|\bweeks?\b|100%/i)
  })

  it('is a chapter of the home page, reachable from the menu and the footer', () => {
    expect(SITE_NAV.explore.at(-1)).toEqual({ href: '#faq', label: 'Questions' })
    expect(html.match(/href="#faq"/g)?.length).toBeGreaterThanOrEqual(2)
  })
})
