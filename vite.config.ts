import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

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
  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
