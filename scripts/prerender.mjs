// Writes full HTML for every pre-rendered page (the AI-Native Founder Cookbook) into dist/, after `vite build`
// and the server build of src/prerender.tsx (into dist-ssr/). Each page gets its own title, description,
// canonical URL, Open Graph tags and JSON-LD, and its complete copy inside <div id="root">, so any bot can read it
// without running JavaScript. The app then takes over in the browser as usual.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const ssr = path.join(root, 'dist-ssr', 'prerender.js')
const { pages, render, ogTitle } = await import(pathToFileURL(ssr).href)
const template = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8')

const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const text = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function page(p) {
  let html = template
  const swap = (re, to) => {
    if (!re.test(html)) throw new Error(`prerender: ${re} not found in dist/index.html`)
    html = html.replace(re, to)
  }
  swap(/<title>[\s\S]*?<\/title>/, `<title>${text(p.title)}</title>`)
  swap(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${attr(p.description)}" />`)
  swap(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${attr(p.canonical)}" />`)
  swap(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${attr(ogTitle(p))}" />`)
  swap(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${attr(p.description)}" />\n    <meta property="og:url" content="${attr(p.canonical)}" />`)
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')   // the page's own structured data replaces the site's
  swap(/<\/head>/, `${p.jsonLd.map(j => `  <script type="application/ld+json">${j}</script>`).join('\n')}\n  </head>`)
  html = html.replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')   // the real content is in the page now
  swap(/<div id="root"><\/div>/, `<div id="root">${render(p.path)}</div>`)
  return html
}

let n = 0
for (const p of pages()) {
  const out = path.join(root, 'dist', p.path, 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, page(p))
  n++
}
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`prerender: wrote ${n} pages with their full content`)
