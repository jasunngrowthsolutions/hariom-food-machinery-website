// Packs the built site into one HTML file that opens by double-click, for sending as a sample.
// Pages live inside the file; page links use #/machines/... and in-page links keep working.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { build } from 'vite';
import { MACHINES } from '../data/machines.js';
const read = (f) => readFileSync(f, 'utf8'), b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`;
const res = await build({ configFile: false, logLevel: 'error', publicDir: false, build: { write: false, target: 'es2022', rollupOptions: { input: 'src/main.js', output: { format: 'iife', inlineDynamicImports: true } } } });
const js = (Array.isArray(res) ? res[0] : res).output.find((o) => o.type === 'chunk').code;
const css = read('dist/assets/' + readdirSync('dist/assets').find((f) => f.endsWith('.css'))).replace(/url\(["']?\/fonts\/anek-latin\.woff2["']?\)/, `url(${b64('public/fonts/anek-latin.woff2', 'font/woff2')})`);
const img = {}; readdirSync('public/img').filter((f) => f.endsWith('-880.webp')).forEach((f) => { img[f.replace('-880.webp', '')] = b64('public/img/' + f, 'image/webp'); });
const body = (f) => read(f).match(/<body[\s\S]*<\/body>/)[0].replace(/<script[\s\S]*?<\/script>/g, '').replace(/ srcset="[^"]*"| sizes="[^"]*"/g, '').replace(/src="\/img\/([a-z0-9-]+?)-(?:640|880|1200)\.webp"/g, 'data-img="$1"').replace(/href="\/(machines\/[^"]+)\/"/g, 'href="#/$1"').replace(/href="\/(#[^"]*)?"/g, (_, h) => `href="${h || '#/'}"`);
const pages = { '': [read('dist/index.html').match(/<title>(.*?)<\/title>/)[1], body('dist/index.html')] };
MACHINES.forEach((m) => { const f = `dist/machines/${m.slug}/index.html`; pages[`machines/${m.slug}`] = [read(f).match(/<title>(.*?)<\/title>/)[1], body(f)]; });
const J = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const home = read('dist/index.html');
writeFileSync('preview/Hariom-Food-Machinery-Preview.html', `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${pages[''][0]}</title>${home.match(/<meta name="description"[^>]*>/)[0]}<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(read('public/favicon.svg'))}"><style>${css}</style></head><body><script>
const P=${J(pages)},I=${J(img)};
const key=()=>location.hash.startsWith('#/')?location.hash.slice(2):'',now=P[key()]?key():'',[t,b]=P[now];try{if(!now&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('seen')&&!location.hash)document.documentElement.classList.add('intro-on')}catch{}document.title=t.replace(/&amp;/g,'&');
const d=new DOMParser().parseFromString(b,'text/html').body;for(const a of d.attributes)document.body.setAttribute(a.name,a.value);
d.querySelectorAll('[data-img]').forEach(e=>{e.src=I[e.dataset.img];e.removeAttribute('loading')});document.body.append(...d.childNodes);window.__img=I;
history.scrollRestoration='manual';addEventListener('hashchange',()=>{if(key()!==now)location.reload()});
if(location.hash&&!location.hash.startsWith('#/'))addEventListener('load',()=>document.querySelector(location.hash)?.scrollIntoView());
</script><script>${js.replace(/<\/script/g, '<\\/script')}</script></body></html>`);
