import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite + React SPA — talks to Spring Boot monolith on :8080 (CORS configured there).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});