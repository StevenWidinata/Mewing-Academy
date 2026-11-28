import react from '@vitejs/plugin-react';
import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// On GitHub Pages the app is served from /<repo>/. Set BASE_PATH in CI.
const base = process.env.BASE_PATH ?? '/';

/**
 * GitHub Pages shows 404.html for unknown paths like /quiz. Making it a copy of
 * index.html lets the app load and send the child to /#/quiz (see deepLink.ts).
 */
function spaFallback(): Plugin {
  let outDir = 'dist';
  return {
    name: 'spa-404-fallback',
    apply: 'build',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir);
    },
    async closeBundle() {
      await copyFile(resolve(outDir, 'index.html'), resolve(outDir, '404.html'));
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    spaFallback(),
    VitePWA({
      // A new version waits until the child taps "Update" (UpdatePrompt), so a
      // round in progress is never reloaded away under them.
      registerType: 'prompt',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Mewing Academy',
        short_name: 'Mewing',
        description: 'Learn with your hands. Play with AI.',
        theme_color: '#ffcc00',
        background_color: '#cfeeff',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App shell (JS/CSS/HTML/fonts) is precached. The big AI models and
        // wasm are cached at runtime the first time the camera is used.
        globPatterns: ['**/*.{js,css,html,woff,woff2,svg}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/models/') || url.pathname.includes('/wasm/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'mewing-ai-assets',
              expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:4000',
    },
  },
});
