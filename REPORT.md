# Test report

Measured on the final build, served locally in a cloud container with no graphics card.

## Results

| Check | Result |
| --- | --- |
| Original contact links, headings, meta, facts, internal links | 90 passed, 0 failed |
| Menu, machine finder, enquiry form, WhatsApp message, no JavaScript | 26 passed, 0 failed |
| axe-core, sideways overflow and console errors: 12 pages at 5 screen sizes | 180 passed, 0 failed |
| Opening, 3D scenes, hold to press, part names, finder swap, with 3D forced on | 42 passed, 0 failed |
| Chrome DevTools MCP: 11 pages, console and network | No console errors, no failed requests |

| Lighthouse 13.9.1 | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home, mobile, 4 runs | 96, 100, 100, 100 | 100 | 100 | 100 |
| 10 machine pages, mobile | 99 | 100 | 100 | 100 |
| Home, desktop | 100 | 100 | 100 | 100 |
| Home, mobile, 3D forced on without a graphics card | 63 | 100 | 100 | 100 |

The first three rows measure the still-image version, which is what a device without a graphics card gets.
The last row draws every 3D frame on the processor. The previous version scored 70 there.

## 3D load, before and after

| Triangles per scene | Before | After |
| --- | --- | --- |
| Sev press | 258,012 | 88,478 |
| Batch fryer | 222,452 | 37,734 |
| Kadhai and bhatti | 329,248 | 61,000 |
| Oil dryer | 188,644 | 30,482 |

Before, a machine was built at the moment you reached it, which froze the page for 200 to 811 ms at quarter processor speed. Now machines are prepared ahead of time.
Scrolling the home page down to the machine finder at quarter processor speed, with GPU drawing left out: 59 frames a second on average, one task over 50 ms (53 ms), 11 live scenes shown. The previous version held 60 in the same test, but showed only one live scene.
This measures script work only. Frame rate on a real phone has not been measured.

## Tools

Used: Three.js, GSAP, Vite, Playwright, Lighthouse, axe-core, Chrome DevTools MCP; the Hallmark, frontend-design and GSAP skills; Vercel web interface guidelines.
Not used: React Three Fiber, Drei, Motion and Lenis (extra download, no gain on this static site); Blender (installed, not needed); Awwwards MCP (site blocked here); Inspo MCP (did not start); Adobe (blocked here).
The "Creative Website Engineering System repository catalogue" was not attached and was not found in Google Drive.

## Limits

- The 3D machines are illustrations, not the exact models sold. Part names and descriptions are typical for each machine type. The owner must confirm them.
- The original photos are not used, because their licence is unknown and some show other companies' labels.
- No domain is set, so canonical links and the sitemap are off until the site is built with SITE_URL.
- Not tested on physical phones, in Safari or in Firefox.
