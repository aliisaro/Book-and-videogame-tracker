import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  // read .env.local (the '' prefix loads every variable, not just VITE_ ones)
  const env = loadEnv(mode, process.cwd(), '')

  return {
  // dev only: stands in for api/gamebrain.ts, which only runs on Vercel
  server: {
    proxy: {
      '/api/gamebrain': {
        target: 'https://api.gamebrain.co',
        changeOrigin: true,
        headers: { 'x-api-key': env.GAME_BRAIN_API_KEY ?? '' },
        // turn /api/gamebrain?id=1 or ?query=zelda into the GameBrain URL, like the Vercel function does
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams
          const id = params.get('id')
          return id
            ? `/v1/games/${encodeURIComponent(id)}`
            : `/v1/games?query=${encodeURIComponent(params.get('query') ?? '')}&limit=10`
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // a new version waits until the Update button is tapped
      workbox: {
        runtimeCaching: [
          {
            // any image from another site (book and game covers)
            urlPattern: ({ request, sameOrigin }) => !sameOrigin && request.destination === 'image',
            handler: 'CacheFirst', // use the saved copy, go to the network only if there is none
            options: {
              cacheName: 'covers',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                purgeOnQuotaError: true,
              },
              cacheableResponse: { statuses: [0, 200] }, // 0 = cross-origin image
            },
          },
        ],
      },
      manifest: {
        name: 'Book and videogame tracker',
        short_name: 'Library app',
        display: 'standalone', // no browser search bar / toolbar when launched from the home screen
        orientation: 'portrait',
        start_url: '/',
        background_color: '#eaedfd',
        theme_color: '#eaedfd',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  }
})
