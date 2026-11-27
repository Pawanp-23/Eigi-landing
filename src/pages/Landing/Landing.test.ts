import { describe, expect, it } from 'vitest'
import { SOCIAL } from '../../content/company.ts'
import { HOME } from '../../content/home.ts'
import { landingHtml } from './landingHtml.ts'
import footerHtml from './markup/footer.html?raw'

/** Every file that ships under public/lp/, as the path the page asks for. */
const shipped = new Set(Object.keys(import.meta.glob('../../../public/lp/**/*')).map(p => p.replace('../../../public', '')))

const html = landingHtml('https://studio.example/')
const unescape = (s: string) => s.replace(/&amp;/g, '&')
/** Every link in the page: its href, and the rest of its opening tag (target, rel). */
const links = [...html.matchAll(/<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>/g)].map(m => ({ href: unescape(m[2]), tag: m[1] + m[3] }))
const entities: Record<string, string> = { amp: '&', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', nbsp: ' ', middot: '·', rarr: '→', larr: '←' }
const decode = (s: string) => s.replace(/&(#\d+|\w+);/g, (m, e: string) => e.startsWith('#') ? String.fromCodePoint(+e.slice(1)) : entities[e] ?? m)
const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')

describe('the home page markup', () => {
  it('points every Studio link at the deploy’s own Studio, in a new tab', () => {
    const studio = links.filter(a => a.href.startsWith('https://studio.example/'))
    expect(studio.length).toBeGreaterThan(0)
    expect(html).not.toContain('https://studio.eigi.ai/')
    for (const a of studio) expect(a.tag).toMatch(/target="_blank"[\s\S]*rel="[^"]*noopener|rel="[^"]*noopener[\s\S]*target="_blank"/)
  })

  it('tags every Talk to Buddy link with the section it sits in', () => {
    const wa = links.filter(a => a.href.startsWith('https://wa.me/'))
    expect(wa.length).toBeGreaterThanOrEqual(8)
    for (const a of wa) expect(new URL(a.href).searchParams.get('text')).toMatch(/\n\nref: [\w-]+$/)
  })

  it('only jumps to sections that are on the page', () => {
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))
    const jumps = links.map(a => a.href).filter(h => h.startsWith('#') && h.length > 1)
    expect(jumps.filter(h => !ids.has(h.slice(1)))).toEqual([])
  })

  it('only loads images and films that ship with the site', () => {
    const assets = [...new Set([...html.matchAll(/["'(](\/lp\/[^"')?#]+)/g)].map(m => m[1]))]
    expect(assets.length).toBeGreaterThan(0)
    expect(assets.filter(a => !shipped.has(a))).toEqual([])
  })

  it('says everything answer engines are told it says (src/content/home.ts), word for word', () => {
    const page = decode(text).replace(/\s+/g, ' ')
    const strings = (v: unknown): string[] => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []
    expect(strings(HOME).filter(s => !page.includes(s))).toEqual([])
  })

  it('has one headline and no em dashes (house style)', () => {
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    expect(text).not.toContain('—')
  })
})

it('lists every one of our profiles in the footer, opening in a new tab', () => {
  for (const s of SOCIAL) expect(footerHtml).toContain(`<a href="${s.url}" target="_blank" rel="noopener">${s.name} `)
})
