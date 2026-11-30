import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { RECIPES } from './src/content/cookbook.ts'
import { agentsMd, llmsFullTxt, llmsTxt, noscript, recipeMarkdown, recipeMarkdownPath, sitemap, structuredData } from './src/lib/aeo.ts'

/**
 * What answer engines and crawlers read first (see src/lib/aeo.ts): the structured data and a plain-text home page
 * go into the HTML itself, and llms.txt, llms-full.txt, agents.md, every recipe as Markdown and sitemap.xml are
 * written next to it (and served by the dev server too).
 */
function aeo(): Plugin {
  const files = (): Record<string, string> => ({
    'llms.txt': llmsTxt(),
    'llms-full.txt': llmsFullTxt(),
    'agents.md': agentsMd(),
    'sitemap.xml': sitemap(new Date().toISOString().slice(0, 10)),
    ...Object.fromEntries(RECIPES.map(r => [recipeMarkdownPath(r), recipeMarkdown(r)])),
  })
  return {
    name: 'eigi-aeo',
    transformIndexHtml: html => html
      .replace('</head>', `  <script type="application/ld+json">${structuredData()}</script>\n  </head>`)
      .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>\n${noscript()}\n    </noscript>`),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const body = files()[req.url?.slice(1) ?? '']
        if (!body) return next()
        res.setHeader('Content-Type', req.url!.endsWith('.xml') ? 'application/xml' : req.url!.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/plain; charset=utf-8')
        res.end(body)
      })
    },
    // `vite preview` answers like nginx does: a path with no page of its own gets the app shell, not the home page
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = (req.url ?? '/').split('?')[0]
        const dist = server.config.build.outDir
        if (url !== '/' && !path.extname(url) && !url.startsWith('/ingest') && !fs.existsSync(path.join(dist, url, 'index.html'))) req.url = '/app.html'
        next()
      })
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files())) this.emitFile({ type: 'asset', fileName, source })
    },
  }
}

/**
 * The workshop page (public/workshop/index.html) is plain HTML the build copies as it is, so it can't read
 * VITE_APP_BASE_URL like the React forms do. This writes the address into /workshop/api.js, which the page
 * loads before its own script (and the dev server answers it too).
 */
function workshopApi(base: string): Plugin {
  const source = () => `window.EIGI_API_BASE = ${JSON.stringify(base.replace(/\/+$/, ''))}\n`
  return {
    name: 'eigi-workshop-api',
    configureServer(server) {
      server.middlewares.use('/workshop/api.js', (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
        res.end(source())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'workshop/api.js', source: source() })
    },
  }
}

// One entry (index.html → src/main.tsx); the router in src/App.tsx serves every page.
// Form submissions go straight to the Agent360 API at VITE_APP_BASE_URL.
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Without it the forms would post to the landing host itself and every submission would fail.
  if (command === 'build' && !env.VITE_APP_BASE_URL) throw new Error('VITE_APP_BASE_URL is required to build: the forms post to the Agent360 API.')
  // PostHog goes through /ingest on our own domain: nginx passes it on in production, this does in development.
  const proxy = {
    '/ingest/static': { target: 'https://us-assets.i.posthog.com', changeOrigin: true, rewrite: (p: string) => p.replace(/^\/ingest/, '') },
    '/ingest': { target: 'https://us.i.posthog.com', changeOrigin: true, rewrite: (p: string) => p.replace(/^\/ingest/, '') },
  }
  return { plugins: [react(), aeo(), workshopApi(env.VITE_APP_BASE_URL || '')], server: { proxy }, preview: { proxy } }
})
