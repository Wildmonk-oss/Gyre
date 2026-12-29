// The coloured cover on top of a blade: one broad, flush ring of dyed plastic, cut like gemstones, the way the energy rings and layers of real battle tops are built.
// The cover belongs to the character and the metal under it to the blade, so any design fits any blade: it takes the blade's own outline and stops just inside it.
// Looks only. The simulator never reads any of this. Lengths in cm.
import * as THREE from 'three';
const TAU = Math.PI * 2;

// Each design is one sector, repeated n times. A cell is [colour, height, corner, corner...] with corners [u, s]: u runs from the badge (0) to the rim (1), s across the sector (0-1).
// Cells that share an edge read as one moulding; where nothing is drawn the metal shows through. twist: how far the whole pattern swirls by the rim, in radians.
const slats = (m, u0, ends, skew, col) => ends.map((e, i) => [col[i % col.length], 1 - i * .06, [u0, i / m], [u0, (i + 1) / m], [e, (i + 1) / m + skew], [e, i / m + skew]]);
const rows = (U, m, p, col) => U.slice(1).flatMap((u1, r) => Array.from({ length: m }, (_, i) => { const u0 = U[r], a = (i + (r % 2) / 2) / m, b = a + 1 / m, c = (a + b) / 2, last = r === U.length - 2; return [col[r % col.length], 1 - r * .08, [u0, a], [u0 + (r ? p : 0), c], [u0, b], [u1, b], [u1 + (last ? 0 : p), c], [u1, a]]; }));
const DESIGNS = {
  horn: { n: 3, twist: .35, cells: [[0, .9, [0, 0], [0, .5], [.28, .5], [.28, 0]], [0, .9, [0, .5], [0, 1], [.28, 1], [.28, .5]], [2, 1.15, [.28, 0], [.28, .34], [.55, .36], [.8, .22], [1, 0], [1, -.1], [.7, .02]], [0, 1, [.28, .34], [.28, 1], [.7, 1.02], [1, .9], [1, .5], [.55, .36]], [0, .85, [.55, .36], [1, .5], [1, 0], [.8, .22]]] },
  wing: { n: 3, twist: .5, cells: [[2, 1, [0, 0], [0, .5], [.3, .5], [.3, 0]], [0, .9, [0, .5], [0, 1], [.3, 1], [.3, .5]], ...slats(4, .3, [1, .95, .89, .83], .2, [2, 0, 0, 0])] },
  shield: { n: 6, twist: 0, cells: [[2, .95, [0, 0], [0, 1], [.34, .8], [.34, .2]], [0, 1.1, [.34, .2], [.34, .8], [.62, 1], [1, .8], [1, .2], [.62, 0]], [1, .8, [0, 1], [.34, .8], [.62, 1], [.34, 1.2]], [2, .9, [.62, 1], [1, .8], [1, 1.2]]] },
  coil: { n: 4, twist: 1.0, cells: rows([0, .3, .64, 1], 2, .09, [0, 2, 0]) },
  sting: { n: 5, twist: .6, cells: [[0, 1.15, [0, .5], [.35, .15], [1, .4], [1, .62], [.35, .85]], [1, .8, [0, .5], [.35, .85], [.35, 1.15], [0, 1.5]], [2, .95, [.35, .85], [.8, .71], [.8, 1.32], [.35, 1.15]]] },
  moth: { n: 4, twist: .12, cells: [[1, .85, [0, 0], [0, 1], [.25, 1], [.25, 0]], [2, 1.15, [.4, .5], [.62, .26], [.84, .5], [.62, .74]], [0, 1, [.25, 0], [.25, .5], [.4, .5], [.62, .26], [.62, 0]], [0, 1, [.25, .5], [.25, 1], [.62, 1], [.62, .74], [.4, .5]], [0, .9, [.62, 0], [.62, .26], [.84, .5], [1, .5], [1, .04]], [0, .9, [.62, .74], [.62, 1], [1, .96], [1, .5], [.84, .5]]] },
  drake: { n: 3, twist: .8, cells: [[0, .9, [0, 0], [0, .5], [.3, .5], [.3, 0]], [0, .9, [0, .5], [0, 1], [.3, 1], [.3, .5]], [2, 1, [.3, 0], [.3, .33], [.66, .42], [.63, .26], [.6, .1]], [0, 1.15, [.3, .33], [.3, 1], [.6, 1.1], [1, 1], [1, .62], [.66, .42]], [0, .95, [.66, .42], [1, .62], [1, .34], [.63, .26]], [2, .85, [.63, .26], [1, .34], [1, 0], [.6, .1]]] },
  tide: { n: 5, twist: .25, cells: [[2, .9, [0, 0], [0, 1], [.28, 1], [.28, 0]], [0, 1.1, [.28, 0], [.28, 1], [.6, .8], [.85, .5], [1, .15], [1, 0]], [2, .85, [.28, 1], [1, 1], [1, .15], [.85, .5], [.6, .8]]] },
  flame: { n: 4, twist: .85, cells: [[2, .9, [0, 0], [0, 1], [.25, 1], [.25, 0]], [0, 1.1, [.25, 0], [.25, .6], [.62, .58], [1, .4], [1, .06], [.6, 0]], [2, .95, [.25, .6], [.25, 1], [.6, 1], [.9, .9], [.9, .7], [.62, .58]]] },
  petal: { n: 5, twist: 0, cells: [[2, .8, [0, 0], [0, 1], [.2, .5]], [0, 1.1, [.2, .5], [.45, .06], [.8, .1], [1, .3], [1, .5]], [0, 1.1, [.2, .5], [1, .5], [1, .7], [.8, .9], [.45, .94]], [2, .85, [0, 1], [.2, .5], [.45, .94], [.45, 1.06], [.2, 1.5]], [2, .85, [.45, .94], [.8, .9], [.8, 1.1], [.45, 1.06]]] },
  shell: { n: 3, twist: 0, cells: [[2, 1.2, [0, .4], [0, .6], [.6, .57], [1, .66], [1, .34], [.6, .43]], [0, 1, [0, .6], [0, 1], [.5, 1], [.5, .575]], [0, 1, [0, 0], [0, .4], [.5, .425], [.5, 0]], [0, .9, [.5, .575], [.5, 1], [1, 1], [1, .66], [.6, .57]], [0, .9, [.5, 0], [.5, .425], [.6, .43], [1, .34], [1, 0]]] },
  crown: { n: 5, twist: 0, cells: [[0, .85, [0, 0], [0, 1], [.34, 1], [.34, 0]], [1, 1.2, [.34, .2], [.34, .8], [1, .62], [1, .38]], [0, .95, [.34, .8], [.34, 1.2], [1, 1.38], [1, .62]]] },
  slab: { n: 4, twist: .45, cells: [[1, .85, [0, 0], [0, 1], [.2, 1], [.2, 0]], [0, 1.15, [.2, 0], [.2, .55], [.6, .7], [1, .62], [1, .05], [.55, .08]], [2, .8, [.2, .55], [.2, .68], [.6, .82], [1, .74], [1, .62], [.6, .7]], [1, 1, [.2, .68], [.2, 1], [.55, 1.08], [1, 1.05], [1, .74], [.6, .82]]] },
};

// c: { R outline (m) at NR angles, r0 inner radius, reach 0-1 of the outline, h thickness, dir, at(angle, radius) height of the metal }. Returns one geometry per colour,
// with the attributes the jewel material wants: gA centre and angle of the stone, gB its half lengths, gE which edges are real.
export function coverGeometry(name, c) {
  const D = DESIGNS[name] || DESIGNS.wing, { R, r0, reach, h, dir, at } = c, N = R.length, pitch = TAU / D.n, out = [0, 1, 2].map(() => ({ p: [], a: [], b: [], e: [] }));
  // the outline it follows: the lowest point within a few degrees, so a straight cut never hangs out over a notch
  const W = Math.round(N / 72), low = Array.from({ length: N }, (_, i) => { let m = 9; for (let k = -W; k <= W; k++) m = Math.min(m, R[(i + k + N) % N]); return m * 100; }), mean = low.reduce((a, b) => a + b, 0) / N, peak = R.indexOf(Math.max(...R)) / N * TAU;
  const map = (u, s, k) => { const a = peak + dir * ((s - .5 + k) * pitch + D.twist * (u - 1)), i = ((Math.round(a / TAU * N) % N) + N) % N, r = r0 + ((mean + (low[i] - mean) * u * u) * reach - .02 - r0) * u; return [r * Math.cos(a), r * Math.sin(a)]; };
  // the highest metal within a few degrees: at a notch the cover bridges across instead of dropping in
  const top = (x, y) => { const a = Math.atan2(y, x), r = Math.hypot(x, y); let z = -9; for (let k = -3; k <= 3; k++) z = Math.max(z, at(a + k * .035, r)); return z; }, sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const inset = (Q, w) => Q.map((q, i) => { const m = Q.length, u = sub(q, Q[(i + m - 1) % m]), v = sub(Q[(i + 1) % m], q), lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, n = [-u[1] / lu - v[1] / lv, u[0] / lu + v[0] / lv], k = 2 * w / Math.max(.5, n[0] * n[0] + n[1] * n[1]); return [q[0] + n[0] * k, q[1] + n[1] * k]; });
  for (let k = 0; k < D.n; k++) for (const [col, hk, ...C] of D.cells) {
    let Q = []; C.forEach(([u, s], i) => { const [U, V] = C[(i + 1) % C.length], m = Math.max(1, Math.ceil(Math.hypot((V - s) * pitch * (.4 + (u + U) / 2) / .28, (U - u) * D.twist / .3))); for (let j = 0; j < m; j++) Q.push(map(u + (U - u) * j / m, s + (V - s) * j / m, k)); });
    let A = 0, L = 0; Q.forEach((q, i) => { const p = Q[(i + 1) % Q.length]; A += q[0] * p[1] - p[0] * q[1]; L += Math.hypot(...sub(p, q)); }); if (A < 0) { Q.reverse(); A = -A; } const fat = A / L, m = Q.length, H = h * hk;      // fat: about the radius of the largest circle that fits
    const O = out[col], g2 = inset(Q, Math.min(.06, fat * .3)), t2 = inset(Q, Math.min(.24, fat * .75)), G = g2.map(([x, y]) => [x, y, top(x, y) + .3 * H]), T = t2.map(([x, y]) => [x, y, top(x, y) + H]);
    // one flat table, on the plane that fits its corners best, lifted clear of the metal
    const cx = T.reduce((t, q) => t + q[0], 0) / m, cy = T.reduce((t, q) => t + q[1], 0) / m, cz = T.reduce((t, q) => t + q[2], 0) / m; let xx = 1e-9, yy = 1e-9, xy = 0, xz = 0, yz = 0; for (const q of T) { const x = q[0] - cx, y = q[1] - cy, z = q[2] - cz; xx += x * x; yy += y * y; xy += x * y; xz += x * z; yz += y * z; }
    const det = xx * yy - xy * xy || 1e-9, sx = (xz * yy - yz * xy) / det, sy = (yz * xx - xz * xy) / det; let lift = 0; for (const q of T) { const z = cz + sx * (q[0] - cx) + sy * (q[1] - cy); lift = Math.max(lift, q[2] - .4 * H - z); q[2] = z; } for (const q of T) q[2] += lift;
    const ang = Math.atan2(cy, cx), ca = Math.cos(ang), sa = Math.sin(ang); let lx = .05, ly = .05; for (const q of G) { const x = q[0] - cx, y = q[1] - cy; lx = Math.max(lx, Math.abs(x * ca + y * sa)); ly = Math.max(ly, Math.abs(y * ca - x * sa)); }
    const tri = (a, b, d, e, flat) => { O.p.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) { O.a.push(cx, cy, ang); O.b.push(flat ? 0 : lx, flat ? 0 : ly); for (let j = 0; j < 3; j++) O.e.push(i === j || !e[j] ? 1 : 0); } };      // e[j]: the side opposite corner j is a real edge
    const real = (i, j) => (i + 1) % m === j || (j + 1) % m === i ? 1 : 0;
    for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(T.map(q => new THREE.Vector2(q[0], q[1])), [])) tri(T[a], T[b], T[d], [real(b, d), real(a, d), real(a, b)]);
    const M = G.map((a, i) => { const b = G[(i + 1) % m], p = T[i], q = T[(i + 1) % m]; return [0, 1, 2].map(t => (a[t] + b[t]) * .27 + (p[t] + q[t]) * .23 + (t === 2 ? .07 * H : 0)); });
    // the body under the stones: runs right up to its neighbours, so a run of cells is one piece of plastic, and stands on the metal
    const E = Q.map(([x, y]) => [x, y, top(x, y) + .12 * H]), F = E.map(([x, y, z]) => [x, y, z - .12 * H - .16]);
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, b = (i + m - 1) % m;
      tri(T[i], M[i], T[j], [0, 1, 0]); tri(T[i], M[b], G[i], [0, 0, 0]); tri(T[i], G[i], M[i], [0, 0, 0]); tri(M[i], G[i], G[j], [1, 0, 0]);
      tri(G[i], E[i], G[j], [0, 0, 0], 1); tri(G[j], E[i], E[j], [0, 0, 0], 1); tri(E[i], F[i], E[j], [0, 1, 0], 1); tri(E[j], F[i], F[j], [0, 0, 0], 1); }
  }
  return out.map(o => { if (!o.p.length) return null; const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', o.p, 3], ['gA', o.a, 3], ['gB', o.b, 2], ['gE', o.e, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeVertexNormals(); return g; });
}
