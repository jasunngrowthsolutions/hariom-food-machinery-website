// Shared modelling kit: materials, primitives and the two product simulations
// (extruded strands and cut pieces). All geometry is original and procedural.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export { THREE };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- materials ---------- */
function brushed() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = 110 + hash(i) * 70 | 0;
    x.fillStyle = `rgba(${v},${v},${v},.35)`;
    x.fillRect(hash(i + .3) * 256 - 60, hash(i + .7) * 256, 50 + hash(i + .1) * 180, 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
let cache;
export function materials() {
  if (cache) return cache;
  const map = brushed();
  const std = (name, o) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; return m; };
  cache = {
    steel: std('steel', { color: 0xd3d8db, metalness: 1, roughness: .55, roughnessMap: map }),
    polished: std('polished', { color: 0xe4e8ea, metalness: 1, roughness: .12 }),
    dark: std('dark', { color: 0x2a2f36, metalness: .6, roughness: .45 }),
    rubber: std('rubber', { color: 0x191b1e, metalness: 0, roughness: .8 }),
    red: std('red', { color: 0xc4271b, metalness: .1, roughness: .32 }),
    orange: std('orange', { color: 0xb44a12, metalness: .1, roughness: .4 }),
    teal: std('teal', { color: 0x149a9c, metalness: .15, roughness: .36 }),
    brass: std('brass', { color: 0xc79a3c, metalness: 1, roughness: .28 }),
    nylon: std('nylon', { color: 0xf1f1ec, metalness: 0, roughness: .5 }),
    yellow: std('yellow', { color: 0xf2b21b, metalness: 0, roughness: .45 }),
    dough: std('dough', { color: 0xe9b949, metalness: 0, roughness: .78 }),
    potato: std('potato', { color: 0xb98b4e, metalness: 0, roughness: .85 }),
    chip: std('chip', { color: 0xf0cd66, metalness: 0, roughness: .6, side: THREE.DoubleSide }),
    banana: std('banana', { color: 0x7fa03a, metalness: 0, roughness: .55 }),
    slice: std('slice', { color: 0xf3e6b4, metalness: 0, roughness: .6 }),
    papad: std('papad', { color: 0xf0dca4, metalness: 0, roughness: .8, side: THREE.DoubleSide }),
    brick: std('brick', { color: 0x9c4a2f, metalness: 0, roughness: .95 }),
    iron: std('iron', { color: 0x33363a, metalness: .85, roughness: .5 }),
    wood: std('wood', { color: 0x7a4a26, metalness: 0, roughness: .9 }),
    oil: oilMaterial(),
    fire: fireMaterial(),
  };
  return cache;
}

/* ---------- custom shaders ---------- */
export const clock = { value: 0 };
export const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

// Hot oil: animated ripples tilt the normal, rising bubbles break the surface.
function oilMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xd98a12, metalness: .25, roughness: .08 });
  m.name = 'oil';
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = clock;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform float uT;varying vec3 vW;${NOISE}
float surf(vec2 p){float w=vn(vec3(p*5.,uT*.9))*.6+vn(vec3(p*13.,uT*1.7))*.3;
vec2 g=p*16.,c=floor(g),f=fract(g)-.5;float r=h3(vec3(c,3.)),ph=fract(uT*(.5+r)+r*7.);
return w+smoothstep(.42*ph,.3*ph,length(f+(r-.5)*.4))*step(.45,r)*(1.-ph)*.9;}`)
      .replace('#include <normal_fragment_maps>', `
float e=.006,s0=surf(vW.xz);vec3 up=normalize((viewMatrix*vec4(-(surf(vW.xz+vec2(e,0))-s0)*.05/e*.12,1.,-(surf(vW.xz+vec2(0,e))-s0)*.05/e*.12,0.)).xyz);
normal=up;diffuseColor.rgb*=.75+.5*s0;`);
  };
  return m;
}
// Wood fire: additive billboard-like shells, noise scrolls upward.
function fireMaterial() {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: clock },
    vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT;varying vec2 vU;varying vec3 vP;${NOISE}
void main(){float n=vn(vec3(vP.x*7.,vP.y*5.-uT*3.2,uT*.8+vP.z*6.))*.65+vn(vec3(vP.x*15.,vP.y*11.-uT*5.,uT))*.35;
float f=smoothstep(.0,.55,n*1.25-vU.y*.95+.05);vec3 c=mix(vec3(.75,.05,.0),vec3(1.,.5,.05),smoothstep(.35,1.,f));
gl_FragColor=vec4(c*(.9+.5*f),f*smoothstep(1.,.7,abs(vU.x*2.-1.)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  m.name = 'fire'; return m;
}

/* ---------- primitives ---------- */
const place = (mesh, p = [0, 0, 0], r) => { mesh.position.set(...p); if (r) mesh.rotation.set(...r); mesh.castShadow = mesh.receiveShadow = true; return mesh; };
export const box = (w, h, d, m, p, r, bev = .014) => place(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(bev, w / 2.1, h / 2.1, d / 2.1)), m), p, r);
export const cyl = (r, h, m, p, rot, o = {}) => {
  const b = Math.min(o.bevel ?? .012, h / 3, r / 3), t = o.top ?? r;
  if (o.open) return place(new THREE.Mesh(new THREE.CylinderGeometry(t, r, h, o.seg || 48, 1, true), m), p, rot);
  return lathe([[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [t, h / 2 - b], [t - b, h / 2], [0, h / 2]], m, p, rot, o.seg || 48, true);
};
// Lathe with hard edges: every profile segment owns its vertices, so bevels stay crisp.
export const lathe = (pts, m, p, rot, seg = 56, hard = false) => {
  let g;
  if (hard) {
    g = mergeGeometries(pts.slice(1).map((q, i) => new THREE.LatheGeometry([new THREE.Vector2(...pts[i]), new THREE.Vector2(...q)], seg)));
  } else g = new THREE.LatheGeometry(pts.map((q) => new THREE.Vector2(...q)), seg);
  return place(new THREE.Mesh(g, m), p, rot);
};
// A vessel with wall thickness, open at the top.
export const vessel = (r, h, wall, m, p, rot, o = {}) => lathe([[0, 0], [r, 0], [r, h], [r + (o.lip || 0), h], [r + (o.lip || 0), h + .02], [r - wall, h + .02], [r - wall, wall], [0, wall]], m, p, rot, 64, true);
export const pipe = (r, h, wall, m, p, rot, seg = 48) => lathe([[r - wall, -h / 2], [r, -h / 2], [r, h / 2], [r - wall, h / 2], [r - wall, -h / 2]], m, p, rot, seg, true);
export const tube = (pts, r, m, closed = false, seg = 64) => place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'catmullrom', .15), seg, r, 12, closed), m));
export const spring = (r, h, turns, wire, m, p) => {
  const pts = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r, i / (turns * 14) * h, Math.sin(a) * r)); }
  return place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 18, wire, 7), m), p);
};
export const sheet = (shape, depth, m, p, rot, bevel = .006) => place(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 40 }), m), p, rot);
export const bolts = (list, m, r = .022, h = .02) => list.map(([p, rot]) => cyl(r, h, m, p, rot, { seg: 6, bevel: .004 }));
export const caster = (x, z, m, y = .1) => [cyl(.075, .05, m.rubber, [x, .075, z], [0, 0, Math.PI / 2], { seg: 24 }), box(.07, .06, .09, m.polished, [x, .155, z]), cyl(.02, y, m.polished, [x, .16 + y / 2, z], null, { seg: 12 })];
export const roundRect = (w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
};
export const hole = (shape, x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, TAU, true); shape.holes.push(h); return shape; };

// Collapse a part's static meshes to one draw call per material.
export function bake(group) {
  const by = new Map(), rest = [];
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert();
  group.traverse((o) => { if (o.isMesh && !o.userData.live && !o.isInstancedMesh) { let q = o, live = false; while (q && q !== group) { if (q.userData.live) live = true; q = q.parent; } if (!live) rest.push(o); } });
  rest.forEach((o) => {
    let g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (g.index) g = g.toNonIndexed();
    Object.keys(g.attributes).forEach((a) => { if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); });
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); o.removeFromParent(); o.geometry.dispose();
  });
  by.forEach((gs, m) => { const mesh = new THREE.Mesh(mergeGeometries(gs), m); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); });
  return group;
}

/* ---------- machine scaffold ---------- */
export function machine(frame) {
  const root = new THREE.Group(), parts = {};
  return {
    root, parts, frame,
    part(id, explode, anchor, ...objs) {
      const g = new THREE.Group(); g.name = id; objs.flat(3).forEach((o) => o && g.add(o)); root.add(g);
      parts[id] = { g, explode, anchor: new THREE.Vector3(...anchor) }; return g;
    },
    finish(extra) { Object.values(parts).forEach((p) => bake(p.g)); return Object.assign(this, extra); },
    setExplode(e) { Object.values(parts).forEach((p) => p.g.position.set(...p.explode.map((v) => v * e))); },
  };
}
export const live = (o) => { o.userData.live = true; return o; };

/* ---------- simulation 1: extruded strands ----------
   Each strand hangs from a die hole, sways, then coils where it lands.
   The whole motion is computed in the vertex shader from one number: extruded length. */
const PATH = `
uniform float uA,uB,uDrop,uR,uT,uCoil,uLift;
attribute vec3 aHole;varying vec3 vL;varying float vD;
vec3 path(float d){float s=aHole.z;vec2 o=aHole.xy;float hang=min(d,uDrop);
vec3 p=vec3(o.x*(1.+hang*.12),-hang,o.y*(1.+hang*.12));
p.xz+=vec2(sin(hang*4.+s*40.+uT*1.6),cos(hang*3.4+s*57.+uT*1.3))*.02*hang/uDrop;
float e=max(d-uDrop,0.);float rc=uCoil*(.3+.7*fract(s*17.3)),a=s*62.8;
p.xz+=rc*(vec2(cos(a+e/rc),sin(a+e/rc))-vec2(cos(a),sin(a)))*(1.-.25*fract(s*7.7));
p.y+=uLift*smoothstep(0.,.05,e)+uR+e*.026*(1.+fract(s*5.1))*smoothstep(0.,.4,e);return p;}`;
export class Strands {
  constructor(mat, { drop, coil = .16, max = 5 }) {
    this.o = { drop, coil, max }; this.group = live(new THREE.Group());
    this.u = [0, 1].map(() => ({ uA: { value: 0 }, uB: { value: 0 }, uDrop: { value: drop }, uR: { value: .012 }, uT: clock, uCoil: { value: coil }, uLift: { value: 0 } }));
    this.mats = this.u.map((u) => {
      const m = mat.clone(); m.name = 'dough'; m.customProgramCacheKey = () => 'strand';
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + PATH)
          .replace('#include <beginnormal_vertex>', `float d=mix(uA,uB,position.z);vec3 c=path(d),T=normalize(path(d+.012)-path(d-.012)+vec3(0,1e-5,0));
vec3 X=normalize(cross(T,vec3(.31,.02,.95))),Y=cross(T,X);vec3 objectNormal=normalize(X*normal.x+Y*normal.y);`)
          .replace('#include <begin_vertex>', `float tip=smoothstep(0.,.02,uB-d)*step(uA,d);vL=vec3(position.xy*40.,d*30.+aHole.z*90.);vD=d-uDrop;
vec3 transformed=c+(X*position.x+Y*position.y)*uR*tip;`);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;varying float vD;' + NOISE)
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat n=vn(vL*.7);diffuseColor.rgb*=.8+.36*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.1,.03),step(.93,vn(vL*1.9+5.))*.55);');
      };
      return m;
    });
    this.len = 0; this.falling = 0; this.full = false;
  }
  setDie({ holes, r, flat = 1, star = 0 }) {
    const P = star ? 15 : flat < 1 ? 14 : 8, S = holes.length > 90 ? 64 : 96, pos = [], nor = [], idx = [];
    for (let j = 0; j <= S; j++) for (let i = 0; i < P; i++) {
      const a = i / P * TAU, k = 1 + star * Math.cos(5 * a), sx = flat < 1 ? 1 / flat * .62 : 1, sy = flat < 1 ? .62 : 1;
      pos.push(Math.cos(a) * k * sx, Math.sin(a) * k * sy, Math.pow(j / S, .8)); nor.push(Math.cos(a) / sx, Math.sin(a) / sy, 0);
      if (j < S) { const q = (i + 1) % P; idx.push(j * P + i, j * P + q, (j + 1) * P + i, j * P + q, (j + 1) * P + q, (j + 1) * P + i); }
    }
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(idx);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('aHole', new THREE.InstancedBufferAttribute(new Float32Array(holes.flatMap(([x, z], i) => [x, z, hash(i + 1)])), 3));
    g.instanceCount = holes.length;
    this.group.clear(); this.geo?.dispose(); this.geo = g;
    this.mesh = this.mats.map((m, i) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; q.visible = i === 0; this.group.add(q); return q; });
    this.u.forEach((u) => { u.uR.value = r; }); this.reset();
  }
  reset() { this.len = 0; this.falling = 0; this.full = false; this.u.forEach((u) => { u.uA.value = u.uB.value = u.uLift.value = 0; }); if (this.mesh) this.mesh[1].visible = false; }
  // jump to a settled heap with strands still running (used for stills)
  settle(len = 2) { this.full = true; const [a, b] = this.u, { drop, max } = this.o; b.uA.value = drop; b.uB.value = drop + max; b.uLift.value = 0; this.mesh[1].visible = true; a.uLift.value = .06; this.len = len; a.uA.value = 0; a.uB.value = len; }
  push(d) { if (!this.falling) this.len += d; }
  get done() { return this.len >= this.o.max; }
  tick(dt) {
    const [a, b] = this.u, { drop, max } = this.o;
    if (this.done && !this.falling) this.falling = 1e-4;
    if (this.falling) {
      this.falling += dt; const f = 4.5 * this.falling * this.falling; a.uA.value = Math.min(f, drop); a.uB.value = this.len + Math.min(f, drop);
      if (f >= drop) { b.uA.value = drop; b.uB.value = this.len + drop; b.uLift.value = a.uLift.value; this.mesh[1].visible = true; this.falling = 0; this.len = 0; a.uA.value = a.uB.value = 0; a.uLift.value = .06; this.full = true; }
    } else a.uB.value = this.len;
  }
}

/* ---------- simulation 2: cut pieces ----------
   Pieces leave an outlet, fall, and come to rest on a pile; the oldest is reused. */
export class Pieces {
  constructor(geo, mat, n, { from, vel = [0, 0, 0], floor, pile = [0, 0], spread = .3, jitter = .04, height = .22, size = 1 }) {
    this.o = { from, vel, floor, pile, spread, jitter, height, size }; this.n = n; this.i = 0; this.acc = 0;
    this.mesh = live(new THREE.InstancedMesh(geo, mat, n)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.p = Array.from({ length: n }, (_, i) => this.rest(i)); this.scale = [1, 1, 1]; this.d = new THREE.Object3D(); this.write();
  }
  rest(i) {
    const { floor, pile, spread, height } = this.o, r = Math.sqrt(hash(i * 3.1)) * spread, a = hash(i * 5.7) * TAU;
    return { x: pile[0] + Math.cos(a) * r, z: pile[1] + Math.sin(a) * r, y: floor + .012 + height * (1 - r / spread) * Math.pow(hash(i * 9.3), .8), rx: (hash(i) - .5) * 1.1, ry: hash(i * 2.3) * TAU, rz: (hash(i * 7) - .5) * 1.1, t: 1, i };
  }
  shape(s) { this.scale = s; this.p.forEach((p) => { p.t = 1; }); this.write(); }
  emit(rate, dt) {
    this.acc += rate * dt;
    while (this.acc > 1) {
      this.acc--; const i = this.i++ % this.n, { from, jitter } = this.o, home = this.rest(i + Math.floor(this.i / this.n) * .37);
      this.p[i] = { ...home, home, t: 0, sx: from[0] + (Math.random() - .5) * jitter, sy: from[1] + (Math.random() - .5) * jitter * .4, sz: from[2] + (Math.random() - .5) * jitter * 2 };
    }
  }
  // scroll-driven: piece i leaves the outlet at i/n of the way through, fully reversible
  scrub(t, span = .1) {
    const { from, jitter } = this.o; this.p = this.p.map((_, i) => { const home = this.rest(i), s = i / this.n * (1 - span), k = clamp((t - s) / span);
      return { ...home, home, t: k, gone: k <= 0, sx: from[0] + (hash(i * 4.1) - .5) * jitter, sy: from[1], sz: from[2] + (hash(i * 6.7) - .5) * jitter * 2 }; }); this.write();
  }
  tick(dt) { let moved = false; this.p.forEach((p) => { if (p.t < 1) { p.t = Math.min(1, p.t + dt * 1.9); moved = true; } }); if (moved) this.write(); }
  write() {
    const d = this.d, s = this.o.size;
    this.p.forEach((p, i) => {
      if (p.t < 1) { const h = p.home, t = p.t; d.position.set(lerp(p.sx, h.x, t), lerp(p.sy, h.y, t * t) + Math.sin(t * Math.PI) * .06, lerp(p.sz, h.z, t)); d.rotation.set(h.rx + (1 - t) * 6, h.ry, h.rz + (1 - t) * 4); } else { d.position.set(p.x, p.y, p.z); d.rotation.set(p.rx, p.ry, p.rz); }
      { const v = p.gone ? 0 : s; d.scale.set(this.scale[0] * v, this.scale[1] * v, this.scale[2] * v); } d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
export const lump = (r, seed = 1, sq = [1, 1, 1]) => {
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1 + .09 * Math.sin(n.x * 3.1 + seed * 5) + .07 * Math.sin(n.y * 4.3 + seed) + .05 * Math.cos(n.z * 5.1 + seed * 2); p.setXYZ(i, v.x * k * sq[0], v.y * k * sq[1], v.z * k * sq[2]); }
  g.computeVertexNormals(); // icosahedron is non-indexed: smooth by direction
  const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.set(p.getX(i) / sq[0] ** 2, p.getY(i) / sq[1] ** 2, p.getZ(i) / sq[2] ** 2).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
  return g;
};
export const wafer = (r, t) => { // a thin disc with a slight curl
  const g = new THREE.CylinderGeometry(r, r, t, 22, 1), p = g.attributes.position;
  const s = new THREE.CircleGeometry(r, 22, 0, TAU).toNonIndexed(); s.rotateX(-Math.PI / 2); g.dispose(); void p;
  const a = new THREE.CylinderGeometry(r, r, t, 22, 2), q = a.attributes.position;
  for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) + (q.getX(i) ** 2 - q.getZ(i) ** 2) * .55);
  a.computeVertexNormals(); return a;
};
