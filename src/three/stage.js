// One renderer for the whole page. The canvas moves to whichever machine slot
// is on screen, so a page never holds more than one WebGL context.
//
// What keeps it smooth:
//  - machines are built and uploaded ahead of time (prepare), never in the middle of a scroll
//  - switching machines is one synchronous frame; the old section keeps its last frame as a picture
//  - every scroll-driven value is eased here, so a jumpy wheel or thumb still moves like film
//  - shadows are redrawn only when something that throws one has moved
//  - resolution follows the device: it drops until the frame rate holds
import { THREE, clock, clamp, lerp, ease, tint } from './kit.js';
import { MODELS } from './models/index.js';

const NEAR = 4e-4;
const coarse = matchMedia('(pointer: coarse)').matches;

function studio(renderer) {
  // A small photo studio: long softboxes above, dark cards at the sides for crisp steel edges.
  const s = new THREE.Scene(), wall = (col, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide });
  const room = new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), [0, 1, 2, 3, 4, 5].map((i) => { const m = wall(i === 2 ? '#fff' : '#d2d3cd', i === 2 ? .55 : .62); m.side = THREE.BackSide; return m; })); s.add(room);
  const card = (w, h, p, k, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wall(col, k)); m.position.set(...p); m.lookAt(0, .5, 0); s.add(m); };
  card(2.2, 6, [-5, 2, 3], 9); card(1.1, 6, [5.4, 1.5, 1.5], 7); card(5, 2.4, [0, 3.9, 1], 7); card(1.4, 5, [2.5, 1, -5.6], 4);
  card(1.4, 7, [-3, 0, 5.6], .06, '#12161c'); card(1.2, 7, [3.4, 0, 5.2], .05, '#12161c'); card(1.6, 7, [-5.7, 0, -1.4], .08, '#12161c'); card(1.5, 7, [5.7, 0, -2], .06, '#12161c');
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .025); pm.dispose(); s.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); return t.texture;
}

// let the browser handle taps and scrolling between heavy steps
export const breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

export class Stage {
  constructor({ still = false, forced = false } = {}) {
    this.forced = forced || still;
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = .98;
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false;
    this.canvas = this.r.domElement; this.canvas.setAttribute('aria-hidden', 'true');
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
    this.scene.environment = studio(this.r); this.scene.environmentIntensity = .92;
    // the section colour bounces up from the floor
    this.bounce = new THREE.HemisphereLight(0xffffff, 0xffffff, .16); this.scene.add(this.bounce);
    const key = this.key = new THREE.DirectionalLight(0xfff4e2, 2.1); key.position.set(-2.6, 6, 4.2); key.castShadow = true; const size = coarse ? 768 : 1024; key.shadow.mapSize.set(size, size); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3.4, bottom: -2, near: 1, far: 14 }); this.scene.add(key, key.target);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .3 })); floor.receiveShadow = true; this.scene.add(floor); this.floor = floor;
    const g = document.createElement('canvas'); g.width = g.height = 128; const x = g.getContext('2d'), gr = x.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(18,22,28,.5)'); gr.addColorStop(.55, 'rgba(18,22,28,.2)'); gr.addColorStop(1, 'rgba(18,22,28,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false })); this.blob.position.y = .004; this.scene.add(this.blob);
    this.models = new Map(); this.ready = new Set();
    // v: what is on screen now, t: where it is heading, k: how quickly it gets there (per second)
    this.v = { yaw: 0, pitch: 0, explode: 0, zoom: 0, scrub: 0, size: 1, hx: 0, hy: 0, sx: 0 }; this.t = { ...this.v }; this.k = { yaw: 13, pitch: 13, explode: 6.5, zoom: 6.5, scrub: 9, size: 7, hx: 5, hy: 5, sx: 7 };
    this.spin = 0; this.top = Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2); let saved = 0; try { saved = +sessionStorage.getItem('dpr'); } catch { /* private mode */ }
    this.dpr = saved && !this.forced ? Math.min(this.top, saved) : this.top; this.avg = 0; this.seen = 0; this.visible = false; this.bw = this.bh = 0;
    this.loop = this.loop.bind(this); this.last = 0;
    this.ghost = document.createElement('canvas'); this.ghost.className = 'ghost'; this.ghost.setAttribute('aria-hidden', 'true');
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.retire(); });
  }
  // give the section back to its still picture for good
  retire() { this.lost = true; this.slot?.classList.remove('is-live'); this.clearGhost(); this.canvas.remove(); this.onretire?.(); }
  load(key) {
    if (!this.models.has(key)) this.models.set(key, MODELS[key]().then(async (q) => { await breathe(); const M = q.default(); M.key = key; return M; }));
    return this.models.get(key);
  }
  // Build, compile and upload a machine before anyone needs it.
  async prepare(key) {
    const M = await this.load(key); if (this.ready.has(key) || this.lost) return M; await breathe();
    if (this.r.extensions.has('KHR_parallel_shader_compile')) await this.r.compileAsync(M.root, this.cam, this.scene); else this.r.compile(M.root, this.cam, this.scene);
    await breathe(); if (this.ready.has(key) || this.lost || M === this.M) return M;
    // draw it once into a single pixel so its geometry is on the GPU, then put the live frame back
    const cur = this.M, slot = this.slot; if (cur) this.scene.remove(cur.root); this.scene.add(M.root); this.M = M; const labels = this.labels; this.labels = null;
    const hidden = []; M.root.traverse((o) => { if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; hidden.push(o); } });
    this.r.shadowMap.needsUpdate = true; this.w ||= 1; this.frameCamera(); const view = this.view; this.r.setViewport(0, 0, 1, 1); this.r.render(this.scene, this.cam); this.r.setViewport(0, 0, this.bw || 1, this.bh || 1); hidden.forEach((o) => { o.frustumCulled = true; });
    this.scene.remove(M.root); this.M = cur; this.slot = slot; this.labels = labels; this.view = view; this.ready.add(key);
    if (cur) { this.scene.add(cur.root); this.r.shadowMap.needsUpdate = true; this.render(); } return M;
  }
  // Swap machines inside one frame.
  async show(slot, key, field, labels) {
    const token = this.token = Symbol(); const M = await this.prepare(key); if (token !== this.token || this.lost) return null;
    this.labels?.clear(); this.leave(slot); if (this.M) this.scene.remove(this.M.root);
    this.shot = null; this.M = M; this.slot = slot; this.labels = labels; this.scene.add(M.root); this.blob.scale.set(M.frame.r * 2.1, 1, M.frame.r * 1.7); this.bounce.groundColor.set(field); tint(field);
    Object.assign(this.t, { yaw: 0, pitch: 0, explode: 0, zoom: 0, scrub: 0, size: 1, sx: 0 }); Object.assign(this.v, this.t); this.spin = 0; M.setExplode(0); M.explodeHook?.(0); this.casts = undefined;
    const host = slot.closest('[data-bleed]') || slot; if (host !== this.host || !this.canvas.isConnected) { this.host = host; host.prepend(this.canvas); } this.canvas.classList.add('on');
    this.resize(true); this.ready.add(key); this.r.shadowMap.needsUpdate = true; this.render(); slot.classList.add('is-live'); this.seen = 0; this.wake(); return M;
  }
  // The section being left keeps its last frame, so nothing jumps back while it scrolls away.
  leave(next) {
    const old = this.slot; if (!old || old === next) return; this.clearGhost(); const r = old.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || !this.canvas.width) { old.classList.remove('is-live'); return; }
    this.render(); const g = this.ghost; g.width = this.canvas.width; g.height = this.canvas.height; g.getContext('2d').drawImage(this.canvas, 0, 0); g.style.cssText = this.canvas.style.cssText; this.host.prepend(g); this.ghostOf = old;
  }
  clearGhost() { if (!this.ghostOf) return; if (this.ghostOf !== this.slot || this.lost) this.ghostOf.classList.remove('is-live'); this.ghost.remove(); this.ghost.width = this.ghost.height = 0; this.ghostOf = null; }
  resize(quiet) {
    if (!this.slot || this.lost) return; const w = this.slot.clientWidth, h = this.slot.clientHeight; if (!w || !h) return;
    // The camera frames the slot; the canvas spills over the whole section so shadows never hit an edge.
    const host = this.host; let x = 0, y = 0, W = w, H = h;
    if (host !== this.slot) { let e = this.slot; while (e && e !== host) { x -= e.offsetLeft; y -= e.offsetTop; e = e.offsetParent; } W = host.clientWidth; H = host.clientHeight; }
    // Reuse the drawing buffer between sections of similar size: reallocating it costs a visible hitch.
    const fits = this.bw >= W && this.bh >= H && this.bw * this.bh < W * H * 1.3, bw = fits ? this.bw : W, bh = fits ? this.bh : H, dpr = Math.min(this.dpr, Math.sqrt(2.4e6 / (bw * bh)));
    this.w = w; this.h = h; this.view = [x, y, bw, bh];
    if (bw !== this.bw || bh !== this.bh || dpr !== this.now) { this.bw = bw; this.bh = bh; this.now = dpr; this.r.setPixelRatio(dpr); this.r.setSize(bw, bh, false); this.canvas.style.width = bw + 'px'; this.canvas.style.height = bh + 'px'; }
    this.cam.aspect = w / h; this.off = undefined; if (!quiet) { this.render(); this.wake(); }
  }
  setActive(v) { this.visible = v; if (v) this.wake(); }
  wake() { if (!this.raf && this.visible && !this.lost) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } }
  jump() { Object.assign(this.v, this.t); this.pose(true); this.wake(); }
  // Opening: the parts fly in from all sides and lock together while the camera swings round.
  assemble(sec = 2.1) { this.open = { t: 0, sec }; this.pose(true); this.render(); this.wake(); }
  pose(force) {
    const M = this.M, v = this.v, o = this.open; let e = ease(clamp(v.explode)), fly = 1;
    if (o) { const p = clamp(o.t / o.sec); e = Math.max(e, 1 - ease(clamp(p * 1.08))); fly = lerp(1, 3.4, 1 - p); }
    if (force || e !== this.pe || fly !== this.pf) { M.setExplode(e, fly); M.explodeHook?.(e); this.r.shadowMap.needsUpdate = true; this.pe = e; this.pf = fly; }
    if (M.scrub && M.scrubbed && (force || v.scrub !== this.ps)) { M.scrub(v.scrub); this.shot = M.shot(v.scrub); this.ps = v.scrub; }
  }
  frameCamera() {
    let f = this.M.frame, sh = this.shot; if (sh) f = { ...f, c: sh.c, r: sh.r, zoom: null, az: f.az + sh.yaw, el: f.el + sh.pitch };
    const v = this.v; if (this.off !== v.sx && this.view) { const [x, y, W, H] = this.view; this.off = v.sx; this.cam.setViewOffset(this.w, this.h, x - v.sx * this.w, y, W, H); } // slide the machine sideways without turning it
    const e = ease(clamp(v.explode)), z = ease(clamp(v.zoom)), T = Math.tan(this.cam.fov * Math.PI / 360), o = this.open, q = o ? Math.pow(1 - clamp(o.t / o.sec), 3) : 0;
    // fit the bounding sphere, but let tall slots use their height
    const fit = Math.max(1, (f.wide || .82) / this.cam.aspect), r = f.r * lerp(1, 1.24, e) * lerp(1, f.zoom?.r || 1, z);
    const dist = r / T * fit / v.size * (1 - q * .42), c = f.zoom ? f.c.map((n, i) => lerp(n, f.zoom.c[i], z)) : f.c, az = f.az + v.yaw + v.hx * (1 - z) - q * 2.4 + (f.zoom ? (f.zoom.az || 0) * z : 0), el = clamp(f.el + v.pitch + v.hy + q * .35 + (f.zoom ? (f.zoom.el || 0) * z : 0), -.42, 1.3), cy = c[1] + (f.lift || .16) * e;
    this.cam.position.set(c[0] + Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, c[2] + Math.cos(az) * Math.cos(el) * dist); this.cam.lookAt(c[0], cy, c[2]); this.cam.updateMatrixWorld();
    this.floor.visible = this.blob.visible = el > 0;
  }
  loop(now) {
    this.raf = 0; if (!this.visible || !this.M || this.lost) return;
    const raw = this.last ? (now - this.last) / 1000 : 1 / 60, dt = Math.min(raw, .05), first = !this.last; this.last = now; clock.value += dt;
    let moving = this.M.busy || !!this.open; const { v, t, k } = this;
    if (this.spin) { t.yaw += this.spin * dt; this.spin *= Math.exp(-dt * 3.2); if (Math.abs(this.spin) < .02) this.spin = 0; else moving = true; }
    for (const n in v) { const d = t[n] - v[n]; if (Math.abs(d) < NEAR) v[n] = t[n]; else { v[n] += d * (1 - Math.exp(-dt * k[n])); moving = true; } }
    if (this.open) { this.open.t += dt; if (this.open.t >= this.open.sec) { this.open = null; this.pose(true); this.onopen?.(); } }
    this.pose(); this.M.tick(dt);
    const c = this.M.casts; if (c !== this.casts) { this.casts = c; this.r.shadowMap.needsUpdate = true; }
    this.render(); if (!first) this.pace(raw);
    if (moving) this.raf = requestAnimationFrame(this.loop);
  }
  // Hold the frame rate: average 40 frames, then give up some resolution if they came too slowly.
  pace(raw) {
    if (raw > .25 || this.forced) return; this.avg = this.seen ? this.avg + (raw - this.avg) * .06 : raw; if (++this.seen < 40) return;
    if (this.avg > .021 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr * .8); this.seen = 0; try { sessionStorage.setItem('dpr', this.dpr); } catch { /* private mode */ } this.resize(true); this.render(); }
    else if (this.avg > .055 && this.seen > 120) this.retire(); // under 18 frames a second even at the lowest setting: stills look better
  }
  render() { if (!this.M || this.lost) return; this.frameCamera(); this.r.render(this.scene, this.cam); this.labels?.update(this); }
  project(id) { const p = this.M.parts[id]; const v = (this.tmp ||= new THREE.Vector3()).copy(p.anchor).add(p.g.position).project(this.cam); const [x, y, W, H] = this.view; return [(v.x * .5 + .5) * W + x, (-v.y * .5 + .5) * H + y]; }
}
export { THREE };
