// Shots in the brawl: a few slow orbs, let loose on the floor of the ring at the height of a fighter's chest. Each has a place and a way to go of its own. They drift, weave a little,
// come back once off the edge and fade. They never follow anybody. There is always room to walk between them, a near miss charges the special, a dash goes clean through,
// and a stone wall stops them.
// p: where, in the fight's units (a fighter walks about .33 a frame, the ring is some 60 across).  v: units a frame.  w: how fast it curves
export const SPOT = 1.3,
  GRAZE = 2,
  MOST = 9; // MOST: how many one side may have out at a time; the oldest goes when there is no room
const TAU = Math.PI * 2;
// what each kind is: r its size, then what it does when it lands
export const KIND = {
  dart: { r: 1, hs: 13, bs: 9, kb: 0.2, gd: 7, m: 5, name: 'shot' },
  feather: { r: 0.9, hs: 14, bs: 9, kb: 0.18, gd: 8, m: 0, sp: 1, name: 'sp' },
  pearl: { r: 1.4, hs: 18, bs: 12, kb: 0.28, gd: 12, m: 0, sp: 1, big: 1, name: 'sp' },
  dust: { r: 1.3, hs: 9, bs: 6, kb: 0.05, gd: 6, m: 0, sp: 1, slow: 90, name: 'sp' },
  wave: { r: 1.6, hs: 26, bs: 18, kb: 0.45, gd: 26, m: 0, sp: 1, big: 2, slow: 90, name: 'sp' },
  orb: { r: 1.5, hs: 15, bs: 9, kb: 0.1, gd: 9, m: 4, sp: 1, name: 'orb' },
  mine: { r: 1.6, soft: 1 },
};
export function put(f, i, x, y, a, v, dmg, kind, o = {}) {
  const L = (f.shells ||= []),
    own = L.filter((s) => s.i === i && !KIND[s.kind].soft);
  if (own.length >= MOST && !KIND[kind].soft) L.splice(L.indexOf(own[0]), 1);
  const s = {
    i,
    p: [x, y],
    v: [Math.cos(a) * v, Math.sin(a) * v],
    dmg,
    kind,
    r: KIND[kind].r,
    life: 150,
    w: 0,
    t: 0,
    sway: (L.length % 2 ? 1 : -1) * 0.012,
    ...o,
  };
  L.push(s);
  return s;
}
const me = (f, i) => f.P[i],
  at = (f, i) => {
    const a = f.P[i],
      b = f.P[1 - i];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  };
// n orbs side by side, spread over an angle, round the way the rival is standing right now (or the way given)
export function fan(f, i, n, spread, v, dmg, kind, o = {}) {
  const a = (o.a ?? at(f, i)) + (o.turn || 0),
    P = me(f, i);
  for (let k = 0; k < n; k++) {
    const b = a + (n > 1 ? (k / (n - 1) - 0.5) * spread : 0);
    put(f, i, P[0] + Math.cos(b) * 2.6, P[1] + Math.sin(b) * 2.6, b, v, dmg, kind, o.more);
  }
}
export function ring(f, i, n, v, dmg, kind, o = {}) {
  const P = me(f, i),
    a = o.a ?? 0;
  for (let k = 0; k < n; k++) {
    const b = a + (k / n) * TAU;
    put(f, i, P[0] + Math.cos(b) * 2.4, P[1] + Math.sin(b) * 2.4, b, v, dmg, kind, o.more);
  }
}
// how each fighter's light attack shoots from a distance: first, second and last press of the string
const plain = (d) => [
  (f, q) => fan(f, q.i, 1, 0, 0.4, d, 'dart'),
  (f, q) => fan(f, q.i, 2, 0.7, 0.36, d, 'dart'),
  (f, q) => fan(f, q.i, 3, 1.5, 0.32, d, 'dart'),
];
export const GUN = {
  galewing: (d) => [
    (f, q) => fan(f, q.i, 1, 0, 0.5, d, 'dart'),
    (f, q) => fan(f, q.i, 2, 0.6, 0.44, d, 'dart'),
    (f, q) => fan(f, q.i, 3, 1.3, 0.4, d, 'dart'),
  ],
  longwei: (d) => [
    (f, q) => fan(f, q.i, 1, 0, 0.38, d, 'dart', { turn: -0.3, more: { w: 0.012 } }),
    (f, q) => {
      for (const s of [-1, 1]) fan(f, q.i, 1, 0, 0.36, d, 'dart', { turn: -s * 0.6, more: { w: s * 0.016 } });
    },
    (f, q) => ring(f, q.i, 4, 0.3, d, 'dart', { a: at(f, q.i) + 0.4, more: { w: 0.014 } }),
  ],
  duskmoth: (d) => [
    (f, q) => fan(f, q.i, 1, 0, 0.26, d, 'dart', { more: { life: 190 } }),
    (f, q) => fan(f, q.i, 2, 0.9, 0.24, d, 'dart', { more: { life: 190 } }),
    (f, q) => ring(f, q.i, 4, 0.22, d, 'dart', { a: at(f, q.i) + 0.4, more: { life: 190 } }),
  ],
};
export const shoot = (f, q, n, dmg) => (GUN[q.o.avatar] || plain)(dmg)[n]?.(f, q);
// one frame of all of them
export function fly(f) {
  const L = f.shells;
  if (!L?.length || !f.P) return;
  const T = f.t;
  for (const q of f.p) if (q.grz > 0) q.grz -= 0.5;
  for (const s of L) {
    if (s.life <= 0) continue;
    s.t++;
    s.life--;
    const K = KIND[s.kind],
      o = f.p[1 - s.i],
      q = f.p[s.i],
      O = f.P[1 - s.i];
    if (s.back != null) {
      const Q = f.P[s.i];
      if (s.back > 0) s.back--;
      else {
        const a = Math.atan2(Q[1] - s.p[1], Q[0] - s.p[0]);
        s.v[0] += (Math.cos(a) * 0.5 - s.v[0]) * 0.12;
        s.v[1] += (Math.sin(a) * 0.5 - s.v[1]) * 0.12;
        if (Math.hypot(Q[0] - s.p[0], Q[1] - s.p[1]) < 2.4) {
          s.life = 0;
          q.meter = Math.min(100, q.meter + 6);
          f.emit('sig', { i: s.i, sig: 'catch', x: q.x });
          continue;
        }
      }
    } // the one that comes home: to its owner, not to you
    else {
      const w = s.w + s.sway * Math.cos(s.t * 0.06),
        c = Math.cos(w),
        n = Math.sin(w),
        [a, b] = s.v;
      s.v[0] = a * c - b * n;
      s.v[1] = a * n + b * c;
    }
    s.p[0] += s.v[0];
    s.p[1] += s.v[1];
    if (s.back == null && !K.soft && s.t > 4) {
      const e = [...s.p];
      if (f.wall?.(e)) {
        const l = Math.hypot(...e) || 1,
          x = e[0] / l,
          y = e[1] / l,
          d = s.v[0] * x + s.v[1] * y;
        if (d > 0) {
          if (s.off) {
            s.life = Math.min(s.life, 8);
          } else {
            s.off = 1;
            s.v[0] -= 2 * d * x;
            s.v[1] -= 2 * d * y;
            s.w = 0;
          }
        }
        s.p = e;
      }
    }
    if (!K.soft && f.slabs?.length)
      for (const w of f.slabs) {
        const x = s.p[0] - w.p[0],
          y = s.p[1] - w.p[1];
        if (Math.abs(x * w.n[0] + y * w.n[1]) < 1.3 && Math.abs(-x * w.n[1] + y * w.n[0]) < w.w) {
          s.life = 0;
          f.emit('chip', { i: s.i, p: [...s.p] });
        }
      }
    if (s.life <= 0) continue;
    const d = Math.hypot(O[0] - s.p[0], O[1] - s.p[1]);
    if (o.st === 'ko' || d > s.r + SPOT + GRAZE) continue;
    if (K.soft) {
      if (d < s.r + SPOT) o.slow = Math.max(o.slow, 10);
      continue;
    }
    if (d > s.r + SPOT || o.inv > 0) {
      if (!s.near && (d > s.r + SPOT || o.st === 'dash')) {
        s.near = true;
        if ((o.grz || 0) < 24) {
          o.grz = (o.grz || 0) + 6;
          o.meter = Math.min(100, o.meter + 3);
          o.grazed = (o.grazed || 0) + 1;
          f.emit('graze', { i: o.i, p: [...s.p] });
        }
      }
      continue;
    }
    if (o.spared > T || s.done) continue;
    strike(f, s, q, o, K);
    if (s.back == null) s.life = 0;
    else s.done = true;
    if (f.over) break;
  }
  f.shells = f.shells.filter((s) => s.life > 0);
}
function strike(f, s, q, o, K) {
  const l = Math.hypot(...s.v);
  f.along = l > 0.05 ? [s.v[0] / l, s.v[1] / l] : null;
  const hit = f.hit(q, o, { dmg: s.dmg, hs: K.hs, bs: K.bs, kb: K.kb, gd: K.gd, m: K.m, sp: K.sp, big: K.big || 0 }, K.name);
  f.along = null;
  if (hit && K.slow) o.slow = Math.max(o.slow, K.slow);
  o.spared = f.t + 28; // nobody is hit twice by the same volley
}
// Which way to step to stay out of them, for the hands of a rival: [x, y, how soon]. lvl decides how far ahead they see
export function dodge(f, i, lvl) {
  const P = f.P[i],
    far = 6 + 30 * lvl;
  let best = null;
  for (const s of f.shells || []) {
    if (s.i === i || KIND[s.kind].soft) continue;
    const x = P[0] - s.p[0],
      y = P[1] - s.p[1],
      v2 = s.v[0] ** 2 + s.v[1] ** 2;
    if (v2 < 0.001) continue;
    const t = (x * s.v[0] + y * s.v[1]) / v2;
    if (t < 0 || t > far) continue;
    const cx = x - s.v[0] * t,
      cy = y - s.v[1] * t,
      c = Math.hypot(cx, cy);
    if (c > s.r + SPOT + 0.35 || (best && t >= best[2])) continue;
    const l = Math.sqrt(v2),
      side = -s.v[1] * cx + s.v[0] * cy >= 0 ? 1 : -1;
    best = [(-s.v[1] / l) * side, (s.v[0] / l) * side, t];
  }
  return best;
}
