// Connects scroll, buttons and drag to the 3D stage.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bySlug } from '../data/machines.js';
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v) => Math.min(1, Math.max(0, v));

class Tags { // part names with leader lines, spread down both sides of the machine
  constructor(el, parts) { this.el = el; this.parts = parts; el.innerHTML = '<svg></svg>'; this.svg = el.firstChild; this.map = {};
    Object.entries(parts).forEach(([id, [name]]) => { const t = document.createElement('span'); t.className = 'tag'; t.textContent = name; el.append(t); const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 4); this.svg.append(l, c); this.map[id] = { t, l, c }; }); }
  hot(id) { Object.entries(this.map).forEach(([k, v]) => v.t.classList.toggle('hot', k === id)); }
  clear() { this.el.classList.remove('on'); }
  update(st) {
    const on = st.v.explode > .72 && !st.open; this.el.classList.toggle('on', on); if (!on) return;
    const pts = Object.keys(this.map).map((id) => { const [x, y] = st.project(id), m = this.map[id]; m.w ||= m.t.offsetWidth; m.h ||= m.t.offsetHeight; return { id, x, y, m }; }).sort((a, b) => a.x - b.x);
    const half = Math.ceil(pts.length / 2), pad = st.w > 600 ? 28 : 10;
    [pts.slice(0, half), pts.slice(half)].forEach((side, s) => { side.sort((a, b) => a.y - b.y); let y = 4; side.forEach((p, i) => { const left = side.slice(i).reduce((n, q) => n + q.m.h + 10, 0); y = Math.max(y, Math.min(p.y - p.m.h / 2, st.h - left)); const x = s ? st.w - pad - p.m.w : pad;
      p.m.t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const a = { x1: s ? x : x + p.m.w, y1: y + p.m.h / 2, x2: p.x, y2: p.y }; Object.entries(a).forEach(([k, v]) => p.m.l.setAttribute(k, v.toFixed(1))); p.m.c.setAttribute('cx', p.x.toFixed(1)); p.m.c.setAttribute('cy', p.y.toFixed(1)); y += p.m.h + 10; }); });
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function start(use3D, { forced = false, intro = null } = {}) {
  let stage = null, current = null; const slots = $$('.slot'), modes = new Map(), ratio = new Map(), tags = new Map(), film = $('.film'), cutting = $('.cutting'), first = slots[0];
  intro?.progress(.3);
  if (use3D) { try { const { Stage } = await import('./three/stage.js'); intro?.progress(.5); await wait(0); stage = new Stage({ forced }); window.__stage = stage; intro?.progress(.62); } catch (e) { console.warn('3D view unavailable', e); } }

  /* ---- scroll choreography that also works with stills ---- */
  if (!calm) {
    $$('.scene-in').forEach((el) => { const sc = el.parentElement; if (!sc.classList.contains('scene-dies')) gsap.to(el, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sc, start: 'bottom bottom', end: 'bottom 70%', scrub: true } }); gsap.from(el, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sc, start: 'top 45%', end: 'top top', scrub: true } }); });
    // the headline opens like a shutter as the press comes apart
    if (film) { const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.scene-hero', start: 'top top', end: 'bottom 45%', scrub: .25 } }); $$('.hero-h span').forEach((l, i) => tl.to(l, { xPercent: i % 2 ? 112 : -112, opacity: 0, duration: 1 }, i * .06)); tl.to('.hero-ui', { opacity: 0, y: 30, duration: .5 }, 0); tl.to('.rays', { opacity: .4, duration: 1 }, .1); }
    // a covered band sinks back, like a packet pushed down the shelf
    $$('.band').forEach((b, i, all) => { if (all[i + 1]) gsap.to($('.band-in', b), { scale: .92, yPercent: -3, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top+=80', scrub: true } }); });
    const belt = $('.belt'); if (belt) { gsap.to($('.belt-run', belt), { xPercent: -18, ease: 'none', scrollTrigger: { trigger: belt, start: 'top bottom', end: 'bottom top', scrub: .5 } }); gsap.to($$('.belt svg'), { rotation: 300, ease: 'none', scrollTrigger: { trigger: belt, start: 'top bottom', end: 'bottom top', scrub: .5 } }); }
    const big = $('.foot-big'); if (big) gsap.from(big, { yPercent: 60, ease: 'none', scrollTrigger: { trigger: big, start: 'top bottom', end: 'bottom bottom', scrub: .4 } });
  }
  const plain = () => { $$('[data-nopump]').forEach((e) => { e.hidden = false; }); $$('[data-pump]').forEach((e) => { e.hidden = true; }); $$('[data-controls]').forEach((c) => { c.hidden = true; }); };
  if (!stage) { plain(); await intro?.leave(true); return; }
  stage.onretire = () => { current = null; plain(); };

  const tagFor = (slot) => { if (!tags.has(slot)) { const m = bySlug[slot.dataset.model], box = $('.tags', slot); tags.set(slot, m && box && !('scrub' in slot.dataset) ? new Tags(box, m.parts) : null); } return tags.get(slot); };
  const ui = () => { const c = current?.M && $('[data-controls]', current.slot.parentElement); if (c) { const M = current.M, m = bySlug[M.key]; $('[data-act]', c).textContent = M.key === 'hydraulic-sev-machine' ? m.act : M.run ? 'Stop' : m.act; } };
  const steps = $$('.cutting li'); let filmP = [0, 0, 0], cutP = 0, step = -1, wanted = null, turned = 0;

  async function activate(slot) {
    if (!slot || stage.lost || (wanted === slot && slot.dataset.model === wanted.asked)) return; wanted = slot; const key = slot.asked = slot.dataset.model;
    const M = await stage.show(slot, key, slot.dataset.field, tagFor(slot)); if (!M) return;
    current = { slot, M }; turned = 0; if (modes.has(key) && M.setMode && M.mode !== modes.get(key)) { M.setMode(modes.get(key)); M.mode = modes.get(key); }
    if (!M.shown) { M.still(); M.shown = true; }
    const scrub = 'scrub' in slot.dataset; if (key === 'potato-chips-making-machine') { if (scrub) { M.run = false; M.scrubbed = true; cutting.classList.add('scrubbing'); } else if (M.scrubbed) M.release(); }
    if (!calm && !scrub) { if (key === 'hydraulic-sev-machine') M.run = !('film' in slot.dataset) || filmP[2] > .1; else M.run = true; }
    const c = $('[data-controls]', slot.parentElement); if (c) c.hidden = false; if ('film' in slot.dataset) { $('[data-pump]').hidden = false; $('[data-nopump]').hidden = true; }
    stage.t.size = size(slot); applyScroll(); Object.assign(stage.v, stage.t); if ('swap' in slot.dataset && slot.swapped && !calm) { stage.v.yaw = stage.t.yaw - 2.6; stage.v.size = stage.t.size * .72; } slot.swapped = false;
    stage.setActive(true); stage.pose(true); stage.render(); stage.wake(); ui();
  }
  const side = (slot) => +getComputedStyle(slot).getPropertyValue('--sx') || 0;
  const size = (slot) => ({ Small: .8, Large: 1.16 }[(slot.closest('[data-size]')?.dataset.size || '').split(' ')[0]] || 1);
  // where the page is decides where the machine is heading; the stage eases towards it
  function applyScroll() {
    if (!current || stage.lost) return; const { slot, M } = current, t = stage.t;
    if ('film' in slot.dataset) { const [h, a, d] = filmP; t.explode = a <= 0 || d > 0 ? 0 : clamp(a / .25) * (1 - clamp((a - .84) / .14)); t.zoom = d; t.sx = side(slot) * (1 - clamp((h - .1) / .8)); t.yaw = drag.yaw + h * .35 - a * .9 + d * .1; if (d > .15) { if (!M.run && !calm) M.run = true; } else if (M.run) M.run = false; }
    else if ('scrub' in slot.dataset) { t.scrub = cutP; const n = cutP < .3 ? 0 : cutP < .6 ? 1 : 2; if (n !== step) { step = n; steps.forEach((l, i) => l.classList.toggle('now', i === n)); } }
    else if (slot.closest('.band') && !calm) { const y = clamp(slot.closest('.band').getBoundingClientRect().top / innerHeight) * -1.5; t.yaw += y - turned; turned = y; } // each machine turns to face you as it arrives
    if (calm) stage.jump(); else stage.wake();
  }
  const drag = { yaw: 0 };
  if (film) $$('.scene', film).forEach((s, i) => ScrollTrigger.create({ trigger: s, start: i ? 'top 40%' : 'top top', end: i === 0 ? 'bottom bottom' : i === 1 ? 'bottom 75%' : 'top top', onUpdate: (t) => { filmP[i] = t.progress; if (current && 'film' in current.slot.dataset) applyScroll(); }, onRefresh: (t) => { filmP[i] = t.progress; } }));
  if (cutting) ScrollTrigger.create({ trigger: cutting, start: 'top 10%', end: 'bottom bottom', onUpdate: (t) => { cutP = t.progress; if (current && 'scrub' in current.slot.dataset) applyScroll(); }, onRefresh: (t) => { cutP = t.progress; } });

  /* ---- which slot is live: the one most on screen. Checked while scrolling, not after it stops ---- */
  const covered = (s) => { const b = s.closest('.band'), n = b?.nextElementSibling; if (!n?.classList.contains('band')) return 0; const r = b.getBoundingClientRect(); return clamp((r.bottom - n.getBoundingClientRect().top) / r.height); };
  let queued = false, hover = null, live = false, opening = false;
  function pick() {
    queued = false; if (stage.lost || !live) return; let best = null, top = .3;
    slots.forEach((s) => { const seen = ratio.get(s) || 0; if (seen < .3) return; const r = s.getBoundingClientRect(), v = seen * (1 - covered(s)) - Math.abs((r.top + r.bottom) / 2 / innerHeight - .5) * .5 + (s === current?.slot ? .08 : 0) + (s === hover ? 1 : 0); if (v > top) { top = v; best = s; } });
    if (best && (best !== wanted || best.dataset.model !== best.asked)) activate(best); if (current) stage.setActive((ratio.get(current.slot) || 0) > .02 && !document.hidden && !opening);
  }
  const ask = () => { if (!queued) { queued = true; setTimeout(pick, 60); } };
  const io = new IntersectionObserver((es) => { es.forEach((e) => ratio.set(e.target, e.intersectionRatio)); ask(); }, { threshold: [0, .02, .2, .3, .4, .5, .65, .8, 1] }); slots.forEach((s) => io.observe(s));
  let moved = 0; addEventListener('scroll', () => { moved = performance.now(); ask(); if (current?.slot.closest('.band')) applyScroll(); }, { passive: true });
  let rw = innerWidth; new ResizeObserver(() => { if (rw !== innerWidth || stage.sh !== innerHeight) { rw = innerWidth; stage.sh = innerHeight; stage.resize(); } }).observe(document.documentElement); addEventListener('resize', () => stage.resize()); document.addEventListener('visibilitychange', () => { if (document.hidden) stage.setActive(false); else ask(); });
  slots.forEach((s) => { const card = s.closest('article'); if (card && matchMedia('(hover: hover)').matches && s.closest('.row4')) { card.addEventListener('pointerenter', () => { hover = s; ask(); }); card.addEventListener('pointerleave', () => { hover = null; }); } });
  addEventListener('swap', (e) => { const s = e.target; s.swapped = s.asked !== s.dataset.model; if (current?.slot !== s) return; if (s.swapped) activate(s); else { stage.t.size = size(s); stage.wake(); } }, true);

  /* ---- drag to turn, with a little run-on; a tap works the press ---- */
  slots.forEach((s) => { let p = null; const range = $('[data-turn]', s.parentElement), inFilm = 'film' in s.dataset;
    s.addEventListener('pointerdown', (e) => { if (current?.slot === s && !('scrub' in s.dataset)) { stage.spin = 0; p = { x: e.clientX, y: e.clientY, yaw: stage.t.yaw, pitch: stage.t.pitch, base: drag.yaw, v: 0, at: e.timeStamp, lx: e.clientX, far: 0 }; if (e.pointerType === 'mouse') { s.setPointerCapture(e.pointerId); e.preventDefault(); } } });
    s.addEventListener('pointermove', (e) => {
      if (!p) { if (e.pointerType === 'mouse' && current?.slot === s && inFilm && !calm) { const r = s.getBoundingClientRect(); stage.t.hx = -((e.clientX - r.left) / r.width - .5) * .34; stage.t.hy = ((e.clientY - r.top) / r.height - .5) * .12; stage.wake(); } return; }
      const d = (e.clientX - p.x) * .0085, dt = Math.max(1, e.timeStamp - p.at); p.v = p.v * .5 + (-(e.clientX - p.lx) * .0085 / dt * 1000) * .5; p.lx = e.clientX; p.at = e.timeStamp; p.far = Math.max(p.far, Math.hypot(e.clientX - p.x, e.clientY - p.y)); drag.yaw = p.base - d; stage.t.yaw = p.yaw - d; if (e.pointerType === 'mouse') stage.t.pitch = Math.max(-.3, Math.min(.7, p.pitch + (e.clientY - p.y) * .005)); if (range) range.value = -((stage.t.yaw * 57.3 + 180) % 360 + 360) % 360 + 180; stage.wake(); });
    s.addEventListener('pointerup', (e) => { if (p && p.far < 6 && current?.M.key === 'hydraulic-sev-machine') { current.M.action(); } else if (p && !inFilm && !calm && e.timeStamp - p.at < 60) stage.spin = Math.max(-5, Math.min(5, p.v)); p = null; stage.wake(); });
    s.addEventListener('pointercancel', () => { p = null; }); });

  /* ---- buttons ---- */
  $$('[data-pump]').forEach((b) => { // hold to keep pressing; a tap or the keyboard gives one stroke
    const go = () => { if (!current || !('film' in current.slot.dataset)) return; current.M.hold = true; current.M.action(); navigator.vibrate?.(12); b.classList.add('down'); stage.wake(); }, stop = () => { b.classList.remove('down'); if (current) current.M.hold = false; };
    b.addEventListener('pointerdown', go); ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach((n) => b.addEventListener(n, stop)); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('click', (e) => { if (e.detail === 0) { go(); stop(); } });
  });
  $$('[data-controls]').forEach((c) => {
    const act = $('[data-act]', c), ap = $('[data-apart]', c), turn = $('[data-turn]', c);
    const apart = (on) => { stage.t.explode = on ? 1 : 0; ap.setAttribute('aria-pressed', on); ap.textContent = on ? 'Put It Together' : 'Take It Apart'; if (calm) stage.jump(); else stage.wake(); };
    act.addEventListener('click', () => { if (stage.t.explode) apart(false); current?.M.action(); stage.wake(); ui(); }); ap.addEventListener('click', () => apart(!stage.t.explode)); turn.addEventListener('input', () => { stage.spin = 0; stage.t.yaw = -turn.value / 57.3; stage.wake(); });
    const parts = $('[data-parts]'); if (parts && !calm) ScrollTrigger.create({ trigger: parts, start: 'top 62%', end: 'bottom 45%', onToggle: (t) => apart(t.isActive) });
    $$('[data-part]').forEach((li) => { const on = () => { $$('[data-part]').forEach((q) => q.classList.toggle('hot', q === li)); tagFor(current?.slot || slots[0])?.hot(li.dataset.part); }; li.addEventListener('pointerenter', on); ScrollTrigger.create({ trigger: li, start: 'top 72%', end: 'bottom 72%', onEnter: on, onEnterBack: on }); });
  });
  addEventListener('mode', (e) => { const slot = current?.slot, key = slot?.dataset.model; if (!current?.M.setMode) return; modes.set(key, e.detail); current.M.setMode(e.detail); current.M.mode = e.detail; if (!calm && key !== 'hydraulic-sev-machine') current.M.run = true; if (key === 'hydraulic-sev-machine' && !calm) current.M.action(); stage.wake(); ui(); }, true);

  /* ---- opening ---- */
  const order = [...new Set(slots.map((s) => s.dataset.model))], top = scrollY < innerHeight * .4;
  const prime = stage.prepare(order[0]).then(() => intro?.progress(.9)).catch((e) => { console.warn('3D view unavailable', e); stage.retire(); });
  await Promise.race([prime, wait(intro ? 4200 : 60000)]); live = true;
  if (stage.lost) { await intro?.leave(); return; }
  const inTime = stage.ready.has(order[0]);
  if (intro && inTime) await Promise.race([Promise.all(order.slice(1, 3).map((k) => stage.prepare(k))).catch(() => {}), wait(900)]); // the die is still turning: use the time
  if (inTime && top && first.getBoundingClientRect().top < innerHeight) {
    await activate(first); if (!calm) stage.assemble(intro ? 2.2 : 1.7); if (intro && !calm) { opening = true; stage.setActive(false); intro.opened.then(() => { opening = false; stage.setActive(true); }); }
    stage.onopen = () => { if (current?.M.key === 'hydraulic-sev-machine') current.M.action(); stage.wake(); };
  }
  if (intro) await intro.leave(); ask();
  // Get the other machines ready in quiet moments, nearest first, so none is built while the page is moving.
  for (const key of order) { if (stage.lost) return; if (stage.ready.has(key)) continue; await wait(120); while (stage.open || (performance.now() - moved < 180) || document.hidden) await wait(100); try { await stage.prepare(key); } catch (e) { console.warn('3D view unavailable', e); } }
}
