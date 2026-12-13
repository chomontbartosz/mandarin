import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

const cacheFirst = (urlPattern, cacheName, maxEntries = 500) => ({
  urlPattern,
  handler: 'CacheFirst',
  options: { cacheName, expiration: { maxEntries }, cacheableResponse: { statuses: [0, 200] } },
});

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) }, // shown in Settings
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // new version waits until the user taps Update in Settings (src/lib/update.js)
      injectRegister: false,
      includeAssets: ['icons/*'],
      manifest: {
        name: 'Mandarin',
        short_name: 'Mandarin',
        description: 'Calm, simple Chinese practice.',
        theme_color: '#F6F5F2',
        background_color: '#F6F5F2',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2}'],
        globIgnores: ['**/pdf*', '**/ocr-*'], // photo / PDF import loads its libraries only when used (then cached below)
        navigateFallbackDenylist: [/^\/api/],
        runtimeCaching: [
          { urlPattern: /\/data\/(dict|dict-more|extras)\.json$/, handler: 'StaleWhileRevalidate', options: { cacheName: 'dict' } },
          cacheFirst(/\/audio\/texts\/.+\.mp3$/, 'text-audio', 500),
          cacheFirst(/\/audio\/words\/.+\.mp3$/, 'word-audio', 4000),
          cacheFirst(/^https:\/\/cdn\.jsdelivr\.net\/gh\/hugolpz\/audio-cmn\//, 'audio', 4000),
          cacheFirst(/^https:\/\/cdn\.jsdelivr\.net\/npm\/hanzi-writer-data/, 'strokes', 2000),
          cacheFirst(/\/(ocr\/.+|assets\/(ocr-.+\.js|ort-wasm.+\.wasm|pdf.+))$/, 'import', 20), // OCR models + runtime, PDF reader
          cacheFirst(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, 'fonts', 60),
        ],
      },
    }),
  ],
  // Local API: `npm run api` (PHP built-in server on :8787, serving the api/ folder)
  server: { proxy: { '/api': { target: 'http://localhost:8787', rewrite: (p) => p.replace(/^\/api/, '') } } },
  // OCR (src/lib/import.js): the wasm-only ONNX runtime (15 MB instead of 30 MB with WebGPU), in its own chunk.
  resolve: { alias: [{ find: /^onnxruntime-web$/, replacement: 'onnxruntime-web/wasm' }] },
  build: { rolldownOptions: { output: { chunkFileNames: (c) => (c.moduleIds.some((id) => id.includes('ppu-paddle-ocr')) ? 'assets/ocr-[hash].js' : 'assets/[name]-[hash].js') } } },
  test: { environment: 'node' },
});
