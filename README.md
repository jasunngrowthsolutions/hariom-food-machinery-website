# Hariom Food Machinery & Tools website

    npm install
    npm run dev       # work on it
    npm run build     # production files in dist/
    npm run preview   # serve dist/ on http://127.0.0.1:4173
    npm test          # with the preview running; needs Playwright
    npm run sample    # shareable sample site: docs/
    npm run single    # one-file sample: preview/Hariom-Food-Machinery-Preview.html

Set `SITE_URL=https://your-domain` when building to add canonical links and a sitemap.

| Where | What |
| --- | --- |
| `data/machines.js` | Every machine, its text, colour, parts and WhatsApp message |
| `build/pages.js` | Page templates. The HTML is generated into `site/`, do not edit it there |
| `src/styles.css`, `src/main.js` | Design, menu, finder, enquiry form |
| `src/intro.js` | Preloader and opening |
| `src/scenes.js`, `src/three/` | Scroll scenes, 3D stage, one file per machine model |
| `public/img/` | Stills rendered from the same 3D models |
| `backup/` | The original website, untouched |

`?3d=on` forces 3D, `?3d=off` shows the still version. Devices without a GPU, with data saver on, or with under 2 GB of memory get the stills.
To go back: open `backup/original-website.html`, or check out the first git commit.

Licences: three.js MIT, GSAP Standard "no charge" licence, Anek Latin SIL OFL 1.1. All 3D models and images are original.

## Sample link

`docs/` holds the sample for GitHub Pages, marked noindex so it stays out of search results. Rebuild it with `npm run sample`. The root `index.html` only forwards to `docs/`, so the link works whichever Pages folder is chosen.
