import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Версія і дата збірки показуються в «Ще → Про застосунок»: так видно, чи підхопилось оновлення.
const buildDate = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', dateStyle: 'short' }).format(new Date());

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(buildDate),
  },
  plugins: [
    react(),
    // PWA: маніфест і service worker для встановлення (ФВ-19). Офлайн-режим поза межами роботи:
    // кешується лише оболонка застосунку, дані завжди беруться з Firestore.
    // registerType 'prompt': нова версія вмикається, коли людина натисне «Оновити» (features/pwa/UpdatePrompt).
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Р5 — щоденник відновлення',
        short_name: 'Р5',
        description: 'Щоденник домашньої реабілітації: вправи, чек-ін і рівень готовності',
        lang: 'uk',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#F7F5F0',
        theme_color: '#172D72',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__/],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 1200 },
});
