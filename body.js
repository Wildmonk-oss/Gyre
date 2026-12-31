// What a top looks like between its real outline and the floor: the cross-section of the bare metal blade, and the base under it. The plastic on top is in cover.js.
// Looks only. The simulator never reads any of this; the outline it collides is as far out as anything reaches, and nothing sticks out past it by more than a hair.
// Used when a spec carries `look: { body, h }`. Lengths in cm (scene units), angles in radians.
import * as THREE from 'three';
const TAU = Math.PI * 2, fr = x => x - Math.floor(x), tri = x => Math.abs(fr(x) - .5) * 2, box = (x, w, s = .05) => { const u = fr(x); return Math.max(0, Math.min(1, u / s, (w - u) / s)); };

// p: the side of the blade from bottom to top, [inset from the outline, height 0-1, how deep the pattern cuts here]. m: the pattern, 0-1, by angle a, height k,
// lobes n and spin direction s.
// torn: straight cuts between uneven heights, never the same twice round the rim
const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); }, torn = (a, n, sd = 0) => { const u = fr(a / TAU) * n, i = Math.floor(u), f = u - i; return rnd(i + sd) * (1 - f) + rnd((i + 1) % n + sd) * f; }, chip = (a, n, sd = 0) => { const u = fr(a / TAU) * n, i = Math.floor(u); return (u - i) * (.35 + .65 * rnd(i + sd)); };
export const BODIES = {
  // ---- rough ones: broken, torn and stepped, no side like another ----
  crag: { p: [[1.0, 0], [.76, .12, .16], [.5, .26, .24], [.16, .42, .26], [0, .52, .05], [0, .7, .05], [.05, .74, .24], [.2, .86, .22], [.3, .88, .1], [.44, 1, .12]], m: (a, k) => torn(a, 23, Math.round(k * 9) * 31) },
  wreck: { p: [[1.0, 0], [.9, .14, .1], [.62, .16, .18], [.56, .34, .18], [.24, .36, .26], [.2, .5, .26], [0, .53], [0, .66], [.02, .68, .3], [.06, .86, .3], [.26, .88, .16], [.34, 1, .1]], m: (a, k, n, s) => k < .3 ? box(a * 7 / TAU + .3, .4, .03) : k < .52 ? chip(s * a, 9, 5) : chip(s * a, 13, 40) },
  mauler: { p: [[1.0, 0], [.8, .1, .14], [.8, .22, .14], [.42, .24, .2], [.42, .42, .2], [0, .46], [0, .6], [.04, .62, .28], [.04, .78, .28], [.24, .8, .26], [.24, .96, .26], [.36, 1, .06]], m: (a, k, n, s) => k < .23 ? chip(s * a, 14, 2) : k < .43 ? chip(-s * a, 11, 9) : k < .79 ? chip(s * a, 17, 20) : chip(-s * a, 12, 60) },
  splinter: { p: [[1.05, 0], [.6, .16, .2], [.14, .38, .3], [0, .44, .03], [0, .48, .03], [.08, .52, .34], [.34, .66, .34], [.38, .7, .1], [.8, 1, .1]], m: (a, k, n, s) => chip(s * a, k < .4 ? 13 : 19, Math.round(k * 5) * 17) },
  volt: { p: [[1.05, 0], [.55, .18, .12], [.1, .38, .22], [0, .43], [0, .48], [.1, .52, .3], [.3, .6, .3], [.34, .74, .24], [.7, .8, .16], [.8, 1]], m: (a, k, n, s) => tri(a * n / TAU + s * [0, .3, .05, .4][Math.round(k * 11) % 4]) * (.5 + .5 * torn(a, 11, 4)) },
  husk: { p: [[1.0, 0], [.7, .14, .2], [.34, .3, .28], [.05, .46, .2], [0, .52], [0, .68], [.04, .72, .3], [.22, .84, .3], [.26, .88, .1], [.5, 1, .08]], m: (a, k, n, s) => chip(s * (a + k * .6), 16, Math.round(k * 7) * 13) },
  spine: { p: [[1.0, 0], [.62, .16, .16], [.24, .36, .28], [0, .5, .04], [0, .6, .04], [.12, .68, .34], [.36, .86, .3], [.56, 1, .06]], m: (a, k, n, s) => tri(a * (n * 2 + 1) / TAU + s * k * 1.4) * (.45 + .55 * torn(a, 9, 70)) },
  // ---- tanks: broad shoulders, a heavy belly, drawn in hard toward the tip ----
  bastion: { p: [[1.0, 0], [.62, .16], [.34, .33], [.05, .46, .15], [0, .5, .15], [0, .84, .15], [.07, .88, .1], [.22, .94], [.3, 1]], m: (a, k, n) => box(a * 9 / TAU, .16, .04) },
  tread: { p: [[1.0, 0], [.66, .17], [.6, .2], [.2, .4], [0, .47, .17], [0, .66, .17], [0, .87, .17], [.16, .93], [.3, 1]], m: (a, k, n, s) => box(a * 20 / TAU + s * Math.abs(k - .66) * 2.4, .42, .08) },
  dread: { p: [[1.0, 0], [.94, .15], [.68, .17], [.62, .33], [.36, .35], [.3, .51], [.02, .53], [0, .56], [0, .86], [.1, .9], [.1, .95], [.24, 1]], m: () => 0 },
  boulder: { p: [[1.0, 0], [.74, .13, .08], [.42, .28, .14], [.14, .45, .16], [0, .6, .14], [.04, .76, .16], [.2, .9, .12], [.42, 1]], m: (a, k, n) => tri(a * 11 / TAU + Math.round(k * 7) * .5) },
  anvil: { p: [[1.0, 0], [.9, .1], [.78, .3], [.5, .44], [.08, .52], [0, .55], [0, .88], [.05, .92], [.26, .94], [.32, 1]], m: () => 0 },
  hull: { p: [[1.0, 0], [.7, .1], [.42, .22], [.2, .36], [.06, .5], [0, .62], [0, .74], [.05, .84], [.16, .93], [.34, 1]], m: () => 0 },
  // ---- blades: a thin lens that comes to a knife edge, everything raked back from the spin ----
  razor: { p: [[1.05, 0], [.5, .2, .1], [.1, .38, .16], [0, .43], [0, .47], [.12, .52, .2], [.5, .76, .2], [.8, 1]], m: (a, k, n, s) => chip(s * a, 27, Math.round(k * 5) * 7) },
  jet: { p: [[1.05, 0], [.62, .15, .14], [.2, .34, .24], [0, .42, .03], [0, .48, .03], [.16, .54, .3], [.2, .6, .3], [.48, .74, .2], [.78, 1]], m: (a, k, n, s) => chip(s * a, k < .4 ? 11 : 15, k < .4 ? 3 : 44) },
  shuriken: { p: [[1.05, 0], [.55, .18, .1], [.1, .38, .2], [0, .44], [0, .48], [.12, .53, .22], [.42, .72, .26], [.74, 1, .1]], m: (a, k, n, s) => tri(a * n / TAU - s * k * .35) ** 2 },
  delta: { p: [[1.05, 0], [.7, .12, .14], [.3, .32, .26], [0, .42, .03], [0, .47, .03], [.08, .5, .32], [.3, .58, .2], [.34, .68, .3], [.78, 1, .1]], m: (a, k, n, s) => k < .54 ? torn(a, 21, 8) : chip(s * a, 13, 25) },
  whip: { p: [[1.05, 0], [.55, .18, .14], [.1, .38, .16], [0, .44], [0, .48], [.1, .52, .1], [.36, .68, .2], [.76, 1, .16]], m: (a, k, n, s) => box(a * 2 * n / TAU + s * k * 1.1, .3, .12) },
  // ---- the dragon's own: a scaled hide drawn up to a fanged edge, with three serpents lying along the top of it, heads out over the fangs ----
  wyrm: { p: [[1.05, 0], [.66, .14, .1], [.3, .32, .16], [.04, .45, .06], [0, .5], [0, .58], [.08, .64, .1], [.3, .78, .16], [.58, 1, .06]], m: (a, k, n) => tri(a * 24 / TAU + Math.round(k * 9) * .5) },
  // ---- built up: stacked, ribbed, shingled ----
  tier: { p: [[1.0, 0], [.72, .1], [.72, .2], [.36, .22], [.36, .4], [0, .43], [0, .66], [.26, .69], [.26, .84], [.54, .87], [.56, 1]], m: () => 0 },
  saucer: { p: [[1.05, 0], [.6, .16], [.22, .34], [0, .45], [0, .53], [.2, .66], [.52, .82], [.95, 1]], m: () => 0 },
  crystal: { p: [[1.0, 0], [.52, .2, .22], [.12, .42, .26], [0, .48, .02], [0, .6, .02], [.08, .66, .34], [.26, .86, .3], [.54, 1, .1]], m: (a, k) => tri(a * 9 / TAU + (k > .55 ? .5 : 0)) },
  vent: { p: [[1.0, 0], [.68, .14], [.42, .18, .2], [.14, .42, .3], [0, .47], [0, .58], [.04, .62, .3], [.08, .84, .3], [.26, .9], [.4, 1]], m: (a, k) => box(a * 32 / TAU, .46, .1) },
  rope: { p: [[1.0, 0], [.64, .15, .12], [.24, .34, .2], [0, .48, .05], [0, .64, .05], [.1, .76, .2], [.3, .9, .18], [.52, 1, .05]], m: (a, k, n, s) => .5 + .5 * Math.cos(a * 15 + s * k * 13) },
  shingle: { p: [[1.0, 0], [.72, .12, .12], [.5, .16, .2], [.3, .32, .2], [.12, .36, .2], [0, .48, .04], [0, .6, .04], [.04, .64, .24], [.18, .78, .24], [.2, .82, .24], [.42, 1, .12]], m: (a, k, n, s) => fr(s * a * 18 / TAU + (Math.round(k * 5) % 2) * .5) },
  // ---- in between ----
  claw: { p: [[1.0, 0], [.6, .16, .16], [.2, .38, .24], [0, .5, .03], [0, .72, .03], [.1, .78, .28], [.14, .84, .28], [.42, 1, .1]], m: (a, k, n, s) => chip(s * (a + k * .5), 14, k < .5 ? 6 : 33) },
  bell: { p: [[1.0, 0], [.76, .1, .1], [.46, .24, .16], [.18, .42, .16], [0, .6], [0, .74], [.12, .88], [.4, 1]], m: (a, k, n) => .5 - .5 * Math.cos(a * n * 2) },
  turbine: { p: [[1.0, 0], [.7, .13, .12], [.3, .34, .15], [.05, .48, .1], [0, .54], [0, .8], [.1, .88], [.32, 1]], m: (a, k, n, s) => .5 + .5 * Math.cos(a * 22 + s * k * 9) },
  gem: { p: [[1.0, 0], [.64, .18, .1], [.2, .42, .16], [0, .52], [0, .58], [.14, .7, .14], [.4, .9, .12], [.6, 1]], m: (a, k, n) => tri(a * n * 2 / TAU + (k > .55 ? .5 : 0)) },
};

const lerpK = (P, q) => { for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const [x, y] = P[i - 1], [X, Y] = P[i]; return X - x < 1e-6 ? Y : y + (Y - y) * (q - x) / (X - x); } return 1; };
const NR = 720, at = (R, a) => R[((Math.round(a / TAU * NR) % NR) + NR) % NR] * 100;

// c: { R outline (m), build how high it stands (BUILDS in rogue/data.js), base the narrower one it is drawn with when it carries wings (plates.js), ri, z0, z1, lo, hi (bevel insets), n lobes, dir, ring(profile, seg, material), metal }. Returns the rim mesh, and the height of its top face so the cover can
// follow it down to the edge.
export function drawBody(name, c) {
  const B = BODIES[name] || BODIES.bell, { R, ri, z0, z1, n, dir } = c, base = c.base || R, ix = a => ((Math.round(a / TAU * NR) % NR) + NR) % NR, back = a => (R[ix(a)] - base[ix(a)]) * 100, cut = base !== R, H = z1 - z0, zk = k => z0 + H * k, bev = k => (c.lo * (1 - k) + c.hi * k) * .8, low = Math.min(...base) * 100, foot = cut ? 1.08 : Math.max(ri, low - 1.0);
  let p = B.p; if (cut) {                                       // with wings there is no wall anywhere: one long cone from the edge down to the base, and a low dome above it. The body's own steps show in it as terraces, more or less of them (build.step), never upright
    const f = B.p.findIndex(q => q[0] === 0), l = B.p.findLastIndex(q => q[0] === 0), a = B.p[f][1], b = B.p[l][1], { m = .64, step: q = .3 } = c.build || {}, D = low - foot - .04, U = low - ri - .2, d0 = B.p[0][0], d1 = B.p.at(-1)[0] || 1;
    p = [...B.p.slice(0, f).map(([d, k, w = 0]) => [D * ((1 - q) * (1 - k / a) + q * d / d0), k / a * m, w * .4]), [0, m, 0], ...B.p.slice(l + 1).map(([d, k, w = 0]) => { const u = (k - b) / (1 - b); return [U * ((1 - q) * u + q * d / d1), m + u * (1 - m), w * .4]; })];
  }
  const belly = p.findIndex(q => q[0] === 0), prof = [cut ? { r: foot - .3, z: z0 - .02 } : { r: ri, z: z0 + .05 }, ...p.map(([d, k, w], i) => ({ d: d + bev(k), z: zk(k), min: cut ? i > belly ? ri + .1 : .9 : ri + (i > belly ? .2 : .05), f: cut ? w ? a => w * B.m(a, k, n, dir) + back(a) : back : w ? a => w * B.m(a, k, n, dir) : null })), { r: ri + (cut ? .06 : .16), z: z1 }, { r: ri + .1, z: z1 + .03 }, { r: ri + .02, z: z1 - .1 }];
  const rim = c.ring(prof, NR, c.metal), up = p.slice(belly), top = (a, r) => zk(lerpK(up, Math.max(0, at(base, a) - r)));
  return { rim, top, belly: zk((p[belly][1] + p.findLast(q => q[0] === 0)[1]) / 2), foot };
}

// The base, one design per core: it carries the taper on from the blade's belly to the tip. c: { rb radius under the blade, zb its height, cz core height, gr and gz the gear, ring, plas, colors }
// d: what kind of ratchet it is, when it is one of the numbered ones (rogue/xparts.js): teeth, metal, hold
export function drawBase(core, c, d) {
  if (d?.nums) { const n = d.teeth; core = d.metal ? 'metal' : n === 0 ? 'zero' : n <= 3 && core !== 'high' ? 'tri' : n === 4 && core !== 'low' ? 'quad' : n >= 5 && n <= 7 ? 'penta' : n === 8 ? 'octa' : n === 9 ? 'nona' : core; }
  const count = d?.teeth;
  const { rb, zb, cz, gr } = c, zt = Math.min(c.gz + .2, cz - .06), r0 = gr * .86, h = zb - zt, g = new THREE.Group(), y = k => zt + h * k, w = k => r0 + (rb - r0) * k, main = c.plas(c.colors[1], .5, { side: THREE.DoubleSide }), acc = () => c.plas(c.colors[2], .5, { side: THREE.DoubleSide }), hot = () => c.plas(c.colors[0], .5, { side: THREE.DoubleSide });
  const add = (P, mat, f, seg = 240) => g.add(c.ring(P.map(([r, k, q]) => ({ r, z: y(k), f: q && f ? a => q * f(a, k) : null })), seg, mat)), M = new THREE.Object3D();
  const many = (geo, count, mat, put) => { const m = new THREE.InstancedMesh(geo, mat, count); for (let i = 0; i < count; i++) { M.position.set(0, 0, 0); M.rotation.set(0, 0, 0); put(i, i / count * TAU); M.updateMatrix(); m.setMatrixAt(i, M.matrix); } g.add(m); };
  if (core === 'tri' ) {                                       // three keels on a slim cone
    add([[r0, 0], [w(.18), .3], [w(.42), .7], [w(.6), 1.04]], main); const s = new THREE.Shape([[r0 * .8, y(.02)], [w(.34), y(.16)], [rb * 1.02, y(.98)], [rb * .8, y(1.05)], [r0 * .8, y(1.05)]].map(q => new THREE.Vector2(...q))), k = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .04, bevelSize: .03, bevelSegments: 1 }); k.translate(0, 0, -.1); k.rotateX(Math.PI / 2); if (count === 1) k.scale(1, 2.2, 1); many(k, count || 3, acc(), (i, a) => { M.rotation.z = a; });
  } else if (core === 'quad') {                                // a stepped block with four feet
    const f = a => box(a * 4 / TAU, .34, .06); add([[r0, 0], [w(.26), .2, .1], [w(.44), .36, .16], [w(.62), .62, .2], [w(.84), .78, .24], [w(1), 1.04, .26]], main, f); add([[w(.3), .4], [w(.56), .5], [w(.68), .62], [w(.4), .68]], acc());
  } else if (core === 'penta') {                               // five petals opening upward
    const f = a => .5 - .5 * Math.cos(a * (count || 5)); add([[r0, 0, .02], [w(.14), .2, .1], [w(.36), .46, .24], [w(.7), .76, .4], [w(1), 1.0, .46], [w(.96), 1.05, .46]], hot(), f); add([[r0, 0], [w(.2), .4], [w(.5), .8], [w(.62), 1.04]], main);
  } else if (core === 'nona') {                                // a turbine: eighteen twisted ribs
    add([[r0, 0], [w(.3), .22, .1], [w(.62), .52, .16], [w(.9), .82, .18], [w(1), 1.04, .14]], main, (a, k) => .5 + .5 * Math.cos(a * 18 + k * 3.2), 540); add([[w(.86), .93], [w(1.0), .94], [w(1.01), 1.0], [w(.86), 1.03]], acc());
  } else if (core === 'zero') {                                // a smooth bell with nothing sticking out
    add([[r0, 0], [w(.34), .16], [w(.74), .5], [w(.96), .84], [w(1), 1.04]], main); add([[w(.7), .46], [w(.84), .6], [w(.86), .66], [w(.72), .56]], acc());
  } else if (core === 'octa') {                                // a thick eight-sided plate
    const f = a => 1 - Math.cos(((a * 8 / TAU + .5) % 1 - .5) * TAU / 8); add([[r0, 0], [w(.4), .24]], main); add([[w(.5), .26, 1.2], [w(1), .4, 1.6], [w(1.02), .74, 1.6], [w(.9), 1.04, 1.4]], hot(), f, 480); add([[w(.4), .24], [w(.5), .26]], acc());
  } else if (core === 'metal') {                               // a steel collar, milled all round
    const steel = c.metal || main; add([[r0, 0], [w(.4), .3]], main); add([[w(.44), .3], [w(.92), .42, .06], [w(1), .52, .1], [w(1), .82, .1], [w(.9), .94, .06], [w(.6), 1.04]], steel, a => box(a * 24 / TAU, .5, .1), 480); add([[w(.44), .27], [w(.7), .33], [w(.7), .37], [w(.44), .34]], acc());
  } else if (core === 'low') {                                 // a flat saucer with slots cut through its edge
    add([[r0, 0], [w(.4), .12], [w(.72), .5, .16], [w(.9), .78, .22], [w(1), .98, .22], [w(.9), 1.04]], hot(), a => box(a * 12 / TAU, .3, .06), 360); add([[r0, .1], [w(.72), .62], [w(.72), 1.0]], main);
  } else {                                                     // high: a tall stack of rings, like a spring
    const P = [[r0, 0]]; for (let i = 0; i < 4; i++) { const k = i / 4; P.push([w(.1 + k * .9), k + .05], [w(.24 + k * .92), k + .17], [w(.16 + k * .9), k + .21]); } add(P.map(([r, k]) => [Math.min(r, rb), k]), main); add([[w(.1), .44], [w(.52), .47], [w(.52), .5], [w(.1), .53]], acc());
  }
  // heft: a real ratchet is a solid lump. A thick deck closes the top, with a bore through it and three lugs that lock into the blade
  const R1 = rb * .99, R2 = rb * .52; add([[R1, .8], [R1 * 1.015, .9], [R1 * 1.015, 1.1], [R1 * .95, 1.18], [R2 * 1.16, 1.18], [R2, 1.1], [R2, .35], [r0 * .7, .1]], core === 'metal' && c.metal ? c.metal : main); add([[R2 * 1.5, 1.185], [R2 * 1.42, 1.25], [R2 * 1.2, 1.25], [R2 * 1.12, 1.18]], acc());
  const lug = new THREE.BoxGeometry(rb * .2, rb * .34, h * .22); many(lug, 3, acc(), (i, a) => { M.position.set(Math.cos(a) * rb * .8, Math.sin(a) * rb * .8, y(1.24)); M.rotation.z = a; });
  // and as many blunt teeth standing out of its side as its name says
  if (count && count < 12) { const w2 = Math.min(.34, 1.05 / count), zt2 = y(.78), hh = Math.max(.12, h * .42), re = Math.min(rb * 1.17, rb + .24); for (let i = 0; i < count; i++) { const a = i / count * TAU, o = new THREE.Mesh(tooth([[rb * .8, a - w2], [re * .97, a - w2 * .82], [re, a + w2 * .1], [re * .94, a + w2 * .8], [rb * .8, a + w2]], hh, zt2), i % 2 && count > 2 ? hot() : acc()); g.add(o); } }
  return g;
}
// gear teeth under the base: how many, and how wide, long and tall (mm / 10)
export const TEETH = { needle: [6, .16, .1, .12], ball: [10, .16, .08, .16], orb: [28, .06, .06, .2], taper: [8, .22, .07, .17], flat: [16, .11, .07, .17], dash: [12, .2, .1, .2], rubber: [5, .34, .09, .18], bearing: [36, .045, .05, .12] };

// a tooth cut from plate: outline [radius, angle] in the plane, h tall, its top at z
function tooth(P, h, z) { const s = new THREE.Shape(P.map(([r, a]) => new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)))), e = Math.min(.05, h * .2), g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: .045, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, z - h + e); return g; }
// The assist blade: a second, lower blade under the main one (rogue/xparts.js). d: [teeth, reach, shape, height]. c: { r the furthest it may go, z the top of it, ring, plas, metal, colors }
export function drawAssist(d, c) {
  const [n, reach, shape, h] = d.d, g = new THREE.Group(), z = c.z, R = c.r, side = { side: THREE.DoubleSide }, body = d.metal && c.metal ? c.metal : c.plas(c.colors[0], .5, side), trim = c.plas(c.colors[2], .5, side), dark = c.plas(c.colors[1], .5, side), W = n ? TAU / n : 0, ro = n ? R - reach * 1.9 : R;
  const add = (L, m, f) => g.add(c.ring(L.map(([r, y, k]) => ({ r, z: z - y * h, f: k && f ? a => k * f(a) : null })), 540, m)), put = (geo, mat, i, a = 0) => { const o = new THREE.Mesh(geo, mat); o.rotation.z = i * W + a; g.add(o); };
  // the band every one of them has, with a groove of the third colour let into it
  const soft = { wave: a => .5 - .5 * Math.cos(a * n), bump: a => 1 - Math.sqrt(Math.max(0, 1 - (fr(a * n / TAU) * 2 - 1) ** 2)) }[shape], k = soft ? reach * 2.4 : 0, r0 = soft ? R : ro;
  add([[R * .5, .1], [r0 * .72, 0, k * .2], [r0 * .94, .08, k], [r0, .24, k], [r0, .66, k], [r0 * .92, .92, k], [R * .58, 1]], body, soft); add([[r0 * .74, -.03, k * .3], [r0 * .8, -.1, k * .3], [r0 * .86, -.03, k * .5]], trim, soft); add([[R * .5, .06], [R * .56, -.04], [R * .62, .04]], dark);
  if (shape === 'plain') { add([[ro + .01, .3], [ro + .05, .36], [ro + .05, .56], [ro + .01, .62]], trim); add([[ro - .02, .7], [ro + .06, .8], [ro + .02, 1], [ro * .8, 1.02]], dark); }
  const at = ro * .8; for (let i = 0; i < n; i++) {
    if (soft) { if (shape === 'bump') { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, h * .5, 10), i % 2 ? trim : dark); p.rotation.x = Math.PI / 2; p.position.set(Math.cos((i + .5) * W) * R * .86, Math.sin((i + .5) * W) * R * .86, z - .02); g.add(p); } continue; }
    if (shape === 'half' && i >= n / 2) { if (i === Math.ceil(n / 2)) { const P = [], a0 = 0, a1 = Math.PI * .92; for (let j = 0; j <= 16; j++) P.push([R * .97, a0 + (a1 - a0) * j / 16]); for (let j = 16; j >= 0; j--) P.push([at, a0 + (a1 - a0) * j / 16]); put(tooth(P, h, z), body, i); } continue; }
    if (shape === 'claw') { put(tooth([[at, 0], [ro * 1.0, .02], [R * .97, W * .3], [R * 1.02, W * .62], [R * .9, W * .52], [ro * .98, W * .5], [at, W * .52]], h * 1.15, z), body, i); put(tooth([[at, W * .06], [R * .9, W * .3], [R * .95, W * .5], [at, W * .4]], h * .3, z + h * .16), trim, i); }
    else if (shape === 'saw' || shape === 'half') { put(tooth([[at, 0], [ro, 0], [R, W * .62], [R * .99, W * .72], [ro, W * .8], [at, W * .9]], h, z), i % 3 ? body : trim, i); }
    else if (shape === 'fin') put(tooth([[at, W * .3], [R, W * .36], [R, W * .56], [at, W * .62]], h * 1.3, z + .04), i % 2 ? body : trim, i);
    else { const big = shape !== 'one' || !i, q = big ? R : R - reach * 1.1; put(tooth([[at, W * .12], [q * .97, W * .2], [q, W * .28], [q, W * .6], [q * .95, W * .7], [at, W * .78]], h * (shape === 'one' && !i ? 1.35 : 1), z), shape === 'one' && !i ? trim : body, i); if (big) put(tooth([[at * 1.05, W * .3], [q * .9, W * .32], [q * .9, W * .56], [at * 1.05, W * .6]], h * .3, z + h * .14), dark, i); }
  }
  g.userData.assist = 1; return g;
}
// What a bit has on it besides its round profile: x is TIPS[id].deco. c: { gr, gz the gear, plas, metal, colors }. All of it in the last three millimetres, where you see it when the top is turned over
export function drawBit(x, c) {
  const g = new THREE.Group(), side = { side: THREE.DoubleSide }, { gr, gz } = c, A = c.plas(c.colors[0], .5, side), D = c.plas(c.colors[1], .5, side), S = c.metal, foot = x.foot || .24, cr = k => c.fr + (gr * .74 - c.fr) * k, band = (k0, k1, out, mat) => lathe([[cr(k0) - .02, gz * k0], [cr(k0) + out, gz * k0 + .01], [cr(k1) + out, gz * k1 - .01], [cr(k1) - .02, gz * k1]], mat);
  const many = (geo, n, mat, put) => { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(geo, mat); put(o, i / n * TAU, i); g.add(o); } }, lathe = (P, mat, seg = 48) => { const q = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), seg); q.rotateX(Math.PI / 2); g.add(new THREE.Mesh(q, mat)); };
  if (x.sides) { const q = new THREE.CylinderGeometry(gr * .8, foot * .55, gz * .85, x.sides, 1); q.rotateX(Math.PI / 2); const o = new THREE.Mesh(q, A); o.material.flatShading = true; o.position.z = gz * .52; g.add(o); }
  if (x.spiral) many(new THREE.BoxGeometry(foot * 1.1, .05, .07), x.spiral, D, (o, a) => { o.position.set(Math.cos(a) * foot * .62, Math.sin(a) * foot * .62, .02); o.rotation.z = a + .85; });
  if (x.lugs) many(new THREE.BoxGeometry(.09, .1, .12), x.lugs, A, (o, a) => { o.position.set(Math.cos(a) * (foot + .02), Math.sin(a) * (foot + .02), .07); o.rotation.z = a; });
  if (x.dots) many(new THREE.SphereGeometry(.045, 8, 6), x.dots, A, (o, a) => { o.position.set(Math.cos(a) * foot, Math.sin(a) * foot, .02); });
  if (x.gear) many(new THREE.BoxGeometry(.13, gr * .16, gz + .1), 16, A, (o, a) => { o.position.set(Math.cos(a) * gr * .97, Math.sin(a) * gr * .97, gz * .5 + .1); o.rotation.z = a; });
  if (x.disk) { lathe([[gr * .7, gz], [gr * 1.3, gz + .02], [gr * 1.38, gz + .09], [gr * 1.3, gz + .16], [gr * .7, gz + .18]], S || A); }
  if (x.weights) many(new THREE.BoxGeometry(.3, .26, .17), x.weights, S || A, (o, a) => { o.position.set(Math.cos(a) * gr * 1.12, Math.sin(a) * gr * 1.12, gz + .08); o.rotation.z = a; });
  if (x.wall) { const w = Math.min(gr * .94, .48); lathe([[w - .05, gz], [w - .05, .13], [w, .1], [w + .03, .13], [w + .03, gz + .04]], A); }
  if (x.steel && S) band(.02, .72, .02, S);
  if (x.soft) band(.0, .45, .035, c.plas('#1b1c20', .85, side));
  for (let i = 0; i < (x.collar || 0); i++) band(.42 + i * .3, .6 + i * .3, .03, i % 2 ? D : A);
  if (x.cap) band(.0, .4, .012, x.cap === 2 ? D : A);
  if (x.slant) { const o = new THREE.Mesh(new THREE.CylinderGeometry(foot * 1.15, foot * 1.0, .1, 32), A); o.rotation.x = Math.PI / 2 + .3; o.position.z = .09; g.add(o); }
  if (x.wings) many(new THREE.BoxGeometry(gr * .75, .06, gz * .9), x.wings, D, (o, a) => { o.position.set(Math.cos(a) * gr * .5, Math.sin(a) * gr * .5, gz * .6); o.rotation.z = a; });
  g.userData.bit = 1; return g;
}
