import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Documentação local: `npm run docs` abre em http://localhost:5173
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: false },
  build: { outDir: '../docs-dist', emptyOutDir: true },
});
