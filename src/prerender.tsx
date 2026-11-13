import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { App } from './App.tsx'
import { COOKBOOK, RECIPES } from './content/cookbook.ts'
import { structuredData } from './lib/aeo.ts'
import { breadcrumbJsonLd, COOKBOOK_PATH, faqJsonLd, howToJsonLd, itemListJsonLd, jsonLd, recipePath } from './lib/cookbook.ts'
import { SITE_URL } from './lib/usePageMeta.ts'
import { ROUTES } from './routes.tsx'

/*
 * Build-time rendering, so every AI bot, crawler and scraper reads each page's full copy without running
 * JavaScript. scripts/prerender.mjs calls these after the normal build and writes each page's HTML into dist/
 * (the home page into dist/index.html), with its own head tags and structured data. The app then takes over in
 * the browser as usual.
 */

export type Prerendered = {
  path: string; title: string; description: string; canonical: string; ogTitle: string; ogDescription: string
  jsonLd: string[]
  /** Keep the plain-text summary in <noscript> (the home page, whose story is told in motion). */
  crawlerText: boolean
}

/** The structured data a page carries besides Eigi itself (the organisation and website, on every page). */
function pageJsonLd(path: string): string[] {
  if (path === COOKBOOK_PATH) return [jsonLd(faqJsonLd()), jsonLd(itemListJsonLd(SITE_URL))]
  const r = RECIPES.find(x => recipePath(x) === path)
  return r ? [jsonLd(howToJsonLd(r, SITE_URL)), jsonLd(breadcrumbJsonLd(r, SITE_URL))] : []
}

/** Every route on the site, with the head tags and structured data it needs. */
export function pages(): Prerendered[] {
  return ROUTES.map(r => ({
    path: r.path,
    title: r.title,
    description: r.description,
    canonical: SITE_URL + r.path,
    ogTitle: r.ogTitle ?? (r.path === COOKBOOK_PATH ? COOKBOOK.hero.h1 : r.title.replace(/ \| eigi$/, '').replace(/^Eigi · /, '')),
    ogDescription: r.ogDescription ?? r.description,
    jsonLd: [structuredData(), ...pageJsonLd(r.path)],
    crawlerText: r.path === '/',
  }))
}

/** The app's HTML for one path, exactly as the browser draws it once loaded (it waits for anything still loading). */
export async function render(path: string) {
  const { prelude } = await prerender(<StaticRouter location={path}><App /></StaticRouter>)
  return new Response(prelude).text()
}
