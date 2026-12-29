import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Our own service worker (src/sw.ts), because it also receives push notifications
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: { globPatterns: ['**/*.{js,css,html,png,webp,woff2}'] },
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'להזמין ניקיון – מנקות עצמאיות ולקוחות',
        short_name: 'להזמין ניקיון',
        description: 'מוצאים מנקה עצמאית לפי עיר, שעה ותדירות',
        lang: 'he',
        dir: 'rtl',
        theme_color: '#0061a4',
        background_color: '#f6faff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: { port: 5175, strictPort: true, proxy: { '/api': 'http://localhost:8090' } },
  preview: { port: 4175, strictPort: true, proxy: { '/api': 'http://localhost:8090' } },
});
