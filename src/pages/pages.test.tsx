import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LandingPage } from './Landing/LandingPage.tsx'
import { SingularityClubPage } from './SingularityClub/SingularityClubPage.tsx'
import { CareersPage } from './Careers/CareersPage.tsx'
import { HumansPage } from './Humans/HumansPage.tsx'
import { StoriesPage } from './Stories/StoriesPage.tsx'

/** Every page on the site, rendered the way a crawler or a slow first load sees it. */
const PAGES = {
  home: renderToStaticMarkup(<LandingPage />),
  stories: renderToStaticMarkup(<StoriesPage />),
  careers: renderToStaticMarkup(<CareersPage />),
  humans: renderToStaticMarkup(<HumansPage />),
  club: renderToStaticMarkup(<SingularityClubPage />),
}

/** The words a visitor reads: tags, scripts and styles stripped, entities decoded. */
const text = (html: string) => html
  .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, '\'').replace(/&quot;/g, '"').replace(/\s+/g, ' ')

describe.each(Object.entries(PAGES))('the %s page', (_, html) => {
  it('has one headline, unique ids, and in-page links that all land somewhere', () => {
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) expect(ids).toContain(anchor)
  })

  it('describes every image, and opens new tabs safely', () => {
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) expect(img).toMatch(/\balt="/)
    for (const [a] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) expect(a).toMatch(/rel="[^"]*noopener/)
  })

  it('links only to pages that exist', () => {
    // this site's pages, the cookbook, the FDE site (its own build, served at /fde/), and the policies, which eigi.ai serves from the main site
    const pages = ['/', '/stories/', '/careers/', '/humans/', '/singularity-club/', '/cookbook/', '/fde/', '/privacy-policy', '/terms-of-service', '/data-deletion']
    const internal = [...html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)].map(m => m[1])
    for (const path of internal) expect(pages).toContain(path)
  })

  it('reads like us: no leftovers, no typos we have made before, no filler', () => {
    const words = text(html)
    expect(words).not.toMatch(/lorem|TODO|TBD|undefined|\[object Object\]|NaN/)
    expect(words).not.toContain('—')                       // house style: no em dashes
    expect(words).not.toMatch(/Sensie|Khundia|\bAmit\b/)  // Sensei, Gondia, and Buddy
    expect(words).not.toMatch(/100x/i)                     // a claim we don't make
    expect(words).not.toMatch(/\b(seamless|leverage|revolutioni[sz]e|cutting-edge|game-?changer|synergy|transformational|supercharge|world-class|state-of-the-art|unleash)\b/i)
  })
})

describe('the site as a whole', () => {
  it('names the roles the same way everywhere', () => {
    expect(text(PAGES.careers)).toContain('Sensei')
    expect(text(PAGES.humans)).toContain('Sensei')
    expect(text(PAGES.careers)).toContain('Sherpa')
  })

  it('reaches every page from the home page', () => {
    for (const path of ['/stories/', '/careers/', '/humans/']) expect(PAGES.home).toContain(`href="${path}"`)
  })

  it('puts the light pages on the same paper, and keeps the home page and the club page their own', () => {
    for (const page of ['stories', 'careers', 'humans'] as const) expect(PAGES[page]).toMatch(/<main id="top"[^>]*data-paper/)
    expect(PAGES.club).not.toContain('data-paper')
    expect(PAGES.home).not.toContain('data-paper')
  })
})
