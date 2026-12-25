import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { inputs } from './build/pages.js'; // regenerates the HTML in site/
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: at('./site'), publicDir: at('./public'), appType: 'mpa', base: process.env.SAMPLE ? './' : '/',
  resolve: { alias: [{ find: /^\/src\//, replacement: at('./src') + '/' }, { find: /^\/tests\//, replacement: at('./tests') + '/' }] },
  server: { host: '127.0.0.1', fs: { allow: [at('.')] } }, preview: { host: '127.0.0.1' },
  build: { outDir: at(process.env.SAMPLE ? './docs' : './dist'), emptyOutDir: true, target: 'es2022', rollupOptions: { input: Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, at('./' + v)])) }, chunkSizeWarningLimit: 900, modulePreload: { polyfill: false } },
});
