import { CHECKED, COOKBOOK, RECIPES, type Recipe } from '../content/cookbook.ts'

/*
 * Everything the cookbook pages compute from the copy: their URLs, titles and meta descriptions, the links
 * inside the text (every tool name to its site, every "recipe N" to that recipe), and the structured data
 * answer engines read (FAQPage on the index, HowTo and BreadcrumbList on each recipe).
 */

export const COOKBOOK_PATH = '/cookbook/'
/** A recipe number as the pages show it: 01 … 10. */
export const pad = (n: number) => String(n).padStart(2, '0')
export const recipePath = (r: Recipe) => `${COOKBOOK_PATH}${r.slug}/`
export const recipeByNumber = (n: number) => RECIPES.find(r => r.n === n)
export const trackAnchor = (track: Recipe['track']) => `track-${track.toLowerCase()}`
export const trackTitle = (track: Recipe['track']) => COOKBOOK.tracks.find(t => t.id === track)!.title

export const INDEX_TITLE = 'AI-Native Founder Cookbook | eigi'
export const recipeTitle = (r: Recipe) => `${r.question} | eigi`

/** The short answer, cut to 155 characters at a word boundary (the brief's meta description rule). */
export function metaDescription(text: string, max = 155) {
  if (text.length <= max) return text
  const cut = text.slice(0, max + 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')
}
export const INDEX_DESCRIPTION = metaDescription(COOKBOOK.hero.sub)

/** Each tool the recipes name, and its site. Longer names first, so "Google Sheets" wins over "Google". */
export const TOOLS: [name: string, href: string][] = [
  ['WhatsApp Business', 'https://business.whatsapp.com/'],
  ['Google Calendar', 'https://workspace.google.com/products/calendar/'],
  ['Google Sheets', 'https://workspace.google.com/products/sheets/'],
  ['Google Docs', 'https://workspace.google.com/products/docs/'],
  ['Google Meet', 'https://workspace.google.com/products/meet/'],
  ['Claude Project', 'https://claude.ai/'],
  ['custom GPT', 'https://chatgpt.com/gpts'],
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Cal.com', 'https://cal.com/'],
  ['Granola', 'https://www.granola.ai/'],
  ['Claude', 'https://claude.ai/'],
  ['Zapier', 'https://zapier.com/'],
  ['OpenAI', 'https://openai.com/'],
  ['Notion', 'https://www.notion.so/'],
  ['Excel', 'https://www.microsoft.com/microsoft-365/excel'],
  ['Gmail', 'https://workspace.google.com/products/gmail/'],
  ['Tally', 'https://tally.so/'],
  ['Slack', 'https://slack.com/'],
  ['Loom', 'https://www.loom.com/'],
  ['Zoom', 'https://zoom.us/'],
  ['n8n', 'https://n8n.io/'],
]

export type Part = { text: string; href?: string; internal?: boolean }

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const PATTERN = new RegExp(
  `(?<![\\w.])(${TOOLS.map(([n]) => escape(n)).join('|')})(?![\\w])|\\b([Rr]ecipes?) (\\d+)(?: and (\\d+))?\\b`, 'g')

/**
 * A line of copy split into plain text and links: the first mention of each tool links to its site, and every
 * "recipe N" (or "Recipes N and M") links to that recipe. The words themselves never change.
 */
export function linkParts(text: string, self?: number): Part[] {
  const parts: Part[] = [], seen = new Set<string>()
  let last = 0
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index!
    if (m[1]) {
      if (seen.has(m[1])) continue
      seen.add(m[1])
      parts.push({ text: text.slice(last, at) }, { text: m[1], href: TOOLS.find(([n]) => n === m[1])![1] })
    } else {
      const a = recipeByNumber(+m[3]), b = m[4] ? recipeByNumber(+m[4]) : undefined
      if (!a || a.n === self) continue
      parts.push({ text: text.slice(last, at) }, { text: `${m[2]} ${m[3]}`, href: recipePath(a), internal: true })
      if (m[4]) parts.push({ text: ' and ' }, b ? { text: m[4], href: recipePath(b), internal: true } : { text: m[4] })
    }
    last = at + m[0].length
  }
  parts.push({ text: text.slice(last) })
  return parts.filter(p => p.text)
}

/* ---------- structured data ---------- */

const PUBLISHER = { '@type': 'Organization', name: 'eigi', url: 'https://eigi.ai/' }

/** FAQPage for the index, mirroring the FAQ on the page. */
export const faqJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: COOKBOOK.faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

/** HowTo for a recipe: its ingredients as tools, its steps as steps. */
export const howToJsonLd = (r: Recipe, site: string) => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: r.question,
  description: r.shortAnswer,
  url: site + recipePath(r),
  author: PUBLISHER,
  publisher: PUBLISHER,
  tool: r.ingredients.map(name => ({ '@type': 'HowToTool', name })),
  step: r.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, name: `Step ${i + 1}`, text, url: `${site}${recipePath(r)}#step-${i + 1}` })),
})

/** BreadcrumbList for a recipe: Cookbook › Track › recipe. */
export const breadcrumbJsonLd = (r: Recipe, site: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Cookbook', item: site + COOKBOOK_PATH },
    { '@type': 'ListItem', position: 2, name: `Track ${r.track}: ${trackTitle(r.track)}`, item: `${site}${COOKBOOK_PATH}#${trackAnchor(r.track)}` },
    { '@type': 'ListItem', position: 3, name: r.question, item: site + recipePath(r) },
  ],
})

/** ItemList for the index: every recipe in order, each pointing at its own page (a list answer engines can cite). */
export const itemListJsonLd = (site: string) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'The AI-Native Founder Cookbook',
  url: site + COOKBOOK_PATH,
  numberOfItems: RECIPES.length,
  itemListElement: RECIPES.map(r => ({ '@type': 'ListItem', position: r.n, name: r.question, url: site + recipePath(r) })),
})

/** JSON-LD as a safe string for a <script> tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

export { CHECKED }
