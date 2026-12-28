// Sculpted detail that says whose top this is. Two rings on every blade: the edge is built after the blade's name, the crown in the middle after the fighter.
// Looks only, like body.js: the outline the simulator collides is untouched and nothing here reaches past it.
// A part is placed in one sector of the blade: u is how far round (in sectors, + is the way it spins, 0 is the tip of a lobe), r is a share of the outline there,
// h is cm above the metal. mat: 'm' the blade's own metal, 0 1 2 the top's colours, 'g' a lit version of the third colour.
import * as THREE from 'three';
const TAU = Math.PI * 2;
// a tapered horn, claw, tail or vine along points [u, r, h]; w and w1 are its thickness at each end
const horn = (pts, w, mat, w1 = .015, flat = .75) => ({ k: 'horn', pts, w: w * 2.1, w1: Math.max(.02, w1 * 1.7), mat, flat });
// a flat cut-out: wing, petal, shield, flame. Outline in [u, r]
const plate = (pts, h, mat, d = .09) => ({ k: 'plate', pts, h, mat, d });
const gem = (u, r, s, mat, h = .08, squash = .7) => ({ k: 'gem', u, r, s, mat, h, squash });
const mir = L => [...L, ...L.map(q => q.pts ? { ...q, pts: q.pts.map(([u, ...p]) => [-u, ...p]) } : { ...q, u: -q.u })];
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).flat();
const leaf = (u, r0, r1, w, h, mat) => plate([[u, r0], [u - w * .8, r0 + (r1 - r0) * .35], [u - w, r0 + (r1 - r0) * .7], [u, r1], [u + w, r0 + (r1 - r0) * .7], [u + w * .8, r0 + (r1 - r0) * .35]], h, mat);
const flame = (u, r, len, lift, mat, w = .13) => horn([[u + len * .5, r - .1, lift * .3], [u + len * .1, r, lift], [u - len * .2, r - .05, lift * 1.1], [u - len * .5, r + .07, lift * 1.5]], w, mat);

// ---- the edge: what the blade is called ----
export const EDGES = {
  talon: () => [horn([[-.34, .66, .1], [-.08, .86, .28], [.16, .95, .24], [.3, .9, .02]], .2, 1), horn([[.18, .93, .22], [.31, .9, .03], [.34, .83, -.02]], .09, 'm'), horn([[-.4, .6, .08], [-.2, .72, .2], [0, .76, .1]], .1, 'm'), gem(-.34, .66, .17, 2)],
  rampart: () => [plate([[-.4, .74], [-.4, .97], [.4, .97], [.4, .74]], .2, 1, .2), ...[-.3, 0, .3].map(u => plate([[u - .09, .84], [u - .09, .98], [u + .09, .98], [u + .09, .84]], .42, 'm', .22))],
  halo: () => [horn([[-.55, .9, .34], [-.18, .9, .36], [.18, .9, .36], [.55, .9, .34]], .075, 'g', .075, 1), gem(0, .9, .09, 'm', .36, 1), horn([[0, .72, .02], [0, .86, .3]], .06, 'm', .04)],
  undertow: () => [horn([[.45, .68, .08], [.1, .9, .2], [-.25, .93, .2], [-.38, .8, .2], [-.22, .73, .2], [-.12, .8, .2]], .19, 0), horn([[.3, .62, .06], [0, .76, .14], [-.2, .66, .12]], .1, 2), gem(.12, .93, .08, 2, .26)],
  ripsaw: () => [plate([[-.42, .78], [-.2, .88], [.34, .99], [.26, .84], [.42, .74]], .22, 'm', .16), plate([[-.3, .66], [.06, .76], [.02, .66]], .2, 0)],
  lotus: () => [leaf(0, .56, .98, .3, .2, 0), leaf(0, .62, .86, .15, .32, 2), leaf(.5, .6, .86, .2, .1, 1)],
  twinhorn: () => [...mir([horn([[.04, .58, .2], [.2, .84, .42], [.27, .96, .5], [.15, .985, .74]], .27, 2), horn([[.09, .67, .24], [.14, .74, .34]], .31, 1, .28)]), gem(0, .6, .2, 0, .2)],
  scythe: () => [horn([[-.4, .56, .14], [-.1, .9, .26], [.18, .97, .26], [.46, .76, .14]], .17, 'm', .012, .34), horn([[-.42, .52, .12], [-.26, .72, .2]], .12, 1, .1)],
  thorn: () => [horn([[-.5, .72, .08], [-.16, .8, .14], [.18, .72, .1], [.5, .72, .08]], .11, 1, .11), horn([[-.1, .78, .12], [.06, .9, .3], [.16, .99, .26]], .13, 'm'), horn([[.2, .72, .1], [.3, .62, .28]], .08, 0)],
  gearwheel: () => [plate([[-.24, .76], [-.18, .985], [.18, .985], [.24, .76]], .24, 'm', .2), gem(.5, .76, .1, 1, .14), horn([[-.55, .7, .1], [0, .7, .12], [.55, .7, .1]], .09, 1, .09)],
  tempest: () => [...times(3, i => [horn([[.36 - i * .1, .62 + i * .1, .14], [.02 - i * .1, .78 + i * .08, .28], [-.4 - i * .06, .78 + i * .08, .2]], .17 - i * .03, i === 1 ? 2 : 0, .012, .4)]), gem(.34, .66, .12, 1)],
  shatterglass: () => [plate([[-.3, .66], [-.06, .98], [.02, .7]], .42, 'g', .34), plate([[.04, .68], [.24, .93], [.24, .64]], .28, 2, .22), plate([[-.46, .7], [-.36, .9], [-.24, .66]], .2, 'm', .16), plate([[.3, .7], [.46, .84], [.42, .62]], .16, 0, .14)],
  crescent: () => [plate([[-.44, .72], [-.26, .92], [0, .99], [.26, .92], [.44, .72], [.2, .82], [0, .85], [-.2, .82]], .26, 2, .18), gem(0, .7, .12, 'g')],
  warhead: () => [plate([[-.2, .5], [-.14, .78], [-.28, .76], [0, .99], [.28, .76], [.14, .78], [.2, .5]], .24, 'm', .2), plate([[-.07, .56], [0, .84], [.07, .56]], .36, 0, .14), ...mir([plate([[.18, .52], [.34, .62], [.22, .7]], .18, 1)])],
  bulwark: () => [plate([[-.42, .7], [-.34, .97], [.34, .97], [.42, .7]], .24, 0, .2), plate([[-.2, .76], [-.16, .9], [.16, .9], [.2, .76]], .36, 1, .14), gem(-.3, .88, .08, 2, .3), gem(.3, .88, .08, 2, .3)],
  anvilhead: () => [plate([[-.16, .52], [-.1, .72], [-.34, .8], [-.34, .96], [.42, .96], [.48, .86], [.2, .8], [.1, .72], [.16, .52]], .3, 'm', .28), plate([[-.26, .84], [-.26, .92], [.3, .92], [.3, .84]], .38, 1, .08)],
  razorwind: () => [plate([[-.46, .62], [-.14, .93], [.22, .99], [.44, .86], [.16, .9], [-.08, .82]], .2, 'm', .1), horn([[-.3, .5, .1], [0, .66, .16], [.3, .68, .12]], .1, 2, .012, .3)],
  swallow: () => mir([plate([[0, .68], [.14, .82], [.46, .98], [.26, .76], [.1, .6]], .24, 1, .12), plate([[.03, .66], [.16, .76], [.32, .87], [.18, .72]], .34, 2, .08)]),
  ironclad: () => [plate([[-.52, .76], [-.5, .96], [.5, .96], [.52, .76]], .2, 'm', .18), horn([[-.52, .86, .3], [0, .86, .32], [.52, .86, .3]], .07, 1, .07), ...[-.26, .26].map(u => gem(u, .86, .11, 2, .32))],
  mammoth: () => [horn([[-.12, .5, .16], [.04, .8, .2], [.24, .96, .34], [.4, .9, .66], [.36, .76, .78]], .26, 'm'), horn([[-.1, .54, .18], [-.02, .68, .2]], .3, 1, .27), gem(-.28, .72, .18, 0, .1)],
  stiletto: () => [...[[-.08, 0], [.2, 1]].map(([u, i]) => plate([[u - .14, .68], [u + .2 - i * .04, .99 - i * .06], [u + .04, .66]], .24 - i * .06, i ? 2 : 'm', .1)), gem(-.3, .7, .09, 1)],
  comet: () => [gem(.22, .84, .24, 'g', .2, .8), flame(-.02, .86, .7, .26, 0, .2), flame(-.08, .73, .55, .2, 2, .13)],
  siege: () => [horn([[0, .44, .24], [0, .78, .28]], .2, 1, .2, 1), horn([[0, .76, .28], [0, .93, .28], [0, .985, .28]], .34, 'm', .24, 1), ...mir([horn([[.1, .86, .32], [.22, .8, .5], [.14, .7, .42]], .1, 2)])],
  vector: () => [plate([[-.42, .7], [.06, .99], [.38, .72], [.2, .72], [.04, .86], [-.2, .72]], .24, 0, .12), plate([[-.16, .54], [.05, .7], [.2, .54], [.1, .54], [.03, .62], [-.05, .54]], .2, 2)],
  skyrend: () => [horn([[-.36, .7, .12], [0, .88, .4], [.26, .985, .34]], .17, 2), horn([[-.3, .6, .1], [-.02, .74, .34], [.16, .84, .2]], .1, 'm')],
};

// ---- the crown: who lives in it ----
export const CROWNS = {
  // a bull: two great horns, a brow and hot eyes
  cinderhorn: { n: 2, parts: () => [...mir([horn([[.05, .44, .34], [.3, .58, .5], [.36, .76, .5], [.16, .84, .72]], .23, 'm'), gem(.09, .47, .08, 'g', .5)]), plate([[-.16, .26], [-.13, .5], [0, .58], [.13, .5], [.16, .26]], .34, 0, .24)] },
  // a hawk: swept feathers and a hooked beak
  galewing: { n: 2, parts: () => [...times(4, i => [leafSwept(.04 - i * .02, .36 + i * .08, .5 - i * .05, .3 + i * .04, i % 2 ? 2 : 0)]), horn([[-.02, .34, .4], [.12, .5, .5], [.16, .62, .3]], .2, 1), gem(-.04, .32, .1, 'g', .46)] },
  // a knight: kite shields with a cross, and rivets
  palisade: { n: 3, parts: () => [plate([[-.24, .66], [-.24, .46], [0, .24], [.24, .46], [.24, .66], [0, .73]], .34, 'm', .2), plate([[-.035, .3], [-.035, .68], [.035, .68], [.035, .3]], .44, 2, .1), plate([[-.19, .52], [-.19, .59], [.19, .59], [.19, .52]], .44, 2, .1), gem(.5, .56, .13, 1, .2)] },
  // a sea serpent wound round the middle, finned
  tidecoil: { n: 2, parts: () => [horn([[-.55, .34, .18], [-.25, .52, .32], [.1, .6, .36], [.42, .54, .44]], .08, 0, .24), horn([[.4, .54, .44], [.55, .5, .46], [.68, .42, .36]], .28, 0, .05), ...[-.3, -.05, .2].map(u => plate([[u - .1, .56], [u - .16, .76], [u + .05, .6]], .4, 2)), gem(.55, .56, .07, 'g', .6)] },
  // a scorpion: a jointed tail curling over to its sting, and pincers
  stingshade: { n: 2, parts: () => [horn([[-.45, .7, .1], [-.3, .66, .36], [-.1, .58, .58], [.08, .46, .66]], .2, 1, .16, 1), ...[-.38, -.22, -.06].map((u, i) => gem(u, .67 - i * .04, .13, 0, .3 + i * .14, .9)), horn([[.08, .46, .66], [.18, .52, .7], [.24, .68, .36]], .2, 2), ...mir([horn([[.2, .3, .18], [.36, .52, .28], [.28, .62, .26]], .13, 0)]).slice(0, 1)] },
  // the hollow king: a ring of crown points round an empty middle
  hollowking: { n: 6, parts: () => [plate([[-.5, .34], [-.5, .5], [.5, .5], [.5, .34]], .28, 2, .18), horn([[0, .44, .3], [0, .56, .56], [0, .66, .8]], .2, 2), gem(0, .7, .08, 0, .82, 1), gem(.5, .42, .09, 'g', .36)] },
  // a moth: four wings with eyespots and feathered antennae
  duskmoth: { n: 2, parts: () => mir([plate([[.03, .3], [.12, .66], [.3, .8], [.44, .66], [.36, .46], [.14, .3]], .3, 2, .08), plate([[.04, .24], [.34, .32], [.42, .44], [.3, .48], [.12, .36]], .2, 0, .08), gem(.28, .62, .13, 1, .34, .4), gem(.28, .62, .06, 'g', .4, .6), horn([[.02, .34, .4], [.07, .58, .54], [.17, .7, .48]], .05, 'm', .03)]) },
  // the sovereign dragon: a long coil, gold mane and whiskers, holding a pearl
  longwei: { n: 2, parts: () => [horn([[-.62, .3, .14], [-.35, .6, .3], [0, .4, .4], [.3, .62, .46]], .09, 1, .25), horn([[.28, .61, .46], [.42, .64, .5], [.56, .58, .4]], .32, 1, .08), ...[-.42, -.2, .02].map(u => gem(u, .53, .08, 2, .48)), flame(.24, .68, .36, .48, 0, .12), horn([[.5, .62, .46], [.5, .8, .5], [.3, .85, .4]], .035, 2), horn([[.4, .6, .6], [.24, .72, .78]], .08, 2), gem(.72, .5, .17, 'g', .4, 1)] },
  // a hellbender: broad soft head, frilled gills, water rings
  riverjaw: { n: 2, parts: () => [horn([[0, .2, .2], [0, .44, .3], [0, .64, .24]], .42, 0, .3, .5), ...mir([gem(.09, .6, .09, 1, .4), gem(.09, .6, .045, 'g', .46), horn([[.08, .4, .3], [.26, .5, .34], [.34, .44, .3]], .1, 2, .02, .45), horn([[.08, .34, .3], [.24, .36, .34], [.3, .28, .28]], .09, 2, .02, .45), horn([[.1, .28, .24], [.18, .2, .3]], .08, 2, .02, .45)]), gem(.5, .5, .1, 'g', .14, .5)] },
  // a fire salamander: a lizard with a burning back and tail
  emberskink: { n: 2, parts: () => [horn([[-.5, .66, .16], [-.28, .48, .28], [0, .5, .34], [.22, .52, .34]], .03, 1, .24), horn([[.2, .52, .34], [.32, .53, .36], [.46, .46, .26]], .28, 1, .08, .6), ...[-.34, -.16, .02].map((u, i) => flame(u, .54, .26, .36 + i * .04, i === 1 ? 2 : 0)), ...mir([gem(.02, .62, .09, 2, .22)]), gem(.36, .6, .06, 'g', .48)] },
  // an orchid mantis: pale petals and two folded scythe arms
  orchid: { n: 3, parts: () => [leaf(.5, .22, .7, .2, .16, 0), leaf(.5, .24, .52, .1, .26, 1), ...mir([horn([[.03, .26, .28], [.2, .52, .56], [.1, .68, .48]], .1, 2, .08), horn([[.1, .68, .48], [.26, .74, .4], [.34, .56, .2]], .13, 1, .012, .35)]), gem(0, .27, .13, 2, .34), gem(0, .6, .08, 'g', .2)] },
  // a rhinoceros beetle: split horn, wing cases
  kabuto: { n: 2, parts: () => [...mir([plate([[.015, .2], [.015, .62], [.18, .64], [.3, .46], [.2, .22]], .28, 0, .2)]), horn([[0, .26, .42], [0, .52, .56], [0, .74, .66], [0, .86, .9]], .3, 1, .09), ...mir([horn([[0, .82, .82], [.1, .93, .92]], .12, 1)]), gem(0, .24, .2, 1, .4)] },
  // the sky dragon already lies along its own blade (body.js 'wyrm'); give it only the storm's pearl ring
  zephyrax: { n: 3, parts: () => [gem(.5, .34, .12, 'g', .3, 1)] },
};
function leafSwept(u, r, len, h, mat) { return plate([[u, r], [u - len * .5, r + .14], [u - len, r + .12], [u - len * .55, r + .02], [u - len * .2, r - .06]], h, mat, .07); }

// ---- geometry ----
// c: { R (m), dir, top(angle, radius cm) -> z, lobes, mats(key) }
export function drawCrest(spec, c) {
  const { blade, who } = spec.crest || {}, g = new THREE.Group(), NR = c.R.length, Rat = a => c.R[((Math.round(a / TAU * NR) % NR) + NR) % NR] * 100, buckets = new Map(), put = (mat, geo) => { let b = buckets.get(mat); if (!b) buckets.set(mat, b = { pos: [], idx: [] }); const base = b.pos.length / 3; for (const v of geo.pos) b.pos.push(v); for (const i of geo.idx) b.idx.push(base + i); };
  // the tip of each lobe, so the sculpture sits on the blade's own points
  const peak = n => { let best = 0, a0 = 0; const lobes = Math.max(1, c.lobes); for (let i = 0; i < NR / lobes; i++) if (c.R[i] > best) { best = c.R[i]; a0 = i / NR * TAU; } return n === lobes || lobes % n === 0 ? a0 : 0; };
  const layer = (parts, n, lift = 1) => {
    const step = TAU / n, a0 = peak(n);
    for (let s = 0; s < n; s++) {
      const at = (u, r, h) => { h *= lift; const a = a0 + s * step + c.dir * u * step, rr = Math.min(.995, r) * Rat(a); return [rr * Math.cos(a), rr * Math.sin(a), c.top(a, rr) + h]; };
      for (const q of parts) put(q.mat, q.k === 'horn' ? hornGeo(q, at) : q.k === 'plate' ? plateGeo(q, at) : gemGeo(q, at));
    }
  };
  if (EDGES[blade]) { let n = Math.max(1, c.lobes); if (blade === 'halo') n = 9; layer(EDGES[blade](), n); }
  if (CROWNS[who]) layer(CROWNS[who].parts(), CROWNS[who].n, 1.5);
  for (const [key, b] of buckets) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); geo.setIndex(b.idx); const flat = geo.toNonIndexed(); geo.dispose(); flat.computeVertexNormals(); const m = new THREE.Mesh(flat, c.mats(key)); m.castShadow = true; g.add(m); }
  return g;
}
function hornGeo(q, at) {
  const curve = new THREE.CatmullRomCurve3(q.pts.map(p => new THREE.Vector3(...at(...p)))), N = 6 + q.pts.length * 3, M = 7, pos = [], idx = [], T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= N; i++) { const k = i / N, p = curve.getPoint(k), w = (q.w + (q.w1 - q.w) * Math.pow(k, 1.25)) / 2; curve.getTangent(k, T); A.crossVectors(T, Z); if (A.lengthSq() < 1e-6) A.set(1, 0, 0); A.normalize(); B.crossVectors(A, T).normalize(); for (let j = 0; j < M; j++) { const t = j / M * TAU, x = Math.cos(t) * w, y = Math.sin(t) * w * q.flat; pos.push(p.x + A.x * x + B.x * y, p.y + A.y * x + B.y * y, p.z + A.z * x + B.z * y); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, b, d, a, d, c); }
  for (const [ring, k, flip] of [[0, 0, 1], [N * M, 1, 0]]) { const p = curve.getPoint(k), o = pos.length / 3; pos.push(p.x, p.y, p.z); for (let j = 0; j < M; j++) { const a = ring + j, b = ring + (j + 1) % M; idx.push(o, flip ? b : a, flip ? a : b); } }
  return { pos, idx };
}
function plateGeo(q, at) {
  // walk the outline finely in (u, r) so long edges bend round the blade
  const P = []; q.pts.forEach(([u, r], i) => { const [U, R2] = q.pts[(i + 1) % q.pts.length], n = Math.max(1, Math.ceil(Math.hypot((U - u) * 2.5, R2 - r) / .09)); for (let j = 0; j < n; j++) P.push(new THREE.Vector2(u + (U - u) * j / n, r + (R2 - r) * j / n)); });
  const n = P.length, pos = [], idx = [], tris = THREE.ShapeUtils.triangulateShape(P, []), top = P.map(p => at(p.x, p.y, q.h));
  for (const p of top) pos.push(...p); for (const p of top) pos.push(p[0], p[1], p[2] - q.h - .06 > p[2] - q.d - q.h ? p[2] - q.h - .06 : p[2] - q.d - q.h);
  for (const [a, b, c] of tris) { const A = top[a], B = top[b], C = top[c], up = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0; up ? idx.push(a, b, c) : idx.push(a, c, b); }
  let area = 0; for (let i = 0; i < n; i++) { const a = top[i], b = top[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; area > 0 ? idx.push(i, i + n, j + n, i, j + n, j) : idx.push(i, j + n, i + n, i, j, j + n); }
  return { pos, idx };
}
function gemGeo(q, at) {
  const [x, y, z] = at(q.u, q.r, q.h), r = q.s / 2 * 1.35, M = 8, pos = [x, y, z + r * q.squash, x, y, z - r * q.squash], idx = [];
  for (let j = 0; j < M; j++) { const t = j / M * TAU; pos.push(x + Math.cos(t) * r, y + Math.sin(t) * r, z); }
  for (let j = 0; j < M; j++) { const a = 2 + j, b = 2 + (j + 1) % M; idx.push(0, a, b, 1, b, a); }
  return { pos, idx };
}
