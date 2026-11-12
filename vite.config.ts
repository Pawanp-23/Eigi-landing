import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { agentsMd, llmsTxt, noscript, sitemap, structuredData } from './src/lib/aeo.ts'

/**
 * What answer engines and crawlers read first (see src/lib/aeo.ts): the structured data and a plain-text home page
 * go into the HTML itself, and llms.txt and sitemap.xml are written next to it (and served by the dev server too).
 */
function aeo(): Plugin {
  const files = () => ({ 'llms.txt': llmsTxt(), 'agents.md': agentsMd(), 'sitemap.xml': sitemap(new Date().toISOString().slice(0, 10)) })
  return {
    name: 'eigi-aeo',
    transformIndexHtml: html => html
      .replace('</head>', `  <script type="application/ld+json">${structuredData()}</script>\n  </head>`)
      .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>\n${noscript()}\n    </noscript>`),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const body = files()[req.url?.slice(1) as keyof ReturnType<typeof files>]
        if (!body) return next()
        res.setHeader('Content-Type', req.url!.endsWith('.xml') ? 'application/xml' : req.url!.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/plain; charset=utf-8')
        res.end(body)
      })
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(files())) this.emitFile({ type: 'asset', fileName, source })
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
  return { plugins: [react(), aeo()], server: { proxy }, preview: { proxy } }
})
