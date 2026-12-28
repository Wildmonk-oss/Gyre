// Everything a run bolts onto a top, as geometry. Looks only: the simulator never reads any of this.
// spec.look.up is a list like ['g:coil', 'c:coin', 't:sledge', 'i:jump', 'l:turbo', 'm:drum', 'r:metal2']. Each entry has a piece of its own, built from the
// vocabulary of the blade's class: slabs on tanks, knives on quick ones, claws in between, horns and scales on the dragon's. spec.look.jag is the rough edge a blade is
// born with; it grows with every part. All of it is baked into one mesh per material, so a loaded top costs five draw calls more than a bare one. Lengths in cm.
import * as THREE from 'three';
const TAU = Math.PI * 2, V = (x, y) => new THREE.Vector2(x, y), hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ---- the vocabulary: unit shapes. x points outward, y along the spin, z up; most stand on z = 0 and are about 1 tall ----
const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return { p: q.attributes.position.array, n: q.attributes.normal.array }; }, round = g => { const q = g.index ? g.toNonIndexed() : g; return { p: q.attributes.position.array, n: q.attributes.normal.array }; };
const loft = (rings, tip) => {                                  // rings of points, joined up and closed to a tip: every faceted spike comes from here
  const p = [], m = rings[0].length; for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < m; i++) { const a = rings[k][i], b = rings[k][(i + 1) % m], c = rings[k + 1][i], d = rings[k + 1][(i + 1) % m]; p.push(...a, ...b, ...d, ...a, ...d, ...c); }
  const L = rings.at(-1); for (let i = 0; i < m; i++) p.push(...L[i], ...L[(i + 1) % m], ...tip); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return flat(g);
};
const poly = (m, x, y, z, rx, ry, w = 0, sd = 0) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU + w, k = 1 - sd * hash(i * 3 + sd * 50); return [x + rx * k * Math.cos(a), y + ry * k * Math.sin(a), z]; });
const cut = (P, t, bev = .04) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q => V(...q))), { depth: t, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -t / 2); return g; };
const face = g => flat(g.rotateY(Math.PI / 2).rotateX(Math.PI / 2)), side = g => flat(g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2));   // drawn in (y, z) looking outward; drawn in (y, z) as a thin sail along the spin
class Helix extends THREE.Curve { constructor(n) { super(); this.n = n; } getPoint(t, o = new THREE.Vector3()) { const a = t * this.n * TAU; return o.set(.5 * Math.cos(a), t - .5, .5 * Math.sin(a)); } }
const MAKE = {
  shard: () => loft([poly(5, 0, 0, -.15, .5, .42, .3, .35), poly(5, .05, .04, .5, .4, .36, .5, .4)], [-.12, .16, 1]),              // broken rock crystal, off centre
  fang: () => loft([0, .3, .6, .82].map(k => poly(6, 0, -.55 * k * k, k - .06, .42 * (1 - k * .75), .5 * (1 - k * .75))), [0, -.62, 1]),        // hooked back from the spin
  horn: () => loft([0, .25, .5, .72, .9].map((k, i) => poly(7, .5 * Math.sin(k * 2.2) * .7, -.25 * k, k - .05, .34 * (1 - k * .8) * (i % 2 ? .82 : 1), .34 * (1 - k * .8) * (i % 2 ? .82 : 1))), [.1, -.3, 1.02]),   // ridged, curling
  knife: () => side(cut([[.5, -.1], [.42, .08], [-.1, .52], [-.62, 1], [-.36, .5], [-.46, .42], [-.3, .22], [-.5, .1], [-.5, -.1]], .1, .05)),      // a swept sail with a nick out of its back
  slab: () => face(cut([[-.5, -.1], [-.5, .62], [-.36, .7], [-.3, 1], [.08, .9], [.16, .74], [.3, .82], [.5, .5], [.5, -.1]], .22, .06)),                  // armour with a corner knocked off
  shield: () => face(cut([[-.3, -.1], [-.5, .3], [-.5, .86], [-.2, .92], [0, 1.08], [.2, .92], [.5, .86], [.5, .3], [.3, -.1]], .16, .06)),
  scale: () => loft([poly(4, 0, 0, -.05, .16, .5), poly(4, .1, 0, .45, .15, .56)], [.22, 0, 1]), hook: () => side(cut([[.4, -.1], [.5, .4], [.2, .85], [-.4, 1], [-.02, .7], [.1, .4], [-.2, .2], [-.3, -.1]], .16, .05)),
  bar: () => flat(new THREE.BoxGeometry(1, 1, 1)), wedge: () => side(cut([[.5, 0], [-.5, 0], [-.5, 1]], .8, .06)), nut: () => flat(new THREE.CylinderGeometry(.5, .56, 1, 6).rotateX(Math.PI / 2)), drum: () => round(new THREE.CylinderGeometry(.5, .5, 1, 18).rotateX(Math.PI / 2)), pipe: () => round(new THREE.CylinderGeometry(.5, .42, 1, 14, 1, true)),
  bottle: () => round(new THREE.CapsuleGeometry(.5, 1.2, 5, 12)), ball: () => round(new THREE.SphereGeometry(.5, 12, 9)), gem: () => loft([poly(6, 0, 0, 0, .36, .36), poly(6, 0, 0, .3, .5, .5), poly(6, 0, 0, .5, .3, .3)], [0, 0, .5]), blob: () => round(new THREE.SphereGeometry(.5, 10, 8)), ring: () => round(new THREE.TorusGeometry(1, .05, 6, 72)), hoop: () => round(new THREE.TorusGeometry(.5, .13, 7, 20)),
  coil: () => round(new THREE.TubeGeometry(new Helix(5), 70, .09, 6)), bell: () => round(new THREE.LatheGeometry([[0, 1], [.2, .96], [.3, .7], [.34, .36], [.5, .06], [.46, 0], [.3, .06]].map(q => V(...q)), 16).rotateX(Math.PI / 2)),
  leaf: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.2, .3, .62, .5, .52, .82); s.bezierCurveTo(.42, 1.08, .1, 1.05, 0, .82); s.bezierCurveTo(-.1, 1.05, -.42, 1.08, -.52, .82); s.bezierCurveTo(-.62, .5, -.2, .3, 0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1, curveSegments: 6 }); return flat(g.rotateZ(-Math.PI / 2)); },
  shoe: () => round(new THREE.TorusGeometry(.4, .16, 7, 14, Math.PI)), cord: () => round(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.1, .3, .3], [-.1, .7, .2], [.15, 1.1, .5], [0, 1.4, .95]].map(q => new THREE.Vector3(...q))), 24, .07, 6)),
  tail: () => { const R = []; for (let k = 0; k < 7; k++) { const a = -.5 + k * .42; R.push(poly(6, 0, -.62 * Math.cos(a) + .55, .62 * Math.sin(a) + .3, .19 - k * .017 - (k % 2) * .035, .19 - k * .017 - (k % 2) * .035)); } return loft(R, [0, 1.35, .62]); },
};
const LIB = {}; export const shape = k => LIB[k] ||= MAKE[k]();

// What each class builds with: its spike, its plate, and how high and how far back things stand
const KIT = {
  heavy: { spike: 'shard', plate: 'slab', up: 1, wide: 1.25, lean: .12, sweep: 0 }, sleek: { spike: 'knife', plate: 'knife', up: .62, wide: 1, lean: .1, sweep: .35 },
  mid: { spike: 'fang', plate: 'hook', up: .85, wide: 1, lean: .18, sweep: .12 }, drake: { spike: 'horn', plate: 'scale', up: .9, wide: 1.05, lean: .25, sweep: .2 },
};
const ZOOM = { 'c:leech': 1, 'c:graphite': 1, 'c:threadlock': 1, 'c:rimweight': 1, 'c:whetstone': 1, 'c:ripcord': 1, 'c:tape': 1.15, 't:opener': 1.15, 'g:coil': 1.2 };
const BIG = [1, .66, .84, .55, .94, .72, .6, .88, .5, .78];                      // no two copies of a piece the same size
// where the next piece in line sits between the ones already there: halves, then quarters, then eighths of the gap
const gap = i => { let r = 0, f = .5; for (let k = i + 1; k; k >>= 1, f /= 2) if (k & 1) r += f; return r; };

// c: { R outline (m), ri, z0, z1, roof(a, r) height of whatever is on top there, foot radius of the underside, zb height of the badge, cz, dir, colors, metal colour, plas }
export function drawUpgrades(look, c) {
  const K = KIT[look.cls] || KIT.mid, up = look.up || [], { ri, z0, z1, dir, roof, zb } = c, H = z1 - z0, NR = c.R.length, bins = {}, E = new THREE.Euler(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), F = new THREE.Matrix4(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
  const R = a => c.R[((Math.round(a / TAU * NR) % NR) + NR) % NR] * 100, lim = (a, w = .1) => Math.min(R(a), R(a - w), R(a + w), R(a - w / 2), R(a + w / 2)), pow = Math.min(1, up.length / 14);
  // small parts are drawn larger than life, about the foot of the piece they start with
  let big = 1, foot = null; const Z = new THREE.Matrix4();
  // one piece: material, shape, angle, radius, height, size (one number or three), then yaw (turn with the spin), pitch (lean outward), roll (lean back)
  const put = (mat, id, a, r, z, s, yaw = 0, pitch = 0, roll = 0) => {
    const g = shape(id), b = bins[mat] ||= { p: [], n: [] }, [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s], C = Math.cos(a), D = Math.sin(a); F.set(C, -D * dir, 0, r * C, D, C * dir, 0, r * D, 0, 0, 1, z, 0, 0, 0, 1); M.compose(P.set(0, 0, 0), Q.setFromEuler(E.set(roll, pitch, yaw, 'ZYX')), Sc.set(sx, sy, sz)).premultiply(F); if (big !== 1) { if (!foot) foot = [r * C, r * D, z]; M.premultiply(Z.makeScale(big, big, big).setPosition(foot[0] * (1 - big), foot[1] * (1 - big), foot[2] * (1 - big))); } nm.getNormalMatrix(M); const neg = M.determinant() < 0, q = g.p.length / 3;
    for (let i = 0; i < q; i++) { const j = 3 * (neg ? i - i % 3 + 2 - i % 3 : i); v.set(g.p[j], g.p[j + 1], g.p[j + 2]).applyMatrix4(M); b.p.push(v.x, v.y, v.z); v.set(g.n[j], g.n[j + 1], g.n[j + 2]).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); }
  };
  const each = (n, ph, f) => { for (let i = 0; i < n; i++) { foot = null; f(dir * (i / n * TAU + ph), BIG[i % BIG.length], i); } };
  // a spike in the class's own style, kept inside the outline however far it leans
  const spike = (mat, a, r, h, w, lean = K.lean, z) => { const y = h * K.up, room = Math.max(0, lim(a, .06) - r - w * .35), p = Math.asin(Math.min(1, Math.min(Math.sin(lean), room / Math.max(.01, y)))); put(mat, K.spike, a, r, z ?? roof(a, r) - .06, [w * K.wide * (K.spike === 'knife' ? 1.5 : 1), w * K.wide * (K.spike === 'knife' ? 2.6 : 1), y], K.sweep * (K.spike === 'knife' ? .6 : 0), p, K.sweep * .5); };
  const plate = (mat, a, r, h, w, lean = K.lean, z) => put(mat, K.plate, a, r, z ?? roof(a, r) - .08, [K.plate === 'slab' ? .5 : K.plate === 'scale' ? 1 : 1.3, w * K.wide, h * K.up], 0, lean, 0);

  // ---- the rough edge a blade is born with. Every part added makes it longer, and later on brings in a second and a third row ----
  const J = look.jag; if (J) {
    const [kind, n, h, w, lean = .3] = J, grow = 1 + .6 * pow, T = kind || K.spike; for (let i = 0; i < n; i++) { const q = i * 7 + n, a = dir * (i + (hash(q) - .5) * .75) / n * TAU, big = .42 + .58 * hash(q + 3), y = h * big * grow, e = lim(a, .05), r = Math.max(ri + .25, e - .22 - .2 * hash(q + 5)), p = Math.min(lean, Math.asin(Math.min(1, Math.max(0, e - r - .04) / y))); put(i % 3 === 1 ? 'acc' : 'metal', T, a, r, roof(a, r) - .07, [w * (.7 + .6 * hash(q + 1)) * (T === 'slab' ? .8 : 1), w * (.8 + .7 * hash(q + 2)) * (T === 'knife' ? 2 : 1), y], (hash(q + 4) - .5) * .7, p, (hash(q + 6) - .3) * .5); }
    // splinters under the shoulder, pointing down and out, so the side is not one smooth wall
    const m = Math.round(n * .8); for (let i = 0; i < m; i++) { const q = i * 5 + 40 + n, a = dir * (i + .5 + (hash(q) - .5) * .6) / m * TAU, e = lim(a, .05), y = Math.min(.62, H * .4) * (.5 + .5 * hash(q + 1)) * (1 + .3 * pow); put(i % 4 === 2 ? 'main' : 'metal', T === 'knife' ? 'fang' : T, a, e - .42, z0 + H * .34, [w * .9, w * (.8 + .5 * hash(q + 2)), y], 0, 1.35 + .45 * hash(q + 3), 0); }
    if (up.length >= 6) each(Math.max(5, Math.round(n * .6)), .3, (a, s) => { const r = ri + .38; put('acc', T, a, r, roof(a, r) - .05, [w * .7, w * (T === 'knife' ? 1.5 : .8), h * .8 * s * grow], .2, .15, .3); });
    if (up.length >= 11) each(7, .1, (a, s) => put('glow', 'shard', a, ri + .1, roof(a, ri + .1) - .06, [.11, .13, .5 * s * K.up], 0, .1, .15));
  }
  if (up.length >= 4) put('glow', 'ring', 0, 0, z1 + .035, [ri + .03, ri + .03, .5 + pow]);                  // a lit seam round the hub once the top is worth looking at

  // ---- one piece per part ----
  const y = k => z0 + H * k, mid = ri + .42, out = a => Math.max(ri + .35, lim(a) - .42), hang = z0 - .02;
  const PART = {
    // gimmicks: the big mechanical ones
    'g:barrier': ph => { let v0 = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; v0.push([lim(a, .02), a]); } v0.sort((p, q) => p[0] - q[0]); const got = []; for (const [r, a] of v0) if (got.length < 6 && got.every(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) > .62)) { got.push(a); put('main', 'shield', a, r - .03, y(.3), [.6, .62, H * .62]); put('metal', 'nut', a, r - .02, y(.62), [.16, .16, .12], 0, Math.PI / 2); } },
    'g:split': () => { each(4, .4, (a, s) => { put('dark', 'bar', a, ri - .12, z1 + .12, [.34, .3, .34]); put('acc', K.plate, a, ri - .02, z1 + .2, [.55, .34, .5 * K.up]); }); put('glow', 'ring', 0, 0, z1 + .12, [ri - .3, ri - .3, 1.2]); },
    'g:coil': ph => each(3, ph, (a, s) => { const r = out(a) - .02, z = roof(a, r) + .1; put('metal', 'coil', a, r, z, [.32, .74, .32]); put('main', 'nut', a + dir * .4 / r, r, z, [.36, .36, .1], 0, 0, Math.PI / 2); spike('acc', a - dir * .42 / r, r, .55 * s + .1, .24, .1); }),
    'g:twist': ph => { put('main', 'tail', dir * ph, mid + .1, roof(dir * ph, mid + .1), [1.1, 1.25, 1.25 * K.up + .1]); each(2, ph + 2.3, a => put('acc', 'tail', a, mid + .15, roof(a, mid + .15), [.6, .7, .7 * K.up])); each(9, ph, (a, s, i) => put('acc', 'bar', a, c.foot - .02 * i, z0 + .06 - i * .012, [.1, .34, .06], .5)); },
    'g:flip': ph => each(6, ph, (a, s, i) => { const r = out(a) + .08, z = roof(a, r); put('dark', 'drum', a, r - .05, z + .05, [.2, .2, .5], 0, 0, Math.PI / 2); put(i % 2 ? 'acc' : 'main', 'wedge', a, r, i % 2 ? z - .02 : z + .02, [.42 * K.wide, .62, .52 * K.up * (i % 2 ? .7 : 1)]); }),
    'g:jaw': ph => { const r = c.foot + .42; put('dark', 'ring', 0, 0, z0 + .08, [r, r, 1.8]); for (let i = 0; i < 18; i++) put(i % 3 ? 'metal' : 'acc', 'fang', dir * i / 18 * TAU, r, z0 + .1, [.16, .2, .3 * BIG[i % 10] + .06], 0, 2.3); },
    'g:canopy': ph => each(8, ph, (a, s, i) => { const r0 = .8, r1 = Math.min(lim(a) - .12, 2.25), zt = Math.max(zb - .02, roof(a, 1.2) + .12), L = Math.hypot(r1 - r0, .3); const zc = Math.max(zt - .14, roof(a, (r0 + r1) / 2) + .07); put(i % 2 ? 'main' : 'acc', 'bar', a, (r0 + r1) / 2, zc, [L, .5, .05], 0, .2); put('dark', 'bar', a, (r0 + r1) / 2, zc + .03, [L, .08, .07], 0, .2); put('metal', 'fang', a, r1 - .08, zc - L * .1 + .04, [.2, .3, .3 + .2 * s], 0, 2.3); }),
    'g:mail': () => { const r = c.foot + .5; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; put('chrome', 'ball', a, Math.min(r, lim(a) - .15), z0 + H * .17, .24); } put('dark', 'ring', 0, 0, z0 + H * .17 + .12, [r - .03, r - .03, 1]); },
    // charms: small, on the shoulder
    'c:tape': ph => each(3, ph, (a, s) => { const r = out(a) + .1; for (const k of [-1, 0, 1]) put(k ? 'dark' : 'acc', 'bar', a + dir * k * .11, r - .1, roof(a + k * .11, r - .1) + .01, [.62, .16, .06], .25 * k, .1); }),
    'c:metronome': ph => { const a = dir * ph, r = mid - .1, z = roof(a, r); put('metal', 'bar', a, r, z + .32, [.05, .06, .75 * K.up + .1], 0, 0, .35); put('acc', 'gem', a - dir * .2 / r, r, z + .42, [.24, .24, .3], 0, 0, .35); put('dark', 'nut', a, r, z + .04, [.3, .3, .14]); },
    'c:threadlock': () => each(3, .5, a => { const zt = Math.max(zb - .22, roof(a, .95)); put('main', 'bar', a, .92, zt + .08, [.36, .26, .16]); put('metal', 'nut', a, 1.0, zt + .2, [.2, .2, .12]);  put('main', 'hook', a, c.foot - .1, z0 + .1, [1.1, .5, .52], Math.PI / 2, 0, Math.PI); put('metal', 'nut', a, c.foot + .08, z0 + .04, [.2, .2, .14]); }),
    'c:graphite': ph => { each(6, ph, (a, s) => { const r = out(a) + .1; for (const [d, e] of [[0, 0], [.2, .12], [-.06, .24]]) put('black', 'nut', a + dir * e, r - d, roof(a + dir * e, r - d) + .015, [.34 * s + .08, .34 * s + .08, .07], 0, .1); }); for (const k of [0, 1, 2]) put('black', 'ring', 0, 0, z0 - .06 - k * .09, [c.foot - .1 - k * .13, c.foot - .1 - k * .13, 1.1]); },
    'c:rimweight': ph => each(6, ph, a => { const r = lim(a, .12) - .2, z = roof(a, r); put('gold', 'drum', a, r, z - .04, [.36, .36, .36]); put('dark', 'nut', a, r, z + .15, [.2, .2, .06]); }),
    'c:whetstone': () => { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; put('chrome', 'wedge', a, lim(a, .03) - .045, y(look.cls === 'heavy' ? .7 : .45), [.09, .3, .09 + .05 * (i % 3)], dir * .06); } },
    'c:coin': ph => each(3, ph, (a, s) => { const r = out(a) - .05; put('gold', 'drum', a, r, roof(a, r) + .03, [.44 * s + .1, .44 * s + .1, .07], 0, .12); put('gold', 'hoop', a, r, roof(a, r) + .075, [.36 * s + .08, .36 * s + .08, .2], 0, .12); }),
    'c:fourleaf': ph => { const a = dir * ph, r = mid + .1, z = roof(a, r) + .03; for (let k = 0; k < 4; k++) put('green', 'leaf', a, r, z, [.36, .3, .5], k * Math.PI / 2 + .4, 0, 0); put('gold', 'ball', a, r, z + .05, .12); },
    'c:bell': ph => each(3, ph, (a, s) => { const r = out(a) - .1, z = roof(a, r); put('gold', 'bell', a, r, z, [.44 * s, .44 * s, .5 * s * K.up + .08]); put('dark', 'ball', a, r, z + .52 * s * K.up + .1, .1); }),
    'c:fuse': ph => { const a = dir * ph, r = mid + .05, z = roof(a, r); put('dark', 'bottle', a, r, z + .1, [.2, .3, .2]); put('acc', 'cord', a, r, z + .1, [.5, .42, .7 * K.up]); put('glow', 'shard', a + dir * .59 / r, r, z + .1 + .62 * K.up, [.12, .12, .26]); },
    'c:leech': ph => { put('red', 'ring', 0, 0, z1 + .09, [ri + .2, ri + .2, 1.1]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + ph; put('red', 'fang', a, ri + .2, z1 + .08, [.12, .14, .34 * BIG[i % 10] + .05], 0, -.7); } },
    'c:quartz': ph => each(3, ph, (a, s) => { const r = out(a) - .06, z = roof(a, r) - .05; for (const [d, w, h, p, q] of [[0, .22, .72, .05, 0], [.12, .15, .46, .2, -.5], [-.13, .16, .52, -.15, .45], [.02, .12, .34, .55, .1]]) put('red', 'shard', a + dir * d, r, z, [w, w, h * s * K.up + .06], 0, p, q); }),
    'c:mirror': ph => each(6, ph, (a, s) => { const r = out(a) + .04; put('chrome', 'gem', a, r, roof(a, r) - .02, [.44 * s + .06, .62 * s + .06, .24], 0, .25); }),
    'c:ripcord': () => { const z = zb - .14; for (let i = 0; i < 22; i++) put('gold', 'bar', i / 22 * TAU, .8 + i * .008, z - i * .004, [.1, .1, .12], .3); each(1, 0, a => put('gold', 'hoop', a, 1.06, z + .02, [.34, .34, .5])); },
    // techniques: weapons, higher up
    't:flurry': ph => each(12, ph, (a, s, i) => { const r = mid + .1 + .26 * (i % 2); put('dark', 'nut', a, r, roof(a, r), [.2, .2, .1]); spike('chrome', a, r, .5 + .34 * s, .15, .3); }),
    't:sledge': ph => each(3, ph, (a, s) => { const r = out(a) - .02, z = roof(a, r); put('dark', 'bar', a, r, z + .1 * K.up, [.3, .3, .3]); put('metal', 'nut', a, r, z + .24 * K.up + .06, [.46 * s + .1, .46 * s + .1, .66], 0, 0, Math.PI / 2); put('main', 'nut', a, r, z + .24 * K.up + .06, [.5 * s + .1, .5 * s + .1, .2], 0, 0, Math.PI / 2); }),
    't:quickstep': ph => each(6, ph, (a, s) => { const r = lim(a, .14) - .2; put('acc', 'knife', a, r, roof(a, r) - .05, [1.5, .8, .5 * s + .16], .3, 0, .25); put('dark', 'knife', a, r - .14, roof(a, r - .14) - .05, [1.2, .55, .36 * s + .1], .3, 0, .25); }),
    't:wind': ph => each(9, ph, (a, s, i) => put(i % 3 ? 'main' : 'acc', 'wedge', a, ri + .06, Math.max(z1, roof(a, ri + .06)) - .03, [.16, .55, .5 * K.up + .1], .75)),
    't:channel': ph => each(6, ph, (a, s) => { for (let k = 0; k < 4; k++) { const r = ri + .12 + k * .2 * (.7 + .3 * s), q = a + dir * (k % 2 ? .07 : -.05); if (r < lim(q) - .12) put('glow', 'bar', q, r, roof(q, r) + .015, [.24, .055, .05], k % 2 ? .6 : -.6); } }),
    't:overdrive': ph => each(3, ph, (a, s) => { const r = mid + .22, z = roof(a, r) + .1; put('chrome', 'pipe', a, r, z, [.34 * s + .1, .8, .34 * s + .1], .35, 0, -.35); put('glow', 'ball', a - dir * .1 / r, r, z - .02, [.28 * s + .08, .45, .28 * s + .08], .35, 0, -.35); }),
    't:counter': ph => each(6, ph, (a, s) => { const r = out(a) + .06; put('metal', 'hook', a, r, roof(a, r) - .06, [.9, -.62, .62 * s * K.up + .1], 0, .15); }),
    't:bulwark': ph => each(3, ph, (a, s) => { const r = out(a) + .08; put('dark', 'shield', a, r, roof(a, r) - .08, [.8, .6, .66 * K.up * s + .16], 0, .1); put('acc', 'gem', a, r + .06, roof(a, r) + .16 * K.up, [.18, .18, .14], 0, 1.4); }),
    't:opener': ph => { const a = dir * ph, r = out(a) - .1; put('metal', K.spike, a, r, roof(a, r) - .08, [.36, K.spike === 'knife' ? .9 : .42, 1.35 * K.up], 0, Math.min(.35, Math.max(0, lim(a) - r) / 1.2), .1); put('main', 'nut', a, r, roof(a, r) + .03, [.52, .52, .2]); },
    't:finisher': ph => each(7, ph, (a, s) => { const h = (.7 + .35 * s) * K.up; put('black', K.spike, a, 1.0, roof(a, 1) - .06, [.18, K.spike === 'knife' ? .5 : .24, h], 0, .22, .1); put('glow', 'gem', a, 1.0, roof(a, 1) + .05, [.13, .13, .16], 0, .5); }),
    // abilities you carry: under the blade, where they push against the floor
    'i:jump': () => each(3, .2, a => { put('chrome', 'coil', a, c.foot - .16, hang - .08, [.24, .42, .24], 0, 0, Math.PI / 2); put('main', 'nut', a, c.foot - .16, hang - .3, [.3, .3, .08]); }),
    'i:tilt': () => { M.identity(); put('acc', 'ring', 0, 0, hang + .02, [c.foot + .18, c.foot + .18, 1.2], 0, .09); each(2, 1.57, a => put('dark', 'ball', a, c.foot + .18, hang + .02, .2)); },
    'i:slime': () => each(5, .5, (a, s) => { const r = Math.min(c.foot + .3, lim(a) - .3); put('slime', 'blob', a, r, z0 + H * .14, [.44, .5, .34]); put('slime', 'blob', a, r, z0 - .02 - .14 * s, [.15, .15, .3 + .4 * s]); }),
    'i:anchor': () => each(3, 1.1, a => put('dark', 'hook', a, c.foot + .1, hang + .14, [1.3, .55, -.58], Math.PI / 2)),
    'i:antigrav': () => { put('aura', 'ring', 0, 0, hang - .14, [c.foot + .1, c.foot + .1, 1]); put('aura', 'ring', 0, 0, hang - .28, [c.foot - .12, c.foot - .12, .8]); each(3, 0, a => put('dark', 'bar', a, c.foot + .08, hang - .06, [.1, .16, .22])); },
    'i:magnet': () => each(3, .8, a => { const r = Math.min(c.foot + .36, lim(a) - .22); put('red', 'shoe', a, r, z0 + H * .16, [.6, .6, .8], Math.PI / 2, 0, Math.PI / 2); for (const s of [-1, 1]) put('chrome', 'bar', a + s * .24 / r, r, z0 + H * .16 - .06, [.16, .15, .14]); }),
    'i:boost': () => each(3, 1.9, a => { const r = Math.min(c.foot + .32, lim(a) - .22); put('main', 'bottle', a, r, z0 + H * .13, [.26, .34, .26]); put('aura', 'fang', a - dir * .36 / r, r, z0 + H * .13, [.18, .18, .28], 0, 0, 1.6); }),
  };
  const GEMS = { light: ['acc', .8], heavy: ['red', 2.37], skill: ['aura', 3.94], special: ['glow', 5.51] }; let seat = 0;
  for (const id of up) {
    const [k, name, x, z] = id.split(':');
    if (k === 'l') { const n = [0, 8, 12, 16][+z || 1], m = +z === 3 ? 'gold' : +z === 2 ? 'chrome' : 'dark', h = zb - .1; put(m, 'ring', 0, 0, h, [.82, .82, 1.4]); each(n, 0, (a, s, i) => x === 'mash' ? put(m, 'bar', a, .9, h, [.2, .12, .12], i % 2 ? .4 : 0) : x === 'rhythm' ? put(i % 4 ? m : 'glow', 'ball', a, .9, h, i % 4 ? .12 : .17) : put(m, 'fang', a, .84, h, [.12, .16, .16], 0, 1.5)); }        // the winder's collar round the post
    else if (k === 'm') { const [m, a0] = GEMS[x] || GEMS.light, r = ri - .22, s = .2 + .06 * (+z || 1); for (let i = 0; i < (+z || 1); i++) { const a = dir * (a0 + (i - ((+z || 1) - 1) / 2) * .22); put(m, 'gem', a, r, Math.max(z1, roof(a, r)) - .01, [s, s, s]); } }     // fighting moves: cut stones round the hub, one corner for each button
    else if (k === 'r') { if (name === 'metal2' || name === 'metal3') { const T = name === 'metal3' ? 3 : 2; for (let i = 0; i < T * 5; i++) { const a = i / (T * 5) * TAU, r = lim(a, .05) - .14; put(T === 3 ? 'gold' : 'chrome', i % 5 ? 'nut' : 'gem', a, r, roof(a, r) + .01, i % 5 ? [.1, .1, .08] : [.24, .24, .2]); } } else if (name.startsWith('tip')) each(6, 0, a => put('chrome', 'fang', a, c.foot * .72, z0 - .1, [.14, .2, .3], 0, 2.6)); else if (name.startsWith('core')) { put('gold', 'ring', 0, 0, z0 + .03, [c.foot + .05, c.foot + .05, .9]); if (name === 'core3') each(9, 0, a => put('gold', 'gem', a, c.foot + .05, z0 + .03, .16, 0, 1.6)); } }
    else if (PART[id]) { foot = null; big = ZOOM[id] ?? (k === 'c' ? 1.5 : 1); PART[id](k === 'c' || k === 't' || k === 'g' ? gap(seat++) * TAU / 3 + .1 : 0); big = 1; }
  }

  // ---- one mesh per material. All of them share one shader, so nothing new has to be compiled ----
  const [c0, c1, c2] = c.colors, D = { side: THREE.DoubleSide }, shine = (r, x = {}) => ({ ...D, metalness: 1, envMapIntensity: 1.5, kind: 'plated', ...x }), lit = (col, k) => ({ ...D, emissive: new THREE.Color(col), emissiveIntensity: k }), warm = lum(c2) > .12 ? c2 : c0;
  const GEM = new Set(['main', 'dark', 'acc', 'red', 'green', 'slime', 'glow', 'aura']), MAT = { main: [c0, .5, D], dark: [c1, .55, D], acc: [c2, .48, D], metal: [c.metal, .5, shine()], chrome: ['#e9eef6', .5, shine()], gold: ['#f0b63a', .5, shine()], black: ['#15141b', .5, { ...D, metalness: .6 }], red: ['#d3163c', .46, lit('#5a0010', .7)], green: ['#2fa84f', .5, D], slime: ['#7be03a', .46, lit('#1f5a00', .8)], glow: [warm, .5, lit(warm, 1.5 + pow)], aura: ['#7fe9ff', .5, lit('#2fc4ff', 1.6)] };
  const g = new THREE.Group(); for (const [k, b] of Object.entries(bins)) { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.add(new THREE.Mesh(o, (GEM.has(k) && c.jewel || c.plas)(...MAT[k]))); } return g;
}
const lum = c => { const q = new THREE.Color(c); return q.r * .3 + q.g * .6 + q.b * .1; };

// how high things reach over the blade, sampled off whatever is already modelled there, so pieces stand on the plastic rather than sink into it
export function roofOf(group, base) {
  const A = 96, B = 18, r0 = .5, dr = .125, G = new Float32Array(A * B).fill(-9); group?.traverse(o => { const p = o.geometry?.attributes.position; if (!p) return; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = ((Math.round(Math.atan2(y, x) / TAU * A) % A) + A) % A, w = Math.round((Math.hypot(x, y) - r0) / dr); if (w >= 0 && w < B && z > G[u * B + w]) G[u * B + w] = z; } });
  return (a, r) => { const u = Math.round(a / TAU * A), w = Math.round((r - r0) / dr); let z = base(a, r); for (let i = -1; i <= 1; i++) { const q = w >= 0 && w < B ? G[(((u + i) % A) + A) % A * B + w] : -9; if (q > z) z = q; } return z; };
}
