// Shots in the brawl. Each is a thing of its own on the floor of the ring: it has a place, a way to go and a size, and once it is loose it goes that way whatever anybody does.
// Nothing follows you. They come in patterns with gaps in them, and getting through the gaps is the game: only a small spot at the middle of a fighter can be hit, a near miss
// charges the special, a dash goes clean through, a stone wall stops them, and one that lands blows away the ones right behind it.
// p: where, in the fight's units (a fighter walks about .33 a frame, the ring is some 60 across).  v: units a frame.  w: how fast it curves.  wait: frames it hangs there first
export const SPOT = 1, GRAZE = 2.4, MOST = 220;
const TAU = Math.PI * 2;
// what each kind is: r its size, then what it does when it lands
export const KIND = {
  dart: { r: .7, hs: 14, bs: 9, kb: .22, gd: 8, m: 5, name: 'shot' }, big: { r: 1, hs: 20, bs: 9, kb: .4, gd: 9, m: 5, big: 1, name: 'shot' },
  feather: { r: .7, hs: 16, bs: 9, kb: .2, gd: 9, m: 0, sp: 1, name: 'sp' }, pearl: { r: 1.1, hs: 20, bs: 12, kb: .3, gd: 14, m: 0, sp: 1, big: 1, name: 'sp' }, seed: { r: .7, hs: 12, bs: 8, kb: .12, gd: 6, m: 0, sp: 1, name: 'sp' },
  dust: { r: 1.2, hs: 9, bs: 6, kb: .06, gd: 6, m: 0, sp: 1, slow: 90, name: 'sp' }, wave: { r: 1.2, hs: 28, bs: 18, kb: .5, gd: 30, m: 0, sp: 1, big: 2, slow: 110, name: 'sp' },
  orb: { r: 1.5, hs: 15, bs: 9, kb: .1, gd: 9, m: 4, sp: 1, name: 'orb' }, mine: { r: 1.6, hs: 0, bs: 0, kb: 0, gd: 0, m: 0, slow: 60, soft: 1, name: 'orb' },
  drop: { r: 3, hs: 22, bs: 12, kb: .2, gd: 16, m: 0, sp: 1, big: 1, name: 'sp', drop: 1 },
};
export function put(f, i, x, y, a, v, dmg, kind, o = {}) { const L = f.shells ||= []; if (L.length >= MOST) L.shift(); const s = { i, p: [x, y], v: [Math.cos(a) * v, Math.sin(a) * v], dmg, kind, r: KIND[kind].r, life: 150, w: 0, wait: 0, t: 0, ...o }; L.push(s); return s; }
const me = (f, i) => f.P[i], at = (f, i) => { const a = f.P[i], b = f.P[1 - i]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
// n shots side by side, spread over an angle, round the way the rival is standing right now (or the way given)
export function fan(f, i, n, spread, v, dmg, kind, o = {}) { const a = (o.a ?? at(f, i)) + (o.turn || 0), P = me(f, i); for (let k = 0; k < n; k++) { const b = a + (n > 1 ? (k / (n - 1) - .5) * spread : 0); put(f, i, P[0] + Math.cos(b) * 2.6, P[1] + Math.sin(b) * 2.6, b, v * (o.ramp ? 1 + o.ramp * k / n : 1), dmg, kind, o.more); } }
export function ring(f, i, n, v, dmg, kind, o = {}) { const P = o.p || me(f, i), a = o.a ?? 0; for (let k = 0; k < n; k++) { const b = a + k / n * TAU; put(f, i, P[0] + Math.cos(b) * (o.out ?? 2.4), P[1] + Math.sin(b) * (o.out ?? 2.4), b, v, dmg, kind, o.more); } }
export const drop = (f, i, p, wait, dmg, r = 3, o = {}) => /* nothing comes down where nobody can stand */ f.wall?.([...p]) ? null : put(f, i, p[0], p[1], 0, 0, dmg, 'drop', { wait, wait0: wait, life: wait + 8, r, ...o });
// how each fighter's light attack shoots from a distance: first, second and last press of the string. Everyone has a hand of their own
const plain = d => [(f, q) => fan(f, q.i, 3, .64, .52, d, 'dart'), (f, q) => fan(f, q.i, 4, 1, .47, d, 'dart'), (f, q) => ring(f, q.i, 14, .4, d * 1.2, 'dart', { a: at(f, q.i) })];
export const GUN = {
  galewing: d => [(f, q) => fan(f, q.i, 3, .56, .66, d, 'dart'), (f, q) => fan(f, q.i, 5, 1.3, .6, d, 'dart'), (f, q) => { for (const s of [-1, 1]) fan(f, q.i, 4, .9, .5, d * 1.2, 'dart', { turn: s * .62, ramp: .5 }); }],
  longwei: d => [(f, q) => { for (const s of [-1, 1]) fan(f, q.i, 2, .3, .5, d, 'dart', { turn: -s * .5, more: { w: s * .02 } }); }, (f, q) => { for (const s of [-1, 1]) fan(f, q.i, 3, .4, .46, d, 'dart', { turn: -s * .7, more: { w: s * .022 } }); }, (f, q) => { ring(f, q.i, 8, .36, d * 1.2, 'dart', { more: { w: .016 } }); ring(f, q.i, 8, .36, d * 1.2, 'dart', { more: { w: -.016 } }); }],
  duskmoth: d => [(f, q) => fan(f, q.i, 4, 1.1, .3, d, 'dart', { more: { life: 200 } }), (f, q) => fan(f, q.i, 5, 1.3, .27, d, 'dart', { more: { life: 200 } }), (f, q) => ring(f, q.i, 16, .24, d * 1.1, 'dart', { more: { life: 220 } })],
  zephyrax: d => [(f, q) => fan(f, q.i, 5, 1.1, .5, d, 'dart'), (f, q) => fan(f, q.i, 6, 1.1, .5, d, 'dart'), (f, q) => { ring(f, q.i, 12, .34, d, 'dart'); ring(f, q.i, 12, .5, d, 'dart', { a: TAU / 24 }); }],
};
export const shoot = (f, q, n, dmg) => (GUN[q.o.avatar] || plain)(dmg)[n]?.(f, q);
// one frame of all of them
export function fly(f) {
  const L = f.shells; if (!L?.length) return; const T = f.t; for (const q of f.p) if (q.grz > 0) q.grz -= .5;
  for (const s of L) {
    s.t++; s.life--; const K = KIND[s.kind], o = f.p[1 - s.i], q = f.p[s.i], O = f.P[1 - s.i];
    if (K.drop) { if (--s.wait === 0) { f.emit('land', { i: s.i, p: [...s.p], r: s.r, el: s.el }); if (o.inv <= 0 && o.st !== 'ko' && Math.hypot(O[0] - s.p[0], O[1] - s.p[1]) < s.r + SPOT * .6) strike(f, s, q, o, K); } continue; }
    if (s.wait > 0) { s.wait--; continue; }
    if (s.back != null) { const Q = f.P[s.i]; if (s.back > 0) s.back--; else { const a = Math.atan2(Q[1] - s.p[1], Q[0] - s.p[0]); s.v[0] += (Math.cos(a) * .6 - s.v[0]) * .12; s.v[1] += (Math.sin(a) * .6 - s.v[1]) * .12; if (Math.hypot(Q[0] - s.p[0], Q[1] - s.p[1]) < 2.4) { s.life = 0; q.meter = Math.min(100, q.meter + 6); f.emit('sig', { i: s.i, sig: 'catch', x: q.x }); continue; } } }      // the one that comes home: to its owner, not to you
    if (s.w) { const c = Math.cos(s.w), n = Math.sin(s.w), [a, b] = s.v; s.v[0] = a * c - b * n; s.v[1] = a * n + b * c; } if (s.drag) { s.v[0] *= s.drag; s.v[1] *= s.drag; }
    s.p[0] += s.v[0]; s.p[1] += s.v[1]; if (s.back == null && !K.soft && s.t > 4 && f.wall?.([...s.p])) { s.life = 0; continue; }
    if (!K.soft && f.slabs?.length) for (const w of f.slabs) { const x = s.p[0] - w.p[0], y = s.p[1] - w.p[1]; if (Math.abs(x * w.n[0] + y * w.n[1]) < 1.3 && Math.abs(-x * w.n[1] + y * w.n[0]) < w.w) { s.life = 0; f.emit('chip', { i: s.i, p: [...s.p] }); } } if (s.life <= 0) continue;
    const d = Math.hypot(O[0] - s.p[0], O[1] - s.p[1]); if (o.st === 'ko' || d > s.r + SPOT + GRAZE) continue;
    if (d > s.r + SPOT || o.inv > 0) { if (!s.near && !K.soft && (d > s.r + SPOT || o.st === 'dash')) { s.near = true; if ((o.grz || 0) < 24) { o.grz = (o.grz || 0) + 3; o.meter = Math.min(100, o.meter + 3); o.grazed = (o.grazed || 0) + 1; f.emit('graze', { i: o.i, p: [...s.p] }); } } continue; }
    if (K.soft) { o.slow = Math.max(o.slow, 10); continue; } if (o.spared > T || s.done) continue;
    strike(f, s, q, o, K); if (s.back == null) s.life = 0; else s.done = true; if (f.over) break;
  }
  f.shells = f.shells.filter(s => s.life > 0);
}
function strike(f, s, q, o, K) {
  const l = Math.hypot(...s.v); f.along = l > .05 ? [s.v[0] / l, s.v[1] / l] : null; const hit = f.hit(q, o, { dmg: s.dmg, hs: K.hs, bs: K.bs, kb: K.kb, gd: K.gd, m: K.m, sp: K.sp, big: K.big || 0 }, K.name); f.along = null; if (hit && K.slow) o.slow = Math.max(o.slow, K.slow);
  // the one that lands takes the ones around it with it, and nobody is hit twice by the same volley
  o.spared = f.t + 20; for (const z of f.shells) if (z !== s && z.i === s.i && !KIND[z.kind].drop && !KIND[z.kind].soft && z.back == null && Math.hypot(z.p[0] - f.P[o.i][0], z.p[1] - f.P[o.i][1]) < 7) z.life = 0;
}
// Which way to step to stay out of them, for the hands of a rival: [x, y, how soon]. lvl decides how far ahead they see
export function dodge(f, i, lvl) {
  const P = f.P[i], far = 6 + 30 * lvl; let best = null; for (const s of f.shells || []) { if (s.i === i) continue; const K = KIND[s.kind], x = P[0] - s.p[0], y = P[1] - s.p[1];
    if (K.drop) { const d = Math.hypot(x, y); if (s.wait < far * 1.4 && d < s.r + SPOT + 1 && (!best || s.wait < best[2])) best = [x / (d || 1) || 1, y / (d || 1), s.wait]; continue; }
    if (K.soft || s.wait > 6) continue; const v2 = s.v[0] ** 2 + s.v[1] ** 2; if (v2 < .001) continue; const t = (x * s.v[0] + y * s.v[1]) / v2; if (t < 0 || t > far) continue; const cx = x - s.v[0] * t, cy = y - s.v[1] * t, c = Math.hypot(cx, cy); if (c > s.r + SPOT + .35 || (best && t >= best[2])) continue; const l = Math.sqrt(v2), side = (-s.v[1] * cx + s.v[0] * cy) >= 0 ? 1 : -1; best = [-s.v[1] / l * side, s.v[0] / l * side, t]; }
  return best;
}
