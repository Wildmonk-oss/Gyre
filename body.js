// What a top looks like between its real outline and the floor: the cross-section of the blade, armour or fins on it, and the base under it.
// Looks only. The simulator never reads any of this; the widest line of every body is the outline it collides, and nothing sticks out past it by more than a hair.
// Used when a spec carries `look: { body, h, tall, trim }`. Lengths in cm (scene units), angles in radians.
import * as THREE from 'three';
const TAU = Math.PI * 2, fr = x => x - Math.floor(x), tri = x => Math.abs(fr(x) - .5) * 2, box = (x, w, s = .05) => { const u = fr(x); return Math.max(0, Math.min(1, u / s, (w - u) / s)); };

// p: the side of the blade from bottom to top, [inset from the outline, height 0-1, how deep the pattern cuts here]. m: the pattern, 0-1, by angle a, height k,
// lobes n and spin direction s. band: coloured stripes [from, to, inset, colour]. The rest are things bolted on.
// torn: straight cuts between uneven heights, never the same twice round the rim
const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); }, torn = (a, n, sd = 0) => { const u = fr(a / TAU) * n, i = Math.floor(u), f = u - i; return rnd(i + sd) * (1 - f) + rnd((i + 1) % n + sd) * f; }, chip = (a, n, sd = 0) => { const u = fr(a / TAU) * n, i = Math.floor(u); return (u - i) * (.35 + .65 * rnd(i + sd)); };
export const BODIES = {
  // ---- rough ones: broken, torn and stepped, no side like another ----
  crag: { p: [[1.0, 0], [.76, .12, .16], [.5, .26, .24], [.16, .42, .26], [0, .52, .05], [0, .7, .05], [.05, .74, .24], [.2, .86, .22], [.3, .88, .1], [.44, 1, .12]], m: (a, k) => torn(a, 23, Math.round(k * 9) * 31) },
  wreck: { p: [[1.0, 0], [.9, .14, .1], [.62, .16, .18], [.56, .34, .18], [.24, .36, .26], [.2, .5, .26], [0, .53], [0, .66], [.02, .68, .3], [.06, .86, .3], [.26, .88, .16], [.34, 1, .1]], m: (a, k, n, s) => k < .3 ? box(a * 7 / TAU + .3, .4, .03) : k < .52 ? chip(s * a, 9, 5) : chip(s * a, 13, 40), band: [[.2, .32, .52, 2]], bolts: [7, .46, .13] },
  mauler: { p: [[1.0, 0], [.8, .1, .14], [.8, .22, .14], [.42, .24, .2], [.42, .42, .2], [0, .46], [0, .6], [.04, .62, .28], [.04, .78, .28], [.24, .8, .26], [.24, .96, .26], [.36, 1, .06]], m: (a, k, n, s) => k < .23 ? chip(s * a, 14, 2) : k < .43 ? chip(-s * a, 11, 9) : k < .79 ? chip(s * a, 17, 20) : chip(-s * a, 12, 60), band: [[.48, .56, -.012, 0]] },
  splinter: { p: [[1.05, 0], [.6, .16, .2], [.14, .38, .3], [0, .44, .03], [0, .48, .03], [.08, .52, .34], [.34, .66, .34], [.38, .7, .1], [.8, 1, .1]], m: (a, k, n, s) => chip(s * a, k < .4 ? 13 : 19, Math.round(k * 5) * 17) },
  volt: { p: [[1.05, 0], [.55, .18, .12], [.1, .38, .22], [0, .43], [0, .48], [.1, .52, .3], [.3, .6, .3], [.34, .74, .24], [.7, .8, .16], [.8, 1]], m: (a, k, n, s) => tri(a * n / TAU + s * [0, .3, .05, .4][Math.round(k * 11) % 4]) * (.5 + .5 * torn(a, 11, 4)), band: [[.545, .585, .18, 2]] },
  husk: { p: [[1.0, 0], [.7, .14, .2], [.34, .3, .28], [.05, .46, .2], [0, .52], [0, .68], [.04, .72, .3], [.22, .84, .3], [.26, .88, .1], [.5, 1, .08]], m: (a, k, n, s) => chip(s * (a + k * .6), 16, Math.round(k * 7) * 13), band: [[.55, .6, -.012, 2]] },
  spine: { p: [[1.0, 0], [.62, .16, .16], [.24, .36, .28], [0, .5, .04], [0, .6, .04], [.12, .68, .34], [.36, .86, .3], [.56, 1, .06]], m: (a, k, n, s) => tri(a * (n * 2 + 1) / TAU + s * k * 1.4) * (.45 + .55 * torn(a, 9, 70)) },
  // ---- tanks: broad shoulders, a heavy belly, drawn in hard toward the tip ----
  bastion: { p: [[1.0, 0], [.62, .16], [.34, .33], [.05, .46, .15], [0, .5, .15], [0, .84, .15], [.07, .88, .1], [.22, .94], [.3, 1]], m: (a, k, n) => box(a * 9 / TAU, .16, .04), band: [[.12, .3, .52, 0]], bolts: [9, .42, .1], under: 1 },
  tread: { p: [[1.0, 0], [.66, .17], [.6, .2], [.2, .4], [0, .47, .17], [0, .66, .17], [0, .87, .17], [.16, .93], [.3, 1]], m: (a, k, n, s) => box(a * 20 / TAU + s * Math.abs(k - .66) * 2.4, .42, .08), band: [[.2, .38, .32, 2]], bolts: [6, .46, .12] },
  dread: { p: [[1.0, 0], [.94, .15], [.68, .17], [.62, .33], [.36, .35], [.3, .51], [.02, .53], [0, .56], [0, .86], [.1, .9], [.1, .95], [.24, 1]], m: () => 0, band: [[.36, .49, .27, 0], [.18, .31, .59, 2]], plates: [8, .71, .26, 0], under: 1 },
  boulder: { p: [[1.0, 0], [.74, .13, .08], [.42, .28, .14], [.14, .45, .16], [0, .6, .14], [.04, .76, .16], [.2, .9, .12], [.42, 1]], m: (a, k, n) => tri(a * 11 / TAU + Math.round(k * 7) * .5), studs: [11, .6, .2] },
  anvil: { p: [[1.0, 0], [.9, .1], [.78, .3], [.5, .44], [.08, .52], [0, .55], [0, .88], [.05, .92], [.26, .94], [.32, 1]], m: () => 0, band: [[.56, .62, -.012, 0], [.8, .86, -.012, 0]], plates: [6, .71, .2, 1], bolts: [6, .52, .15] },
  hull: { p: [[1.0, 0], [.7, .1], [.42, .22], [.2, .36], [.06, .5], [0, .62], [0, .74], [.05, .84], [.16, .93], [.34, 1]], m: () => 0, band: [[.63, .73, -.012, 2]], studs: [18, .5, .09, 1], bolts: [12, .5, .07] },
  // ---- blades: a thin lens that comes to a knife edge, everything raked back from the spin ----
  razor: { p: [[1.05, 0], [.5, .2, .1], [.1, .38, .16], [0, .43], [0, .47], [.12, .52, .2], [.5, .76, .2], [.8, 1]], m: (a, k, n, s) => chip(s * a, 27, Math.round(k * 5) * 7), band: [[.565, .6, .19, 2]], fins: { n: 9, r: .5, len: .8, tall: .26, lean: .9, c: 2 } },
  jet: { p: [[1.05, 0], [.62, .15, .14], [.2, .34, .24], [0, .42, .03], [0, .48, .03], [.16, .54, .3], [.2, .6, .3], [.48, .74, .2], [.78, 1]], m: (a, k, n, s) => chip(s * a, k < .4 ? 11 : 15, k < .4 ? 3 : 44), fins: { n: 0, r: .52, len: 1.15, tall: .34, lean: .5, c: 2 } },
  shuriken: { p: [[1.05, 0], [.55, .18, .1], [.1, .38, .2], [0, .44], [0, .48], [.12, .53, .22], [.42, .72, .26], [.74, 1, .1]], m: (a, k, n, s) => tri(a * n / TAU - s * k * .35) ** 2, fins: { n: 0, r: .58, len: 1.05, tall: .42, lean: .35, c: 2 } },
  delta: { p: [[1.05, 0], [.7, .12, .14], [.3, .32, .26], [0, .42, .03], [0, .47, .03], [.08, .5, .32], [.3, .58, .2], [.34, .68, .3], [.78, 1, .1]], m: (a, k, n, s) => k < .54 ? torn(a, 21, 8) : chip(s * a, 13, 25), band: [[.59, .66, .285, 0]], fins: { n: 0, r: .36, len: .85, tall: .5, lean: .75, c: 0 } },
  whip: { p: [[1.05, 0], [.55, .18, .14], [.1, .38, .16], [0, .44], [0, .48], [.1, .52, .1], [.36, .68, .2], [.76, 1, .16]], m: (a, k, n, s) => box(a * 2 * n / TAU + s * k * 1.1, .3, .12), fins: { n: 0, r: .62, len: 1.3, tall: .36, lean: .7, c: 2 } },
  // ---- the dragon's own: a scaled hide drawn up to a fanged edge, with three serpents lying along the top of it, heads out over the fangs ----
  wyrm: { p: [[1.05, 0], [.66, .14, .1], [.3, .32, .16], [.04, .45, .06], [0, .5], [0, .58], [.08, .64, .1], [.3, .78, .16], [.58, 1, .06]], m: (a, k, n) => tri(a * 24 / TAU + Math.round(k * 9) * .5), band: [[.51, .57, -.012, 2]], serpents: 3 },
  // ---- in between ----
  claw: { p: [[1.0, 0], [.6, .16, .16], [.2, .38, .24], [0, .5, .03], [0, .72, .03], [.1, .78, .28], [.14, .84, .28], [.42, 1, .1]], m: (a, k, n, s) => chip(s * (a + k * .5), 14, k < .5 ? 6 : 33), band: [[.735, .77, .02, 2]], fins: { n: 0, r: .3, len: .7, tall: .24, lean: .3, c: 2 } },
  bell: { p: [[1.0, 0], [.76, .1, .1], [.46, .24, .16], [.18, .42, .16], [0, .6], [0, .74], [.12, .88], [.4, 1]], m: (a, k, n) => .5 - .5 * Math.cos(a * n * 2), band: [[.615, .67, -.012, 0]] },
  turbine: { p: [[1.0, 0], [.7, .13, .12], [.3, .34, .15], [.05, .48, .1], [0, .54], [0, .8], [.1, .88], [.32, 1]], m: (a, k, n, s) => .5 + .5 * Math.cos(a * 22 + s * k * 9), band: [[.88, .94, .12, 2]] },
  gem: { p: [[1.0, 0], [.64, .18, .1], [.2, .42, .16], [0, .52], [0, .58], [.14, .7, .14], [.4, .9, .12], [.6, 1]], m: (a, k, n) => tri(a * n * 2 / TAU + (k > .55 ? .5 : 0)) },
};

const lerpK = (P, q) => { for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const [x, y] = P[i - 1], [X, Y] = P[i]; return X - x < 1e-6 ? Y : y + (Y - y) * (q - x) / (X - x); } return 1; };
const NR = 720, at = (R, a) => R[((Math.round(a / TAU * NR) % NR) + NR) % NR] * 100;

// c: { R outline (m), ri, z0, z1, lo, hi (bevel insets), n lobes, dir, ring(profile, seg, material), metal, plas, colors }. Returns the rim mesh with everything that belongs to it attached,
// and the height of its top face, so the moulded plastic can follow it down to the edge.
export function drawBody(name, c) {
  const B = BODIES[name] || BODIES.bell, { R, ri, z0, z1, n, dir } = c, H = z1 - z0, zk = k => z0 + H * k, belly = B.p.findIndex(q => q[0] === 0), bev = k => (c.lo * (1 - k) + c.hi * k) * .8;
  const prof = [{ r: ri, z: z0 + .05 }, ...B.p.map(([d, k, w], i) => ({ d: d + bev(k), z: zk(k), min: ri + (i > belly ? .2 : .05), f: w ? a => w * B.m(a, k, n, dir) : null })), { r: ri + .16, z: z1 }, { r: ri + .1, z: z1 + .03 }, { r: ri + .02, z: z1 - .1 }];
  const rim = c.ring(prof, NR, c.metal), soft = [rim], up = B.p.slice(belly), top = (a, r) => zk(lerpK(up, Math.max(0, at(R, a) - r))), M = new THREE.Object3D();
  const many = (geo, count, mat, put) => { const m = new THREE.InstancedMesh(geo, mat, count); for (let i = 0; i < count; i++) { M.position.set(0, 0, 0); M.rotation.set(0, 0, 0); M.scale.set(1, 1, 1); put(i, i / count * TAU); M.updateMatrix(); m.setMatrixAt(i, M.matrix); } rim.add(m); return m; }, paint = i => c.plas(c.colors[i], .5, { side: THREE.DoubleSide });
  for (const [k0, k1, d, col] of B.band || []) { const b = c.ring([{ d: d + .05 + bev(k0), z: zk(k0), min: ri + .06 }, { d: d + bev(k0), z: zk(k0) + .02, min: ri + .06 }, { d: d + bev(k1), z: zk(k1) - .02, min: ri + .06 }, { d: d + .05 + bev(k1), z: zk(k1), min: ri + .06 }], 360, paint(col)); rim.add(b); soft.push(b); }
  if (B.bolts) { const [m, d, s] = B.bolts, g = new THREE.CylinderGeometry(s, s * 1.12, .12, 6); g.rotateX(Math.PI / 2); many(g, m, paint(1), (i, a) => { const r = Math.max(ri + .2, at(R, a) - d); M.position.set(r * Math.cos(a), r * Math.sin(a), top(a, r) + .03); M.rotation.z = a; }); }
  if (B.plates) { const [m, k, h, col] = B.plates, g = new THREE.CylinderGeometry(.62, .5, .14, 6, 1); g.scale(1, 1, h / .5); g.rotateZ(-Math.PI / 2); many(g, m, paint(col), (i, a) => { const e = TAU / m * .17, r = Math.min(at(R, a), at(R, a - e), at(R, a + e)) - .035; M.position.set(r * Math.cos(a), r * Math.sin(a), zk(k)); M.rotation.z = a; }); }
  if (B.studs) { const [m, k, s, round] = B.studs, g = round ? new THREE.SphereGeometry(s, 10, 8) : new THREE.ConeGeometry(s, s * 1.5, 5); if (!round) g.rotateZ(-Math.PI / 2); const q = lerpDown(B.p, k); many(g, m, paint(round ? 1 : 2), (i, a) => { const r = at(R, a) - q - (round ? s * .35 : .06); M.position.set(r * Math.cos(a), r * Math.sin(a), zk(k)); M.rotation.z = a; }); }
  // fins: thin sails on the sloping top, low where they meet the air and tall behind
  if (B.fins) { const F = B.fins, m = F.n || Math.max(3, Math.min(8, n <= 3 ? n * 2 : n)), s = new THREE.Shape(); s.moveTo(0, -.12); s.lineTo(-F.len, -.12); s.lineTo(-F.len * 1.18, F.tall); s.quadraticCurveTo(-F.len * .55, F.tall * .5, 0, 0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 1, curveSegments: 8 }); g.translate(F.len * .5, 0, -.025); g.rotateX(Math.PI / 2);
    many(g, m, paint(F.c), (i, a) => { const e = F.len * .22, r = Math.max(ri + .3, Math.min(at(R, a), at(R, a - e), at(R, a + e)) - F.r); M.position.set(r * Math.cos(a), r * Math.sin(a), top(a, r)); M.rotation.z = a + dir * Math.PI / 2 - dir * F.lean * .45; }); }
  if (B.serpents) { const S = B.serpents, m = 17, span = TAU / S * .9, face = dir * Math.PI / 2, along = (i, f) => { const a = i * TAU / S + dir * (f - 1) * span, r = Math.max(ri + .22, at(R, a) - .34 - .16 * (1 - f)); return [a, r, top(a, r) + .1]; }, lay = (geo, mat) => many(geo.scale(1.3, 1.3, 1.3) && geo, S, mat, i => { const [a, r, z] = along(i, 1); M.position.set(r * Math.cos(a), r * Math.sin(a), z + .1); M.rotation.z = a + face; });
    const seg = new THREE.SphereGeometry(1, 10, 8), thorn = new THREE.ConeGeometry(.075, .26, 5); thorn.rotateX(Math.PI / 2); const run = (geo, mat, size, up) => many(geo, S * m, mat, j => { const f = (j % m + .5) / m, [a, r, z] = along(Math.floor(j / m), f * .96), w = .09 + .17 * Math.pow(f, .7); M.position.set(r * Math.cos(a), r * Math.sin(a), z + (up ? w * .9 : 0)); M.rotation.z = a + face; if (size) M.scale.set(.19, w, w * .95); else M.scale.setScalar(.5 + .7 * f); });
    run(seg, paint(0), 1); run(thorn, paint(2), 0, 1);
    const skull = new THREE.ConeGeometry(.21, .62, 8); skull.rotateZ(-Math.PI / 2); skull.scale(1, 1.15, .75); skull.translate(.2, 0, .05); lay(skull, paint(0)); const jaw = new THREE.ConeGeometry(.15, .46, 6); jaw.rotateZ(-Math.PI / 2); jaw.scale(1, 1, .5); jaw.rotateY(.3); jaw.translate(.16, 0, -.09); lay(jaw, paint(1));
    for (const s of [-1, 1]) { const horn = new THREE.ConeGeometry(.055, .52, 6); horn.rotateZ(Math.PI / 2); horn.rotateY(.5); horn.rotateZ(-s * .35); horn.translate(-.2, s * .16, .24); lay(horn, paint(2)); const eye = new THREE.SphereGeometry(.045, 8, 6); eye.translate(.16, s * .13, .13); lay(eye, paint(2)); } }
  const shape = rim.userData.reshape; rim.userData.reshape = R2 => { shape(R2); for (const b of soft) if (b !== rim) b.userData.reshape(R2); }; return { rim, top, foot: Math.max(ri, Math.min(...Array.from(R)) * 100 - 1.0) };
}
const lerpDown = (P, k) => { for (let i = 1; i < P.length; i++) if (k <= P[i][1]) { const [x, y] = P[i - 1], [X, Y] = P[i]; return x + (X - x) * (k - y) / (Y - y || 1); } return 0; };

// The base, one design per core: it carries the taper on from the blade's belly to the tip. c: { rb radius under the blade, zb its height, cz core height, gr and gz the gear, ring, plas, colors }
export function drawBase(core, c) {
  const { rb, zb, cz, gr } = c, zt = Math.min(c.gz + .2, cz - .06), r0 = gr * .86, h = zb - zt, g = new THREE.Group(), y = k => zt + h * k, w = k => r0 + (rb - r0) * k, main = c.plas(c.colors[1], .5, { side: THREE.DoubleSide }), acc = () => c.plas(c.colors[2], .5, { side: THREE.DoubleSide }), hot = () => c.plas(c.colors[0], .5, { side: THREE.DoubleSide });
  const add = (P, mat, f, seg = 240) => g.add(c.ring(P.map(([r, k, q]) => ({ r, z: y(k), f: q && f ? a => q * f(a, k) : null })), seg, mat)), M = new THREE.Object3D();
  const many = (geo, count, mat, put) => { const m = new THREE.InstancedMesh(geo, mat, count); for (let i = 0; i < count; i++) { M.position.set(0, 0, 0); M.rotation.set(0, 0, 0); put(i, i / count * TAU); M.updateMatrix(); m.setMatrixAt(i, M.matrix); } g.add(m); };
  if (core === 'tri' ) {                                       // three keels on a slim cone
    add([[r0, 0], [w(.18), .3], [w(.42), .7], [w(.6), 1.04]], main); const s = new THREE.Shape([[r0 * .8, y(.02)], [w(.42), y(.12)], [rb * .98, y(.8)], [rb * .98, y(1.05)], [r0 * .8, y(1.05)]].map(q => new THREE.Vector2(...q))), k = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 1 }); k.translate(0, 0, -.1); k.rotateX(Math.PI / 2); many(k, 3, acc(), (i, a) => { M.rotation.z = a; });
  } else if (core === 'quad') {                                // a stepped block with four feet
    const f = a => box(a * 4 / TAU, .34, .06); add([[r0, 0], [w(.34), .06, .16], [w(.36), .34, .16], [w(.66), .38, .24], [w(.68), .68, .24], [w(.98), .72, .3], [w(1), 1.04, .3]], main, f); add([[w(.3), .4], [w(.62), .44], [w(.62), .64], [w(.3), .68]], acc());
  } else if (core === 'penta') {                               // five petals opening upward
    const f = a => .5 - .5 * Math.cos(a * 5); add([[r0, 0, .02], [w(.14), .2, .1], [w(.36), .46, .24], [w(.7), .76, .4], [w(1), 1.0, .46], [w(.96), 1.05, .46]], hot(), f); add([[r0, 0], [w(.2), .4], [w(.5), .8], [w(.62), 1.04]], main);
  } else if (core === 'nona') {                                // a turbine: eighteen twisted ribs
    add([[r0, 0], [w(.3), .22, .1], [w(.62), .52, .16], [w(.9), .82, .18], [w(1), 1.04, .14]], main, (a, k) => .5 + .5 * Math.cos(a * 18 + k * 3.2), 540); add([[w(.86), .93], [w(1.0), .94], [w(1.01), 1.0], [w(.86), 1.03]], acc());
  } else if (core === 'low') {                                 // a flat saucer with slots cut through its edge
    add([[r0, 0], [w(.4), .12], [w(.82), .5, .22], [w(1), .7, .3], [w(1), .9, .3], [w(.9), 1.04]], hot(), a => box(a * 12 / TAU, .3, .06), 360); add([[r0, .1], [w(.72), .62], [w(.72), 1.0]], main);
  } else {                                                     // high: a tall stack of rings, like a spring
    const P = [[r0, 0]]; for (let i = 0; i < 4; i++) { const k = i / 4; P.push([w(.12 + k * .9), k + .03], [w(.2 + k * .98), k + .09], [w(.2 + k * .98), k + .16], [w(.06 + k * .85), k + .21]); } add(P.map(([r, k]) => [Math.min(r, rb), k]), main); add([[w(.1), .44], [w(.52), .47], [w(.52), .5], [w(.1), .53]], acc());
  } return g;
}
// gear teeth under the base: how many, and how wide, long and tall (mm / 10)
export const TEETH = { needle: [6, .16, .1, .12], ball: [10, .16, .08, .16], orb: [28, .06, .06, .2], taper: [8, .22, .07, .17], flat: [16, .11, .07, .17], dash: [12, .2, .1, .2], rubber: [5, .34, .09, .18], bearing: [36, .045, .05, .12] };
