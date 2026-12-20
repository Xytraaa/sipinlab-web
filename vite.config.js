import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),

    VitePWA({
      registerType: 'prompt',

      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],

      manifest: {
        name: 'SIPINLAB – Peminjaman Alat Laboratorium',
        short_name: 'SIPINLAB',
        description: 'Sistem Informasi Peminjaman Alat Laboratorium',
        lang: 'id',
        start_url: '/',
        display: 'standalone',
        background_color: '#f4f6f8',
        theme_color: '#0e7c66',

        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],

        shortcuts: [
          {
            name: 'Catat Peminjaman',
            short_name: 'Catat Pinjam',
            description: 'Membuka halaman pencatatan peminjaman alat',
            url: '/peminjaman/tambah',
            icons: [
              {
                src: 'pwa-192x192.png',
                sizes: '192x192',
                type: 'image/png',
              },
            ],
          },
        ],
      },

      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],

        navigateFallback: '/index.html',

        runtimeCaching: [
          {
            // Cache khusus GET /api/kategori
            urlPattern: ({ url, request }) =>
              request.method === 'GET' && /\/api\/kategori\/?$/.test(url.pathname),

            handler: 'StaleWhileRevalidate',

            options: {
              cacheName: 'sipinlab-kategori',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },

          {
            // Cache endpoint API GET selain /api/kategori
            urlPattern: ({ url, request }) =>
              url.pathname.startsWith('/api/') &&
              request.method === 'GET' &&
              !/\/api\/kategori\/?$/.test(url.pathname),

            handler: 'NetworkFirst',

            options: {
              cacheName: 'sipinlab-api',
              networkTimeoutSeconds: 5,

              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24,
              },

              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
