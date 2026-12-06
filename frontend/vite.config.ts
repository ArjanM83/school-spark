import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// During development the Go server runs on :2062 and Vite proxies the API.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { cssTarget: ['chrome100', 'safari15'] },
  server: {
    proxy: { '/api': 'http://localhost:2062' },
  },
})
