import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Marketing pages have independent entry points.
export default defineConfig({
  base: process.env.VITE_ASSET_BASE || '/',
  server: { proxy: { '/api': 'http://127.0.0.1:3001' } },
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        stories: resolve(import.meta.dirname, 'stories/index.html'),
        humans: resolve(import.meta.dirname, 'humans/index.html'),
        club: resolve(import.meta.dirname, 'singularity-club/index.html'),
        hiring: resolve(import.meta.dirname, 'careers/index.html'),
      },
    },
  },
})
