// The opening. A steel sev die turns while the first machine is being prepared; its holes light up
// with real progress. Then the camera goes through the centre hole and the page is on the other side.
// The turning is a CSS animation, so it stays smooth even while the 3D is being built.
import { DIES } from './three/dies.js';
const holes = [...DIES['Ratlami Sev'].holes].sort((a, b) => Math.hypot(...a) - Math.hypot(...b)), U = 1 / .262, HOLE = .0148 * U;
const TAU = Math.PI * 2, TILT = -.2, SQUASH = .8;

function plate(c, R, { lit = 0, punch = false } = {}) { // drawn around 0,0
  const disc = (r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); };
  const g = c.createRadialGradient(0, 0, R * .1, 0, 0, R); g.addColorStop(0, '#eef1f2'); g.addColorStop(.62, '#c5cbcf'); g.addColorStop(.86, '#aab2b7'); g.addColorStop(.87, '#7d868c'); g.addColorStop(.9, '#e8ecee'); g.addColorStop(1, '#939ca2');
  c.fillStyle = g; disc(R); c.fill(); c.lineWidth = Math.max(.6, R * .003); for (let i = 0; i < 26; i++) { c.strokeStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(21,26,33,.07)'; disc(R * (.05 + i * .031)); c.stroke(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * R * .945, y = Math.sin(a) * R * .945; c.fillStyle = '#4d565d'; c.beginPath(); c.arc(x, y, R * .028, 0, TAU); c.fill(); }
  if (punch) { c.globalCompositeOperation = 'destination-out'; c.beginPath(); holes.forEach(([x, y]) => { c.moveTo(x * U * R + HOLE * R, y * U * R); c.arc(x * U * R, y * U * R, HOLE * R, 0, TAU); }); c.fill(); c.globalCompositeOperation = 'source-over'; return; }
  holes.forEach(([x, y], i) => { c.fillStyle = i < lit ? '#f4b92a' : '#151a21'; c.beginPath(); c.arc(x * U * R, y * U * R, HOLE * R, 0, TAU); c.fill(); });
}

export function runIntro() {
  const root = document.documentElement, el = document.querySelector('.opening'); if (!el || !root.classList.contains('intro-on')) return null;
  const face = el.querySelector('.opening-face'), num = el.querySelector('.opening-n'), zoom = el.querySelector('.opening-zoom'), ctx = face.getContext('2d'), began = performance.now();
  const R = face.clientWidth / 2 || 130, d = Math.min(devicePixelRatio || 1, 2); face.width = face.height = R * 2 * d; let shown = 0, goal = .12, least = 1250, raf, drawn = -1, over = false;
  const paint = () => { const lit = Math.round(shown * holes.length); if (lit !== drawn) { drawn = lit; ctx.setTransform(d, 0, 0, d, R * d, R * d); ctx.clearRect(-R, -R, R * 2, R * 2); plate(ctx, R - 1, { lit }); num.textContent = Math.round(shown * 100); } };
  const fill = () => { const cap = Math.min(goal, (performance.now() - began) / least); shown += (cap - shown) * .14; if (cap - shown < .006) shown = cap; paint(); raf = requestAnimationFrame(fill); }; fill();
  let open, end; const opened = new Promise((r) => { open = r; }), done = new Promise((r) => { end = r; });
  const close = () => { if (over) return; over = true; cancelAnimationFrame(raf); root.classList.remove('intro-on'); el.remove(); open(); end(); ['wheel', 'keydown'].forEach((n) => removeEventListener(n, skip)); };
  let leaving = false;
  const leave = () => {
    if (leaving || over) return done; leaving = true; cancelAnimationFrame(raf);
    const m = new DOMMatrix(getComputedStyle(face).transform), a0 = Math.atan2(m.b, m.a), box = el.getBoundingClientRect(), W = box.width, H = box.height, q = Math.min(d, 1.5), z = zoom.getContext('2d'), f = face.parentElement, cx = f.offsetLeft + f.offsetWidth / 2, cy = f.offsetTop + f.offsetHeight / 2; zoom.width = W * q; zoom.height = H * q;
    const big = Math.hypot(W, H) / (HOLE * R) * .72, t0 = performance.now(), T = 1050; el.classList.add('going');
    const step = (now) => {
      if (over) return; const p = Math.min(1, Math.max(0, (now - t0) / T)), e = p * p * (3 - 2 * p), s = Math.pow(big, Math.pow(e, 1.25)), flat = Math.min(1, p * 2.2);
      z.setTransform(q, 0, 0, q, 0, 0); z.globalCompositeOperation = 'source-over'; z.fillStyle = '#151a21'; z.fillRect(0, 0, W, H);
      const X = cx + (W / 2 - cx) * e, Y = cy + (H / 2 - cy) * e; z.translate(X, Y); z.rotate(TILT * (1 - flat)); z.scale(1, SQUASH + (1 - SQUASH) * flat); z.rotate(a0 + e * 2.4); z.scale(s, s); plate(z, R - 1, { punch: true });
      if (p > .42) open(); if (p < 1) requestAnimationFrame(step); else close();
    }; requestAnimationFrame(step); return done;
  };
  const skip = () => { close(); }; el.addEventListener('pointerdown', skip); ['wheel', 'keydown'].forEach((n) => addEventListener(n, skip, { passive: true }));
  try { sessionStorage.setItem('seen', 1); } catch { /* private mode */ }
  return { opened, done, progress(p) { goal = Math.max(goal, p); }, async leave(quick) { goal = 1; if (quick) least = 600; await Promise.race([done, new Promise((r) => { const t = setInterval(() => { if (shown > .985 || over) { clearInterval(t); r(); } }, 30); })]); return leave(); }, get over() { return over; } };
}
