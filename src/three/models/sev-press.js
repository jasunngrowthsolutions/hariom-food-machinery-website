import * as K from '../kit.js';
import { DIES } from '../dies.js';
const { THREE, box, cyl, lathe, vessel, pipe, tube, spring, bolts, sheet, live, TAU } = K;
export default function () {
  const m = K.materials(), M = K.machine({ c: [0, 1.62, 0], r: 1.98, az: .5, el: .13, zoom: { c: [0, .66, 0], r: .42, az: -.2, el: -.04 } }), H = Math.PI / 2;
  // frame: square tube uprights on a welded rectangular foot
  M.part('frame', [0, 0, 0], [-.74, 2.5, 0],
    box(1.62, .12, .12, m.steel, [0, .08, .52]), box(1.62, .12, .12, m.steel, [0, .08, -.52]), box(.12, .12, 1.04, m.steel, [-.75, .08, 0]), box(.12, .12, 1.04, m.steel, [.75, .08, 0]),
    box(.12, 3.12, .16, m.steel, [-.7, 1.66, 0]), box(.12, 3.12, .16, m.steel, [.7, 1.66, 0]), box(1.62, .14, .2, m.steel, [0, 3.24, 0]),
    box(.26, .012, .26, m.steel, [-.7, .15, 0]), box(.26, .012, .26, m.steel, [.7, .15, 0]),
    [[-.75, .52], [.75, .52], [-.75, -.52], [.75, -.52]].map(([x, z]) => box(.15, .05, .15, m.rubber, [x, .02, z])),
    bolts([-.7, .7].flatMap((x) => [[[x, 3.24, .108], [H, 0, 0]], [[x, 1.42, .09], [H, 0, 0]], [[x, 1.3, .09], [H, 0, 0]]]), m.polished));
  // jack rides on the moving plate and pushes against the top beam
  const jack = M.part('jack', [0, .5, 0], [.17, 2.7, .1]);
  const slide = live(new THREE.Group()); jack.add(slide);
  const lever = live(new THREE.Group()); lever.position.set(.24, 2.5, .06);
  slide.add(lathe([[0, 2.2], [.2, 2.2], [.2, 2.25], [.165, 2.27], [.165, 2.78], [.15, 2.8], [.15, 2.86], [.09, 2.88], [0, 2.88]], m.red, [0, 0, 0], null, 48, true),
    box(.44, .06, .34, m.red, [.05, 2.18, 0]), cyl(.05, .3, m.red, [.24, 2.34, .06]), cyl(.03, .12, m.polished, [.24, 2.53, .06]), lever,
    pipe(.169, .3, .006, m.yellow, [0, 2.52, 0]), pipe(.1715, .022, .004, m.dark, [0, 2.63, 0]), pipe(.1715, .022, .004, m.dark, [0, 2.41, 0]),
    box(1.2, .045, .3, m.dark, [0, 2.12, 0]), ...bolts([[-.5, 0], [.5, 0], [-.3, .1], [.3, .1]].map(([x, z]) => [[x, 2.155, z]]), m.polished));
  lever.add(cyl(.028, 1.0, m.polished, [.42, .12, .1], [0, -.25, -H + .24]), cyl(.036, .24, m.rubber, [.79, .21, .195], [0, -.25, -H + .24]), box(.12, .07, .06, m.red, [0, 0, 0]));
  const piston = live(cyl(.075, 1, m.polished, [0, 3, 0])); jack.add(piston);
  // ram: rod and pressing disc follow the plate down
  const ram = M.part('ram', [0, .22, 0], [.04, 1.8, .04]); const rod = live(new THREE.Group()); ram.add(rod);
  rod.add(cyl(.045, .62, m.polished, [0, 1.79, 0]), cyl(.095, .05, m.polished, [0, 2.07, 0]), cyl(.245, .07, m.nylon, [0, 1.46, 0]), cyl(.12, .04, m.polished, [0, 1.51, 0]));
  const springs = M.part('springs', [0, .5, 0], [-.5, 2.7, 0]); const sp = [-.48, .48].map((x) => { const s = live(spring(.045, 1, 20, .011, m.steel, [x, 2.14, 0])); springs.add(s); springs.add(cyl(.016, 1.06, m.polished, [x, 2.66, 0])); return s; });
  // cylinder on its cross bracket
  M.part('cylinder', [0, -.12, 0], [.28, 1.2, .1], pipe(.27, .56, .018, m.polished, [0, 1.16, 0], null, 72), pipe(.33, .035, .075, m.steel, [0, 1.42, 0], null, 72),
    box(.36, .26, .02, m.steel, [-.47, 1.32, .09]), box(.36, .26, .02, m.steel, [.47, 1.32, .09]), box(.42, .035, .3, m.steel, [-.45, 1.4, 0]), box(.42, .035, .3, m.steel, [.45, 1.4, 0]),
    tube([[-.4, 1.42, .16], [-.52, 1.46, .32], [-.7, 1.46, .32]], .018, m.polished), tube([[.4, 1.42, .16], [.52, 1.46, .32], [.7, 1.46, .32]], .018, m.polished));
  const load = live(cyl(.248, 1, m.dough, [0, 1.1, 0])); M.parts.cylinder.g.add(load);
  // die: a real perforated plate, rebuilt for every variety
  const die = M.part('die', [0, -.34, 0], [.2, .87, .15], pipe(.295, .07, .05, m.steel, [0, .885, 0], null, 64), [0, 1, 2, 3].map((i) => cyl(.02, .1, m.polished, [Math.cos(i * H + .78) * .315, .89, Math.sin(i * H + .78) * .315], null, { seg: 6 })));
  let plate;
  const strands = new K.Strands(m.dough, { drop: .7, coil: .3, max: 5.2 }); strands.group.position.y = .845; M.root.add(strands.group);
  M.part('tray', [0, 0, 0], [.5, .16, .3], live(lathe([[0, .12], [.46, .12], [.6, .2], [.61, .2], [.61, .212], [.6, .212], [.45, .135], [0, .135]], m.polished, [0, 0, 0], null, 64, true)));
  let pos = 0, target = 0, tPump = 0, lv = 0, refill = false, exploded = 0, rest = 0, queued = false, swap = 0;
  const apply = () => {
    const y = -pos * .4; slide.position.y = y; rod.position.y = y; const b = 2.88 + y, L = 3.18 - b; piston.scale.y = L; piston.position.y = b + L / 2;
    sp.forEach((s) => { s.position.y = 2.14 + y; s.scale.y = 3.16 - 2.14 - y; });
    const top = 1.425 + y, h = Math.max(.02, top - .9); load.scale.y = h; load.position.y = .9 + h / 2;
    lever.rotation.z = -Math.sin(lv * lv * Math.PI) * .62;
    if (plate) { const k = swap * swap; plate.position.y = .87 - Math.sin(k * Math.PI) * .16; plate.rotation.z = k * 3.2; }
  };
  const setMode = (name) => {
    const d = DIES[name]; if (!d) return; if (plate) { die.remove(plate); plate.geometry.dispose(); }
    const s = new THREE.Shape(); s.absarc(0, 0, .25, 0, TAU);
    d.holes.forEach(([x, z], i) => { const h = new THREE.Path(), n = d.star ? 20 : d.flat ? 14 : d.holes.length > 90 ? 8 : 12; for (let k = n; k >= 0; k--) { const a = k / n * TAU, q = d.r * (1 + (d.star || 0) * Math.cos(5 * a)); const X = x + Math.cos(a) * q * (d.flat ? 1 / d.flat * .62 : 1), Y = z + Math.sin(a) * q * (d.flat ? .62 : 1); k === n ? h.moveTo(X, Y) : h.lineTo(X, Y); } s.holes.push(h); void i; });
    plate = live(sheet(s, .02, m.brass, [0, .87, 0], [H, 0, 0], 0)); die.add(plate); strands.setDie(d);
  };
  setMode('Ratlami Sev'); M.finish(); apply();
  return Object.assign(M, {
    strands, run: false, hold: false,
    setMode(name) { setMode(name); swap = 1; },
    // one stroke: the lever and the sev move on the very next frame
    action() { if (refill) { queued = true; return; } target = Math.min(1, target + .17); tPump = 1; rest = .5; },
    still() { strands.settle(.55); pos = target = .35; tPump = lv = swap = 0; refill = queued = false; apply(); },
    explodeHook(e) { exploded = e; strands.group.visible = e < .04; },
    tick(dt) {
      if (exploded > .04) return;
      if (swap > 0) swap = Math.max(0, swap - dt * 2.2);
      if (tPump > 0) { tPump = Math.max(0, tPump - dt * 2.3); lv = tPump; }
      else if (!refill) { if (this.hold) this.action(); else if (this.run && (rest -= dt) <= 0) this.action(); }
      if (refill) { pos -= dt * 2.4; if (pos <= 0) { pos = target = 0; refill = false; if (queued || this.hold) { queued = false; this.action(); } } } else {
        const before = pos; pos = target - (target - pos) * Math.exp(-dt * 7); if (target - pos < .0008) pos = target; strands.push((pos - before) * 5.3); if (pos >= .985) refill = true;
      }
      strands.tick(dt); apply();
    },
    get casts() { return pos; },
    get busy() { return this.run || this.hold || refill || tPump > 0 || swap > 0 || pos !== target || strands.falling > 0; },
  });
}
