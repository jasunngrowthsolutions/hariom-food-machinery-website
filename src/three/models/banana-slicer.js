import * as K from '../kit.js';
const { THREE, box, cyl, lathe, pipe, tube, bolts, live, sheet, roundRect, hole, caster } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [.05, 1.12, .2], r: 1.72, az: .55, el: .26 }), H = Math.PI / 2;
  M.part('body', [0, -.05, 0], [.66, 1.0, -.2], box(.03, 1.2, 1.1, m.steel, [-.6, .86, 0]), box(.03, 1.2, 1.1, m.steel, [.6, .86, 0]), box(1.2, 1.2, .03, m.steel, [0, .86, -.55]), box(1.2, .2, .03, m.steel, [0, .36, .55]), box(1.23, .04, 1.13, m.steel, [0, .26, 0]),
    [[-.5, .45], [.5, .45], [-.5, -.45], [.5, -.45]].map(([x, z]) => caster(x, z, m, .04)), sheet(roundRect(.1, .1, .02), .05, m.yellow, [.62, 1.3, .3], [0, H, 0]), cyl(.03, .03, m.red, [.69, 1.3, .3], [0, 0, H]));
  M.part('door', [0, 0, .6], [-.4, 1.1, .6], box(1.14, .58, .025, m.steel, [0, 1.14, .56]), tube([[-.12, 1.3, .57], [-.12, 1.3, .64], [.12, 1.3, .64], [.12, 1.3, .57]], .014, m.polished), bolts([[-.5, .92], [.5, .92], [-.5, 1.36], [.5, 1.36]].map(([x, y]) => [[x, y, .575], [H, 0, 0]]), m.polished), box(.2, .1, .006, m.orange, [.36, 1.32, .575]));
  let top = roundRect(1.28, 1.18, .04); const T = [[-.34, .22, 0], [.02, -.24, 0], [.1, .22, 0], [.4, -.05, .5]]; T.forEach(([x, z]) => { top = hole(top, x, -z, .095); });
  M.part('table', [0, .32, 0], [.5, 1.5, .45], sheet(top, .025, m.steel, [0, 1.47, 0], [-H, 0, 0]));
  M.part('tubes', [0, .72, 0], [-.34, 1.85, .22], T.map(([x, z, r]) => [pipe(.105, .44, .008, m.polished, [x + r * .2, 1.7, z], [0, 0, -r], 40), pipe(.125, .02, .03, m.steel, [x, 1.51, z])]), box(.05, .34, .05, m.dark, [.52, 1.66, -.42]), box(.11, .18, .08, m.nylon, [.52, 1.88, -.42]), cyl(.025, .02, m.red, [.52, 1.91, -.375], [H, 0, 0]));
  const disc = M.part('blade', [0, .08, 0], [-.3, 1.4, .3]), wheel = live(new THREE.Group()); wheel.position.y = 1.38; disc.add(wheel);
  wheel.add(cyl(.5, .03, m.polished, [0, 0, 0], null, { seg: 72 }), cyl(.06, .12, m.dark, [0, 0, 0]), ...[0, 1].map((i) => box(.36, .012, .07, m.dark, [Math.cos(i * Math.PI) * .27, .022, Math.sin(i * Math.PI) * .27], [.12, -i * Math.PI, 0])));
  M.part('motor', [0, -.12, 0], [.2, .8, .1], cyl(.19, .42, m.teal, [0, .72, -.1]), cyl(.205, .04, m.teal, [0, .94, -.1]), cyl(.03, .4, m.polished, [0, 1.15, 0]), box(.5, .03, .4, m.steel, [0, .5, -.1]));
  M.part('tray', [0, 0, 0], [.4, .3, 1.2], sheet((() => { const s = new THREE.Shape(); s.moveTo(-.45, 0); s.lineTo(.45, 0); s.lineTo(.45, .02); s.lineTo(-.45, .02); return s; })(), .5, m.steel, [0, .62, .5], [.75, 0, 0], .003), box(1.1, .02, .8, m.polished, [0, .05, 1.2]), box(1.1, .13, .02, m.polished, [0, .1, 1.6]), box(1.1, .13, .02, m.polished, [0, .1, .8]), box(.02, .13, .8, m.polished, [-.55, .1, 1.2]), box(.02, .13, .8, m.polished, [.55, .1, 1.2]));
  // raw green bananas feeding down the tubes
  const bg = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -.3, 0), new THREE.Vector3(.05, 0, 0), new THREE.Vector3(0, .3, 0)), 20, .062, 12), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const k = Math.pow(1 - Math.pow(Math.abs(bp.getY(i)) / .315, 4), .5) || .1; bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); } bg.computeVertexNormals();
  const fruit = M.part('fruit', [0, 1.05, 0], [.1, 2.1, .22]), bananas = T.map(([x, z, r]) => { const g = live(new THREE.Group()); g.position.set(x + r * .3, 1.92, z); g.rotation.z = -r; const b = new THREE.Mesh(bg, m.banana); b.castShadow = true; g.add(b); fruit.add(g); return b; });
  const cut = new K.Pieces(K.wafer(.058, .009), m.slice, 260, { from: [0, .64, .78], floor: .07, pile: [0, 1.2], spread: .34, jitter: .3, height: .24 }); M.root.add(cut.mesh);
  const modes = { 'Round': [1, 1, 1], 'Oval': [1.75, 1, .95], 'Long Patta Shape': [4.2, 1, .85] };
  void lathe; M.finish(); let sp = 0, f = 0, mode = 'Round'; const use = { 'Round': [0, 1, 2], 'Oval': [3], 'Long Patta Shape': [2] };
  const pose = () => bananas.forEach((b, i) => { b.visible = use[mode].includes(i); b.position.y = -((f + i * .27) % 1) * .42 + .08; });
  pose();
  return Object.assign(M, { run: false, setMode(n) { if (modes[n]) { mode = n; cut.shape(modes[n]); pose(); } }, still() {}, action() { this.run = !this.run; }, explodeHook(e) { cut.mesh.visible = e < .04; },
    tick(dt) { sp = K.lerp(sp, this.run ? 1 : 0, Math.min(1, dt * 2.5)); wheel.rotation.y -= dt * 14 * sp; f += dt * .5 * sp; if (sp > .01) pose(); if (sp > .4) cut.emit(mode === 'Long Patta Shape' ? 24 : 48, dt); cut.tick(dt); }, get busy() { return this.run || sp > .01; } });
}
