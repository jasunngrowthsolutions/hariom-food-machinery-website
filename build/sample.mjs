// Turns the build in docs/ into a sample for GitHub Pages: links are made relative, so it works
// from any folder, and every page asks search engines not to list it.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
const all = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(join(d, e.name)) : [join(d, e.name)]));
for (const f of all('docs').filter((n) => n.endsWith('.html'))) {
  const up = (relative(dirname(f), 'docs') || '.') + '/';
  writeFileSync(f, readFileSync(f, 'utf8').replace(/(href|src)="\/(?!\/)/g, `$1="${up}`).replace(/srcset="([^"]*)"/g, (_, s) => `srcset="${s.replace(/(^|, )\/img\//g, `$1${up}img/`)}"`).replace('<head>', '<head>\n<meta name="robots" content="noindex">'));
}
writeFileSync('docs/.nojekyll', '');
writeFileSync('docs/robots.txt', 'User-agent: *\nDisallow: /\n');
