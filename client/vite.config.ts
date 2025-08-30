import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { trpcTypesPlugin } from 'vite-plugin-trpc-types'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), trpcTypesPlugin({
    serverPath: '../server',
    watch: true,
  })],
  server: {
    port: 5173,
    proxy: {
      '/trpc': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/logout': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/rss': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
