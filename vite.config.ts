import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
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
        name: 'Library app',
        short_name: 'Library',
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
})
