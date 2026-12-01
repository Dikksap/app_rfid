import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Di Docker proxy diarahkan ke service backend (http://backend:3000), di host tetap localhost.
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:3000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: process.env.VITE_USE_POLLING === 'true',
    },
    proxy: {
      '/api': apiProxyTarget,
    },
  },
})
