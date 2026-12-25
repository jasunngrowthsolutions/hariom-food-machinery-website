# Test report

Measured on the final build, served locally in a cloud container with no graphics card.

## Results

| Check | Result |
| --- | --- |
| Original contact links, headings, meta, facts, internal links | 90 passed, 0 failed |
| Menu, machine finder, enquiry form, WhatsApp message, no JavaScript | 26 passed, 0 failed |
| axe-core, sideways overflow and console errors: 12 pages at 5 screen sizes | 180 passed, 0 failed |
| 3D scenes, with 3D forced on | 39 passed, 0 failed |
| Chrome DevTools MCP: 11 pages, console and network | No errors, no failed requests |

| Lighthouse 13.9.1 | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home, mobile | 100 | 100 | 100 | 100 |
| 10 machine pages, mobile | 99 to 100 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Home, mobile, 3D forced on without a graphics card | 70 | 100 | 100 | 100 |

The first three rows measure the still-image version, which is what a device without a graphics card gets.
On a real phone the 3D loads after the page. Its frame rate and its effect on the score have not been measured on a real phone.

## Tools

Used: Three.js, GSAP, Vite, Playwright, Lighthouse, axe-core, Chrome DevTools MCP; the Hallmark, frontend-design and GSAP skills; Vercel web interface guidelines.
Not used: React Three Fiber, Drei, Motion and Lenis (extra download, no gain on this static site); Blender (installed, not needed); Awwwards MCP (site blocked here); Inspo MCP (did not start); Adobe (blocked here).
The "Creative Website Engineering System repository catalogue" was not attached and was not found in Google Drive.

## Limits

- The 3D machines are illustrations, not the exact models sold. Part names and descriptions are typical for each machine type. The owner must confirm them.
- The original photos are not used, because their licence is unknown and some show other companies' labels.
- No domain is set, so canonical links and the sitemap are off until the site is built with SITE_URL.
- Not tested on physical phones, in Safari or in Firefox.
