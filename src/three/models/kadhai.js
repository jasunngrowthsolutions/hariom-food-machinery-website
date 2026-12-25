import * as K from '../kit.js';
const { THREE, box, cyl, lathe, tube, live, pipe } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [0, .88, .1], r: 1.72, az: .35, el: .36 }), H = Math.PI / 2;
  // round brick furnace: laid course by course, with a mouth at the front
  const bricks = []; const N = 22; for (let y = 0; y < 7; y++) for (let i = 0; i < N; i++) { const a = (i + (y % 2) * .5) / N * K.TAU; const front = Math.abs(((a - H + Math.PI * 3) % K.TAU) - Math.PI) ; if (front < .5 && y < 4) continue; bricks.push(box(.265, .118, .16, m.brick, [Math.cos(a) * 1.0, .07 + y * .128, Math.sin(a) * 1.0], [0, -a + H, (K.hash(i + y * 31) - .5) * .02], .012)); }
  M.part('bhatti', [0, -.05, 0], [.95, .55, .4], bricks, box(1.0, .06, .3, m.iron, [0, .575, .9]), (() => { const w = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, .84, 48, 1, true, .52, K.TAU - 1.04), m.soot ||= Object.assign(m.rubber.clone(), { name: 'rubber', side: THREE.DoubleSide })); w.position.y = .46; return w; })(), pipe(1.12, .05, .22, m.iron, [0, .965, 0], null, 64));
  const kp = [[0, .5], [.3, .53], [.6, .66], [.85, .9], [.98, 1.16], [1.02, 1.16], [1.02, 1.18], [.97, 1.18], [.83, .92], [.58, .69], [.29, .56], [0, .53]].map(([x, y]) => [x, y + .06]);
  const pan = M.part('kadhai', [0, .5, 0], [.85, 1.24, .4], lathe(kp, m.iron, [0, 0, 0], null, 80, true), [-1, 1].map((s) => tube([[s * .98, 1.2, .16], [s * 1.12, 1.34, .1], [s * 1.12, 1.34, -.1], [s * .98, 1.2, -.16]], .024, m.iron)));
  const oil = live(new THREE.Mesh(new THREE.CircleGeometry(.905, 72).rotateX(-H), m.oil)); oil.position.y = 1.1; oil.receiveShadow = true; pan.add(oil);
  const n = 300, raft = live(new THREE.InstancedMesh(new THREE.TorusGeometry(.075, .012, 6, 16, 2.4), m.dough, n)); raft.castShadow = true; raft.frustumCulled = false; pan.add(raft); const d = new THREE.Object3D();
  const setRaft = (t) => { for (let i = 0; i < n; i++) { const r = Math.sqrt(K.hash(i)) * .7, a = K.hash(i * 3.3) * 6.283 + t * .25 * (1.2 - r); d.position.set(Math.cos(a) * r - .06, 1.11 + K.hash(i * 7) * .04 + Math.sin(t * 4 + i) * .007, Math.sin(a) * r); d.rotation.set(-H + (K.hash(i * 5) - .5) * .8, K.hash(i) * .6, a + i); d.updateMatrix(); raft.setMatrixAt(i, d.matrix); } raft.instanceMatrix.needsUpdate = true; }; setRaft(0);
  const jh = M.part('jhara', [.2, 1.0, 0], [.7, 1.6, .2]), jg = live(new THREE.Group()); jg.position.set(.35, 1.17, .1); jh.add(jg);
  const js = new THREE.Shape(); js.absarc(0, 0, .22, 0, K.TAU); for (let r = .05; r < .2; r += .045) for (let i = 0; i < r * 120; i++) K.hole(js, Math.cos(i / (r * 120) * 6.283) * r, Math.sin(i / (r * 120) * 6.283) * r, .011);
  jg.add(K.sheet(js, .008, m.polished, [0, 0, 0], [-H, 0, 0], .002), tube([[.18, 0, 0], [.34, .16, .02], [1.0, .62, .08]], .016, m.polished), cyl(.026, .3, m.wood, [1.05, .655, .085], [0, 0, -H + .6]));
  M.part('fire', [0, -.05, .55], [0, .3, 1.15], [[-.14, .1, .2], [.12, .1, -.15], [0, .2, .05]].map(([x, y, r]) => { const c = cyl(.075, .95, m.wood, [x, y + .02, .85], [H, 0, r], { seg: 14 }); return c; }));
  const flames = live(new THREE.Group()); [0, .35, .7, 1.05].forEach((r, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.0 - i * .06, .56, 1, 1), m.fire); f.position.set((i - 1.5) * .05, .33, .8 - i * .14); f.rotation.y = (i - 1.5) * .3; flames.add(f); }); M.parts.fire.g.add(flames);
  const glow = new THREE.PointLight(0xff7a1c, 5, 2.6, 1.8); glow.position.set(0, .4, .75); flames.add(glow);
  M.finish(); let sp = 0, t = 0;
  return Object.assign(M, { run: false, still() {}, action() { this.run = !this.run; }, tick(dt) { sp = K.lerp(sp, this.run ? 1 : 0, Math.min(1, dt * 2.5)); t += dt * sp; glow.intensity = 5 + Math.sin(K.clock.value * 17) * .7 + Math.sin(K.clock.value * 29) * .5; jg.position.set(.3 + Math.cos(t * 1.3) * .22 - .1 * sp, 1.17 - Math.sin(t * 1.3) * .04 * sp, .1 + Math.sin(t * 1.3) * .28); jg.rotation.y = Math.sin(t * 1.3) * .2; if (sp > .01) setRaft(t); }, get busy() { return this.run || sp > .01; } });
}
