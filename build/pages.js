// Writes every HTML page from data/machines.js. Run by `npm run build` and `npm run dev`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPANY as C, MACHINES, FINDER, GENERAL, bySlug } from '../data/machines.js';
import { DIES } from '../src/three/dies.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'site');
const SITE = (process.env.SITE_URL || '').replace(/\/$/, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nb = (s) => esc(s).replace('BS-200', '<span class="nb">BS-200</span>');
const enc = (s) => encodeURIComponent(s).replace(/'/g, '%27');
const wa = (t) => `https://wa.me/${C.wa}?text=${enc(t)}`;
const url = (m) => `/machines/${m.slug}/`;
const waIcon = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.65-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88M20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42"/></svg>';
const mark = (a, b) => `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="${a}"/><rect x="13" y="12" width="7" height="24" fill="${b}"/><rect x="28" y="12" width="7" height="24" fill="${b}"/><rect x="13" y="21" width="22" height="6" fill="#C05621"/></svg>`;
const waBtn = (text, label, cls = '') => `<a class="btn ${cls}" target="_blank" rel="noopener" href="${esc(wa(text))}">${waIcon}<span>${label}</span></a>`;
const still = (slug, alt, { eager = false, id = '', sizes = '(min-width: 900px) 55vw, 100vw' } = {}) => `<img${id ? ` id="${id}"` : ''} src="/img/${slug}-640.webp" srcset="/img/${slug}-640.webp 640w, /img/${slug}-880.webp 880w, /img/${slug}-1200.webp 1200w" sizes="${sizes}" width="1200" height="1200" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
const alt3d = (m) => `3D illustration of a ${m.name.toLowerCase().replace('bs-200', 'BS-200')}`;

// A slot holds the still image; the live 3D canvas is placed over it when the device allows.
const slot = (slug, o = {}) => {
  const m = bySlug[slug];
  return `<div class="slot${o.cls ? ' ' + o.cls : ''}" data-model="${slug}" data-field="${o.field || m?.field || '#F4B92A'}"${o.film ? ' data-film' : ''}${o.scrub ? ' data-scrub' : ''}${o.swap ? ' data-swap' : ''}>${still(slug, o.alt ?? alt3d(m), o)}${o.notags ? '' : '<div class="tags" aria-hidden="true"></div>'}</div>`;
};
const controls = (m, apart = true) => `<div class="controls" data-controls hidden>
<button type="button" class="ctl ctl-main" data-act>${m.act}</button>
${apart ? '<button type="button" class="ctl" data-apart aria-pressed="false">Take It Apart</button>' : ''}
<label class="turn"><span>Turn</span><input type="range" min="-180" max="180" value="0" step="5" data-turn aria-label="Turn the ${esc(m.short)}"></label></div>`;
const dieId = (n) => `die-${n.toLowerCase().replace(/ /g, "-")}`;
const dieUse = (n) => `<svg viewBox="-27 -27 54 54"><use href="#${dieId(n)}"/></svg>`;
const dieSvg = (n) => { const d = DIES[n]; return `<svg viewBox="-27 -27 54 54" aria-hidden="true"><g id="${dieId(n)}"><circle r="25" class="plate"/>${d.holes.map(([x, y]) => d.flat ? `<rect x="${(x * 100 - 5.2).toFixed(1)}" y="${(y * 100 - 1.6).toFixed(1)}" width="10.4" height="3.2" rx="1.4"/>` : d.star ? `<path d="${Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283, r = d.r * 100 * (i % 2 ? .72 : 1.3); return `${i ? 'L' : 'M'}${(x * 100 + Math.cos(a) * r).toFixed(1)} ${(y * 100 + Math.sin(a) * r).toFixed(1)}`; }).join('')}Z"/>` : `<circle cx="${(x * 100).toFixed(1)}" cy="${(y * 100).toFixed(1)}" r="${(d.r * 100).toFixed(2)}"/>`).join('')}</g></svg>`; };
const sliceSvg = (n) => `<svg viewBox="-27 -27 54 54" aria-hidden="true">${n === 'Round' ? '<circle r="15" class="cut"/><circle r="4" class="core"/>' : n === 'Oval' ? '<ellipse rx="22" ry="12" class="cut"/><ellipse rx="8" ry="3" class="core"/>' : '<rect x="-26" y="-8" width="52" height="16" rx="8" class="cut"/><rect x="-18" y="-1.8" width="36" height="3.6" rx="1.8" class="core"/>'}</svg>`;
const picker = (m) => `<div class="picker" data-picker role="group" aria-label="${esc(m.modes)}">${m.makes.map((n, i) => `<button type="button" data-mode="${esc(n)}" aria-pressed="${i === 0}">${m.slug === 'hydraulic-sev-machine' ? dieSvg(n) : sliceSvg(n)}<span>${esc(n)}</span></button>`).join('')}</div>`;

const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const business = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: C.name, description: 'Namkeen machinery manufacturer in Indore.', telephone: [C.phone, C.phone2], ...(SITE && { url: SITE + '/' }), address: { '@type': 'PostalAddress', streetAddress: '28/1, Powder Coating Gali, Gadi Adda, Juni Indore', addressLocality: 'Indore', addressRegion: 'Madhya Pradesh', postalCode: '452007', addressCountry: 'IN' }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '20:00' }] };

const page = ({ path, title, desc, field, body, cls = '', head = '', msg = GENERAL }) => `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${field}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(C.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/img/share.jpg"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
${SITE ? `<link rel="canonical" href="${SITE}${path}"><meta property="og:url" content="${SITE}${path}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/src/styles.css">
${head}
</head>
<body class="${cls}" style="--field:${field}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
<a class="logo" href="/">${mark('#151A21', '#FFFFFF')}<span translate="no"><b>Hariom</b><small>Food Machinery &amp; Tools</small></span></a>
<nav id="nav" aria-label="Main"><a href="/#machines">Machines</a><a href="/#find">Find Your Machine</a><a href="/#why">Why Hariom</a><a href="/#contact">Contact</a><a class="call" href="tel:${C.phone}">Call ${C.phoneText}</a></nav>
<button type="button" class="menu" aria-expanded="false" aria-controls="nav">Menu</button>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer>
<div class="wrap foot">
<div class="foot-name">${mark('#FFFFFF', '#151A21')}<p>Food Machinery &amp; Tools, Indore. Namkeen machines for sev, farsan, chips and papad production, sized to your daily output.</p></div>
<nav aria-label="All machines"><h2>Machines</h2><ul>${MACHINES.map((m) => `<li><a href="${url(m)}">${esc(m.short)}</a></li>`).join('')}</ul></nav>
<div><h2>Contact</h2><p>28/1, Powder Coating Gali, Gadi Adda,<br>Juni Indore, Madhya Pradesh 452007</p><p><a href="tel:${C.phone}">${C.phoneText}</a><br><a href="tel:${C.phone2}">${C.phone2Text}</a></p><p>Monday to Saturday, 9 AM – 8 PM<br>Sunday Closed</p></div>
<p class="fine"><strong>Sample concept website.</strong> The machines shown are original 3D illustrations, not photographs. The final website will use the owner’s own workshop and machine photos. All details to be confirmed by the owner.</p>
<p class="fine">© Hariom Food Machinery &amp; Tools, Indore. All rights reserved.</p>
</div>
<div class="foot-big" aria-hidden="true"></div>
</footer>
<nav class="bar" aria-label="Quick contact"><a class="btn btn-line" href="tel:${C.phone}">Call Now</a>${waBtn(msg, 'WhatsApp Enquiry')}</nav>
<script type="module" src="/src/main.js"></script>
</body>
</html>
`;

/* ---------- home ---------- */
const press = bySlug['hydraulic-sev-machine'], potato = bySlug['potato-chips-making-machine'];
const core = MACHINES.filter((m) => m.core), more = MACHINES.filter((m) => !m.core);
const F = FINDER, first = F.items['Sev and Namkeen'];
const options = [...MACHINES.map((m) => m.name), 'Other / Not Sure'];
const form = (preset, eg) => `<form id="enquiry-form" class="ask" novalidate${preset ? ` data-preset="${esc(preset)}"` : ''}>
<div class="fields">
<label for="f-name">Your Name<input id="f-name" name="name" type="text" autocomplete="name" placeholder="Your full name…" required aria-describedby="e-name"></label><p class="err" id="e-name" data-error="name" hidden>Please enter your name.</p>
<label for="f-phone">Phone Number<input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number…" required aria-describedby="e-phone"></label><p class="err" id="e-phone" data-error="phone" hidden>Please enter a phone number with at least 10 digits.</p>
<label for="f-city">City<input id="f-city" name="city" type="text" autocomplete="address-level2" placeholder="Your city…" required aria-describedby="e-city"></label><p class="err" id="e-city" data-error="city" hidden>Please enter your city.</p>
<label for="f-machine">Machine Required<select id="f-machine" name="machine" required aria-describedby="e-machine"><option value="">Select a machine</option>${options.map((o) => `<option${o === preset ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label><p class="err" id="e-machine" data-error="machine" hidden>Please select a machine.</p>
<label for="f-need">Your Production Requirement<textarea id="f-need" name="need" rows="3" placeholder="${esc(eg)} My daily production requirement is…"></textarea></label>
</div>
<div class="draft"><p class="draft-h" id="draft-h">Your message, ready to send</p><output id="draft" aria-labelledby="draft-h" aria-live="off">Hello Hariom Food Machinery &amp; Tools, I want to enquire about a machine.</output>
<button class="btn" type="submit">${waIcon}<span>Send Enquiry on WhatsApp</span></button><p class="note">This opens WhatsApp with your enquiry ready to send. Nothing is saved on this website.</p></div>
</form>`;

const home = `
<div class="opening" aria-hidden="true"><canvas class="opening-zoom"></canvas><div class="opening-die"><i></i><canvas class="opening-face"></canvas></div><p class="opening-n">0</p><p class="opening-t"><b translate="no">Hariom</b>Food Machinery &amp; Tools, Indore</p></div>
<section class="film" aria-label="The hydraulic sev machine">
<div class="film-stage" data-bleed><div class="rays" aria-hidden="true"></div>
<h1 class="hero-h"><span>Namkeen</span> <span>Machines</span> <span>Built for Daily</span> <span>Production</span></h1>
${slot('hydraulic-sev-machine', { film: true, eager: true, sizes: '(min-width: 900px) 60vw, 80vw' })}
<div class="hero-ui"><p class="lede">From Ratlami sev to banana chips and papad, made in Indore and sized to the quantity you produce every day.</p>
<div class="acts">${waBtn(GENERAL, 'Get Price on WhatsApp', 'wide-only')}<button type="button" class="btn btn-press" data-pump hidden><span>Hold to Press</span></button><a class="btn btn-line" href="#machines" data-nopump>View Machines</a></div></div></div>
<div class="scene scene-hero"></div>
<div class="scene scene-apart"><div class="scene-in"><h2>One Press, Down to Its Parts</h2><p>${press.text}</p></div></div>
<div class="scene scene-dies"><div class="scene-in"><h2>Change the Die, Change the Sev</h2>${picker(press)}<a class="more-link" href="${url(press)}">See the Hydraulic Sev Machine</a></div></div>
</section>

<div class="belt" aria-hidden="true"><div class="belt-run">${[0, 1].map(() => `<p>${[...press.makes, 'Banana Chips', 'Potato Chips', 'Papad', 'Farsan'].map((n, i) => `<span>${esc(n)}</span>${dieUse(press.makes[i % press.makes.length])}`).join('')}</p>`).join('')}</div></div>

<section class="range" id="machines">
<div class="wrap range-head"><h2>Our Machines</h2><p>Six core machines for sev, farsan, chips and papad production. Open any machine and ask its price on WhatsApp. The message is ready, you only add your daily quantity.</p></div>
${core.map((m, i) => `<article class="band band-${i + 1}" style="--field:${m.field};--i:${i}"><div class="band-in" data-bleed>
<div class="band-pic">${slot(m.slug)}</div>
<div class="band-txt"><h3><a href="${url(m)}">${nb(m.name)}</a></h3><p>${m.text}</p>${m.makes.length > 1 ? `<ul class="makes">${m.makes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
<div class="acts">${waBtn(m.wa, 'Get Price on WhatsApp')}<a class="btn btn-line" href="${url(m)}">See It in 3D</a></div></div></div></article>`).join('\n')}
</section>

<section class="cutting" style="--field:${potato.field}" aria-label="Potatoes being cut into chips">
<div class="cutting-pin" data-bleed><div class="cutting-stage">${slot(potato.slug, { scrub: true, alt: '3D illustration of potatoes being cut into chips' })}</div>
<div class="cutting-txt"><h2>Scroll, and It Cuts</h2><ol><li>Potatoes go into the hopper.</li><li>The blade wheel turns.</li><li>Even chips drop into the tray.</li></ol></div></div>
</section>

<section class="more"><div class="wrap">
<h2>More Machines Available</h2><p class="intro">Four more machines from the same Indore workshop, for frying, preparation and finishing work.</p>
<div class="row4">${more.map((m) => `<article style="--field:${m.field}"><a class="pic" href="${url(m)}" tabindex="-1" aria-hidden="true" data-bleed>${slot(m.slug, { alt: '', notags: true, sizes: '(min-width: 900px) 25vw, 100vw' })}</a><div><h3><a href="${url(m)}">${esc(m.name)}</a></h3><p>${m.text}</p><a class="more-link" target="_blank" rel="noopener" href="${esc(wa(m.wa))}">Enquire on WhatsApp<span class="vh"> about the ${esc(m.name)}</span></a></div></article>`).join('')}</div>
</div></section>

<section class="finder" id="find" style="--field:${press.field}"><div class="wrap finder-in">
<div class="finder-q"><h2>Find the Right Machine for Your Production</h2>
<fieldset id="item-chips"><legend>What do you want to make?</legend>${Object.entries(F.items).map(([k, v], i) => `<label class="pick"><input type="radio" name="item" value="${esc(k)}"${i ? '' : ' checked'}><span>${esc(v.label || k)}</span></label>`).join('')}</fieldset>
<fieldset id="size-chips"><legend>How much production do you need?</legend>${Object.keys(F.sizes).map((k) => `<label class="pick"><input type="radio" name="size" value="${k}"${k.startsWith('Medium') ? ' checked' : ''}><span>${k.replace(' Production', '')}</span></label>`).join('')}</fieldset></div>
<div class="finder-a" aria-live="polite"><div class="finder-pic" data-bleed>${slot(first.slug, { alt: '', notags: true, swap: true, id: 'reco-img', sizes: '640px' }).replace(/ srcset="[^"]*"/, '')}</div>
<div><p class="for-you">Recommended for You</p><h3 id="reco-title">${first.title}</h3><p id="reco-why">${first.why}</p><h4 id="reco-size-label">Medium Production</h4><p id="reco-size">${F.sizes['Medium Production']}</p><h4>Tell us on WhatsApp</h4><p id="reco-ask">${first.ask}</p>
<a class="btn" id="reco-wa" target="_blank" rel="noopener" href="${esc(wa('Hello Hariom Food Machinery & Tools, I want to make Sev and Namkeen. My production size is Medium Production. Please suggest the right machine and size, and share the price. My daily production requirement is: '))}">${waIcon}<span>Send Requirement on WhatsApp</span></a></div></div>
</div></section>

<section class="why" id="why" data-bleed><div class="why-pic">${slot('sev-heap', { alt: '3D illustration of golden sev falling into a heap' })}</div>
<div class="wrap why-in"><h2>Made in Indore. Built for Daily Work.</h2>
<dl><div><dt>Direct From the Maker</dt><dd>The machines are made in Indore, so you discuss size, price and service with the manufacturer, not a trader in between.</dd></div>
<div><dt>GST Registered Since 2017</dt><dd>A registered business with a verifiable record, billing properly on every order.</dd></div>
<div><dt>Sized to Your Output</dt><dd>Small, medium and large production sizes, with the fryer matched to the forming machine so neither waits on the other.</dd></div>
<div><dt>Heavy Machines, Good Service</dt><dd>Built strong for regular production work, with service support buyers have spoken well of.</dd></div></dl></div></section>

<section class="price"><div class="wrap">
<h2>Get Your Machine Price in 3 Simple Steps</h2>
<ol class="steps"><li><h3>Tell Us What You Make</h3><p>The item, your daily quantity and your city. One WhatsApp message is enough to start.</p></li><li><h3>Get the Right Size and Price</h3><p>We suggest the machine size that fits your output and share its price on WhatsApp.</p></li><li><h3>Confirm Your Order</h3><p>Finalise the machine and order details on call or WhatsApp, at your pace.</p></li></ol>
${form('', 'Example: I want to make Ratlami sev.')}
</div></section>

<section class="contact" id="contact"><div class="wrap">
<h2>Contact Hariom Food Machinery &amp; Tools</h2>
<div class="contact-in"><div class="big-tel"><a href="tel:${C.phone}">${C.phoneText}</a><p>Call or WhatsApp</p><a href="tel:${C.phone2}">${C.phone2Text}</a><p>Call</p></div>
<div><h3>Workshop</h3><address>28/1, Powder Coating Gali, Gadi Adda,<br>Juni Indore, Madhya Pradesh 452007</address><p>Call or message for machine sizes and price, or visit the workshop in Juni Indore during working hours.</p></div>
<div><h3>Working Hours</h3><p>Monday to Saturday, 9 AM – 8 PM<br>Sunday Closed</p><p class="open" data-open hidden></p></div></div>
</div></section>`;

const out = (path, html) => { const f = join(site, path, 'index.html'); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); };
out('', page({ path: '/', cls: 'home', field: press.field, title: 'Hariom Food Machinery & Tools, Indore | Namkeen Machines Built for Daily Production', desc: 'Namkeen machinery manufacturer in Indore. Hydraulic sev, farsan, batch fryer, banana slicer, potato chips and papad machines. GST registered since 2017. Get price on WhatsApp: +91 98935 33793.', body: home, head: `${ld(business)}
<script>try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('seen')&&!location.hash){document.documentElement.classList.add('intro-on');setTimeout(function(){document.documentElement.classList.remove('intro-on')},8000)}}catch(e){}</script>` }));

/* ---------- machine pages ---------- */
MACHINES.forEach((m, i) => {
  const next = MACHINES[(i + 1) % MACHINES.length], keys = Object.entries(m.parts);
  out(`machines/${m.slug}`, page({
    path: url(m), cls: `machine side-${i % 2 ? 'l' : 'r'}`, field: m.field, msg: m.wa,
    title: `${m.short}, Indore | Hariom Food Machinery & Tools`, desc: `${m.text} Made in Indore. Ask the sizes and price on WhatsApp: ${C.phoneText}.`,
    head: ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Machines', '/#machines'], [m.name, url(m)]].map(([name, p], n) => ({ '@type': 'ListItem', position: n + 1, name, ...(SITE && { item: SITE + p }) })) }),
    body: `<div class="product">
<div class="product-stage" data-bleed>${slot(m.slug, { eager: true })}${controls(m)}</div>
<section class="product-intro"><nav class="crumb" aria-label="Breadcrumb"><a href="/#machines">All Machines</a></nav><h1>${nb(m.name)}</h1><p class="lede">${m.text}</p><div class="acts">${waBtn(m.wa, 'Get Price on WhatsApp')}</div></section>
<div class="product-rest">
<section class="makes-sec"><h2>${m.modes ? m.modes : 'What It Does'}</h2>${m.modes ? picker(m) : `<ul class="makes makes-big">${m.makes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</section>
<section class="parts" data-parts><h2>What Is Inside</h2><p class="note">The usual parts of this type of machine, shown on a 3D illustration.</p><ul>${keys.map(([id, [n, t]]) => `<li data-part="${id}"><h3>${n}</h3><p>${t}</p></li>`).join('')}</ul></section>
<section class="pairs"><h2>Works With</h2>${m.pair.map(([s, t]) => { const q = bySlug[s]; return `<a href="${url(q)}" style="--field:${q.field}">${still(s, '', { sizes: '120px' })}<span><b>${esc(q.short)}</b>${t}</span></a>`; }).join('')}</section>
</div></div>
<section class="price"><div class="wrap"><h2>Ask the Price of This Machine</h2>${form(m.name, m.eg.replace('…', '.'))}</div></section>
<a class="next" href="${url(next)}" style="--field:${next.field}"><span class="wrap"><span><small>Next machine</small><b>${esc(next.short)}</b></span>${still(next.slug, '', { sizes: '(min-width: 900px) 30vw, 50vw' })}</span></a>`,
  }));
});
const nf = page({ path: '/404.html', cls: 'lost', field: '#8EC3E0', title: 'Page Not Found | Hariom Food Machinery & Tools', desc: 'This page does not exist.', head: '<meta name="robots" content="noindex">', body: `<section class="lost-in wrap">${still('papad-making-machine', '', { eager: true })}<div><h1>This Page Is Not Here</h1><p class="lede">The link may be old. All ten machines are on the home page.</p><div class="acts"><a class="btn" href="/#machines">View Machines</a></div></div></section>` });
writeFileSync(join(site, '404.html'), nf);
const paths = ['/', ...MACHINES.map(url)];
writeFileSync(join(root, 'public/robots.txt'), `User-agent: *\nAllow: /\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ''}`);
if (SITE) writeFileSync(join(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(join(root, 'public/favicon.svg'), mark('#151A21', '#FFFFFF').replace('class="mark" ', 'xmlns="http://www.w3.org/2000/svg" '));
export const inputs = { home: 'site/index.html', lost: 'site/404.html', ...Object.fromEntries(MACHINES.map((m) => [m.slug, `site/machines/${m.slug}/index.html`])) };
