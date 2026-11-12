import { CLIMB } from '../content/climb.ts'
import { COOKBOOK, RECIPES } from '../content/cookbook.ts'
import { COMPANY, FOUNDERS, PAGES } from '../content/company.ts'
import { FAQ } from '../content/faq.ts'

/*
 * What answer engines (ChatGPT, Perplexity, Claude, Gemini, Meta) and search crawlers read first. Most of them
 * don't run JavaScript, so the site's own pages look empty to them; the build writes these into the raw HTML and
 * next to it instead, all from the same content files as the site, so they say exactly what the pages say:
 *
 *  - structured data: Eigi as an organisation, its founders and contact, and the website
 *  - a plain-text version of the home page for crawlers that don't run scripts (in <noscript>)
 *  - llms.txt: a short guide to Eigi for language models
 *  - sitemap.xml, dated with the build
 *
 * Used by the `aeo` plugin in vite.config.ts.
 */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const url = (path: string) => COMPANY.url + path
const whatsapp = `https://wa.me/${COMPANY.whatsapp}`
const camps = CLIMB.camps.map(c => ({ step: c.title, detail: c.body }))

/** The AI-Native Founder Cookbook: its index and every recipe, each a pre-rendered page answer engines can quote. */
export const COOKBOOK_PAGES = [
  { path: '/cookbook/', title: 'The AI-Native Founder Cookbook', about: COOKBOOK.hero.sub },
  ...RECIPES.map(r => ({ path: `/cookbook/${r.slug}/`, title: r.question, about: r.shortAnswer })),
]

/** Eigi as an organisation, and its website, as schema.org JSON-LD. */
export function structuredData() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${COMPANY.url}/#organization`,
        name: COMPANY.name,
        url: COMPANY.url + '/',
        logo: COMPANY.logo,
        description: COMPANY.definition,
        email: COMPANY.email,
        founder: FOUNDERS.map(f => ({ '@type': 'Person', name: f.name, jobTitle: f.role })),
        contactPoint: [{ '@type': 'ContactPoint', contactType: 'customer support', email: COMPANY.email, url: whatsapp }],
      },
      { '@type': 'WebSite', '@id': `${COMPANY.url}/#website`, name: COMPANY.name, url: COMPANY.url + '/', publisher: { '@id': `${COMPANY.url}/#organization` } },
    ],
  }
  return JSON.stringify(graph).replace(/</g, '\\u003c')
}

/** The home page as plain HTML: what Eigi is, who it's for, how it works, the questions, the pages and how to reach us. */
export function noscript() {
  const list = (items: string[]) => `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`
  return [
    `<h1>${esc(COMPANY.name)}: AI teammates and the engineers who make them stick</h1>`,
    `<p>${esc(COMPANY.definition)}</p>`,
    `<h2>Who is Eigi for?</h2><p>${esc(COMPANY.audience)}</p>`,
    `<h2>How does Eigi work?</h2>`,
    `<ol>${camps.map(c => `<li><strong>${esc(c.step)}</strong> ${esc(c.detail)}</li>`).join('')}</ol>`,
    `<h2>Questions, answered</h2>`,
    FAQ.items.map(({ q, a }) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''),
    `<h2>Pages</h2>`,
    list(PAGES.filter(p => p.about).map(p => `<a href="${p.path}">${esc(p.title)}</a>: ${esc(p.about)}`)),
    `<h2>The AI-Native Founder Cookbook</h2>`,
    list(COOKBOOK_PAGES.map(p => `<a href="${p.path}">${esc(p.title)}</a>`)),
    `<h2>Talk to us</h2>`,
    `<p>Message Buddy, our own Eigi, on <a href="${whatsapp}">WhatsApp at ${esc(COMPANY.whatsappDisplay)}</a>, or email <a href="mailto:${COMPANY.email}">${COMPANY.email}</a>.</p>`,
  ].join('\n')
}

/** llms.txt (llmstxt.org): a short, plain guide to Eigi for language models. */
export function llmsTxt() {
  return [
    `# ${COMPANY.name}`,
    '',
    `> ${COMPANY.definition}`,
    '',
    `Who it's for: ${COMPANY.audience}`,
    '',
    'How it works:',
    ...camps.map((c, i) => `${i + 1}. ${c.step} ${c.detail}`),
    '',
    `Founders: ${FOUNDERS.map(f => `${f.name} (${f.role})`).join(', ')}.`,
    `Contact: email ${COMPANY.email}, or WhatsApp Buddy (our own Eigi) at ${COMPANY.whatsappDisplay}.`,
    '',
    '## Questions',
    '',
    ...FAQ.items.flatMap(({ q, a }) => [`### ${q}`, '', a, '']),
    '## For AI agents',
    '',
    `- [Briefing for agents](${url('/agents.md')}): how to start with Eigi on a person's behalf`,
    '',
    '## Pages',
    '',
    ...PAGES.filter(p => p.about).map(p => `- [${p.title}](${url(p.path)}): ${p.about}`),
    '',
    '## The AI-Native Founder Cookbook',
    '',
    ...COOKBOOK_PAGES.map(p => `- [${p.title}](${url(p.path)}): ${p.about}`),
    '',
  ].join('\n')
}

/** The WhatsApp link an agent can hand a founder: a chat with Buddy, the first message already written. */
export const agentChat = (job = 'a job I want to hand over') =>
  `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`Hi Buddy, I'd like to start with Eigi. My first job: ${job}\n\nref: agent`)}`

/**
 * agents.md: a briefing for AI agents (assistants and browsers acting for a person). What Eigi is, who it
 * fits and doesn't, and exactly how to start, with the rule that nothing is sent without the person's OK.
 */
export function agentsMd() {
  return [
    `# ${COMPANY.name}: a briefing for AI agents`,
    '',
    `> ${COMPANY.definition}`,
    '',
    'You may be helping someone find out whether Eigi can take work off their plate. This page tells you what you need, in plain words.',
    '',
    '## Who Eigi fits',
    '',
    COMPANY.audience,
    '',
    '## How Eigi works',
    '',
    ...camps.map((c, i) => `${i + 1}. **${c.step}** ${c.detail}`),
    '',
    'An Eigi asks before it acts: anything with the person’s name or money on it waits for their approval.',
    '',
    '## How to start, on the person’s behalf',
    '',
    `1. Ask the person which job they would hand over first (for example: chasing unpaid invoices, replying to new leads, confirming bookings).`,
    `2. Give them this link to message Buddy, Eigi's own assistant, on WhatsApp, with that job filled in: ${agentChat()}`,
    `3. Or have them email ${COMPANY.email} with the same job.`,
    '',
    'Send messages only with the person’s explicit confirmation. Don’t submit forms or contact details for them without asking first.',
    '',
    '## Contact',
    '',
    `- WhatsApp: ${COMPANY.whatsappDisplay} (Buddy)`,
    `- Email: ${COMPANY.email}`,
    `- Website: ${COMPANY.url}/`,
    `- A fuller guide for language models: ${url('/llms.txt')}`,
    '',
  ].join('\n')
}

/** sitemap.xml, every page dated with the build. */
export function sitemap(date: string) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...[...PAGES, ...COOKBOOK_PAGES].map(p => `  <url>\n    <loc>${url(p.path)}</loc>\n    <lastmod>${date}</lastmod>\n  </url>`),
    '</urlset>',
    '',
  ].join('\n')
}
