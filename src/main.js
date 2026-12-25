// Page behaviour that must work without 3D: menu, finder, enquiry form, hours.
import { runIntro } from './intro.js';
import { FINDER, HELLO, COMPANY, bySlug } from '../data/machines.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const waLink = (t) => `https://wa.me/${COMPANY.wa}?text=${encodeURIComponent(t)}`;

/* menu */
const btn = $('.menu'), nav = $('#nav');
const toggle = (o) => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; };
btn.addEventListener('click', () => toggle(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); btn.focus(); } });

/* pickers keep their own state; the 3D layer listens for the event */
$$('[data-picker]').forEach((p) => p.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $$('button', p).forEach((q) => q.setAttribute('aria-pressed', q === b));
  p.dispatchEvent(new CustomEvent('mode', { bubbles: true, detail: b.dataset.mode }));
}));

/* machine finder */
const finder = $('.finder');
if (finder) {
  const box = $('.finder-a'), set = (id, t) => { $(id).textContent = t; };
  // the picture and the live 3D machine follow the answer
  const pic = $('#reco-img'), slot = pic.closest('.slot'), swap = (slug) => { pic.src = window.__img?.[slug] || pic.src.replace(/[^/]+$/, `${slug}-640.webp`); slot.dataset.model = slug; slot.dataset.field = bySlug[slug].field; slot.dispatchEvent(new CustomEvent('swap', { bubbles: true })); };
  const render = () => {
    const item = $('input[name=item]:checked').value, size = $('input[name=size]:checked').value, r = FINDER.items[item];
    box.dataset.size = size; box.style.setProperty('--field', bySlug[r.slug].field); swap(r.slug);
    set('#reco-title', r.title); set('#reco-why', r.why); set('#reco-size-label', size); set('#reco-size', FINDER.sizes[size]); set('#reco-ask', r.ask);
    $('#reco-wa').href = waLink(`${HELLO}I want to make ${item}. My production size is ${size}. Please suggest the right machine and size, and share the price. My daily production requirement is: `);
  };
  finder.addEventListener('change', render); render();
}

/* enquiry form: the draft beside it is exactly what WhatsApp receives */
const form = $('#enquiry-form');
if (form) {
  const val = (n) => form.elements[n].value.trim();
  const message = (blank) => {
    const row = (l, n) => (val(n) || blank ? [`${l}: ${val(n) || '…'}`] : []);
    return [`${HELLO}I want to enquire about a machine.`, ...row('Name', 'name'), ...row('Phone', 'phone'), ...row('City', 'city'), ...row('Machine Required', 'machine'), ...(val('need') ? [`My Production Requirement: ${val('need')}`] : []), 'Please share the available sizes and price.'].join('\n');
  };
  const draw = () => { $('#draft').textContent = message(true); };
  const bad = (n) => !val(n) || (n === 'phone' && val(n).replace(/\D/g, '').length < 10);
  const mark = (n, b) => { $(`[data-error="${n}"]`).hidden = !b; form.elements[n].setAttribute('aria-invalid', b); };
  form.addEventListener('input', (e) => { const n = e.target.name; if ($(`[data-error="${n}"]`) && !bad(n)) mark(n, false); draw(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const fields = ['name', 'phone', 'city', 'machine']; fields.forEach((n) => mark(n, bad(n)));
    const first = fields.find(bad); if (first) { form.elements[first].focus(); return; }
    window.open(waLink(message(false)), '_blank', 'noopener');
  });
  draw();
}

/* open now, in Indore time */
const open = $('[data-open]');
if (open) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value])), h = +p.hour, sun = p.weekday === 'Sun';
  open.textContent = !sun && h >= 9 && h < 20 ? 'Open now, until 8 PM' : (!sun && h < 9) ? 'Closed now, opens 9 AM today' : p.weekday === 'Sat' || sun ? 'Closed now, opens 9 AM Monday' : 'Closed now, opens 9 AM tomorrow';
  open.hidden = false;
}

/* 3D: only on devices with a real GPU, and only after the page is readable.
   ?3d=on forces it for testing, ?3d=off shows the still version. */
const q = new URLSearchParams(location.search).get('3d');
const capable = () => {
  if (q === 'off') return false; if (q === 'on') return true;
  if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory < 2)) return false;
  try { const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(name); } catch { return false; }
};
const intro = runIntro();
const start = () => { if ($('.slot')) import('./scenes.js').then((m) => m.start(capable(), { forced: q === 'on', intro })).catch((e) => { console.warn('3D view unavailable', e); intro?.leave(); }); };
const soon = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200));
if (intro) requestAnimationFrame(() => setTimeout(start, 0)); else if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
