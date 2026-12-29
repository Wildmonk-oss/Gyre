// The big jagged blades round the edge of a top, 3 to 5 of them, evenly spaced. Each is a long smooth ramp into the spin that ends in a tip swept back, with a hard undercut notch
// behind it: air runs up the ramp, and whatever the top hits meets the steps. On them sit an inlay and ribs, and coloured fins show in the gaps. Nothing here stands up straight: the edge is a knife and both faces slope to it.
// Looks only. The tips reach the outline the simulator collides and never pass it; the metal between them is drawn further in. Lengths in cm, angles in radians.
import * as THREE from 'three';
const TAU = Math.PI * 2;

// One blade as a polygon of [t, k]. t runs backwards from the spin, in shares of the way to the next blade: 0 is where the ramp starts, about 1 is where the next one does.
// k is how far out: 0 the core of the blade, 1 the outline. pad: the coloured inlay, the same way. ribs: where the ribs lie along the ramp. tip: t of the main tip.
const IN = -.45;
export const WINGS = {
  // three cuts, each longer than the last
  sword: { tip: 1.02, p: [[-.04, IN], [.02, .06], [.16, .34], [.32, .62], [.50, .84], [.46, .58], [.62, .76], [.80, .93], [1.02, 1], [.90, .72], [.79, .50], [.72, .18], [.70, IN]], pad: [[.56, .36], [.66, .62], [.88, .84], [.74, .46]], ribs: [.14, .20, .26] },
  // a bat's wing: ribbed, with a split tip
  drake: { tip: .98, p: [[-.04, IN], [.02, .10], [.12, .42], [.28, .74], [.44, .90], [.41, .68], [.58, .92], [.78, 1], [.98, .97], [.86, .76], [.95, .60], [.80, .46], [.73, .16], [.70, IN]], pad: [[.46, .28], [.58, .72], [.80, .82], [.68, .40]], ribs: [.18, .25, .32] },
  // four feathers, laid one over the next
  feather: { tip: .70, p: [[-.04, IN], [.02, .12], [.14, .52], [.30, .84], [.48, .98], [.70, 1], [.61, .82], [.83, .84], [.72, .64], [.93, .64], [.80, .44], [1.01, .40], [.84, .16], [.74, IN]], pad: [[.24, .30], [.36, .74], [.56, .84], [.46, .42]], ribs: [.52, .60, .68] },
  // one long thin sweep that hangs over the next blade's shoulder
  scythe: { tip: 1.10, p: [[-.04, IN], [.02, .06], [.18, .42], [.38, .74], [.60, .93], [.84, 1], [1.10, .95], [.92, .82], [.76, .62], [.66, .34], [.62, IN]], pad: [[.34, .32], [.50, .70], [.80, .86], [.60, .50]], ribs: [.16, .22, .28] },
  // three claws raking back
  claw: { tip: 1.0, p: [[-.04, IN], [.02, .16], [.12, .52], [.34, .74], [.27, .42], [.40, .70], [.66, .90], [.57, .54], [.70, .82], [1.0, 1], [.88, .62], [.80, .26], [.76, IN]], pad: [[.60, .18], [.68, .52], [.86, .78], [.76, .36]], ribs: [.10, .16] },
  // a slab with a corner torn off
  ram: { tip: .90, p: [[-.02, IN], [.02, .36], [.11, .80], [.24, .97], [.44, 1], [.47, .80], [.56, .78], [.62, .98], [.76, 1], [.90, .95], [.82, .64], [.86, .42], [.79, .12], [.79, IN]], pad: [[.18, .22], [.22, .70], [.40, .74], [.40, .22]], ribs: [.60, .67, .74] },
  // three tongues of fire
  flame: { tip: 1.06, p: [[-.04, IN], [.04, .04], [.16, .20], [.28, .46], [.44, .60], [.39, .30], [.52, .52], [.74, .84], [.65, .44], [.80, .74], [1.06, 1], [.94, .56], [.85, .20], [.80, IN]], pad: [[.52, .06], [.64, .30], [.88, .70], [.76, .24]], ribs: [.18, .25] },
  // a broad axe head on a waist
  axe: { tip: 1.0, p: [[-.04, IN], [.02, .10], [.18, .26], [.30, .32], [.31, .78], [.44, .97], [.64, 1], [.84, 1], [1.0, .90], [.89, .70], [.85, .42], [.73, .24], [.70, IN]], pad: [[.42, .30], [.44, .78], [.78, .82], [.70, .40]], ribs: [.10, .16, .22] },
  // antlers: a long prong and two short ones
  stag: { tip: 1.04, p: [[-.04, IN], [.03, .10], [.14, .30], [.20, .72], [.36, .86], [.31, .48], [.46, .52], [.50, .84], [.68, .97], [.63, .60], [.78, .76], [1.04, 1], [.92, .58], [.82, .22], [.76, IN]], pad: [[.40, .08], [.54, .40], [.80, .60], [.72, .20]], ribs: [.10, .16] },
  // smooth and low: for the ones that only want to keep turning
  fin: { tip: .98, p: [[-.04, IN], [.04, .10], [.20, .46], [.40, .76], [.60, .93], [.80, 1], [.98, .98], [.90, .66], [.86, .28], [.83, IN]], pad: [[.34, .24], [.48, .66], [.82, .80], [.74, .34]], ribs: [.16, .22, .28] },
};

// Drawn wide above; here each is drawn in toward its tip, which opens the gap in front of the next one, and its ramp is kept low until late, so the tip flares out. [gap, flare]
const OPEN = { ram: [.10, 1], fin: [.10, 1.15], axe: [.14, 1.1], scythe: [.16, 1.35] };
for (const [k, W] of Object.entries(WINGS)) { const [gap, pow] = OPEN[k] || [.17, 1.35], f = t => W.tip - (W.tip - t) * (1 - gap), h = q => q > 0 ? q ** pow : q; W.p = W.p.map(([t, q]) => [f(t), h(q)]); W.pad = W.pad.map(([t, q]) => [f(t), h(q)]); W.ribs = W.ribs.map(f); }

// g = { n, deep: how far the notches cut in, as a share of the radius, kind }. R: the outline in metres, dir: which way it spins, ri: the hole in the middle (m).
// base: the core as an outline of its own. put(t, k, i): a point of blade i in cm.
export function plan(g, R, dir, ri = 0) {
  const N = R.length, W = WINGS[g.kind] || WINGS.sword, top = Math.max(...R), core = top * (1 - g.deep), pitch = TAU / g.n, gap = Math.round(N / g.n), w = Math.round(N / 60), base = Float64Array.from(R, r => Math.min(r, Math.max(ri + .0012, core + (r - top) * .45)));
  let best = -1, at = 0; for (let p = 0; p < gap; p++) { let s = 0; for (let k = 0; k < g.n; k++) for (let j = -w; j <= w; j++) s += R[(p + k * gap + j + N) % N]; if (s > best + 1e-9) { best = s; at = p; } }       // the tips go where the blade really is widest
  const a0 = at / N * TAU + dir * W.tip * pitch, put = (t, k, i = 0) => { const a = a0 - dir * (t - i) * pitch, r = (core + (top - core) * k) * 100; return [r * Math.cos(a), r * Math.sin(a)]; };
  const line = (P, step = .13) => P.flatMap(([t, k], i) => { const [T, K] = P[(i + 1) % P.length], m = Math.max(1, Math.ceil(Math.abs(T - t) * pitch / step)); return Array.from({ length: m }, (_, j) => [t + (T - t) * j / m, k + (K - k) * j / m]); });
  return { W, base, put, line, core: core * 100, top: top * 100, pitch };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], area = Q => Q.reduce((s, q, i) => { const p = Q[(i + 1) % Q.length]; return s + q[0] * p[1] - p[0] * q[1]; }, 0);
// how far each corner can move in before the shape meets itself: half way to the nearest edge that is not simply the next one along
function room(Q, w) {
  const m = Q.length, S = [0]; for (let i = 0; i < m; i++) S.push(S[i] + Math.hypot(...sub(Q[(i + 1) % m], Q[i]))); const all = S[m];
  return Q.map((q, i) => { let d = w; for (let j = 0; j < m; j++) { if (j === i || (j + 1) % m === i) continue; const a = Q[j], e = sub(Q[(j + 1) % m], a), v = sub(q, a), u = Math.max(0, Math.min(1, (v[0] * e[0] + v[1] * e[1]) / (e[0] * e[0] + e[1] * e[1] || 1))), h = Math.hypot(v[0] - e[0] * u, v[1] - e[1] * u), s = Math.abs(S[j] + u * (S[j + 1] - S[j]) - S[i]), arc = Math.min(s, all - s); if (h < arc * .8) d = Math.min(d, h * .4); } return d; });
}
const inset = (Q, W, k) => Q.map((q, i) => { const m = Q.length, u = sub(q, Q[(i + m - 1) % m]), v = sub(Q[(i + 1) % m], q), a = Math.hypot(...u) || 1, b = Math.hypot(...v) || 1, n = [-u[1] / a - v[1] / b, u[0] / a + v[0] / b], c = 2 * W[i] * k / Math.max(.7, n[0] * n[0] + n[1] * n[1]); return [q[0] + n[0] * c, q[1] + n[1] * c]; });

class Soup {                                                    // loose flat triangles, with what the plastic's shader asks for
  constructor() { this.p = []; }
  tri(a, b, c) { this.p.push(...a, ...b, ...c); } quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  // a closed shape in layers, bottom to top: [how far in, z(x, y)], capped at both ends
  stack(Q, w, L) {
    if (area(Q) < 0) Q = Q.slice().reverse(); const W = room(Q, w), m = Q.length, rows = L.map(([k, z]) => inset(Q, W, k).map(([x, y]) => [x, y, z(x, y)]));
    for (let r = 1; r < rows.length; r++) for (let i = 0; i < m; i++) { const j = (i + 1) % m; this.quad(rows[r - 1][i], rows[r - 1][j], rows[r][j], rows[r][i]); }
    for (const [row, up] of [[rows[0], 0], [rows.at(-1), 1]]) for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(row.map(q => new THREE.Vector2(q[0], q[1])), [])) up ? this.tri(row[a], row[b], row[c]) : this.tri(row[a], row[c], row[b]);
  }
  mesh(mat, plastic) {
    if (!this.p.length) return null; const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: n * 2 }, (_, i) => { const o = (i >> 1) * 3, r = Math.hypot(this.p[o], this.p[o + 1]); return this.p[o + i % 2] * Math.max(1, 1.95 / r) / 5.6 + .5; /* nothing here wears the hub's paint */ }), 2));
    if (plastic) for (const [k, s] of [['gA', 3], ['gB', 2], ['gE', 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(n * s).fill(k === 'gE' ? 1 : 0), s)); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
  }
}

// c: { P what plan() gave, g, R, dir, zc height of the widest line, hh half the thickness at the root, tilt how far the tips rise or droop, metal, main, dark, acc materials }
export function drawWings(c) {
  const { P, g, R, zc, hh, tilt = 0 } = c, { W, put, line, core, top, pitch } = P, out = new THREE.Group(), M = new Soup(), A = new Soup(), D = new Soup(), F = new Soup();
  const far = (x, y) => Math.max(0, Math.min(1, (Math.hypot(x, y) - core) / (top - core))), h = q => hh * (1 - .5 * q), mid = q => zc + hh * .35 * q * q + tilt * q ** 1.4, over = (x, y) => { const q = far(x, y); return mid(q) + h(q); }, under = (x, y) => { const q = far(x, y); return mid(q) - h(q); }, edge = (x, y) => mid(far(x, y));
  const bevel = Math.min(.2, (top - core) * .32), outline = line(W.p), kout = t => { let best = 0; const L = W.p; for (let i = 1; i < L.length; i++) { const [a, x] = L[i - 1], [b, y] = L[i]; if (t >= Math.min(a, b) && t <= Math.max(a, b) && Math.abs(b - a) > 1e-6) best = Math.max(best, x + (y - x) * (t - a) / (b - a)); } return best; };
  const low = (x, y) => zc + tilt * .7 * far(x, y) ** 1.4;
  const lift = (z, d) => (x, y) => z(x, y) + d;
  for (let i = 0; i < g.n; i++) {
    M.stack(outline.map(([t, k]) => put(t, k, i)), bevel, [[1, under], [0, edge], [.5, (x, y) => over(x, y) - h(far(x, y)) * .35], [1, over]]);
    A.stack(line(W.pad).map(([t, k]) => put(t, k, i)), .07, [[0, lift(over, -.08)], [0, lift(over, .015)], [1, lift(over, .06)]]);
    for (const t of W.ribs) { const k = kout(t), a = Math.min(.1, k - .3), b = k - .14, w = .02 * 3 / g.n * 1.2; if (b - a > .1) D.stack([[t, a], [t + .05, b], [t + .05 + w, b], [t + w, a]].map(q => put(...q, i)), .02, [[0, lift(over, -.12)], [0, lift(over, .02)], [1, lift(over, .045)]]); }
    // a coloured fin lying lower down, seen in the notch behind the tip
    const n0 = W.p.at(-2)[0]; F.stack(line([[n0 - .16, IN], [n0 - .02, .18], [n0 + .10, .50], [n0 + .30, .74], [n0 + .25, .36], [n0 + .30, IN]]).map(([t, k]) => put(t, k, i)), .1, [[1, (x, y) => low(x, y) - hh * .8], [0, (x, y) => low(x, y) - hh * .45], [1, (x, y) => low(x, y) - hh * .05]]);
  }
  const wing = M.mesh(c.metal); for (const m of [wing, A.mesh(c.acc, 1), D.mesh(c.dark, 1), F.mesh(c.main, 1)]) if (m) out.add(m);
  // dents: the outline as it was hit, felt more the nearer a point is to the edge
  const q = wing.geometry.attributes.position, P0 = q.array.slice(), N = R.length; out.userData.reshape = R2 => { const V = q.array; for (let i = 0; i < V.length; i += 3) { const x = P0[i], y = P0[i + 1], r = Math.hypot(x, y), j = ((Math.round(Math.atan2(y, x) / TAU * N) % N) + N) % N, k = 1 + (R2[j] - R[j]) * 100 * far(x, y) / r; V[i] = x * k; V[i + 1] = y * k; } q.needsUpdate = true; wing.geometry.computeVertexNormals(); };
  return out;
}
