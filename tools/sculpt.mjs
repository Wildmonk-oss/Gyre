// Sculpts a fighter out of blended shapes, the way clay is built up, and writes it as an ordinary glTF model that any 3D program can open.
//   npm i --no-save meshoptimizer && node tools/sculpt.mjs bull rogue/models/bull.glb
// Each part of the rig (chest, head, upper arm, forearm, hand) is one mesh in that part's own space: x forward, y to its left, z up; arms run along +z, hands along +x.
// The model carries no colours, only which of the fighter's five colours goes where, so a sculpt follows the paint of whatever top it stands on:
//   COLOR_0 = main, accent, metal, glow (what is left is the dark one)   _DET = open to the light, how far along a horn, how sharp the edge, which way the hair runs
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { MeshoptSimplifier as MS } from 'meshoptimizer';
const V = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
// ---- shapes: each returns a distance ----
const ell = (c, r, rot) => p => { let q = sub(p, c); if (rot) q = rot(q); const k0 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]), k1 = Math.hypot(q[0] / r[0] ** 2, q[1] / r[1] ** 2, q[2] / r[2] ** 2); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
const cone = (a, b, ra, rb) => { const d = sub(b, a), l2 = dot(d, d); return p => { const t = clamp(dot(sub(p, a), d) / l2); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t) - mix(ra, rb, t); }; };
const box = (c, h, r, rot) => p => { let q = sub(p, c); if (rot) q = rot(q); const x = Math.abs(q[0]) - h[0] + r, y = Math.abs(q[1]) - h[1] + r, z = Math.abs(q[2]) - h[2] + r; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r; };
const torus = (c, R, r, ax = 2, sq = 1) => p => { const q = sub(p, c), a = q[ax], u = q[(ax + 1) % 3], v = q[(ax + 2) % 3]; return Math.hypot(Math.hypot(u, v * sq) - R, a) - r; };
const gem = (c, r) => p => { const q = sub(p, c); return (Math.abs(q[0]) / r[0] + Math.abs(q[1]) / r[1] + Math.abs(q[2]) / r[2] - 1) * Math.min(...r) * .75; };
// a bent, tapering tube through points; at(p) also tells how far along it p is
const curve = (pts, r, n = 14, taper = u => 1 - u ** 1.5) => { const P = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); for (let i = 0; i <= n; i++) { const s = i / n * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(s)), t = s - k, g = j => pts[clamp(j, 0, pts.length - 1)]; P.push([0, 1, 2].map(a => cr(g(k - 1)[a], g(k)[a], g(k + 1)[a], g(k + 2)[a], t))); }
  const f = p => { let b = 1e9, u = 0; for (let i = 0; i < n; i++) { const A = P[i], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], t = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dy + (p[2] - A[2]) * dz) / (dx * dx + dy * dy + dz * dz)), w = (i + t) / n, d = Math.hypot(p[0] - A[0] - dx * t, p[1] - A[1] - dy * t, p[2] - A[2] - dz * t) - Math.max(.015, r * taper(w)); if (d < b) { b = d; u = w; } } f.u = u; return b; }; return f; };
const flip = p => [p[0], -p[1], p[2]], both = f => p => Math.min(f(p), f(flip(p))), bend = (ax, a) => { const c = Math.cos(a), s = Math.sin(a), u = (ax + 1) % 3, v = (ax + 2) % 3; return q => { const o = [...q]; o[u] = c * q[u] + s * q[v]; o[v] = -s * q[u] + c * q[v]; return o; }; };
const melt = (k, ...L) => p => { let d = 1e9; for (const f of L) d = d > 1e8 ? f(p) : smin(d, f(p), k); return d; }, any = (...L) => p => { let d = 1e9; for (const f of L) d = Math.min(d, f(p)); return d; }, cut = (f, g, k = .08) => p => smax(f(p), -g(p), k);
// a shell of a given thickness around a shape, kept only where keep(p) < 0
const shell = (f, t, keep, k = .08) => p => smax(Math.abs(f(p)) - t, keep(p), k);

// ---- fighters: per part, colour -> shape; `k` how softly the colours run into each other; `ax` the way the hair runs; `n` triangles to spend ----
const FIGHTERS = {
  bull() {
    const S = s => [s, -s];
    // chest
    const abs = []; for (let i = 0; i < 3; i++) abs.push(ell(V(1.0 - i * .13, .37, -.42 - i * .47), V(.34, .36 - i * .03, .27)));
    const body = melt(.42, ell(V(0, 0, .35), V(1.35, 2.0, 1.45)), ell(V(.02, 0, -1.05), V(1.02, 1.18, 1.05)), ell(V(-.65, 0, 1.25), V(1.05, 1.5, .95)), both(ell(V(-.35, 1.45, -.05), V(.85, .72, 1.35))), both(ell(V(-.15, 1.75, 1.15), V(.95, 1.15, .72), bend(0, -.35))), cone(V(.05, 0, 1.3), V(.85, 0, 2.15), 1.15, .88));
    const muscle = melt(.17, body, both(ell(V(1.0, .82, .62), V(.62, .92, .66), bend(0, .18))), both(melt(.1, ...abs)), both(ell(V(.62, 1.2, -.55), V(.42, .34, .75), bend(0, .5))));
    const lines = any(p => Math.hypot(p[1], (p[0] - 1.62) * .8) - .10 + Math.max(0, p[2] - 1.2) * .3);
    const tuft = []; for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * 3.1, dx = -Math.cos(a), dy = Math.sin(a), l = 1 + (i * 7 % 5) * .13 + .25 * Math.cos(a); tuft.push(curve([V(.25 + dx * .62, dy * .72, 2.5), V(.05 + dx * 1.25, dy * 1.35, 2.28 - (i % 2) * .08), V(dx * (1.5 + .32 * l), dy * (1.62 + .1 * l), 1.95 - .75 * l), V(dx * (1.72 + .34 * l), dy * (1.5 + .1 * (i % 3)), 1.5 - 1.05 * l)], .40, 8, u => (1 - u ** 1.7) * (.7 + .5 * Math.sin(u * 2.4)))); } for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.3; tuft.push(curve([V(-.1 - Math.cos(a) * .5, Math.sin(a) * .6, 2.55), V(-.55 - Math.cos(a) * .8, Math.sin(a) * 1.1, 2.62), V(-.95 - Math.cos(a) * .95, Math.sin(a) * 1.35, 2.05 - (i % 2) * .22)], .38, 6, u => (1 - u ** 1.6) * (.75 + .45 * Math.sin(u * 2.4)))); }
    const pad = s => { const c = V(0, 2.8, 1.45), dome = ell(c, V(1.55, 1.3, 1.3), bend(0, .30)), low = p => -(p[2] - 1.2 + (p[1] - 2.8) * .34), lip = ell(c, V(1.60, 1.35, 1.35), bend(0, .30)); return { dome: shell(dome, .12, low, .1), lip: p => smax(Math.abs(lip(p)) - .10, Math.abs(p[2] - 1.32 + (p[1] - 2.8) * .34) - .15, .1), ridge: p => smax(Math.abs(lip(p)) - .08, Math.max(Math.abs(p[0]) - .16, -(p[2] - 1.2 + (p[1] - 2.8) * .34)), .06) }; }, Pd = pad(1);
    const spikes = [[-.72, 3.25, 2.42, -.45], [0, 3.35, 2.62, 0], [.72, 3.25, 2.42, .45]].map(([x, y, z, t]) => curve([V(x * .9, y - .12, z - .3), V(x * 1.15 + t * .1, y + .3, z + .28), V(x * 1.3 + t * .2, y + .42, z + .85)], .27, 6, u => 1 - u ** 1.1));
    const belt = p => { const r = Math.hypot(p[0] / 1.0, p[1] / 1.12); return smax(Math.abs(r - 1.06) - .12, Math.abs(p[2] + 1.62) - .24, .07); }, strap = p => { const q = (p[1] * .72 + p[2] - .55) * .81; return smax(Math.abs(muscle(p)) - .10, Math.abs(q + (p[0] < 0 ? .25 : 0)) - .19, .06); };
    // head
    const skull = melt(.3, ell(V(-.05, 0, .28), V(.88, .80, .84)), both(ell(V(.3, .48, -.12), V(.52, .32, .5))), cone(V(.35, 0, .12), V(1.35, 0, -.22), .60, .43), both(cone(V(.42, .74, .82), V(1.04, .14, .40), .23, .25)), both(ell(V(1.46, .25, -.20), V(.37, .29, .32))), both(cone(V(.55, .58, .0), V(1.15, .36, -.18), .24, .2)), both(ell(V(-.12, 1.08, .42), V(.2, .55, .2), bend(0, -.25))));
    const jaw = melt(.2, cone(V(.0, 0, -.48), V(1.10, 0, -.90), .52, .31), ell(V(1.28, 0, -.96), V(.32, .33, .24)), both(ell(V(.25, .46, -.58), V(.5, .22, .34))));
    const mouth = p => { const z = -.50 - (p[0] - .5) * .16 + .07 * Math.sin(p[0] * 5); return Math.max(Math.abs(p[2] - z) - .03 - .075 * clamp((p[0] - .5) * 1.4), .50 - p[0]); };
    const socket = both(ell(V(1.06, .47, .20), V(.27, .26, .13), bend(0, .5)));
    const face = cut(cut(melt(.12, skull, cut(jaw, both(ell(V(-.12, 1.08, .52), V(.0001, .0001, .0001))), .02)), mouth, .06), socket, .1);
    const hornL = curve([V(-.08, .45, .70), V(-.22, 1.35, .84), V(.12, 2.15, 1.35), V(1.0, 2.35, 2.2), V(1.75, 1.95, 2.75)], .47, 22, u => 1 - u ** 1.7), horns = p => { const q = p[1] < 0 ? flip(p) : p, d = hornL(q), u = hornL.u; horns.u = u; return d - .035 * (1 - u) * Math.abs(Math.sin(u * 40)) ; };
    const lock = []; for (let i = 0; i < 7; i++) { const y = (i - 3) * .17, k = i * 5 % 3; lock.push(curve([V(-.45, y * .8, .95), V(.1 + k * .06, y * .9, 1.42 - Math.abs(y) * .5 + k * .06), V(.72, y * 1.25 + (k - 1) * .05, 1.12 - Math.abs(y) * .35), V(1.02 - Math.abs(y) * .4, y * 1.5 + (k - 1) * .1, .62 - k * .10)], .25, 8, u => (1 - u ** 1.7) * (.75 + .45 * Math.sin(u * 2.4)))); } for (let i = 0; i < 6; i++) lock.push(curve([V(-.35 - i * .06, (i % 2 ? .25 : -.25), 1.0 - i * .26), V(-.95 - i * .05, (i % 2 ? .3 : -.3), 1.02 - i * .3), V(-1.4, (i % 2 ? .2 : -.2), .45 - i * .3)], .36, 6));
    const ring = p => torus(V(1.90, 0, -.50), .22, .055, 0)(p);
    const fangs = both(curve([V(1.00, .34, -.86), V(1.14, .46, -.62), V(1.10, .47, -.24)], .15, 7));
    const nose = cut(melt(.1, ell(V(1.72, 0, -.16), V(.21, .34, .24)), both(ell(V(1.74, .24, -.15), V(.18, .19, .19)))), both(ell(V(1.92, .23, -.16), V(.15, .12, .085), bend(0, .6))), .05);
    const beard = []; for (let i = 0; i < 3; i++) beard.push(curve([V(1.05 - i * .2, (i - 1) * .14, -.9), V(1.05 - i * .25, (i - 1) * .16, -1.2), V(.85 - i * .25, (i - 1) * .1, -1.5 + Math.abs(i - 1) * .12)], .2, 5));
    // arms: x is the way the elbow points
    const upper = melt(.22, ell(V(0, 0, .18), V(1.06, 1.08, 1.02)), ell(V(-.34, 0, 1.22), V(.60, .62, .86)), ell(V(.34, .16, 1.12), V(.56, .50, 1.0)), ell(V(.30, -.24, 1.2), V(.5, .42, .9)), cone(V(0, 0, 1.2), V(0, 0, 2.35), .72, .64));
    const band = p => smax(Math.abs(upper(p)) - .10, Math.abs(p[2] - 1.62 - p[0] * .12) - .13, .05);
    const fore = melt(.22, ell(V(.08, 0, 0), V(.74, .70, .62)), ell(V(-.18, .12, .72), V(.76, .74, .92)), ell(V(.26, -.12, .7), V(.62, .66, .95)), cone(V(0, 0, .6), V(0, 0, 2.35), .8, .64));
    const guard = p => { const r = Math.hypot(p[0], p[1]), R = .93 + .08 * Math.cos((p[2] - 1.5) * 1.9) + .05 * Math.max(0, p[0]); return smax(Math.abs(r - R) - .11, Math.abs(p[2] - 1.52) - .72, .08); }, trim = p => { const r = Math.hypot(p[0], p[1]); return Math.min(...[.84, 2.2].map(z => Math.hypot(Math.max(Math.abs(r - .97) - .08, 0), Math.max(Math.abs(p[2] - z) - .08, 0)) - .07)); };
    const barbs = any(...[1.12, 1.55, 1.95].map((z, i) => curve([V(.95, 0, z), V(1.35, 0, z - .1), V(1.75 - i * .1, 0, z - .42)], .24, 5, u => 1 - u ** 1.1))), rivet = any(...[-2.1, -1.2, 1.2, 2.1].flatMap(a => [1.12, 1.92].map(z => ell(V(Math.cos(a) * 1.18, Math.sin(a) * 1.18, z), V(.09, .09, .09)))));
    const F = [], K = []; for (let i = 0; i < 4; i++) { const y = (i - 1.5) * .43, o = Math.abs(i - 1.4) * .05; F.push(melt(.07, cone(V(.85, y * .95, .36), V(1.42 - o, y, .40), .25, .27), cone(V(1.44 - o, y, .34), V(1.50 - o, y, -.16), .255, .235), cone(V(1.44 - o, y, -.26), V(1.0, y * .95, -.42), .23, .2))); K.push(ell(V(1.28 - o, y, .60), V(.21, .175, .15))); }
    const palm = melt(.12, box(V(.42, 0, -.02), V(.66, .84, .52), .34), cone(V(-.55, 0, 0), V(.2, 0, 0), .60, .66), ell(V(.35, -.62, -.18), V(.5, .36, .42))), thumb = melt(.09, cone(V(.25, -.78, -.05), V(.92, -1.02, -.12), .29, .27), cone(V(.98, -.98, -.18), V(1.42, -.56, -.36), .255, .21));
    const cuff = p => { const r = Math.hypot(p[1], p[2]); return smax(Math.abs(r - .84 + (p[0] + .55) * .12) - .12, Math.abs(p[0] + .52) - .30, .09); };
    const parts = { muscle, lines, strap, belt, pad: Pd, body, upper, band, fore, guard, trim, rivet, barbs, palm, thumb, cuff, F, K, S };
    return { _: parts,
      chest: { lo: [-2.4, -4.6, -2.6], hi: [2.4, 4.6, 3.7], h: .062, n: 15000, k: .05, ax: 0, main: cut(muscle, lines, .12), dark: any(melt(.08, ...tuft), both(Pd.dome), strap), acc: any(both(Pd.lip), both(Pd.ridge), belt), steel: any(both(any(...spikes)), both(ell(V(1.12, .52, -1.62), V(.14, .1, .1))), box(V(1.18, 0, -1.62), V(.12, .30, .30), .06)), glow: gem(V(1.60, 0, .98), V(.20, .27, .40)), horn: null },
      head: { lo: [-2.1, -2.9, -1.8], hi: [2.4, 2.9, 3.2], h: .05, n: 13000, k: .04, ax: 1, main: face, dark: any(melt(.07, ...lock), nose, melt(.06, ...beard)), acc: both(p => { const q = hornL(p); return Math.max(Math.abs(q) - .09, Math.abs(hornL.u - .17) - .03, .72 - p[1]); }), steel: any(horns, ring, fangs), glow: both(ell(V(.98, .45, .19), V(.15, .19, .072), bend(0, .5))), horn: p => { const d = horns(p); return d < .06 ? horns.u : 0; } },
      upper: { lo: [-1.5, -1.5, -1.2], hi: [1.6, 1.5, 3.2], h: .06, n: 2600, k: .04, ax: 0, main: upper, acc: band },
      fore: { lo: [-1.6, -1.6, -1], hi: [2.1, 1.6, 3.2], h: .05, n: 4600, k: .035, ax: 0, main: fore, dark: guard, acc: trim, steel: any(barbs, rivet) },
      hand: { lo: [-1.3, -1.6, -1.4], hi: [2.1, 1.5, 1.4], h: .045, n: 5600, k: .035, ax: 1, main: any(melt(.05, ...F), thumb, palm), acc: cuff, steel: any(...K) },
    };
  },
  // the bull's build for everyone else, without its head: three chests (feathered, scaled, shelled), shared arms, a fist and a clawed hand
  beast() {
    const P = FIGHTERS.bull()._, { muscle, lines, strap, belt, pad, upper, band, fore, guard, trim, rivet, palm, thumb, cuff, F, K } = P;
    const cl = cut(muscle, lines, .12), buckle = any(both(ell(V(1.12, .52, -1.62), V(.14, .1, .1))), box(V(1.18, 0, -1.62), V(.12, .30, .30), .06)), core = gem(V(1.60, 0, .98), V(.20, .27, .40));
    const chest = (o) => ({ lo: [-2.9, -4.6, -2.6], hi: [2.4, 4.6, 3.9], h: .072, n: 9000, k: .05, ax: 0, main: o.main || cl, dark: o.dark, acc: o.acc, steel: o.steel, glow: core });
    // feathers: rows of them round the collar, down the back and over each shoulder
    const quill = (a, b, c, r) => curve([a, b, c], r, 6, u => (1 - u ** 2.2) * (.55 + .75 * Math.sin(u * 2.6)));
    const ruff = [], tips = [], cape = [];
    for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 3.6, x = -Math.cos(a), y = Math.sin(a); ruff.push(quill(V(.15 + x * .7, y * .8, 2.3), V(x * 1.35, y * 1.55, 1.95), V(x * 1.75, y * 1.95, 1.0 - (i % 2) * .25), .34)); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = s * (2.0 + i * .14); cape.push(quill(V(.7 - i * .38, s * 1.6, 2.0), V(.45 - i * .5, y + s * .65, 2.25 - i * .06), V(-.25 - i * .62, y + s * 1.0, 1.15 - i * .12), .36)); tips.push(quill(V(.75 - i * .38, s * 1.55, 1.75), V(.6 - i * .46, y + s * .55, 1.7), V(.15 - i * .55, y + s * .75, .8 - i * .1), .25)); }
    // scales: a ridge of spines, plated shoulders and a banded belly
    const spines = []; for (let i = 0; i < 6; i++) spines.push(curve([V(-.75 - i * .07, 0, 2.2 - i * .6), V(-1.5 - i * .05, 0, 2.55 - i * .62), V(-2.15, 0, 2.35 - i * .66)], .34 - i * .025, 6, u => 1 - u ** 1.2));
    const plates = [], edges = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const c = V(.1, s * (1.95 + i * .36), 1.95 - i * .34); plates.push(ell(c, V(1.15 - i * .14, .5, .36), bend(0, 0))); edges.push(curve([V(c[0] + .35, c[1], c[2] + .25), V(c[0] - .35, c[1] + s * .35, c[2] + .55), V(c[0] - 1.05, c[1] + s * .45, c[2] + .4)], .2, 5)); }
    const belly = []; for (let i = 0; i < 5; i++) belly.push(ell(V(1.12 - i * .09, 0, .12 - i * .39), V(.34, .92 - i * .08, .17)));
    // shell: the bull's heavy domes, a split carapace down the back
    const back = both(ell(V(-1.05, .78, .55), V(.72, .9, 1.75), bend(2, -.12)));
    const fingers = [], nails = []; for (let i = 0; i < 4; i++) { const y = (i - 1.5) * .46; fingers.push(melt(.08, cone(V(.55, y * .8, .12), V(1.3, y * 1.15, .22), .3, .23), cone(V(1.3, y * 1.15, .22), V(1.72, y * 1.3, -.08), .23, .18))); nails.push(curve([V(1.66, y * 1.3, -.02), V(2.2, y * 1.45, -.05), V(2.45, y * 1.5, -.62)], .19, 8)); }
    const claw = melt(.14, box(V(.3, 0, 0), V(.55, .72, .42), .3), cone(V(-.55, 0, 0), V(.2, 0, 0), .55, .62)), opp = melt(.09, cone(V(.2, -.7, -.05), V(.8, -1.0, -.15), .28, .22)), oppNail = curve([V(.76, -.98, -.12), V(1.2, -1.1, -.22), V(1.45, -.82, -.62)], .17, 7);
    return {
      chest_feather: chest({ dark: any(melt(.05, ...ruff), strap), acc: any(belt, ...tips, ...cape.filter((_, i) => i % 2)), main: melt(.12, cl, ...cape.filter((_, i) => !(i % 2))), steel: buckle }),
      chest_scale: chest({ dark: any(strap, ...spines, both(melt(.12, ...plates.filter((_, i) => i < 4)))), acc: any(belt, melt(.03, ...belly), ...edges), steel: buckle }),
      chest_shell: chest({ dark: any(strap, both(pad.dome), melt(.1, back)), acc: any(both(pad.lip), both(pad.ridge), belt), steel: any(buckle, both(ell(V(0, 4.05, 1.0), V(.16, .12, .16)))) }),
      upper: { lo: [-1.5, -1.5, -1.2], hi: [1.6, 1.5, 3.2], h: .065, n: 2200, k: .04, ax: 0, main: upper, acc: band },
      fore: { lo: [-1.6, -1.6, -1], hi: [2.1, 1.6, 3.2], h: .055, n: 3400, k: .035, ax: 0, main: fore, dark: guard, acc: trim, steel: rivet },
      fist: { lo: [-1.3, -1.6, -1.4], hi: [2.1, 1.5, 1.4], h: .05, n: 3800, k: .035, ax: 1, main: any(melt(.05, ...F), thumb, palm), acc: cuff, steel: any(...K) },
      claw: { lo: [-1.3, -1.7, -1.4], hi: [2.8, 1.4, 1.4], h: .05, n: 3800, k: .035, ax: 1, main: any(...fingers, opp, claw), acc: cuff, steel: any(oppNail, ...nails) },
    };
  },
};

// ---- clay to mesh: one vertex per cell the surface passes through, pulled onto the surface, then thinned out where it is flat ----
const COL = ['main', 'dark', 'acc', 'steel', 'glow'];
function mesh(part) {
  const fs_ = COL.map(c => part[c]), D = new Float64Array(5), field = p => { let d = 1e9; for (let i = 0; i < 5; i++) { D[i] = fs_[i] ? fs_[i](p) : 1e9; if (D[i] < 1e8) d = d > 1e8 ? D[i] : smin(d, D[i], part.k); } return d; };
  const { lo, hi, h } = part, N = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / h) + 1), ix = (x, y, z) => x + N[0] * (y + N[1] * z), G = new Float32Array(N[0] * N[1] * N[2]);
  const M = 5; for (let Z = 0; Z < N[2]; Z += M) for (let Y = 0; Y < N[1]; Y += M) for (let X = 0; X < N[0]; X += M) {        // look at a block's middle first: far from any surface, the rest of it need not be worked out
    const c = field([lo[0] + (X + 2) * h, lo[1] + (Y + 2) * h, lo[2] + (Z + 2) * h]), far = Math.abs(c) > h * M * 1.6; for (let z = Z; z < Math.min(N[2], Z + M); z++) for (let y = Y; y < Math.min(N[1], Y + M); y++) for (let x = X; x < Math.min(N[0], X + M); x++) G[ix(x, y, z)] = far ? c : field([lo[0] + x * h, lo[1] + y * h, lo[2] + z * h]); }
  const grad = p => { const e = .012, a = field([p[0] + e, p[1] - e, p[2] - e]), b = field([p[0] - e, p[1] - e, p[2] + e]), c = field([p[0] - e, p[1] + e, p[2] - e]), d = field([p[0] + e, p[1] + e, p[2] + e]), g = [a - b - c + d, c - a - b + d, b - a - c + d], l = len(g) || 1; if (len(g) < 1e-7) g[2] = 1; return [g.map(v => v / l), l / (4 * e)]; };
  const id = new Int32Array(G.length).fill(-1), pos = [], idx = [];
  for (let z = 0; z < N[2] - 1; z++) for (let y = 0; y < N[1] - 1; y++) for (let x = 0; x < N[0] - 1; x++) {
    let s = 0, c = [0, 0, 0], m = 0; const v = i => G[ix(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]; for (let i = 0; i < 8; i++) if (v(i) < 0) m |= 1 << i; if (!m || m === 255) continue;
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { const j = i | b, a = v(i), q = v(j); if (a < 0 !== q < 0) { const t = a / (a - q); c[0] += (i & 1) + (b === 1 ? t : 0); c[1] += (i >> 1 & 1) + (b === 2 ? t : 0); c[2] += (i >> 2) + (b === 4 ? t : 0); s++; } }
    let p = [lo[0] + (x + c[0] / s) * h, lo[1] + (y + c[1] / s) * h, lo[2] + (z + c[2] / s) * h]; const p0 = p; for (let k = 0; k < 3; k++) { const [g, l] = grad(p), d = clamp(field(p) / Math.max(l, .3), -h * .5, h * .5); p = p.map((q, a) => clamp(q - g[a] * d, p0[a] - h * .8, p0[a] + h * .8)); } id[ix(x, y, z)] = pos.length / 3; pos.push(...p);
  }
  for (let z = 1; z < N[2] - 1; z++) for (let y = 1; y < N[1] - 1; y++) for (let x = 1; x < N[0] - 1; x++) { const a = G[ix(x, y, z)] < 0; for (let k = 0; k < 3; k++) { const o = [0, 0, 0]; o[k] = 1; if (a === G[ix(x + o[0], y + o[1], z + o[2])] < 0) continue; const u = [0, 0, 0], v = [0, 0, 0]; u[(k + 1) % 3] = 1; v[(k + 2) % 3] = 1; const q = (i, j) => id[ix(x - i * u[0] - j * v[0], y - i * u[1] - j * v[1], z - i * u[2] - j * v[2])], A = q(1, 1), B = q(0, 1), C = q(0, 0), E = q(1, 0); if (Math.min(A, B, C, E) < 0) continue; a ? idx.push(A, B, C, A, C, E) : idx.push(A, C, B, A, E, C); } }
  // drop what is sealed inside, then thin
  const n = pos.length / 3, nor = new Float32Array(n * 3), col = new Float32Array(n * 5), P = new Float32Array(pos); for (let i = 0; i < n; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [g] = grad(p); nor.set(g, i * 3); field(p); for (let c = 0; c < 5; c++) { let o = 1e9; for (let k = 0; k < 5; k++) if (k !== c) o = Math.min(o, D[k]); col[i * 5 + c] = clamp(.5 + (o - D[c]) * 4); } }
  const attr = new Float32Array(n * 8); for (let i = 0; i < n; i++) { attr.set(nor.subarray(i * 3, i * 3 + 3), i * 8); attr.set(col.subarray(i * 5, i * 5 + 5), i * 8 + 3); }
  const [thin, err] = MS.simplifyWithAttributes(new Uint32Array(idx), P, 3, attr, 8, [.35, .35, .35, .5, .5, .5, .5, .5], null, part.n * 3, .02, []);
  const map = new Map(), out = { pos: [], nor: [], col: [], det: [], idx: [] }; for (const i of thin) { let j = map.get(i); if (j == null) { map.set(i, j = map.size); const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], g = [...nor.subarray(i * 3, i * 3 + 3)], c = col.subarray(i * 5, i * 5 + 5); out.pos.push(...p); out.nor.push(...g);
      let ao = 0, w = 1; for (const r of [.08, .18, .36, .7, 1.1]) { ao += w * Math.max(0, r - field(p.map((q, a) => q + g[a] * r))) / r; w *= .72; } let cv = 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = Math.abs(g[2]) < .9 ? [g[1], -g[0], 0] : [0, g[2], -g[1]], l = len(t), a = t.map(q => q / l), b = [g[1] * a[2] - g[2] * a[1], g[2] * a[0] - g[0] * a[2], g[0] * a[1] - g[1] * a[0]]; cv += field(p.map((q, k) => q + (a[k] * u + b[k] * v) * .09)); }
      out.col.push(c[0], c[2], c[3], c[4]); out.det.push(clamp(1 - ao * .42), part.horn ? clamp(part.horn(p)) : 0, clamp(.5 + cv * 3.2), part.ax); } out.idx.push(j); }
  console.log(`  ${n} -> ${out.pos.length / 3} points, ${out.idx.length / 3} triangles, error ${err.toFixed(4)}`); return out;
}
function glb(parts, name) {
  const J = { asset: { version: '2.0', generator: 'gyre tools/sculpt.mjs' }, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name, rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2], children: [] }], meshes: [], accessors: [], bufferViews: [], buffers: [{}] }, B = []; let at = 0;
  const put = (a, type, ct, count, o = {}, target = 34962, stride) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; J.bufferViews.push({ buffer: 0, byteOffset: at, byteLength: b.length, target, ...(stride ? { byteStride: stride } : {}) }); B.push(b, Buffer.alloc(pad)); at += b.length + pad; J.accessors.push({ bufferView: J.bufferViews.length - 1, componentType: ct, count, type, ...o }); return J.accessors.length - 1; };
  for (const [k, m] of Object.entries(parts)) { const n = m.pos.length / 3, nb = new Int8Array(n * 4), mn = [0, 1, 2].map(a => { let v = 1e9; for (let i = a; i < n * 3; i += 3) v = Math.min(v, Math.fround(m.pos[i])); return v; }), mx = [0, 1, 2].map(a => { let v = -1e9; for (let i = a; i < n * 3; i += 3) v = Math.max(v, Math.fround(m.pos[i])); return v; }); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) nb[i * 4 + a] = Math.round(m.nor[i * 3 + a] * 127);
    J.meshes.push({ name: k, primitives: [{ attributes: { POSITION: put(new Float32Array(m.pos), 'VEC3', 5126, n, { min: mn, max: mx }), NORMAL: put(nb, 'VEC3', 5120, n, { normalized: true }, 34962, 4), COLOR_0: put(Uint8Array.from(m.col, v => Math.round(v * 255)), 'VEC4', 5121, n, { normalized: true }), _DET: put(Uint8Array.from(m.det, v => Math.round(v * 255)), 'VEC4', 5121, n, { normalized: true }) }, indices: put(n < 65536 ? new Uint16Array(m.idx) : new Uint32Array(m.idx), 'SCALAR', n < 65536 ? 5123 : 5125, m.idx.length, {}, 34963) }] }); J.nodes.push({ name: k, mesh: J.meshes.length - 1 }); J.nodes[0].children.push(J.nodes.length - 1); }
  J.buffers[0].byteLength = at; let js = Buffer.from(JSON.stringify(J)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]); const bin = Buffer.concat(B), H = Buffer.alloc(20), C = Buffer.alloc(8); H.write('glTF'); H.writeUInt32LE(2, 4); H.writeUInt32LE(28 + js.length + bin.length, 8); H.writeUInt32LE(js.length, 12); H.write('JSON', 16); C.writeUInt32LE(bin.length, 0); C.write('BIN\0', 4); return Buffer.concat([H, js, C, bin]);
}
await MS.ready; if (!isMainThread) parentPort.postMessage(mesh(FIGHTERS[workerData.who]()[workerData.k]));
else {
  const [, , who = 'bull', to = `rogue/models/${who}.glb`, only] = process.argv, names = Object.keys(FIGHTERS[who]()).filter(k => k !== '_' && (!only || k === only));      // a thread for every part
  const L = new Array(names.length); let next = 0; await Promise.all([0, 1].map(async () => { while (next < names.length) { const i = next++; L[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { who, k: names[i] } }).once('message', ok).once('error', no)); } })); const f = glb(Object.fromEntries(names.map((k, i) => [k, L[i]])), who); fs.writeFileSync(to, f); console.log(to, (f.length / 1024).toFixed(0) + ' KB');
}
