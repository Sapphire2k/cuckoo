/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// Relative base so the same build works on GitHub Pages, Netlify or a sub-folder.
export default defineConfig({
  base: './',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'sounds/*.mp3'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,mp3,webmanifest}'] },
      manifest: {
        name: 'Cuckoo · 酷酷踩点',
        short_name: 'Cuckoo',
        description: 'Plan backwards from the time you must arrive. 倒推每一步，准时踩点。',
        theme_color: '#1a1030',
        background_color: '#120a24',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: { host: '127.0.0.1', port: 5199 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
