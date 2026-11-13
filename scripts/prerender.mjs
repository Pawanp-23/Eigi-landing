// Writes full HTML for every page on the site into dist/, after `vite build` and the server build of
// src/prerender.tsx (into dist-ssr/). Each page gets its own title, description, canonical URL, Open Graph tags
// and JSON-LD, and its complete copy inside <div id="root">, so any bot can read it without running JavaScript.
// The app then takes over in the browser as usual.
//
// The home page is written to dist/index.html. The empty app shell is kept as dist/app.html: nginx serves it for
// any path that has no page of its own, so a missing page shows the 404 page, not the home page's copy.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const ssr = path.join(root, 'dist-ssr', 'prerender.js')
const { pages, render } = await import(pathToFileURL(ssr).href)
const template = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8')
fs.writeFileSync(path.join(root, 'dist', 'app.html'), template)

const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const text = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

async function page(p) {
  let html = template
  const swap = (re, to) => {
    if (!re.test(html)) throw new Error(`prerender: ${re} not found in dist/index.html`)
    html = html.replace(re, to)
  }
  swap(/<title>[\s\S]*?<\/title>/, `<title>${text(p.title)}</title>`)
  swap(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${attr(p.description)}" />`)
  swap(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${attr(p.canonical)}" />`)
  swap(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${attr(p.ogTitle)}" />`)
  swap(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${attr(p.ogDescription)}" />\n    <meta property="og:url" content="${attr(p.canonical)}" />`)
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')   // the page's own structured data replaces the site's
  swap(/<\/head>/, `${p.jsonLd.map(j => `  <script type="application/ld+json">${j}</script>`).join('\n')}\n  </head>`)
  if (!p.crawlerText) html = html.replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')   // the real content is in the page now
  const body = await render(p.path)
  swap(/<div id="root"><\/div>/, `<div id="root">${body}</div>`)
  return html
}

let n = 0
for (const p of pages()) {
  const out = path.join(root, 'dist', p.path === '/' ? '' : p.path, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, await page(p))
  n++
}
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerender: wrote ${n} pages with their full content`)
