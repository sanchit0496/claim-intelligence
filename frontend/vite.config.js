import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxies /api requests to the NestJS backend during local development,
// so the frontend can call fetch('/api/claims/assess') without CORS setup.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
