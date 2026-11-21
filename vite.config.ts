import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Habit tracker game',
        short_name: 'Habit tracker game',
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
