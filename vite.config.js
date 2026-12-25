import { defineConfig } from 'vite';
import { inputs } from './build/pages.js'; // regenerates the HTML
export default defineConfig({
  appType: 'mpa', server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' },
  build: { target: 'es2022', rollupOptions: { input: inputs }, chunkSizeWarningLimit: 900, modulePreload: { polyfill: false } },
});
