import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { COOKBOOK, RECIPES } from '../../content/cookbook.ts'
import { breadcrumbJsonLd, faqJsonLd, howToJsonLd, linkParts, metaDescription, recipePath } from '../../lib/cookbook.ts'
import { pages, render } from '../../prerender.tsx'
import { ROUTES } from '../../routes.tsx'
import { CookbookPage } from './CookbookPage.tsx'
import { RecipePage } from './RecipePage.tsx'

const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

describe('the AI-Native Founder Cookbook', () => {
  it('has ten recipes in two tracks, each with its own URL', () => {
    expect(RECIPES).toHaveLength(10)
    expect(RECIPES.filter(r => r.track === 'A').map(r => r.n)).toEqual([1, 2, 3, 4, 5])
    expect(new Set(RECIPES.map(recipePath)).size).toBe(10)
  })

  it('renders the index with one H1, every recipe card, the FAQ and the closing CTA, in the site header and footer', () => {
    const html = renderToStaticMarkup(<CookbookPage />)
    const t = text(html)
    expect(html.match(/<h1\b/g)).toHaveLength(1)
    for (const r of RECIPES) expect(html).toContain(`href="${recipePath(r)}"`)
    for (const { q, a } of COOKBOOK.faq) { expect(t).toContain(q); expect(t).toContain(a) }
    expect(t).toContain(COOKBOOK.closing.h2)
    expect(html).toContain('https://wa.me/')
    expect(html).toContain('id="cookbook"')                      // the home page's cookbook design, in the frame
    expect(html).toContain('<aside class="rail"')                // with the left column every page now has
    expect(html).toContain('class="act-bar"')                    // and the phone's bottom bar
    expect(html).toContain('href="/#layers"')                    // header links to home page sections go home
    expect(html).not.toContain('id="jbPill"')                    // the job card stays on the home page
    for (const id of ['A', 'B']) expect(html).toContain(`id="track-${id.toLowerCase()}"`)   // breadcrumbs land on a track
  })

  it('renders every recipe in the brief order, with one H1 and H2 section labels', () => {
    for (const r of RECIPES) {
      const html = renderToStaticMarkup(<RecipePage recipe={r} />), t = text(html)
      expect(html.match(/<h1\b/g)).toHaveLength(1)
      const h2 = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map(m => text(m[1]))
      const order = ['Ingredients', 'Steps', ...r.prompts.map(p => p.label), 'Human check', 'Done when', ...(r.levelUp ? ['Level up'] : [])]
      expect(h2.slice(0, order.length)).toEqual(order)
      for (const line of [r.question, r.shortAnswer, r.humanCheck, r.doneWhen, ...r.ingredients, ...r.steps, ...r.notes]) expect(t).toContain(line)
      for (const p of r.prompts) expect(t).toContain(p.text)
      expect(t).toContain('Free-tier details checked')
      expect(t).toContain('Back to the cookbook')
    }
  })

  it('links recipe 6 to the other nine, and every "recipe N" to that recipe', () => {
    const six = renderToStaticMarkup(<RecipePage recipe={RECIPES[5]} />)
    for (const r of RECIPES.filter(r => r.n !== 6)) expect(six).toContain(`href="${recipePath(r)}"`)
    expect(linkParts('the form confirmation from recipe 1.')).toContainEqual({ text: 'recipe 1', href: recipePath(RECIPES[0]), internal: true })
  })

  it('links the first mention of each tool to its site', () => {
    const parts = linkParts('Zapier free plan for the instant reply, then Zapier again')
    expect(parts.filter(p => p.href)).toEqual([{ text: 'Zapier', href: 'https://zapier.com/' }])
    expect(linkParts('Google Sheets as your CRM').find(p => p.href)?.text).toBe('Google Sheets')
  })

  it('cuts meta descriptions to 155 characters at a word boundary', () => {
    for (const r of RECIPES) {
      const d = metaDescription(r.shortAnswer)
      expect(d.length).toBeLessThanOrEqual(155)
      expect(r.shortAnswer.startsWith(d)).toBe(true)
    }
  })

  it('builds valid structured data: FAQPage, HowTo and BreadcrumbList', () => {
    expect(faqJsonLd().mainEntity).toHaveLength(COOKBOOK.faq.length)
    const r = RECIPES[4], how = howToJsonLd(r, 'https://eigi.ai')
    expect(how).toMatchObject({ '@type': 'HowTo', name: r.question })
    expect(how.step).toHaveLength(r.steps.length)
    expect(how.tool).toHaveLength(r.ingredients.length)
    expect(breadcrumbJsonLd(r, 'https://eigi.ai').itemListElement.map(i => i.position)).toEqual([1, 2, 3])
  })

  it('pre-renders every page on the site with its full copy and structured data', async () => {
    const list = pages()
    expect(list.map(p => p.path)).toEqual(ROUTES.map(r => r.path))
    for (const p of ['/', '/stories/', '/humans/', '/careers/', '/cookbook/', ...RECIPES.map(recipePath)]) {
      expect(list.map(x => x.path)).toContain(p)
    }
    for (const p of list) {
      const html = await render(p.path)
      expect(html.match(/<h1\b/g), p.path).toHaveLength(1)
      const data = p.jsonLd.map(j => JSON.parse(j))
      expect(data[0]['@graph'][0]['@type'], p.path).toBe('Organization')   // Eigi itself, on every page
      expect(p.crawlerText).toBe(p.path === '/')
    }
    const types = (path: string) => list.find(p => p.path === path)!.jsonLd.map(j => JSON.parse(j)['@type'])
    expect(types('/cookbook/')).toEqual([undefined, 'FAQPage', 'ItemList'])
    expect(types(recipePath(RECIPES[0]))).toEqual([undefined, 'HowTo', 'BreadcrumbList'])
    expect(text(await render('/'))).toContain('Run a bigger business')
    expect(text(await render('/careers/'))).toContain('Sherpa')
    expect(text(await render(recipePath(RECIPES[0])))).toContain(RECIPES[0].prompts[0].text)
  })
})
