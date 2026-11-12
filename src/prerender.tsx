import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App.tsx'
import { COOKBOOK } from './content/cookbook.ts'
import { RECIPES } from './content/cookbook.ts'
import {
  breadcrumbJsonLd, COOKBOOK_PATH, faqJsonLd, howToJsonLd, INDEX_DESCRIPTION, INDEX_TITLE, jsonLd, metaDescription, recipePath, recipeTitle,
} from './lib/cookbook.ts'
import { SITE_URL } from './lib/usePageMeta.ts'

/*
 * Build-time rendering for the pages every AI bot, crawler and scraper must be able to read without running
 * JavaScript (the AI-Native Founder Cookbook). scripts/prerender.mjs calls these after the normal build and writes
 * each page's full HTML into dist/, so the server returns the complete copy, head tags and structured data.
 */

export type Prerendered = { path: string; title: string; description: string; canonical: string; jsonLd: string[] }

/** Every pre-rendered page, with the head tags it needs. */
export function pages(): Prerendered[] {
  return [
    { path: COOKBOOK_PATH, title: INDEX_TITLE, description: INDEX_DESCRIPTION, canonical: SITE_URL + COOKBOOK_PATH, jsonLd: [jsonLd(faqJsonLd())] },
    ...RECIPES.map(r => ({
      path: recipePath(r), title: recipeTitle(r), description: metaDescription(r.shortAnswer), canonical: SITE_URL + recipePath(r),
      jsonLd: [jsonLd(howToJsonLd(r, SITE_URL)), jsonLd(breadcrumbJsonLd(r, SITE_URL))],
    })),
  ]
}

/** The app's HTML for one path, exactly as the browser would first draw it. */
export const render = (path: string) => renderToString(<StaticRouter location={path}><App /></StaticRouter>)

export const ogTitle = (p: Prerendered) => (p.path === COOKBOOK_PATH ? COOKBOOK.hero.h1 : p.title.replace(/ \| eigi$/, ''))
