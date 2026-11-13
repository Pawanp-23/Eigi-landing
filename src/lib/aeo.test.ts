import { describe, expect, it } from 'vitest'
import { COMPANY, FOUNDERS, PAGES } from '../content/company.ts'
import { FAQ } from '../content/faq.ts'
import { HOME } from '../content/home.ts'
import indexHtml from '../../index.html?raw'
import robots from '../../public/robots.txt?raw'
import { RECIPES } from '../content/cookbook.ts'
import { agentChat, agentsMd, COOKBOOK_PAGES, llmsFullTxt, llmsTxt, noscript, recipeMarkdown, recipeMarkdownPath, sitemap, structuredData } from './aeo.ts'

describe('what answer engines read', () => {
  it('describes Eigi as an organisation, with its founders and contact', () => {
    const { '@graph': [org, site] } = JSON.parse(structuredData())
    expect(org).toMatchObject({ '@type': 'Organization', name: 'Eigi', url: 'https://eigi.ai/', description: COMPANY.definition, email: COMPANY.email })
    expect(org.founder.map((f: { name: string }) => f.name)).toEqual(FOUNDERS.map(f => f.name))
    expect(org.contactPoint[0].url).toBe(`https://wa.me/${COMPANY.whatsapp}`)
    expect(site).toMatchObject({ '@type': 'WebSite', publisher: { '@id': org['@id'] } })
  })

  it('gives crawlers without JavaScript the whole home page in plain HTML', () => {
    const html = noscript()
    expect(html).toContain(`<h1>${HOME.headline}</h1>`)
    expect(html).toContain(COMPANY.definition)
    for (const l of HOME.layers) expect(html).toContain(l.line)
    for (const e of HOME.eigis) expect(html).toContain(e.waits)
    for (const p of HOME.pace) expect(html).toContain(p.detail)
    for (const { q } of FAQ.items) expect(html).toContain(`<h3>${q.replace(/&/g, '&amp;')}</h3>`)
    expect(html).toContain(COMPANY.whatsappDisplay)
    expect(html).not.toMatch(/<script/i)
  })

  it('writes llms.txt with the definition, every question and the pages', () => {
    const txt = llmsTxt()
    expect(txt.startsWith(`# Eigi\n\n> ${COMPANY.definition}`)).toBe(true)
    for (const { q, a } of FAQ.items) expect(txt).toContain(`### ${q}\n\n${a}`)
    expect(txt).toContain('[Humans at Eigi](https://eigi.ai/humans/)')
  })

  it('lists every page in the sitemap, dated', () => {
    const xml = sitemap('2026-10-21')
    expect(xml.match(/<url>/g)).toHaveLength(PAGES.length + COOKBOOK_PAGES.length)
    expect(xml.match(/<lastmod>2026-10-21<\/lastmod>/g)).toHaveLength(PAGES.length + COOKBOOK_PAGES.length)
  })

  it('has one WhatsApp number for Buddy everywhere, never the old one', () => {
    expect(indexHtml).toContain(COMPANY.whatsappDisplay)
    for (const text of [indexHtml, noscript(), llmsTxt(), structuredData()]) expect(text).not.toContain('92252')
  })

  it('names eigi.ai (no www) as the one official address everywhere', () => {
    for (const text of [indexHtml, robots, noscript(), llmsTxt(), structuredData(), sitemap('2026-10-24')]) expect(text).not.toContain('www.eigi.ai')
    expect(indexHtml).toContain('<link rel="canonical" href="https://eigi.ai/" />')
  })

  it('briefs AI agents: what Eigi is, how to start for a person, and to ask before sending anything', () => {
    const md = agentsMd()
    expect(md).toContain(COMPANY.definition)
    expect(md).toContain(agentChat())
    expect(md).toContain(COMPANY.email)
    expect(md).toMatch(/explicit confirmation/)
    expect(decodeURIComponent(agentChat('chasing invoices'))).toContain('ref: agent')
    expect(llmsTxt()).toContain('https://eigi.ai/agents.md')
  })

  it('welcomes the AI answer engines by name in robots.txt', () => {
    for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'meta-externalagent']) expect(robots).toContain(`User-agent: ${bot}`)
    expect(robots).not.toMatch(/Disallow:\s*\//)
    expect(robots).toContain('Sitemap: https://eigi.ai/sitemap.xml')
    expect(robots).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=yes')
  })
})

describe('the cookbook, for answer engines', () => {
  it('puts the cookbook and every recipe in the sitemap, llms.txt and the crawler text', () => {
    const map = sitemap('2026-11-12')
    expect(map).toContain('<loc>https://eigi.ai/cookbook/</loc>')
    expect(map.match(/<loc>https:\/\/eigi\.ai\/cookbook\/[a-z-]+\/<\/loc>/g)).toHaveLength(10)
    expect(llmsTxt()).toContain('## The AI-Native Founder Cookbook')
    expect(llmsTxt()).toContain('https://eigi.ai/cookbook/get-paid-on-time/')
    expect(noscript()).toContain('href="/cookbook/get-paid-on-time/"')
  })
})

describe('the cookbook, in full, for language models', () => {
  it('writes each recipe as Markdown with its address, steps and every prompt', () => {
    for (const r of RECIPES) {
      const md = recipeMarkdown(r)
      expect(md.startsWith(`# ${r.question}\n\n> ${r.shortAnswer}`)).toBe(true)
      expect(md).toContain(`https://eigi.ai/cookbook/${r.slug}/`)
      for (const s of r.steps) expect(md).toContain(s)
      for (const p of r.prompts) expect(md).toContain(p.text)
    }
  })

  it('links every recipe’s Markdown from llms.txt, and puts them all in llms-full.txt', () => {
    const txt = llmsTxt(), full = llmsFullTxt()
    for (const r of RECIPES) expect(txt).toContain(`(https://eigi.ai/${recipeMarkdownPath(r)})`)
    expect(txt).toContain('https://eigi.ai/llms-full.txt')
    expect(full.startsWith(txt)).toBe(true)
    for (const r of RECIPES) expect(full).toContain(recipeMarkdown(r))
  })
})
