import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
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

/**
 * Content Security Policy, added to the built index.html as a <meta> tag so it
 * also protects GitHub Pages, which cannot send headers. Build only: the dev
 * server needs inline scripts for hot reload. frame-ancestors only works as a
 * header, so vercel.json sends that part.
 * - 'wasm-unsafe-eval': the on-device hand AI is WebAssembly.
 * - style 'unsafe-inline': React style={} attributes.
 * - data: fonts and images: Vite inlines small font files, and the paw cursor is an SVG data URL.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

function cspMeta(): Plugin {
  return {
    name: 'csp-meta',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
  };
}

/**
 * The AI wasm and model keep the same file names across MediaPipe versions, so
 * their offline cache is named after the version: an upgrade then never pairs
 * new JavaScript with old cached wasm.
 */
const mediapipeVersion = (JSON.parse(readFileSync(new URL('./node_modules/@mediapipe/tasks-vision/package.json', import.meta.url), 'utf8')) as { version: string }).version;

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    cspMeta(),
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
        // woff2 only: every browser with service workers reads it, so the .woff
        // copies (fallbacks for very old browsers) are not worth caching.
        globPatterns: ['**/*.{js,css,html,woff2,svg}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/models/') || url.pathname.includes('/wasm/'),
            handler: 'CacheFirst',
            options: {
              cacheName: `mewing-ai-assets-${mediapipeVersion}`,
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
