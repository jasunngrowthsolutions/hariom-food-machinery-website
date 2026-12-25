import * as K from '../kit.js';
const { THREE, box, cyl, lathe, pipe, bolts, live, sheet, tube } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [.05, 1.08, .1], r: 1.78, az: .62, el: .2 }), H = Math.PI / 2;
  const foot = (x, z) => [box(.09, .42, .09, m.steel, [x, .3, z]), cyl(.1, .05, m.rubber, [x, .03, z], null, { top: .05 }), cyl(.03, .1, m.polished, [x, .1, z])];
  M.part('body', [.15, -.05, 0], [.8, 1.1, 0], box(.95, 1.15, .95, m.steel, [.42, 1.08, -.08]), box(1.1, .06, 1.0, m.steel, [.35, .52, -.08]), foot(-.12, .32), foot(.82, .32), foot(-.12, -.48), foot(.82, -.48), sheet(K.roundRect(.12, .2, .02), .03, m.yellow, [.905, 1.3, .1], [0, H, 0]), cyl(.03, .04, m.red, [.95, 1.34, .1], [0, 0, H]), bolts([-.2, .3].flatMap((z) => [[[.9, .7, z], [0, 0, H]], [[.9, 1.55, z], [0, 0, H]]]), m.polished));
  M.part('drum', [-.1, 0, .35], [-.35, 1.65, .5], pipe(.62, .42, .03, m.steel, [-.05, 1.2, .5], [H, 0, 0], 80), pipe(.68, .04, .1, m.polished, [-.05, 1.2, .71], [H, 0, 0], 80), bolts(Array.from({ length: 10 }, (_, i) => [[-.05 + Math.cos(i / 10 * 6.283) * .64, 1.2 + Math.sin(i / 10 * 6.283) * .64, .735], [H, 0, 0]]), m.dark));
  const bl = M.part('blade', [-.1, 0, .8], [-.05, 1.35, .7]), wheel = live(new THREE.Group()); wheel.position.set(-.05, 1.2, .64); bl.add(wheel);
  wheel.add(cyl(.555, .02, m.polished, [0, 0, -.05], [H, 0, 0], { seg: 72 }), cyl(.08, .1, m.dark, [0, 0, 0], [H, 0, 0]), ...[0, 1, 2].map((i) => { const a = i * 2.094; return box(.4, .05, .015, m.dark, [Math.cos(a) * .3, Math.sin(a) * .3, -.028], [.3, 0, a]); }));
  M.part('hopper', [-.2, .12, 1.0], [-.3, 1.15, 1.1], lathe([[.26, 0], [.275, 0], [.36, .4], [.345, .4], [.26, 0]], m.polished, [-.05, 1.12, .73], [H - .35, 0, 0], 56, true), box(.5, .02, .1, m.steel, [-.05, .86, .8], [-.35, 0, 0]));
  const c = new THREE.Shape(); c.moveTo(-.7, 1.2); c.absarc(-.05, 1.2, .7, Math.PI, H, true); c.lineTo(.2, 1.9); c.quadraticCurveTo(.7, 1.75, 1.0, .82); c.lineTo(.68, .72); c.quadraticCurveTo(.55, 1.2, .52, 1.2); c.absarc(-.05, 1.2, .66, 0, Math.PI, false);
  M.part('cover', [.1, .55, 0], [.45, 1.85, .4], sheet(c, .3, m.steel, [0, 0, .28]), tube([[.1, 1.92, .35], [.1, 2.0, .35], [.35, 1.96, .35], [.35, 1.88, .35]], .016, m.polished));
  M.part('tray', [0, 0, .1], [.95, .3, 1.1], box(.9, .02, .7, m.polished, [.62, .05, 1.0]), box(.9, .14, .02, m.polished, [.62, .11, 1.35]), box(.9, .14, .02, m.polished, [.62, .11, .65]), box(.02, .14, .7, m.polished, [.17, .11, 1.0]), box(.02, .14, .7, m.polished, [1.07, .11, 1.0]), box(.36, .02, .5, m.steel, [.72, .62, .55], [.8, 0, 0]));
  const pot = M.part('potato', [-.2, .37, 1.0], [-.05, 1.35, 1.0]), geos = [1, 2, 3].map((s) => K.lump(.1, s, [1.25, .95, 1])), spuds = Array.from({ length: 7 }, (_, i) => { const p = live(new THREE.Mesh(geos[i % 3], m.potato)); p.castShadow = p.receiveShadow = true; pot.add(p); return p; });
  const loose = Array.from({ length: 9 }, (_, i) => { const p = new THREE.Mesh(geos[i % 3], m.potato); p.position.set(-.85 + (i % 4) * .2 + (i > 6 ? .25 : i > 3 ? .1 : 0), .1 + (i > 6 ? .27 : i > 3 ? .14 : 0), .95 + (i > 3 && i < 7 ? .12 : 0) + K.hash(i) * .1); p.rotation.set(i, i * 2, i * 3); p.castShadow = p.receiveShadow = true; return p; });
  M.part('loose', [0, 0, 0], [-.6, .2, 1], loose);
  const cut = new K.Pieces(K.wafer(.09, .007), m.chip, 230, { from: [.72, .5, .8], floor: .07, pile: [.62, 1.0], spread: .27, jitter: .22, height: .24 }); M.root.add(cut.mesh);
  M.finish(); let sp = 0, f = 0;
  const pose = () => spuds.forEach((p, i) => { const t = (f + i / 7) % 1; p.position.set(-.05 + Math.sin(i * 2.4) * .13 * (1 - t * .5), 1.36 - t * .16 + Math.cos(i * 1.7) * .05, 1.12 - t * .5); p.rotation.set(i + f * 7, i * 2, f * 4); }); pose();
  return Object.assign(M, { run: false,
    // the scroll section: one number drives feed, wheel and falling chips
    scrub(p) { this.scrubbed = true; f = p * 3.2; wheel.rotation.z = -p * 46; pose(); spuds.forEach((s) => s.scale.setScalar(p > .93 ? Math.max(0, 1 - (p - .93) / .05) : 1)); loose.forEach((q) => { q.visible = true; }); cut.scrub(K.clamp((p - .08) / .9)); },
    release() { cut.p.forEach((q, i) => { cut.p[i] = cut.rest(i); }); cut.write(); spuds.forEach((q) => q.scale.setScalar(1)); },
    shot(p) { const a = K.ease(K.clamp(p / .35)), b = K.ease(K.clamp((p - .42) / .4)); return { c: [K.lerp(-.05, .5, b), K.lerp(1.28, .55, b) , K.lerp(.6, .75, b)], r: K.lerp(K.lerp(1.75, 1.0, a), 1.05, b), yaw: K.lerp(K.lerp(0, -.5, a), .12, b), pitch: K.lerp(0, .16, b) }; }, still() {}, action() { this.run = !this.run; }, explodeHook(e) { cut.mesh.visible = e < .04; }, tick(dt) { if (this.scrubbed) return; sp = K.lerp(sp, this.run ? 1 : 0, Math.min(1, dt * 2.5)); wheel.rotation.z -= dt * 13 * sp; f += dt * .4 * sp; if (sp > .01) pose(); if (sp > .4) cut.emit(44, dt); cut.tick(dt); }, get busy() { return this.run || sp > .01; } });
}
