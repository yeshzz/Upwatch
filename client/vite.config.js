import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Forward /api calls to the backend during development, so CORS is not needed
  server: { proxy: { '/api': 'http://localhost:5050' } },
});
