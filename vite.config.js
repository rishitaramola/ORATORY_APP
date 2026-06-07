import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ORATORY_APP/',
  server: {
    port: 5173,
    open: false
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  },
  css: {
    devSourcemap: true
  }
});
