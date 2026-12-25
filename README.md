# Hariom Food Machinery & Tools website

    npm install
    npm run dev       # work on it
    npm run build     # production files in dist/
    npm run preview   # serve dist/ on http://127.0.0.1:4173
    npm test          # with the preview running; needs Playwright
    npm run single    # one-file sample: preview/Hariom-Food-Machinery-Preview.html

Set `SITE_URL=https://your-domain` when building to add canonical links and a sitemap.

| Where | What |
| --- | --- |
| `data/machines.js` | Every machine, its text, colour, parts and WhatsApp message |
| `build/pages.js` | Page templates. HTML files in the root and `machines/` are generated, do not edit them |
| `src/styles.css`, `src/main.js` | Design, menu, finder, enquiry form |
| `src/scenes.js`, `src/three/` | Scroll scenes, 3D stage, one file per machine model |
| `public/img/` | Stills rendered from the same 3D models |
| `backup/` | The original website, untouched |

`?3d=on` forces 3D, `?3d=off` shows the still version. Devices without a GPU, with data saver on, or with under 2 GB of memory get the stills.
To go back: open `backup/original-website.html`, or check out the first git commit.

Licences: three.js MIT, GSAP Standard "no charge" licence, Anek Latin SIL OFL 1.1. All 3D models and images are original.

## Sample link

`docs/` holds the one-file sample for GitHub Pages (Settings, Pages, branch `main`, folder `/docs`). It is marked noindex so the sample stays out of search results. After `npm run single`, copy the new preview file to `docs/index.html` and keep the noindex tag.
