import * as K from '../kit.js';
const { THREE, box, cyl, lathe, pipe, tube, bolts, live, caster } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [.02, 1.45, 0], r: 1.98, az: .42, el: .16 }), H = Math.PI / 2, tilt = -.24;
  const arm = (o) => { const g = new THREE.Group(); g.position.set(0, 2.2, 0); g.rotation.z = tilt; o.flat(3).forEach((q) => g.add(q)); return g; };
  M.part('stand', [0, -.1, 0], [.05, 1.1, .05], cyl(.05, 1.75, m.polished, [0, 1.13, 0]), cyl(.09, .1, m.teal, [0, .3, 0]), cyl(.08, .16, m.teal, [0, 1.98, 0]),
    [0, 1, 2, 3].map((i) => { const a = i * H + .7; const x = Math.cos(a) * .82, z = Math.sin(a) * .82; return [box(.84, .07, .08, m.teal, [x / 2, .27, z / 2], [0, -a, 0]), box(.05, .55, .05, m.teal, [x * .42, .46, z * .42], [Math.sin(a) * -.75, 0, Math.cos(a) * .75]), caster(x, z, m)]; }));
  const cover = M.part('cover', [0, .62, 0], [-.6, 2.65, .1]);
  cover.add(arm([box(2.5, .05, .52, m.steel, [0, .36, 0]), box(2.5, .24, .02, m.steel, [0, .24, .255]), box(2.5, .24, .02, m.steel, [0, .24, -.255]), box(.02, .24, .5, m.steel, [-1.24, .24, 0]), box(.02, .24, .5, m.steel, [1.24, .24, 0]),
    box(.72, .15, .006, m.orange, [.02, .24, .268]), tube([[-1.05, .38, 0], [-1.05, .47, 0], [-.85, .47, 0], [-.85, .38, 0]], .015, m.polished), tube([[.85, .38, 0], [.85, .47, 0], [1.05, .47, 0], [1.05, .38, 0]], .015, m.polished),
    bolts([-1.15, -.6, .6, 1.15].map((x) => [[x, .16, .268], [H, 0, 0]]), m.polished)]));
  const drive = M.part('drive', [0, .28, 0], [.35, 2.25, .1]), pul = [];
  { const g = arm([box(2.46, .03, .48, m.steel, [0, .1, 0])]); [-.88, .85].forEach((x, i) => { const p = live(new THREE.Group()); p.position.set(x, .2, 0); p.add(cyl(i ? .1 : .19, .1, m.dark, [0, 0, 0]), cyl(.035, .14, m.polished, [0, 0, 0]), box(i ? .15 : .3, .108, .03, m.steel, [0, 0, 0])); g.add(p); pul.push([p, i ? 1.9 : 1]); });
    g.add(box(1.75, .06, .012, m.rubber, [-.02, .2, .145], [0, .052, 0]), box(1.75, .06, .012, m.rubber, [-.02, .2, -.145], [0, -.052, 0])); drive.add(g); }
  const motor = M.part('motor', [.3, -.22, 0], [1.0, 1.65, .2]);
  motor.add(arm([cyl(.23, .5, m.teal, [.85, -.2, 0]), Array.from({ length: 18 }, (_, i) => box(.02, .44, .05, m.teal, [.85 + Math.cos(i / 18 * 6.283) * .24, -.2, Math.sin(i / 18 * 6.283) * .24], [0, -i / 18 * 6.283 + H, 0])), cyl(.25, .06, m.teal, [.85, .05, 0]), cyl(.22, .07, m.teal, [.85, -.48, 0], null, { top: .24 }), box(.2, .16, .12, m.teal, [.85, -.16, .27]), box(.05, .5, .1, m.teal, [.52, -.18, 0], [0, 0, .12]), box(.1, .04, .02, m.orange, [.85, -.16, .335])]));
  const barrel = M.part('barrel', [-.3, -.18, 0], [-1.12, 1.9, .2]);
  barrel.add(arm([cyl(.12, .1, m.steel, [-.88, .04, 0]), pipe(.2, .4, .015, m.polished, [-.88, -.2, 0], null, 64), pipe(.25, .03, .05, m.steel, [-.88, -.02, 0]), box(.16, .22, .26, m.steel, [-.64, -.18, 0]), box(.34, .02, .3, m.steel, [-.6, -.05, 0])]));
  const head = M.part('die', [-.3, -.5, 0], [-1.05, 1.72, .2]);
  const screw = live(new THREE.Group()); screw.position.set(-.88, -.44, 0);
  screw.add(cyl(.19, .022, m.brass, [0, 0, 0]), [0, 1, 2].map((i) => box(.16, .02, .03, m.steel, [Math.cos(i * 2.094) * .09, -.02, Math.sin(i * 2.094) * .09], [0, -i * 2.094, 0]))[0]);
  head.add(arm([pipe(.24, .06, .05, m.steel, [-.88, -.42, 0]), tube([[-.66, -.42, 0], [-.55, -.42, .06], [-.52, -.38, .1]], .014, m.polished), tube([[-1.1, -.42, 0], [-1.2, -.42, .06], [-1.23, -.38, .1]], .014, m.polished), screw]));
  M.part('tray', [0, 0, 0], [-1.3, .9, .2], lathe([[0, 0], [.4, 0], [.5, .2], [.52, .2], [.52, .215], [.49, .215], [.39, .015], [0, .015]], m.polished, [-.98, .72, 0], null, 64, true), box(.62, .03, .62, m.steel, [-.98, .7, 0]), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => box(.04, .7, .04, m.steel, [-.98 + a * .28, .35, b * .28])));
  const bits = new K.Pieces(new THREE.CapsuleGeometry(.018, .13, 1, 5), m.dough, 300, { from: [-.96, 1.68, 0], vel: [0, 0, 0], floor: .75, pile: [-.98, 0], spread: .4, jitter: .22, height: .22 }); M.root.add(bits.mesh); bits.shape([1, 1, 1]);
  M.finish(); let sp = 0;
  return Object.assign(M, { run: false, still() {}, explodeHook(e) { bits.mesh.visible = e < .04; }, action() { this.run = !this.run; },
    tick(dt) { sp = K.lerp(sp, this.run ? 1 : 0, Math.min(1, dt * 2.5)); pul.forEach(([p, r]) => { p.rotation.y -= dt * 5 * r * sp; }); screw.rotation.y -= dt * 5 * sp; if (sp > .4) bits.emit(60 * sp, dt); bits.tick(dt); }, get busy() { return this.run || sp > .01; } });
}
