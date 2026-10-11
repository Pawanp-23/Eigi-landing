import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// One entry (index.html → src/main.tsx); the router in src/App.tsx serves every page.
// Form submissions go straight to the Agent360 API at VITE_APP_BASE_URL.
export default defineConfig({
  base: process.env.VITE_ASSET_BASE || '/',
  plugins: [react()],
})
