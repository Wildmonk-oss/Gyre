// What a run puts on the fighter. The list of parts (spec.look.up, see run.js) decides what the fighter wears, so every part shows on whoever stands on the blade. Two layers: a piece of its own for each part, and armour that grows with how many there
// are, cut in the style of the blade (slabs on tanks, sails on quick ones, claws in between). Looks only: the rules in fight.js never read any of this.
// Everything is baked into one mesh per limb and colour, using the shader the fighters already have, so there is nothing new to compile in a battle.
import * as THREE from 'three';
import { lathe, ball, cone, plate, horn, limb } from './avatar.js';
import { shape } from '../upgrades.js';
const V3 = THREE.Vector3,
  TAU = Math.PI * 2,
  X = new V3(1, 0, 0);

// what a build is worth in looks: the parts a stock top already has count for nothing
const STOCK = new Set(['i:jump', 'i:tilt']);
export function worth(up = []) {
  let n = 0;
  for (const id of up) {
    const q = id.split(':');
    if (STOCK.has(id)) continue;
    n += q[0] === 'r' ? +q[1].at(-1) - 1 : q[0] === 'l' ? +q[3] - 1 : 1;
  }
  return n;
}
// a run goes up about one step an act: 3 after the opening picks, then 5, 8 and 11 parts
export const rankOf = (up) => {
  const n = worth(up);
  return n >= 11 ? 4 : n >= 8 ? 3 : n >= 5 ? 2 : n >= 3 ? 1 : 0;
};

// where things go on each head: t temple, b brow, c how high the crown is, r how wide
const HEAD = {
  bull: { t: [-0.1, 0.95, -0.1], b: [0.95, 0.8], c: 1.7, r: 1 },
  raptor: { t: [-0.25, 0.62, 0.4], b: [0.72, 0.8], c: 1.5, r: 0.85 },
  knight: { t: [-0.05, 0.92, 0.5], b: [1.0, 0.95], c: 2.1, r: 1 },
  serpent: { t: [-0.4, 0.72, 0.3], b: [0.3, 0.72], c: 1.5, r: 0.85 },
  scorpion: { t: [-0.1, 0.95, 0.25], b: [0.8, 0.72], c: 1.4, r: 0.95 },
  moth: { t: [-0.35, 0.72, 0.2], b: [0.72, 0.75], c: 1.6, r: 0.9 },
  dragon: { t: [-0.3, 0.9, 0.1], b: [0.72, 0.85], c: 1.9, r: 0.95 },
  hellbender: { t: [-0.3, 1.35, 0.1], b: [0.95, 0.7], c: 1.4, r: 1.2 },
  salamander: { t: [-0.3, 1.05, 0.15], b: [0.95, 0.75], c: 1.6, r: 1 },
  mantis: { t: [-0.3, 0.85, 0.0], b: [0.6, 0.75], c: 1.6, r: 0.85 },
  beetle: { t: [-0.1, 1.05, 0.2], b: [0.75, 0.9], c: 1.5, r: 1.05 },
};
// half-width of the chest by height, both in chest sizes (Avatar.torso draws the same line)
const SIDE = [
    [-1.1, 0.42],
    [-0.6, 0.5],
    [-0.35, 0.55],
    [0.05, 0.86],
    [0.32, 1],
    [0.55, 0.82],
    [0.68, 0.4],
  ],
  girth = (z) => {
    for (let i = 1; i < SIDE.length; i++)
      if (z <= SIDE[i][0]) {
        const [a, p] = SIDE[i - 1],
          [b, q] = SIDE[i];
        return p + (q - p) * Math.max(0, (z - a) / (b - a));
      }
    return 0.4;
  };

// Bodies that are more than a chest and two arms get armour of their own shape. chain: plates bent round a tail or a coil, [joint, how thick it is there] in the order a run adds them; split leaves the crest down the back free.
// hood: guards on the rim of a snake's hood, in place of shoulders. wing: sleeves on a wing's leading edge, [a or b joint, from, to, how thick], left side.
const BODY = {
  serpent: {
    hood: 1,
    chain: [
      [8, 0.82],
      [12, 0.8],
      [16, 0.74],
      [4, 0.82],
      [10, 0.82],
      [14, 0.77],
      [18, 0.68],
      [6, 0.82],
    ],
    a: 1.0,
    L: 1.25,
    off: 0.24,
  },
  dragon: {
    split: 1,
    chain: [
      [11, 0.77],
      [15, 0.76],
      [19, 0.7],
      [8, 0.77],
      [13, 0.77],
      [17, 0.73],
      [22, 0.62],
      [25, 0.5],
    ],
    a: 0.52,
    L: 1.25,
    off: 0.22,
    mats: ['steel', 'dark'],
  },
  scorpion: {
    split: 1,
    chain: [
      [13, 0.6],
      [9, 0.64],
      [18, 0.56],
      [6, 0.66],
      [23, 0.51],
    ],
    a: 0.62,
    L: 0.85,
    off: 0.16,
  },
  raptor: {
    wing: [
      ['a', [-0.95, 0.75, -0.2], [-0.95, 1.6, 1.2], 0.38],
      ['b', [-0.05, 0.05, 0.02], [-0.6, 0.5, 0.34], 0.3],
    ],
  },
  moth: {
    wing: [
      ['a', [0.13, 0.75, 1.37], [-0.11, 1.64, 2.42], 0.2],
      ['b', [0.87, -0.1, 1.27], [0.17, 0.91, 1.95], 0.18],
    ],
  },
};
const RIM = [
    [-0.36, 0.8],
    [-0.19, 0.94],
    [-0.02, 1.16],
    [0.15, 1.6],
    [0.32, 2.28],
    [0.49, 2.86],
    [0.66, 3.14],
    [0.83, 2.72],
    [1, 1.25],
  ],
  rimAt = (v) => {
    for (let i = 1; i < RIM.length; i++)
      if (v <= RIM[i][0]) {
        const [a, p] = RIM[i - 1],
          [b, q] = RIM[i];
        return p + ((q - p) * (v - a)) / (b - a);
      }
    return 1.25;
  };
// a plate bent round something a unit thick: a, half its angle; L, its length; flared a little at the far end, corners drawn in
const arch = (a, L, th = 0.14) =>
  once(`arch${a},${L},${th}`, () => {
    const g = new THREE.BoxGeometry(1, 1, 1, 1, 18, 6),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const e = P.getX(i) * 2,
        u = P.getY(i) * 2,
        v = P.getZ(i) * 2,
        q = u * a,
        l = v * (1 - 0.28 * u * u),
        r = 1 + (e > 0 ? th * (1 - 0.55 * Math.max(Math.abs(u), Math.abs(v)) ** 4) : 0) + 0.06 * v;
      P.setXYZ(i, Math.cos(q) * r, Math.sin(q) * r, (l * L) / 2);
    }
    g.computeVertexNormals();
    return g;
  });

// one spike in the blade's own style, a unit tall along z, hooked toward -x
const SPIKE = {
  heavy: () =>
    lathe(
      [
        [0, -0.1],
        [0.36, -0.08],
        [0.4, 0.12],
        [0.27, 0.5],
        [0.2, 0.62],
        [0.1, 0.92],
        [0, 1],
      ],
      10,
    ),
  mid: () =>
    horn(
      [
        [0, 0, -0.05],
        [0.12, 0, 0.4],
        [0.06, 0, 0.72],
        [-0.16, 0, 1.02],
      ],
      0.3,
      14,
    ),
  sleek: () => sail(),
  drake: () =>
    horn(
      [
        [0, 0, -0.05],
        [0.1, 0, 0.3],
        [-0.12, 0, 0.62],
        [0.02, 0, 1.05],
      ],
      0.22,
      16,
    ),
};
let sail_;
const sail = () =>
  (sail_ ||= plate(
    [
      [-0.24, -0.05],
      [0.3, -0.05],
      [0.24, 0.4],
      [-0.1, 0.78],
      [-0.62, 1.08],
      [-0.3, 0.62],
      [-0.4, 0.5],
      [-0.2, 0.28],
    ],
    0.09,
    0.05,
  )
    .clone()
    .rotateX(Math.PI / 2));
const WIDE = { heavy: 1.25, mid: 1, sleek: 1.1, drake: 1.05 },
  TALL = { heavy: 0.8, mid: 1, sleek: 1.25, drake: 1.15 };
class Helix extends THREE.Curve {
  constructor(n) {
    super();
    this.n = n;
  }
  getPoint(t, o = new V3()) {
    const a = t * this.n * TAU;
    return o.set(Math.cos(a), Math.sin(a), t);
  }
}
// a drill bit a unit long: a cone, and the thread that winds up it
class Thread extends THREE.Curve {
  getPoint(t, o = new V3()) {
    const a = t * 3.5 * TAU,
      r = 0.96 * (1 - t) ** 0.85 + 0.02;
    return o.set(Math.cos(a) * r, Math.sin(a) * r, 0.06 + t * 0.88);
  }
}
const drill = (i) =>
  once('drill' + i, () =>
    i
      ? new THREE.TubeGeometry(new Thread(), 110, 0.075, 6)
      : lathe(
          [
            [0.98, 0],
            [0.9, 0.1],
            [0.66, 0.34],
            [0.42, 0.6],
            [0.18, 0.85],
            [0, 1],
          ],
          20,
        ),
  );
const ONCE = {},
  once = (k, f) => (ONCE[k] ||= f()),
  spring = () => once('spring', () => new THREE.TubeGeometry(new Helix(4), 72, 0.13, 7)),
  band = () => once('band', () => new THREE.TorusGeometry(1, 0.09, 8, 30));
const fromTop = (id) =>
  once('top' + id, () => {
    const q = shape(id),
      g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3));
    return g;
  });

export function dress(A, spec) {
  const up = spec.look?.up || [],
    H = A.rig?.gear?.head || HEAD[A.look];
  if (!H || !A.tor) return;
  const { w, d, h } = A.tor,
    cls = SPIKE[spec.look.cls] ? spec.look.cls : 'mid',
    k = A.k,
    rank = rankOf(up),
    arms = (A.wear || A.arms).filter((q) => !q.lag),
    bins = new Map(),
    moving = [];
  const tint = (n, c, o) => (k[n] ||= k.make(c, o));
  tint('gold', '#f0b63a', { metal: 1 });
  tint('chrome', '#e6ecf6', { metal: 1 });
  tint('red', '#d3163c', { glow: 0.5 });
  tint('green', '#3fb84f');
  tint('aura', '#5fdcff', { glow: 1.6 });
  tint('coal', '#23212c');
  const has = (id) => up.includes(id),
    rar = (n) => +(up.find((q) => q.startsWith('r:' + n))?.at(-1) || 1);

  // ---- putting pieces down: a limb, a colour, a shape, where, which way its z runs, how big, and which way its x leans ----
  const M = new THREE.Matrix4(),
    S = new THREE.Matrix4(),
    z = new V3(),
    x = new V3(),
    y = new V3(),
    nm = new THREE.Matrix3(),
    v = new V3();
  // a body that bends: what is worn at the waist or under it goes with that part of the trunk, not with the ribs
  const trunk = (on, at) => {
    const L = on === A.chest && A.low;
    if (!L) return [on, at];
    const up = v.subVectors(L.B, L.H),
      q = ((at[0] - L.H.x) * up.x + (at[1] - L.H.y) * up.y + (at[2] - L.H.z) * up.z) / up.lengthSq(),
      p = q < 0.4 ? L.H : L.B;
    return q > 1.3 ? [on, at] : [q < 0.4 ? L.hips : L.belly, [at[0] - p.x, at[1] - p.y, at[2] - p.z]];
  };
  const put = (on, mat, g, at, dir = [0, 0, 1], s = 1, lean = X) => {
    [on, at] = trunk(on, at);
    z.fromArray(dir).normalize();
    x.copy(lean.isVector3 ? lean : v.fromArray(lean));
    x.addScaledVector(z, -x.dot(z));
    if (x.lengthSq() < 1e-4) {
      x.set(0, 0, 1).addScaledVector(z, -z.z);
    }
    x.normalize();
    y.crossVectors(z, x);
    M.makeBasis(x, y, z).setPosition(...at);
    Array.isArray(s) ? S.makeScale(...s) : S.makeScale(s, s, s);
    M.multiply(S);
    if (!bins.has(on)) bins.set(on, {});
    const b = (bins.get(on)[mat] ||= { p: [], n: [], d: [], i: [] }),
      P = g.attributes.position,
      N = g.attributes.normal,
      D = g.attributes.det,
      base = b.p.length / 3,
      flip = M.determinant() < 0;
    nm.getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      b.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      b.n.push(v.x, v.y, v.z);
      D ? b.d.push(D.getX(i), D.getY(i), D.getZ(i)) : b.d.push(0, 0, 0);
    }
    const n = g.index ? g.index.count : P.count,
      I = (j) => base + (g.index ? g.index.getX(j) : j);
    for (let j = 0; j < n; j += 3) flip ? b.i.push(I(j), I(j + 2), I(j + 1)) : b.i.push(I(j), I(j + 1), I(j + 2));
  };
  const spike = (on, mat, at, dir, len, wd, lean) =>
    put(on, mat, SPIKE[cls](), at, dir, [wd * WIDE[cls], wd * WIDE[cls], len * TALL[cls]], lean);
  // a point on the chest: angle from the front, height in chest sizes, how far off the skin; and the way out from there
  const skin = (a, q, off = 0) => {
      const r = girth(q) * w + off;
      return [(Math.cos(a) * r * d) / w, Math.sin(a) * r, q * h];
    },
    out = (a, up = 0) => [Math.cos(a), Math.sin(a), up];
  // something that moves by itself: a group of its own on the chest or head
  const loose = (on, at, f) => {
    const g = new THREE.Group();
    [on, at] = trunk(on, at);
    g.position.set(...at);
    on.add(g);
    moving.push((t) => f(g, t));
    return g;
  };
  const C = A.chest,
    HD = A.head,
    sh = arms.map((q) => ({
      s: q.side,
      at: [q.sh.x, q.side * q.sh.y * q.side, q.sh.z],
      r: A.rig?.gear?.sh || { beetle: 1.68, bull: 1.66, knight: 1.44 }[A.look] || Math.max(0.92, 0.5 + q.r0 * 1.1),
    }));

  // ---- armour that grows ----
  // pauldrons: overlapping plates from the neck down the arm, each tucked under the last, with a rim on each, a badge on the front and a ridge over the top
  if (rank >= 1 && !A.wear)
    for (const { s, at, r } of sh) {
      // a snake has no shoulders to put them on
      const R = r * (1 + 0.05 * rank),
        n = 1 + Math.min(2, rank),
        trim = rar('blade') > 2 ? 'gold' : rar('blade') > 1 ? 'chrome' : 'acc',
        o = [at[0] - 0.05, at[1], at[2] + 0.1];
      for (let i = 0; i < n; i++) {
        const a = 0.42 + i * 0.5,
          D = [-0.06, s * Math.sin(a), Math.cos(a)],
          P = o,
          q = R * (1 - i * 0.1);
        /* all about one centre, each a size smaller, so none cuts through the next */ put(
          C,
          ['steel', 'main', 'dark'][i],
          lathe(
            [
              [1.0, 0.06],
              [1.07, 0.12],
              [1.06, 0.24],
              [0.94, 0.5],
              [0.7, 0.76],
              [0.36, 0.94],
              [0, 1],
            ],
            22,
          ),
          P,
          D,
          [q, q, q * 0.96],
        );
        put(C, i === 1 ? 'steel' : trim, band(), [P[0] + D[0] * q * 0.14, P[1] + D[1] * q * 0.14, P[2] + D[2] * q * 0.14], D, [
          q * 1.05,
          q * 1.05,
          q * 0.75,
        ]);
      }
      {
        const D = [0.12, s * 0.82, 0.5],
          P = D.map((v, j) => o[j] + v * R * 0.98);
        put(
          C,
          'main',
          plate(
            [
              [-0.62, 0.5],
              [0, 0.72],
              [0.62, 0.5],
              [0.55, -0.35],
              [0, -0.85],
              [-0.55, -0.35],
            ],
            0.14,
            0.08,
          ),
          P,
          D,
          R * 0.72,
          [1, 0, 0],
        );
        put(
          C,
          'acc',
          fromTop('gem'),
          D.map((v, j) => o[j] + v * R * 1.08),
          D,
          R * 0.42,
        );
      }
      for (let i = 0; i < 6; i++) {
        const f = (i / 5 - 0.5) * 2.0,
          D = [Math.sin(f), s * 0.3 * Math.cos(f), Math.cos(f) * 0.95];
        put(
          C,
          trim,
          fromTop('nut'),
          D.map((v, j) => o[j] + v * R * 1.06),
          D,
          [0.16 * R + 0.06, 0.16 * R + 0.06, 0.16],
        );
      }
      const m = [0, 1, 2, 3, 3][rank];
      for (let i = 0; i < m; i++) {
        const f = m === 1 ? 0 : (i / (m - 1) - 0.5) * 1.1,
          L = (0.75 + 0.24 * rank) * (1 - 0.22 * Math.abs(f)) * (0.7 + R * 0.25);
        spike(
          C,
          i % 2 ? 'acc' : 'steel',
          [o[0] + Math.sin(f) * R * 0.8, o[1] + s * R * 0.62, o[2] + R * 0.72 * Math.cos(f)],
          [Math.sin(f) * 0.7 - 0.3, s * 0.8, 0.9],
          L,
          0.62 * R,
        );
      }
      if (rank >= 3) put(C, 'glow', band(), [o[0], o[1] + s * 0.1 * R, o[2] + 0.3 * R], [0, s * 0.55, 1], [R * 1.0, R * 1.0, R * 0.35]);
    }
  const bd = BODY[A.look],
    trim = rar('blade') > 2 ? 'gold' : rar('blade') > 1 ? 'chrome' : 'acc';
  if (rank >= 1 && bd?.chain && A.chain)
    bd.chain.slice(0, [0, 3, 5, 7, 8][rank]).forEach(([j, r], i) => {
      // down the coil or the tail
      const g = A.chain[j],
        R = r + bd.off;
      for (const f of bd.split ? [-0.92, 0.92] : [0]) {
        const n = [Math.cos(f), Math.sin(f), 0],
          T = [-n[1], n[0], 0],
          L = bd.mats || ['steel', 'main', 'dark'],
          m = L[i % L.length];
        put(g, trim, arch(bd.a * 1.08, bd.L * 1.1, 0.07), [0, 0, 0], [0, 0, 1], [R, R, 1], n);
        put(g, m, arch(bd.a, bd.L, 0.17), [0, 0, 0], [0, 0, 1], [R, R, 1], n);
        put(
          g,
          'acc',
          fromTop(rank >= 4 ? 'gem' : 'nut'),
          n.map((v) => v * R * 1.17),
          n,
          0.2 + 0.04 * rank,
        );
        if (rank >= 2)
          for (const s of bd.split ? [Math.sign(f)] : [-1, 1]) {
            const q = f + s * bd.a * 0.62,
              D = [Math.cos(q), Math.sin(q), 0];
            spike(g, i % 2 ? 'steel' : 'acc', [D[0] * R * 1.08, D[1] * R * 1.08, 0.1], [D[0], D[1], 0.55], 0.5 + 0.2 * rank, 0.34, T);
          }
      }
    });
  if (rank >= 1 && bd?.hood)
    for (const s of [-1, 1])
      for (let i = 0; i <= Math.min(3, rank); i++) {
        // up the rim of the hood, each lapping the one below
        const v = 0.3 + 0.155 * i,
          y = rimAt(v),
          z = -0.15 + 3.75 * v - 0.42 * Math.max(0, v - 0.25),
          t = (rimAt(v + 0.05) - rimAt(v - 0.05)) / 0.375,
          l = Math.hypot(1, t),
          N = [0, s / l, -t / l],
          P = [0.14 * v + 0.02 * i, s * y, z],
          k = 0.86 + 0.06 * rank,
          at = (o) => P.map((c, j) => c + N[j] * o);
        put(
          C,
          trim,
          plate(
            [
              [-0.34, -0.56],
              [0.06, -0.6],
              [0.24, -0.22],
              [0.4, 0.24],
              [0.74, 0.86],
              [0.14, 0.6],
              [-0.26, 0.3],
            ],
            0.36,
            0.05,
          ),
          at(0.02),
          [1, 0, 0],
          [k, k * s, 1],
          N,
        );
        put(
          C,
          i % 2 ? 'main' : 'steel',
          plate(
            [
              [-0.25, -0.46],
              [0.02, -0.5],
              [0.15, -0.18],
              [0.3, 0.24],
              [0.52, 0.62],
              [0.12, 0.48],
              [-0.18, 0.24],
            ],
            0.44,
            0.06,
          ),
          at(0.02),
          [1, 0, 0],
          [k, k * s, 1],
          N,
        );
        if (rank >= 3) spike(C, 'steel', at(0.1), [-0.55, N[1], N[2] + 0.6], 0.5 + 0.2 * rank, 0.32, [1, 0, 0]);
      }
  if (rank >= 1 && bd?.wing && A.fan)
    for (const { s, a, b } of A.fan)
      for (const [on, p, q, r] of bd.wing) {
        // along the front of a wing
        const g = on === 'a' ? a : b,
          P = p.map((v, i) => (i === 1 ? v * s : v)),
          Q = q.map((v, i) => (i === 1 ? v * s : v)),
          D = Q.map((v, i) => v - P[i]),
          L = Math.hypot(...D),
          mid = (f) => P.map((v, i) => v + D[i] * f),
          up = [0.35, 0, 1];
        put(
          g,
          'steel',
          lathe(
            [
              [0.92, 0],
              [1.06, 0.12],
              [1.0, 0.55],
              [1.16, 0.92],
              [1.0, 1],
            ],
            14,
          ),
          P,
          D,
          [r, r, L],
        );
        for (const f of [0.08, 0.92]) put(g, trim, band(), mid(f), D, [r * 1.12, r * 1.12, 0.9]);
        for (let i = 0; i < Math.min(3, rank); i++)
          spike(g, i % 2 ? 'steel' : 'acc', mid(0.25 + i * 0.27), [up[0], s * 0.35, up[2]], 0.45 + 0.16 * rank, r * 0.8 + 0.06, D);
      }
  if (rank >= 1)
    for (const q of arms) {
      // bracers
      const r = q.r2 * 1.12,
        L = q.f;
      put(
        q.fo,
        'main',
        lathe(
          [
            [q.r1 * 1.18, 0],
            [r * 1.04, 0.5],
            [r * 1.12, 0.92],
            [r * 0.96, 1],
          ],
          18,
        ),
        [0, 0, L * 0.3],
        [0, 0, 1],
        [1, 1, L * 0.46],
      );
      put(q.fo, 'steel', band(), [0, 0, L * 0.3], [0, 0, 1], [q.r1 * 1.24, q.r1 * 1.24, 1]);
      for (let i = 0; i < Math.min(3, rank); i++)
        spike(
          q.fo,
          'acc',
          [r * 0.88, 0, L * (0.66 - i * 0.17)],
          [1, 0, -0.75],
          (0.62 + 0.16 * rank) * (1 - i * 0.16),
          0.3 + r * 0.12,
          [0, 0, 1],
        );
    }
  if (rank >= 2) {
    // temples and tassets
    const [tx, ty, tz] = H.t;
    for (const s of [-1, 1]) {
      spike(HD, 'steel', [tx, s * ty * 0.92, tz], [-0.9, s * 0.6, 0.55], 1.05 + 0.3 * rank, 0.42, [0, 0, 1]);
      if (rank >= 3) spike(HD, 'acc', [tx - 0.1, s * ty * 0.95, tz - 0.38], [-0.95, s * 0.75, 0.05], 0.85 + 0.2 * rank, 0.34, [0, 0, 1]);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i < 3 ? 1 : -1) * (0.72 + (i % 3) * 0.62),
        P = skin(a, -0.52, 0.12),
        T = [Math.cos(a) * 0.32, Math.sin(a) * 0.32, -1];
      put(
        C,
        i % 3 === 1 ? 'dark' : 'main',
        plate(
          [
            [-0.42, 0],
            [0.42, 0],
            [0.5, 0.95],
            [0, 1.5],
            [-0.5, 0.95],
          ],
          0.14,
          0.07,
        ),
        P,
        out(a, 0.3),
        [w * 0.42, w * 0.5, 1].map((q, j) => (j < 2 ? q * (cls === 'sleek' ? [0.72, 1.25][j] : 1) : q)),
        [-Math.sin(a), Math.cos(a), 0].map((q) => -q),
      );
    }
    put(C, 'steel', band(), [0, 0, -0.52 * h], [0, 0, 1], [girth(-0.52) * d + 0.14, girth(-0.52) * w + 0.14, 1.5]);
  }
  if (rank >= 3)
    for (let i = 0; i < 5; i++) {
      const f = (i - 2) / 2,
        L = (2.0 + 0.35 * rank) * (1 - 0.24 * Math.abs(f));
      spike(
        C,
        i % 2 ? 'acc' : 'steel',
        [-d * 0.82, f * w * 0.62, h * 0.34 - Math.abs(f) * 0.25],
        [-0.75, f * 0.95, 1],
        L,
        0.62,
        [0, 0, -1],
      );
    } // a rack of blades up the back
  if (rank >= 4) {
    // shards of the blade circling behind, and a lit seam down the front
    const g = loose(C, [-d - 0.5, 0, h * 0.55], (g, t) => {
      g.rotation.x = t * 0.7;
      g.position.z = h * 0.55 + 0.12 * Math.sin(t * 1.9);
    });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      spike(
        g,
        i % 3 ? 'steel' : 'glow',
        [0, Math.cos(a) * (w + 1.2), Math.sin(a) * (w + 1.2)],
        [-0.12, Math.cos(a), Math.sin(a)],
        1.15 - 0.3 * (i % 2),
        0.46,
        [0, -Math.sin(a), Math.cos(a)],
      );
    }
    put(g, 'steel', band(), [0, 0, 0], [1, 0, 0], [w + 1.1, w + 1.1, 0.9]);
  }

  // ---- one piece for each part ----
  const cuff = (mat, g, s, at = 0.84) => {
      for (const q of arms) put(q.fo, mat, g, [0, 0, q.f * at], [0, 0, 1], Array.isArray(s) ? [q.r2 * s[0], q.r2 * s[1], s[2]] : q.r2 * s);
    },
    back = -d * 0.86;
  let seat = 0;
  const belt = (f) => {
    const i = seat++,
      a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.44,
      P = skin(a, -0.56, 0.3);
    f((mat, id, s, o = [0, 0, 0], dir = [0, 0, 1]) => {
      const L = [-Math.sin(a), Math.cos(a), 0];
      put(
        C,
        mat,
        typeof id === 'string' ? fromTop(id) : id,
        [P[0] + Math.cos(a) * o[0] + L[0] * o[1], P[1] + Math.sin(a) * o[0] + L[1] * o[1], P[2] + o[2]],
        [Math.cos(a) * dir[0] + L[0] * dir[1], Math.sin(a) * dir[0] + L[1] * dir[1], dir[2]],
        s,
        dir[0] ? [0, 0, 1] : out(a),
      );
    }, a);
  };
  const F = [1, 0, 0],
    sash = (tilt, f, n) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          q = 0.16 + 0.42 * Math.sin(a) * tilt;
        f(skin(a, Math.max(-0.4, Math.min(0.6, q)), 0.26 + 0.34 * Math.max(0, Math.cos(a))), a, i);
      }
    };
  const PART = {
    'g:barrier': () => {
      for (const q of arms) {
        const y = q.side,
          r = q.r2;
        for (const [m, k, o] of [
          ['steel', 1, 0.16],
          ['main', 0.84, 0.24],
        ])
          put(
            q.fo,
            m,
            plate(
              [
                [-0.5, -0.72],
                [0, -1.0],
                [0.5, -0.72],
                [0.56, 0.42],
                [0, 1.15],
                [-0.56, 0.42],
              ],
              0.09,
              0.07,
            ),
            [0, y * (r + o), q.f * 0.66],
            [0, y, 0.06],
            [k * 0.95, k * 0.95, 1],
          );
        put(
          q.fo,
          'acc',
          plate(
            [
              [-0.07, -0.7],
              [0.07, -0.7],
              [0.07, 0.8],
              [-0.07, 0.8],
            ],
            0.08,
            0.03,
          ),
          [0, y * (r + 0.31), q.f * 0.66],
          [0, y, 0.06],
        );
        put(q.fo, 'glow', fromTop('gem'), [0, y * (r + 0.36), q.f * 0.66], [0, y, 0.06], 0.34);
      }
    },
    'g:split': () => {
      const g = loose(C, [back - 0.5, 0, h * 0.7 + 1.0], (g, t) => {
        g.rotation.z = t * 1.8;
        g.position.z = h * 0.7 + 1.1 + 0.14 * Math.sin(t * 2.3);
      });
      put(g, 'glow', ball(0.5), [0, 0, 0]);
      for (const s of [0.78, 0.95]) put(g, 'steel', band(), [0, 0, 0], s > 0.8 ? [0, 0, 1] : [1, 0.3, 0], [s, s, 0.9]);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU;
        spike(g, 'acc', [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0], [Math.cos(a), Math.sin(a), 0], 0.62, 0.34, [0, 0, 1]);
      }
    },
    'g:coil': () => {
      for (const q of arms) {
        const [z0, z1, r] = A.rig?.gear?.arm || [q.u * 0.3, q.u * 0.8, q.r0 * 1.22];
        put(q.up, 'chrome', spring(), [0, 0, z0], [0, 0, 1], [r, r, z1 - z0]);
        for (const e of [z0 - 0.05, z1 + 0.05]) put(q.up, 'acc', band(), [0, 0, e], [0, 0, 1], [r * 0.985, r * 0.985, 1.7]);
      }
    },
    'g:twist': () => {
      if (A.look === 'scorpion') return;
      /* it has a sting; drills on its elbows only hide the pins */ for (const q of arms) {
        const D = [1, 0, -0.25],
          at = [q.r1 * 0.55, 0, -0.05];
        put(
          q.fo,
          'dark',
          lathe(
            [
              [0.7, -0.35],
              [1.02, -0.2],
              [1.1, 0],
              [1.02, 0.16],
              [0.8, 0.2],
            ],
            22,
          ),
          at,
          D,
          q.r1,
        );
        put(q.fo, 'steel', drill(0), at, D, [q.r1 * 0.92, q.r1 * 0.92, 1.9]);
        put(q.fo, 'acc', drill(1), at, D, [q.r1 * 0.92, q.r1 * 0.92, 1.9]);
      }
    },
    'g:flip': () => {
      for (const q of arms)
        for (let i = 0; i < 3; i++)
          put(
            q.fo,
            i === 1 ? 'acc' : 'main',
            once('vane', () =>
              horn(
                [
                  [0, 0, -0.1],
                  [0.3, 0, 0.35],
                  [0.34, 0, 0.95],
                  [0.05, 0, 1.75],
                ],
                0.26,
                18,
              )
                .clone()
                .scale(1, 0.32, 1),
            ),
            [q.r2 * (0.35 - i * 0.12), q.side * q.r2 * (0.72 + i * 0.1), q.f * (0.62 - i * 0.16)],
            [0.55 - i * 0.1, q.side * (0.42 + i * 0.16), -0.8 + i * 0.1],
            [1.15, 1, 0.95 - i * 0.14],
            [1, 0, 0.4],
          );
    },
    'g:jaw': () => {
      const low = !!A.wear,
        z0 = low ? -0.4 * h : h * 0.6,
        rx = low ? d + 0.1 : d * 0.62 + 0.16,
        ry = low ? w + 0.12 : w * 0.62 + 0.16;
      /* a snake wears it low, clear of its chin */ put(C, 'dark', band(), [d * 0.08, 0, z0], [low ? 0 : 0.2, 0, 1], [rx, ry, 2.4]);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        put(
          C,
          i % 2 ? 'steel' : 'acc',
          horn(
            [
              [0, 0, 0],
              [0.3, 0, 0.35],
              [0.15, 0, 0.95],
            ],
            0.19,
            12,
          ),
          [d * 0.08 + Math.cos(a) * rx, Math.sin(a) * ry, z0 - 0.1 * Math.cos(a)],
          [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 1],
          i % 2 ? 0.8 : 1.05,
          out(a),
        );
      }
    },
    'g:canopy': () => {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.42,
          D = [-0.42, Math.sin(a), Math.cos(a)];
        put(
          C,
          i % 2 ? 'main' : 'acc',
          once('panel', () =>
            plate(
              [
                [-0.12, 0.5],
                [0.12, 0.5],
                [0.62, 2.3],
                [0.3, 2.55],
                [0, 2.35],
                [-0.3, 2.55],
                [-0.62, 2.3],
              ],
              0.1,
              0.05,
            )
              .clone()
              .rotateX(Math.PI / 2),
          ),
          [back + 0.1, 0, h * 0.42],
          D,
          [1, 1, 0.82 + w * 0.15],
          [0, Math.cos(a), -Math.sin(a)],
        );
        put(C, 'steel', limb(0.09, 0.05, 2.7), [back + 0.02, Math.sin(a) * 0.4, h * 0.42 + Math.cos(a) * 0.4], D, 0.82 + w * 0.15);
      }
    },
    'g:roller': () => {
      for (const q of arms)
        for (let i = 0; i < 4; i++) {
          const a = (i / 4 + 0.125) * TAU;
          put(
            q.fo,
            i % 2 ? 'steel' : 'acc',
            once('roll', () =>
              lathe(
                [
                  [0, -0.5],
                  [1, -0.5],
                  [1, -0.18],
                  [0.82, 0],
                  [1, 0.18],
                  [1, 0.5],
                  [0, 0.5],
                ],
                18,
              ),
            ),
            [Math.cos(a) * q.r2 * 1.12, Math.sin(a) * q.r2 * 1.12, q.f * 0.62],
            [0, 0, 1],
            [q.r2 * 0.3, q.r2 * 0.3, q.f * 0.34],
          );
        }
    },
    'g:stage': () => {
      for (const q of arms) {
        put(q.up, 'chrome', limb(0.2, 0.2, 1), [q.r1 * -1.15, 0, q.u * 0.25], [0, 0, 1], [1, 1, q.u * 0.6]);
        for (const z of [0.28, 0.55, 0.82])
          put(q.up, z > 0.5 && z < 0.6 ? 'main' : 'acc', band(), [q.r1 * -1.15, 0, q.u * z], [0, 0, 1], [0.32, 0.32, 1.6]);
      }
    },
    'g:ratch': () => {
      for (const q of arms)
        for (let i = 0; i < 3; i++)
          put(
            q.fo,
            i === 1 ? 'acc' : 'steel',
            band(),
            [0, 0, q.f * (0.4 + i * 0.16)],
            [0.18 * (i - 1), 0, 1],
            [q.r2 * 1.08, q.r2 * 1.08, 1.5],
          );
    },
    'g:fused': () => {
      for (const q of arms)
        for (const s of [-1, 1])
          put(
            q.fo,
            'steel',
            plate(
              [
                [-0.2, -1],
                [0.2, -1],
                [0.28, 1],
                [-0.28, 1],
              ],
              0.1,
              0.05,
            ),
            [0, s * q.r2 * 1.12, q.f * 0.55],
            [0, s, 0],
            [1, q.f * 0.42, 1],
          );
    },
    'g:mail': () => {
      for (const q of arms)
        for (let i = 0; i < 30; i++) {
          const t = i / 29,
            a = t * TAU * 2.3,
            r = (q.r1 + (q.r2 - q.r1) * (0.34 + t * 0.4)) * 1.12 + 0.04;
          put(
            q.fo,
            i % 5 ? 'chrome' : 'acc',
            once('bead', () => new THREE.SphereGeometry(1, 12, 9)),
            [Math.cos(a) * r, Math.sin(a) * r * q.side, q.f * (0.34 + t * 0.4)],
            [0, 0, 1],
            r * 0.24,
          );
        }
    }, // a string of steel balls wound round the forearm
    // charms: a few are worn, the rest hang off the belt
    'c:tape': () => {
      for (const q of arms)
        for (let i = 0; i < 4; i++)
          put(
            q.fo,
            i % 2 ? 'coal' : 'chrome',
            band(),
            [0, 0, q.f * (0.88 + i * 0.045)],
            [0.12 * (i % 2 ? 1 : -1), 0, 1],
            [q.r2 * 1.02, q.r2 * 1.02, 1.3],
          );
    },
    'c:rimweight': () => {
      cuff('gold', band(), [1.3, 1.3, 2.4], 0.9);
      for (const q of arms)
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * TAU;
          put(
            q.fo,
            'gold',
            fromTop('drum'),
            [Math.cos(a) * q.r2 * 1.34, Math.sin(a) * q.r2 * 1.34, q.f * 0.9],
            [Math.cos(a), Math.sin(a), 0],
            [0.34, 0.34, 0.26],
            [0, 0, 1],
          );
        }
    },
    'c:quartz': () => {
      for (const { s, at, r } of sh)
        for (const [a, l, u] of [
          [-0.5, 1.1, 0.1],
          [0.1, 1.5, 0],
          [0.65, 0.9, 0.2],
        ])
          put(
            C,
            'red',
            fromTop('shard'),
            [at[0] - 0.35 + a * 0.6, at[1] - s * (r * 0.35 + u), at[2] + r * 0.55],
            [a * 0.7 - 0.3, -s * 0.1, 1],
            [0.42, 0.42, l],
          );
    },
    'c:threadlock': () =>
      belt((p) => {
        p('acc', 'nut', [0.8, 0.8, 0.3], [0, 0, 0], F);
        p('steel', 'nut', [0.46, 0.46, 0.34], [0.12, 0, 0], F);
      }),
    'c:graphite': () =>
      belt((p) => {
        for (const [y, z, s] of [
          [0, 0.1, 0.6],
          [0.26, -0.25, 0.46],
          [-0.24, -0.3, 0.4],
        ])
          p('coal', 'nut', [s, s, 0.2], [0.05, y, z], F);
      }),
    'c:bell': () =>
      belt((p) => {
        p('gold', 'bell', [0.9, 0.9, 0.85], [0.12, 0, -0.55]);
        p('dark', 'ball', 0.2, [0.12, 0, -0.56]);
      }),
    'c:fuse': () =>
      belt((p) => {
        p('red', 'bottle', [0.36, 0.36, 0.5], [0.12, 0, -0.2], [0, 0, 1]);
        p('coal', 'bar', [0.42, 0.42, 0.12], [0.12, 0, -0.2]);
        p('glow', 'shard', [0.2, 0.2, 0.5], [0.12, 0, 0.4]);
      }),
    'c:leech': () =>
      belt((p) => {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          p('red', 'fang', [0.24, 0.24, 0.42], [0.1, Math.cos(a) * 0.3, Math.sin(a) * 0.3], [0.4, Math.cos(a), Math.sin(a)]);
        }
        p('coal', ball(0.3), [1, 1, 1], [0.05, 0, 0]);
      }),
    'c:mirror': () =>
      belt((p) => {
        p('chrome', 'gem', [0.9, 0.9, 0.4], [0.08, 0, 0], F);
        p('gold', 'hoop', [0.95, 0.95, 0.5], [0.08, 0, 0], F);
      }),
    // techniques
    't:flurry': () => {
      for (const q of arms)
        for (let i = 0; i < 5; i++) {
          const a = (i - 2) * 0.5;
          put(
            q.fo,
            'chrome',
            cone(0.13, 1.15 - 0.12 * Math.abs(i - 2), 7),
            [-Math.cos(a) * q.r2 * 0.98, Math.sin(a) * q.r2 * 0.98, q.f * 0.86],
            [-Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1],
          );
        }
    },
    't:sledge': () => {
      for (const q of arms) {
        put(q.fo, 'steel', fromTop('nut'), [0, 0, q.f * 0.82], [0, 0, 1], [q.r2 * 2.9, q.r2 * 2.9, 0.62]);
        put(q.fo, 'main', fromTop('nut'), [0, 0, q.f * 0.82], [0, 0, 1], [q.r2 * 3.1, q.r2 * 3.1, 0.22]);
      }
    },
    't:quickstep': () => {
      for (const { s, at, r } of sh)
        for (let i = 0; i < 3; i++)
          put(
            C,
            i % 2 ? 'main' : 'acc',
            once('fin', () =>
              plate(
                [
                  [-0.2, 0],
                  [0.25, 0],
                  [0.3, 0.7],
                  [-0.2, 2.2],
                  [-0.25, 1.0],
                ],
                0.1,
                0.06,
              )
                .clone()
                .rotateX(Math.PI / 2),
            ),
            [at[0] - r * 0.55, at[1] + s * r * 0.3, at[2] + r * (0.35 - i * 0.35)],
            [-1, s * (0.85 - i * 0.1), 0.8 - i * 0.5],
            0.75 + r * 0.3 - i * 0.14,
            [0, 0, 1],
          );
    },
    't:wind': () => {
      for (const s of [-1, 1]) {
        const g = loose(C, [-d * 0.3, s * w * 0.36, h * 0.68], () => 0);
        let on = g;
        for (let i = 0; i < 6; i++) {
          const q = new THREE.Group();
          q.position.set(i ? -0.9 : 0, 0, 0);
          on.add(q);
          put(
            q,
            i > 3 ? 'main' : 'acc',
            once('cloth', () =>
              plate(
                [
                  [0.06, -0.3],
                  [0.06, 0.3],
                  [-0.78, 0.34],
                  [-0.78, -0.34],
                ],
                0.07,
                0.03,
              ),
            ),
            [0, 0, 0],
            [0, s * 0.9, 1],
            [1.25, 1.2 - i * 0.08, 1],
          );
          moving.push((t) => {
            q.rotation.y = (i ? -0.1 : 0.42) + Math.sin(t * 4.2 - i * 0.85 + s) * 0.18;
            q.rotation.z = s * (i ? 0.03 : -0.3) + Math.sin(t * 2.4 - i * 0.7) * 0.08;
          });
          on = q;
        }
      }
      put(C, 'acc', band(), [d * 0.06, 0, h * 0.62], [0.15, 0, 1], [d * 0.5 + 0.12, w * 0.48 + 0.12, 3.2]);
    },
    't:channel': () => {
      for (const q of arms) {
        for (let i = 0; i < 3; i++) put(q.up, 'glow', band(), [0, 0, q.u * (0.36 + i * 0.18)], [0.14, 0, 1], [q.r0 * 1.1, q.r0 * 1.1, 0.8]);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          put(
            C,
            'glow',
            fromTop('bar'),
            skin(s * (0.42 + i * 0.16), 0.34 - i * 0.12, 0.24),
            out(s * (0.42 + i * 0.16)),
            [0.09, 0.42 - i * 0.05, 0.1],
            [0, 0, 1],
          );
    },
    't:overdrive': () => {
      for (const s of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const o = [back - 0.1, s * (w * 0.34 + i * 0.52), h * 0.3 - i * 0.25],
            D = [-0.8, s * 0.28, 0.75];
          put(
            C,
            'chrome',
            lathe(
              [
                [0.3, 0],
                [0.34, 0.1],
                [0.34, 1.5],
                [0.44, 1.62],
                [0.46, 2.0],
                [0.36, 2.0],
                [0.3, 1.7],
              ],
              18,
            ),
            o,
            D,
            1 - i * 0.16,
          );
          put(
            C,
            'glow',
            ball(0.3),
            [0, 1, 2].map((j) => o[j] + (D[j] / 1.13) * 1.78 * (1 - i * 0.16)),
            D,
            [1, 1, 0.7],
          );
        }
    },
    't:counter': () => {
      for (const { s, at, r } of sh)
        for (const e of [-0.35, 0.3])
          put(
            C,
            'steel',
            horn(
              [
                [0, 0, 0],
                [0.35, 0, 0.7],
                [-0.15, 0, 1.45],
              ],
              0.24,
              14,
            ),
            [at[0] + r * 0.8, at[1] + s * (r * 0.25 + e), at[2] - 0.05],
            [1, s * 0.25, 0.25],
            1,
            [0, 0, 1],
          );
    },
    't:bulwark': () => {
      put(
        C,
        'main',
        plate(
          [
            [-1, 0.7],
            [0, 0.95],
            [1, 0.7],
            [0.92, -0.35],
            [0, -1.35],
            [-0.92, -0.35],
          ],
          0.24,
          0.12,
        ),
        [d * 0.98, 0, h * 0.16],
        [1, 0, 0.12],
        [w * 0.5, h * 0.33, 1],
        [0, 1, 0],
      );
      put(
        C,
        'steel',
        plate(
          [
            [-1, 0.7],
            [0, 0.95],
            [1, 0.7],
            [0.92, -0.35],
            [0, -1.35],
            [-0.92, -0.35],
          ],
          0.2,
          0.1,
        ),
        [d * 0.98 - 0.12, 0, h * 0.16],
        [1, 0, 0.12],
        [w * 0.6, h * 0.39, 1],
        [0, 1, 0],
      );
      if (A.gem) A.gem.position.x = d * 0.98 + 0.26;
    },
    't:opener': () => {
      const q = sh.find((q) => q.s < 0) || sh[0];
      put(
        C,
        'main',
        lathe(
          [
            [0, -0.3],
            [0.5, -0.25],
            [0.58, 0.1],
            [0.4, 0.35],
            [0.2, 0.45],
          ],
          18,
        ),
        [q.at[0] + 0.3, q.at[1] - 0.1, q.at[2] + q.r * 0.85],
        [1, -0.1, 0.5],
      );
      put(
        C,
        'steel',
        horn(
          [
            [0, 0, 0],
            [0.08, 0, 1.1],
            [-0.05, 0, 2.7],
          ],
          0.3,
          18,
        ),
        [q.at[0] + 0.5, q.at[1] - 0.12, q.at[2] + q.r * 0.85 + 0.12],
        [1, -0.1, 0.5],
      );
    },
    't:finisher': () => {
      const g = loose(HD, [-0.15, 0, H.c + 0.55], (g, t) => {
        g.rotation.z = -t * 0.9;
        g.position.z = H.c + 0.55 + 0.1 * Math.sin(t * 2.1);
      });
      put(g, 'coal', band(), [0, 0, 0], [0, 0, 1], [H.r * 1.05, H.r * 1.05, 1.8]);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU,
          P = [Math.cos(a) * H.r * 1.05, Math.sin(a) * H.r * 1.05, 0];
        put(g, 'coal', cone(0.19, i % 2 ? 0.75 : 1.15, 6), P, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1]);
        put(g, 'glow', fromTop('gem'), [P[0] * 1.1, P[1] * 1.1, 0], out(a), 0.3);
      }
    },
    // abilities
    'i:slime': () => {
      const q = sh.find((q) => q.s > 0) || sh[0];
      for (const { s, at, r } of [q, sh.find((q) => q.s < 0) || q])
        for (let i = 0; i < 5; i++) {
          const a = -1 + i * 0.5;
          put(
            C,
            'green',
            ball(0.34),
            [at[0] + Math.sin(a) * r * 0.95, at[1] + s * r * 0.55, at[2] + 0.35 - 0.25 * (i % 2)],
            [0, 0, 1],
            [1, 0.8, 1.1 + 0.7 * (i % 2)],
          );
        }
    },
    'i:anchor': () => {
      for (const e of [-1, 1]) {
        const P = skin(e * 1.2, -0.3, 0.75),
          Z = P[2] - 0.5,
          m = 'steel';
        put(C, m, limb(0.13, 0.13, 1.7), [P[0], P[1], Z - 0.9]);
        put(C, m, fromTop('hoop'), [P[0], P[1], Z + 1.0], [0, 1, 0], 0.6);
        put(C, m, fromTop('bar'), [P[0], P[1], Z + 0.55], [0, 0, 1], [1.0, 0.16, 0.16]);
        put(
          C,
          m,
          once('fluke', () => new THREE.TorusGeometry(0.75, 0.14, 8, 18, Math.PI)),
          [P[0], P[1], Z - 0.25],
          [0, 1, 0],
          1,
          [1, 0, 0],
        );
        for (const s of [-1, 1]) put(C, m, cone(0.24, 0.5, 6), [P[0] + s * 0.75, P[1], Z - 0.3], [s * 0.3, 0, 1]);
      }
    },
    'i:antigrav': () => {
      for (const [i, r] of [
        [0, 1.0],
        [1, 0.8],
      ]) {
        const g = loose(C, [0, 0, -h * (0.62 + i * 0.16)], (g, t) => {
          g.rotation.set(0.16 * Math.sin(t * 1.4 + i), 0.16 * Math.cos(t * 1.1 + i), t * (i ? -1.2 : 0.9));
        });
        put(g, 'aura', band(), [0, 0, 0], [0, 0, 1], [w * r + 0.3, w * r + 0.3, 0.9]);
        for (let j = 0; j < 4; j++) {
          const a = (j / 4) * TAU;
          put(g, 'steel', fromTop('gem'), [Math.cos(a) * (w * r + 0.3), Math.sin(a) * (w * r + 0.3), 0], out(a), 0.34);
        }
      }
    },
    'i:magnet': () => {
      const o = [back - 0.3, 0, h * 1.12];
      put(
        C,
        'red',
        once('shoe', () => new THREE.TorusGeometry(0.8, 0.28, 10, 20, Math.PI)),
        o,
        [-1, 0, 0],
        1,
        [0, -1, 0],
      );
      for (const s of [-1, 1]) {
        put(C, 'red', limb(0.28, 0.28, 0.55), [o[0], s * 0.8, o[2]], [0, 0, 1]);
        put(
          C,
          'chrome',
          lathe(
            [
              [0, 0],
              [0.3, 0.02],
              [0.3, 0.4],
              [0, 0.42],
            ],
            14,
          ),
          [o[0], s * 0.8, o[2] + 0.62],
        );
      }
    },
    'i:ghost': () => {
      for (const [i, r] of [
        [0, 0.9],
        [1, 0.62],
        [2, 0.4],
      ])
        put(
          C,
          'aura',
          once('gh' + i, () => new THREE.TorusGeometry(r, 0.06, 8, 28)),
          [back - 0.5 - i * 0.28, 0, h * 0.62],
          [-1, 0, 0],
        );
    },
    'i:boost': () => {
      for (const s of [-1, 1]) {
        const o = [back - 0.35, s * (w * 0.5 + 0.25), h * 0.42];
        put(C, s > 0 ? 'main' : 'acc', limb(0.46, 0.44, 1.7), o, [0, 0, 1]);
        for (const q of [0.25, 1.15]) put(C, 'steel', band(), [o[0], o[1], o[2] + q], [0, 0, 1], [0.5, 0.5, 1]);
        put(C, 'chrome', cone(0.3, 0.5), [o[0], o[1], o[2] - 0.5], [0, 0, 1]);
        put(C, 'aura', cone(0.24, 0.9), [o[0], o[1], o[2] - 0.3], [0, 0, -1]);
      }
    },
  };
  for (const id of up) {
    const [c, name, slot, lv] = id.split(':');
    if (STOCK.has(id)) continue;
    if (PART[id]) {
      PART[id]();
      continue;
    }
    if (c === 'r' && name.startsWith('core')) {
      const n = +name.at(-1),
        P = [d * 1.0, 0, h * 0.24];
      for (let i = 0; i < n - 1; i++) put(C, 'gold', band(), P, F, [0.62 + i * 0.3, 0.62 + i * 0.3, 1.2]);
      for (let i = 0; i < n * 3; i++) {
        const a = (i / (n * 3)) * TAU;
        put(
          C,
          'gold',
          cone(0.11, 0.4, 6),
          [P[0], Math.sin(a) * (0.35 + n * 0.16), P[2] + Math.cos(a) * (0.35 + n * 0.16)],
          [0.2, Math.sin(a), Math.cos(a)],
        );
      }
    } // a gold setting round the stone in the chest
    if (c === 'r' && name.startsWith('tip')) {
      const n = +name.at(-1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        put(
          C,
          n > 2 ? 'gold' : 'chrome',
          cone(0.2, 1.25, 7),
          skin(a, -0.72, 0.08),
          [Math.cos(a) * 0.6, Math.sin(a) * 0.6, -1],
          0.8 + 0.12 * n,
          out(a),
        );
      }
    } // spurs under the waist
    if (c === 'r' && name.startsWith('blade'))
      put(
        C,
        +name.at(-1) > 2 ? 'gold' : 'chrome',
        lathe(
          [
            [0.56, 0.1],
            [0.72, 0],
            [0.7, 0.28],
            [0.54, 0.7],
            [0.5, 0.68],
            [0.52, 0.2],
          ],
          26,
        ),
        [d * 0.06, 0, h * 0.5],
        [0.18, 0, 1],
        [d * 1.02, w, 1],
      ); // a gorget
    if (c === 'm') {
      const s = 0.34 + 0.12 * (+lv || 1),
        g = fromTop('gem');
      if (slot === 'light')
        for (const q of arms) {
          put(q.fo, 'steel', fromTop('nut'), [-q.r2 * 0.98, 0, q.f * 0.72], [-1, 0, 0], [s * 1.5, s * 1.5, 0.14]);
          put(q.fo, 'acc', g, [-q.r2 * 1.02, 0, q.f * 0.72], [-1, 0, 0], s * 1.15);
        }
      if (slot === 'heavy')
        for (const q of arms) {
          put(q.up, 'steel', fromTop('nut'), [0, q.side * q.r0 * 0.9, q.u * 0.55], [0, q.side, 0], [s * 1.7, s * 1.7, 0.16]);
          put(q.up, 'red', g, [0, q.side * q.r0 * 0.95, q.u * 0.55], [0, q.side, 0], s * 1.35);
        }
      if (slot === 'skill') put(HD, 'aura', g, [H.b[0], 0, H.b[1]], [1, 0, 0.55], s * 1.05);
      if (slot === 'special') {
        const o = [-H.r * 0.9, 0, H.c * 0.45];
        put(HD, 'gold', band(), o, F, [H.r * 1.55, H.r * 1.55, 0.8]);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          put(
            HD,
            i % 2 ? 'gold' : 'glow',
            cone(0.11, i % 2 ? 0.55 : 0.85, 6),
            [o[0], Math.cos(a) * H.r * 1.62, o[2] + Math.sin(a) * H.r * 1.62],
            [0, Math.cos(a), Math.sin(a)],
          );
        }
      }
    } // cut stones, one place for each button; somebody else's special is worn as a halo
    if (c === 'l' && +lv > 1) {
      const m = +lv > 2 ? 'gold' : 'chrome',
        D = (s) => [-0.35, s * 0.3, 1];
      for (const s of [-1, 1]) {
        const P = skin(s * 1.75, -0.5, 0.55);
        put(C, 'dark', limb(0.32, 0.32, 1.3), P, D(s));
        put(C, m, fromTop(slot === 'mash' ? 'nut' : 'drum'), [P[0] - 0.5, P[1] + s * 0.42, P[2] + 1.45], D(s), [1.1, 1.1, 0.3]);
        put(C, m, band(), P, D(s), [0.4, 0.4, 1.6]);
      }
    } // the launcher's grips, holstered at the hips
  }

  for (const [on, b] of bins)
    for (const [mat, q] of Object.entries(b)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3));
      g.setAttribute('det', new THREE.Float32BufferAttribute(q.d, 3));
      g.setIndex(q.i);
      const o = A.add(on, g, k[mat]);
      o.traverse((e) => {
        e.frustumCulled = false;
        e.layers.set(0);
      });
    }
  A.rank = rank;
  A.size *= 1 + 0.018 * rank;
  if (rank) {
    A.vortex.scale.set(1 + 0.07 * rank, 1 + 0.07 * rank, A.rig?.whirl || 1);
  }
  if (moving.length)
    A.fx = (t) => {
      for (const f of moving) f(t);
    };
}
