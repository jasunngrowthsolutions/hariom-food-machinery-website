import * as K from '../kit.js';
const { THREE, box, cyl, lathe, pipe, tube, bolts, live, sheet, roundRect, hole, caster } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [-.1, 1.02, 0], r: 1.95, az: .45, el: .42 }), H = Math.PI / 2;
  M.part('body', [0, -.1, 0], [1.1, .8, .3], box(2.3, .95, .03, m.steel, [0, .93, .92]), box(2.3, .95, .03, m.steel, [0, .93, -.92]), box(.03, .95, 1.84, m.steel, [1.14, .93, 0]), box(.03, .95, 1.84, m.steel, [-1.14, .93, 0]),
    box(.3, .93, .02, m.steel, [.05, .93, .945]), box(.02, .9, .02, m.dark, [-.105, .93, .944]), box(.02, .9, .02, m.dark, [.205, .93, .944]), box(2.34, .05, 1.9, m.steel, [0, .44, 0]), [[-1.05, .8], [1.05, .8], [-1.05, -.8], [1.05, -.8]].map(([x, z]) => [box(.1, .28, .1, m.steel, [x, .33, z]), caster(x, z, m, .06)]),
    bolts([-1.05, -.25, .35, 1.05].flatMap((x) => [[[x, 1.33, .94], [H, 0, 0]], [[x, .53, .94], [H, 0, 0]]]), m.polished));
  const top = hole(roundRect(2.42, 1.98, .08), 0, 0, .8);
  M.part('pan', [0, .42, 0], [.6, 1.48, .55], sheet(top, .04, m.steel, [0, 1.42, 0], [-H, 0, 0]), lathe([[.8, 1.52], [.83, 1.52], [.83, 1.44], [.8, 1.44], [.76, 1.02], [.6, .98], [0, .97], [0, .99], [.59, 1.0], [.745, 1.04], [.785, 1.44], [.8, 1.52]], m.polished, [0, 0, 0], null, 80, true));
  const oil = live(new THREE.Mesh(new THREE.CircleGeometry(.782, 72).rotateX(-H), m.oil)); oil.position.y = 1.34; oil.receiveShadow = true; M.parts.pan.g.add(oil);
  // frying sev: a drifting raft of strands
  const n = 420, raft = live(new THREE.InstancedMesh(new THREE.TorusGeometry(.085, .0095, 6, 18, 2.6), m.dough, n)); raft.castShadow = true; raft.frustumCulled = false; M.parts.pan.g.add(raft); const d = new THREE.Object3D();
  const setRaft = (t) => { for (let i = 0; i < n; i++) { const r = .12 + Math.sqrt(K.hash(i)) * .56, a = K.hash(i * 3.3) * K.TAU + t * (.5 - r * .25); d.position.set(Math.cos(a) * r, 1.345 + K.hash(i * 7) * .035 + Math.sin(t * 3 + i) * .006, Math.sin(a) * r); d.rotation.set(-H + (K.hash(i * 5) - .5) * .7, K.hash(i * 11) * .5, a + K.hash(i * 2) * 6); d.updateMatrix(); raft.setMatrixAt(i, d.matrix); } raft.instanceMatrix.needsUpdate = true; }; setRaft(0);
  const st = M.part('stirrer', [0, 1.0, 0], [.1, 1.95, 0], box(2.36, .09, .16, m.steel, [0, 1.86, 0]), box(.09, .4, .16, m.steel, [-1.12, 1.66, 0]), box(.09, .4, .16, m.steel, [1.12, 1.66, 0]), box(.26, .16, .22, m.dark, [0, 1.98, 0]), cyl(.1, .34, m.steel, [0, 2.2, 0]), cyl(.105, .04, m.dark, [0, 2.38, 0]));
  const arm = live(new THREE.Group()); st.add(arm); arm.add(cyl(.028, .55, m.polished, [0, 1.6, 0]), box(1.36, .03, .03, m.polished, [0, 1.42, 0]), ...[-.62, -.38, .3, .55].map((x) => box(.02, .14, .09, m.polished, [x, 1.36, 0], [0, .5, 0])));
  M.part('burner', [-.65, 0, 0], [-1.55, .85, .2], box(.34, .36, .42, m.steel, [-1.34, .74, .2]), box(.22, .42, .34, m.red, [-1.6, .82, .2]), cyl(.08, .05, m.dark, [-1.6, .82, .39], [H, 0, 0]), box(.08, .05, .012, m.yellow, [-1.6, .96, .375]));
  M.part('chimney', [-.35, .55, 0], [-1.34, 2.0, -.35], box(.26, 1.3, .26, m.steel, [-1.32, 1.5, -.4]), box(.32, .03, .32, m.steel, [-1.32, 2.2, -.4]), box(.2, .14, .2, m.steel, [-1.22, .92, -.4]));
  M.part('valve', [0, -.12, .55], [-.35, .66, 1.1], ...[-.42, .5].map((x) => [cyl(.045, .22, m.polished, [x, .66, 1.02], [H, 0, 0]), cyl(.065, .05, m.brass, [x, .66, 1.1], [H, 0, 0]), box(.2, .025, .03, m.red, [x + .07, .74, 1.1])]), lathe([[0, 0], [.04, 0], [.04, .1], [0, .1]], m.polished, [-.42, .54, 1.12], null, 20, true));
  void pipe; void tube; M.finish(); let sp = 0, t = 0;
  return Object.assign(M, { run: false, still() {}, action() { this.run = !this.run; }, tick(dt) { sp = K.lerp(sp, this.run ? 1 : 0, Math.min(1, dt * 2)); t += dt * sp; arm.rotation.y = -t * .9; if (sp > .01) setRaft(t); }, get busy() { return this.run || sp > .01; } });
}
