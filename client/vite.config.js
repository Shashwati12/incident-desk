import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Same address for page and API during development, as in production.
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
