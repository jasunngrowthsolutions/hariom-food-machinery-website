// Die hole patterns for the seven sev varieties. Shared by the 3D die plate,
// the extruded strands and the small die drawings in the variety picker.
const rings = (R, gap) => { const o = [[0, 0]]; for (let r = gap; r <= R; r += gap) { const n = Math.floor(6.283 * r / gap); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r * 9; o.push([Math.cos(a) * r, Math.sin(a) * r]); } } return o; };
const slots = (R, dx, dy) => { const o = []; for (let y = -R; y <= R; y += dy) for (let x = -R; x <= R; x += dx) { const X = x + dx / 2; if (Math.hypot(X, y) < R - .03) o.push([X, y]); } return o; };
export const DIES = {
  'Ratlami Sev': { holes: rings(.2, .046), r: .0135 },
  'Aloo Sev': { holes: rings(.2, .033), r: .0085 },
  'Gathiya': { holes: rings(.19, .085), r: .026 },
  'Ompudi': { holes: rings(.2, .026), r: .0056 },
  'Papdi': { holes: slots(.21, .15, .1), r: .028, flat: .3 },
  'Aloo Bhujia': { holes: rings(.2, .038), r: .0105 },
  'Fulvadi': { holes: rings(.17, .1), r: .031, star: .2 },
};
