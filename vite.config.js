import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // SEO : generes par le serveur (backend/src/controllers/seoController.js).
      '/sitemap.xml': { target: 'http://localhost:5000', changeOrigin: true },
      '/robots.txt': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
