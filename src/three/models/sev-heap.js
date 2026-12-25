import * as K from '../kit.js';
export default function () {
  const { THREE } = K, m = K.materials(), M = K.machine({ c: [0, .5, 0], r: 1.5, az: .1, el: .3 });
  const curve = (b) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.13, 0, 0), new THREE.Vector3(0, b, .02), new THREE.Vector3(.13, 0, 0)), 10, .021, 8);
  const mat = m.dough.clone(); mat.name = 'dough'; mat.color.set(0xe08f0c);
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position*44.+instanceMatrix[3].xyz*31.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;' + K.NOISE).replace('#include <color_fragment>', '#include <color_fragment>\nfloat n=vn(vL*.6);diffuseColor.rgb*=.72+.42*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.1,.03),step(.94,vn(vL*1.7+5.))*.6);'); };
  const sets = [.03, .09].map((b, i) => { const p = new K.Pieces(curve(b), mat, 1500, { from: [0, 2.9, 0], floor: 0, pile: [0, 0], spread: 1.25, jitter: 1.1, height: .95 }); const base = p.rest.bind(p); p.rest = (q) => base(q + i * 5000); p.p = p.p.map((_, q) => p.rest(q)); p.write(); M.root.add(p.mesh); return p; });
  const core = new THREE.Mesh(new THREE.ConeGeometry(1.2, .72, 40), mat.clone()); core.material.onBeforeCompile = () => {}; core.material.color.set(0x9a6310); core.position.y = .33; M.root.add(core);
  return Object.assign(M, { run: false, still() {}, action() { this.run = !this.run; }, tick(dt) { sets.forEach((p) => { if (this.run) p.emit(26, dt); p.tick(dt * .75); }); }, get busy() { return this.run || sets.some((p) => p.p.some((q) => q.t < 1)); } });
}
