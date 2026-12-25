// One renderer for the whole page. The canvas moves to whichever machine slot
// is on screen, so a page never holds more than one WebGL context.
import { THREE, materials, clock, clamp, lerp, ease } from './kit.js';
import { MODELS } from './models/index.js';

const TINY = 1e-3;

function environment(renderer, field) {
  // A small photo studio: the page colour on the floor and walls, long softboxes above.
  const s = new THREE.Scene(), c = new THREE.Color(field).lerp(new THREE.Color('#cfd4d8'), .62);
  const wall = (col, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide });
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), [c, c, new THREE.Color('#fff'), c, c, c].map((q, i) => { const m = wall(q, i === 2 ? .55 : .62); m.side = THREE.BackSide; return m; })));
  const card = (w, h, p, k, col = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wall(col, k)); m.position.set(...p); m.lookAt(0, .5, 0); s.add(m); };
  card(2.2, 6, [-5, 2, 3], 9); card(1.1, 6, [5.4, 1.5, 1.5], 7); card(5, 2.4, [0, 3.9, 1], 7); card(1.4, 5, [2.5, 1, -5.6], 4);
  card(1.4, 7, [-3, 0, 5.6], .06, '#12161c'); card(1.2, 7, [3.4, 0, 5.2], .05, '#12161c'); card(1.6, 7, [-5.7, 0, -1.4], .08, '#12161c'); card(1.5, 7, [5.7, 0, -2], .06, '#12161c');
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .025); pm.dispose(); return t;
}

// let the browser handle taps and scrolling between heavy steps
const breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });

export class Stage {
  constructor({ still = false } = {}) {
    this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.02; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.canvas = this.r.domElement; this.canvas.setAttribute('aria-hidden', 'true');
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
    const key = this.key = new THREE.DirectionalLight(0xfff4e2, 2.1); key.position.set(-2.6, 6, 4.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3.4, bottom: -2, near: 1, far: 14 }); this.scene.add(key, key.target);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .3 })); floor.receiveShadow = true; this.scene.add(floor); this.floor = floor;
    const g = document.createElement('canvas'); g.width = g.height = 128; const x = g.getContext('2d'), gr = x.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(18,22,28,.5)'); gr.addColorStop(.55, 'rgba(18,22,28,.2)'); gr.addColorStop(1, 'rgba(18,22,28,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false })); this.blob.position.y = .004; this.scene.add(this.blob);
    this.envs = new Map(); this.models = new Map(); this.yaw = this.yawT = 0; this.pitch = this.pitchT = 0; this.explode = this.explodeT = 0; this.zoom = this.zoomT = 0; this.dpr = Math.min(devicePixelRatio || 1, 2); this.slow = 0; this.dirty = true; this.visible = false;
    this.loop = this.loop.bind(this); this.last = 0;
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; this.slot?.classList.remove('is-live'); this.canvas.remove(); });
  }
  async load(key) {
    if (!this.models.has(key)) this.models.set(key, MODELS[key]().then((q) => { const M = q.default(); M.key = key; return M; }));
    return this.models.get(key);
  }
  async show(slot, key, field, labels) {
    const token = this.token = Symbol(); const M = await this.load(key); await breathe(); if (token !== this.token) return null;
    if (this.M) this.scene.remove(this.M.root); this.labels?.clear();
    this.shot = null; this.slot?.classList.remove('is-live'); this.M = M; this.slot = slot; this.labels = labels; this.scene.add(M.root); this.blob.scale.set(M.frame.r * 2.1, 1, M.frame.r * 1.7);
    if (!this.envs.has(field)) this.envs.set(field, environment(this.r, field)); this.scene.environment = this.envs.get(field).texture;
    await breathe(); if (token !== this.token) return null;
    this.explode = this.explodeT = 0; this.zoom = this.zoomT = 0; this.yaw = this.yawT = 0; this.pitch = this.pitchT = 0; M.setExplode(0); M.explodeHook?.(0);
    this.host = slot.closest('[data-bleed]') || slot; this.canvas.classList.remove('on'); this.host.prepend(this.canvas); this.resize(); if (this.r.extensions.has('KHR_parallel_shader_compile')) await this.r.compileAsync(this.scene, this.cam); else this.r.compile(this.scene, this.cam); if (token !== this.token) return null; this.render(); slot.classList.add('is-live'); this.canvas.classList.add('on'); this.wake(); return M;
  }
  resize() {
    if (!this.slot) return; const w = this.slot.clientWidth, h = this.slot.clientHeight; if (!w || !h) return;
    // The camera frames the slot; the canvas spills over the whole section so shadows never hit an edge.
    const host = this.host; let x = 0, y = 0, W = w, H = h;
    if (host !== this.slot) { let e = this.slot; x = 0; y = 0; while (e && e !== host) { x -= e.offsetLeft; y -= e.offsetTop; e = e.offsetParent; } W = host.clientWidth; H = host.clientHeight; }
    this.w = w; this.h = h; this.view = [x, y, W, H];
    const cap = Math.min(this.dpr, Math.sqrt(2.6e6 / (W * H))); this.r.setPixelRatio(cap); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.setViewOffset(w, h, x, y, W, H); this.dirty = true; this.wake();
  }
  setActive(v) { this.visible = v; if (v) this.wake(); }
  wake() { this.dirty = true; if (!this.raf && this.visible && !this.lost) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  frameCamera() {
    let f = this.M.frame, sh = this.shot; if (sh) f = { ...f, c: sh.c, r: sh.r, zoom: null, az: f.az + sh.yaw, el: f.el + sh.pitch };
    const e = ease(clamp(this.explode)), z = ease(clamp(this.zoom)), T = Math.tan(this.cam.fov * Math.PI / 360);
    // fit the bounding sphere, but let tall slots use their height
    const fit = Math.max(1, (f.wide || .82) / this.cam.aspect), r = f.r * lerp(1, 1.24, e) * lerp(1, f.zoom?.r || 1, z);
    const dist = r / T * fit * 1.0, c = f.zoom ? f.c.map((v, i) => lerp(v, f.zoom.c[i], z)) : f.c, az = f.az + this.yaw + (f.zoom ? (f.zoom.az || 0) * z : 0), el = clamp(f.el + this.pitch + (f.zoom ? (f.zoom.el || 0) * z : 0), -.42, 1.3), cy = c[1] + (f.lift || .16) * e;
    this.cam.position.set(c[0] + Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, c[2] + Math.cos(az) * Math.cos(el) * dist); this.cam.lookAt(c[0], cy, c[2]); this.cam.updateMatrixWorld();
    this.floor.visible = this.blob.visible = el > 0;
  }
  loop(now) {
    this.raf = 0; if (!this.visible || !this.M || this.lost) return;
    const raw = (now - this.last) / 1000, dt = Math.min(raw, .05); this.last = now; clock.value += dt;
    const k = 1 - Math.exp(-dt * 7), step = (a, b) => (Math.abs(b - a) < TINY ? b : lerp(a, b, k));
    this.yaw = step(this.yaw, this.yawT); this.pitch = step(this.pitch, this.pitchT); this.zoom = step(this.zoom, this.zoomT); const pe = this.explode; this.explode = step(this.explode, this.explodeT);
    if (pe !== this.explode || this.dirty) { this.M.setExplode(ease(clamp(this.explode))); this.M.explodeHook?.(this.explode); }
    this.M.tick(dt); this.render();
    // adaptive quality: drop resolution if this device cannot keep up
    if (raw > .03 && raw < .4) this.slow++; else this.slow = Math.max(0, this.slow - .5);
    if (this.slow > 24 && this.dpr > .9) { this.dpr = Math.max(.9, this.dpr * .75); this.slow = 0; this.resize(); }
    const moving = this.M.busy || this.yaw !== this.yawT || this.pitch !== this.pitchT || this.explode !== this.explodeT || this.zoom !== this.zoomT;
    this.dirty = false; if (moving || this.keep) this.raf = requestAnimationFrame(this.loop);
  }
  render() { this.frameCamera(); this.r.render(this.scene, this.cam); this.labels?.update(this); }
  project(id) { const p = this.M.parts[id]; const v = p.anchor.clone().add(p.g.position).project(this.cam); const [x, y, W, H] = this.view; return [(v.x * .5 + .5) * W + x, (-v.y * .5 + .5) * H + y]; }
}
export { materials, THREE };
