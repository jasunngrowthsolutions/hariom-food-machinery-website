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
    const on = st.explode > .72; this.el.classList.toggle('on', on); if (!on) return;
    const pts = Object.keys(this.map).map((id) => { const [x, y] = st.project(id), m = this.map[id]; m.w ||= m.t.offsetWidth; m.h ||= m.t.offsetHeight; return { id, x, y, m }; }).sort((a, b) => a.x - b.x);
    const half = Math.ceil(pts.length / 2), pad = st.w > 600 ? 28 : 10;
    [pts.slice(0, half), pts.slice(half)].forEach((side, s) => { side.sort((a, b) => a.y - b.y); let y = 4; side.forEach((p, i) => { const left = side.slice(i).reduce((n, q) => n + q.m.h + 10, 0); y = Math.max(y, Math.min(p.y - p.m.h / 2, st.h - left)); const x = s ? st.w - pad - p.m.w : pad;
      p.m.t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const a = { x1: s ? x : x + p.m.w, y1: y + p.m.h / 2, x2: p.x, y2: p.y }; Object.entries(a).forEach(([k, v]) => p.m.l.setAttribute(k, v.toFixed(1))); p.m.c.setAttribute('cx', p.x.toFixed(1)); p.m.c.setAttribute('cy', p.y.toFixed(1)); y += p.m.h + 10; }); });
  }
}

export async function start(use3D) {
  let stage = null, current = null, busy = false; const slots = $$('.slot'), modes = new Map(), ratio = new Map(), tags = new Map();
  if (use3D) { try { const { Stage } = await import('./three/stage.js'); stage = new Stage(); window.__stage = stage; } catch (e) { console.warn('3D view unavailable', e); } }

  /* ---- scroll choreography that also works with stills ---- */
  if (!calm) {
    $$('.scene-in').forEach((el) => { const sc = el.parentElement; if (!sc.classList.contains('scene-dies')) gsap.to(el, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sc, start: 'bottom bottom', end: 'bottom 70%', scrub: true } }); if (!sc.classList.contains('scene-hero')) gsap.from(el, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sc, start: 'top 45%', end: 'top top', scrub: true } }); });
    // a covered band tips back, like a packet pushed down the shelf
    $$('.band').forEach((b, i, all) => { if (all[i + 1]) gsap.to($('.band-in', b), { rotateX: -9, scale: .9, yPercent: -3, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top+=80', scrub: true } }); });
  }
  if (!stage) { $$('.scene-hero [data-nopump]').forEach((e) => { e.hidden = false; }); return; }

  const tagFor = (slot) => { if (!tags.has(slot)) { const m = bySlug[slot.dataset.model]; tags.set(slot, m && !('scrub' in slot.dataset) ? new Tags($('.tags', slot), m.parts) : null); } return tags.get(slot); };
  const ui = () => { const c = current?.M && $('[data-controls]', current.slot.parentElement); if (c) { const M = current.M, m = bySlug[M.key]; $('[data-act]', c).textContent = M.key === 'hydraulic-sev-machine' ? m.act : M.run ? 'Stop' : m.act; } };
  const film = $('.film'), cutting = $('.cutting'); let filmP = [0, 0, 0], cutP = 0;

  async function activate(slot) {
    if (busy || !slot || current?.slot === slot) return; busy = true; const key = slot.dataset.model;
    try {
      const M = await stage.show(slot, key, slot.dataset.field, tagFor(slot)); if (!M) return;
      current = { slot, M }; if (modes.has(key) && M.setMode && M.mode !== modes.get(key)) { M.setMode(modes.get(key)); M.mode = modes.get(key); }
      if (!M.shown) { M.still(); M.shown = true; }
      const scrub = 'scrub' in slot.dataset; if (key === 'potato-chips-making-machine') { M.scrubbed = scrub; if (scrub) { M.run = false; cutting.classList.add('scrubbing'); } else M.release?.(); }
      if (!calm && !scrub) { if (key === 'hydraulic-sev-machine') M.run = !('film' in slot.dataset) || filmP[2] > .1; else M.run = true; }
      const c = $('[data-controls]', slot.parentElement); if (c) c.hidden = false; if ('film' in slot.dataset) { const p = $('[data-pump]'); p.hidden = false; $('[data-nopump]').hidden = true; if (!calm) M.action(); }
      stage.setActive(true); applyScroll(); stage.render(); stage.wake(); ui();
    } finally { busy = false; pick(); }
  }
  function applyScroll() {
    if (!current) return; const { slot, M } = current;
    if ('film' in slot.dataset) { const [h, a, d] = filmP; stage.explodeT = a <= 0 || d > 0 ? 0 : clamp(a / .25) * (1 - clamp((a - .84) / .14)); stage.zoomT = d; stage.yawT = drag.yaw + h * .35 - a * .55 + d * .1; if (d > .15) { if (!M.run && !calm) M.run = true; } else if (M.run) M.run = false; }
    if ('scrub' in slot.dataset) { M.scrub(cutP); stage.shot = M.shot(cutP); $$('.cutting li').forEach((l, i) => l.classList.toggle('now', i === Math.min(2, cutP < .3 ? 0 : cutP < .6 ? 1 : 2))); }
    if (calm) { stage.explode = stage.explodeT; stage.zoom = stage.zoomT; } stage.wake();
  }
  const drag = { yaw: 0 };
  if (film) $$('.scene', film).forEach((s, i) => ScrollTrigger.create({ trigger: s, start: i ? 'top 40%' : 'top top', end: i === 0 ? 'bottom bottom' : i === 1 ? 'bottom 75%' : 'top top', onUpdate: (t) => { filmP[i] = t.progress; if (current && 'film' in current.slot.dataset) applyScroll(); }, onRefresh: (t) => { filmP[i] = t.progress; } }));
  if (cutting) ScrollTrigger.create({ trigger: cutting, start: 'top 10%', end: 'bottom bottom', onUpdate: (t) => { cutP = t.progress; if (current && 'scrub' in current.slot.dataset) applyScroll(); } });

  /* ---- which slot is live: the one most on screen ---- */
  const covered = (s) => { const b = s.closest('.band'); if (!b) return 0; const n = b.nextElementSibling; if (!n?.classList.contains('band')) return 0; const r = b.getBoundingClientRect(); return clamp((r.bottom - n.getBoundingClientRect().top) / r.height); };
  let timer; function pick() { clearTimeout(timer); timer = setTimeout(() => { let best = null, top = .34; slots.forEach((s) => { const v = (ratio.get(s) || 0) * (1 - covered(s)); if (v > top) { top = v; best = s; } }); if (best && best !== current?.slot) activate(best); if (current) stage.setActive((ratio.get(current.slot) || 0) > .02); }, 90); }
  const io = new IntersectionObserver((es) => { es.forEach((e) => ratio.set(e.target, e.intersectionRatio)); pick(); }, { threshold: [0, .02, .2, .35, .5, .65, .8, 1] }); slots.forEach((s) => io.observe(s)); if ($('.band')) addEventListener('scroll', pick, { passive: true });
  new ResizeObserver(() => stage.resize()).observe(document.documentElement); document.addEventListener('visibilitychange', () => { if (document.hidden) stage.setActive(false); else pick(); });

  /* ---- drag to turn ---- */
  slots.forEach((s) => { let p = null; const range = $('[data-turn]', s.parentElement);
    s.addEventListener('pointerdown', (e) => { if (current?.slot === s && !('scrub' in s.dataset)) { p = [e.clientX, e.clientY, stage.yawT, stage.pitchT, drag.yaw]; if (e.pointerType === 'mouse') { s.setPointerCapture(e.pointerId); e.preventDefault(); } } });
    s.addEventListener('pointermove', (e) => { if (!p) return; const d = (e.clientX - p[0]) * .0085; drag.yaw = p[4] - d; stage.yawT = p[2] - d; if (e.pointerType === 'mouse') stage.pitchT = Math.max(-.3, Math.min(.7, p[3] + (e.clientY - p[1]) * .005)); if (range) range.value = -((stage.yawT * 57.3 + 180) % 360 + 360) % 360 + 180; stage.wake(); });
    ['pointerup', 'pointercancel'].forEach((n) => s.addEventListener(n, () => { p = null; })); });

  /* ---- buttons ---- */
  $$('[data-pump]').forEach((b) => b.addEventListener('click', () => { if (current && 'film' in current.slot.dataset) { current.M.action(); stage.wake(); } }));
  $$('[data-controls]').forEach((c) => {
    const act = $('[data-act]', c), ap = $('[data-apart]', c), turn = $('[data-turn]', c);
    const apart = (on) => { stage.explodeT = on ? 1 : 0; if (calm) stage.explode = stage.explodeT; ap.setAttribute('aria-pressed', on); ap.textContent = on ? 'Put It Together' : 'Take It Apart'; stage.wake(); };
    act.addEventListener('click', () => { if (stage.explodeT) apart(false); current?.M.action(); stage.wake(); ui(); }); ap.addEventListener('click', () => apart(!stage.explodeT)); turn.addEventListener('input', () => { stage.yawT = -turn.value / 57.3; stage.wake(); });
    const parts = $('[data-parts]'); if (parts && !calm) ScrollTrigger.create({ trigger: parts, start: 'top 62%', end: 'bottom 45%', onToggle: (t) => apart(t.isActive) });
    $$('[data-part]').forEach((li) => { const on = () => { $$('[data-part]').forEach((q) => q.classList.toggle('hot', q === li)); tagFor(current?.slot || slots[0])?.hot(li.dataset.part); }; li.addEventListener('pointerenter', on); ScrollTrigger.create({ trigger: li, start: 'top 72%', end: 'bottom 72%', onEnter: on, onEnterBack: on }); });
  });
  addEventListener('mode', (e) => { const slot = current?.slot, key = slot?.dataset.model; if (!current?.M.setMode) return; modes.set(key, e.detail); current.M.setMode(e.detail); current.M.mode = e.detail; if (!calm && key !== 'hydraulic-sev-machine') current.M.run = true; if (key === 'hydraulic-sev-machine') { current.M.still(); if (!calm) current.M.action(); } stage.wake(); ui(); }, true);
}
