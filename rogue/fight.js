// The ten second fight. Pure rules at 60 steps a second, no drawing: view.js reads the state, tools can play thousands of rounds.
//   light beats heavy (it is faster), heavy beats guard (it cracks it), guard beats light (and a well-timed guard is a parry)
import { moveTable } from './moves.js';
import { KITS, RULES } from './kits.js';
import { SIG, TWIST } from './signature.js';
import { makeQte, stepQte } from './qte.js';
import { FAR, styleThink } from './styles.js';
import { fan, ring, drop, put, fly } from './bullets.js';
// how much of a blow comes off the spin in the live fight
export const TOLL = .7;
export const FPS = 60, HALF = 15, GAP = 6, ROOM = 7.4;   // ROOM: how close two fighters stand in the live fight

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const MOVES = moveTable();
const SP = { cinderhorn: { s: 18, a: 26, r: 22 }, galewing: { s: 16, a: 20, r: 18 }, palisade: { s: 24, a: 6, r: 26 }, tidecoil: { s: 16, a: 30, r: 18 }, stingshade: { s: 11, a: 5, r: 24 }, duskmoth: { s: 18, a: 10, r: 18 }, hollowking: { s: 26, a: 70, r: 20 }, vorhelm: { s: 22, a: 41, r: 24 }, zephyrax: { s: 22, a: 34, r: 22 }, longwei: { s: 20, a: 40, r: 18 }, riverjaw: { s: 22, a: 6, r: 28 }, emberskink: { s: 14, a: 36, r: 20 }, orchid: { s: 10, a: 30, r: 20 }, kabuto: { s: 16, a: 24, r: 24 } };
// How a plain rival likes to fight. Each habit has one answer that beats it. Tough rivals and bosses have a twist (kits.js) instead.
export const HABITS = {
  brute: { name: 'Brute', tip: 'Big wind-ups that jabs can\u2019t stop. Guard, then punish.' },
  wall: { name: 'Stonewall', tip: 'Blocks, then hits back. Break the guard with heavies.' },
  rusher: { name: 'Rusher', tip: 'Never stops coming. Guard, then punish.' },
  runner: { name: 'Skirmisher', tip: 'Keeps away. Dash in: they fold up close.' },
};
export const NONE = { mv: 0, l: 0, h: 0, s: 0, g: 0, d: 0, u: 0, hh: 0, gp: 0 };
class F {
  constructor(o, i) { Object.assign(this, { o, i, x: i ? 6.5 : -6.5, dir: i ? -1 : 1, v: 0, st: 'idle', mv: 0, f: 0, hp: o.hp ?? o.max, meter: o.meter ?? 0, guard: 100, combo: 0, comboT: 0, slow: 0, burn: 0, poison: 0, buf: null, bufT: 0, inv: 0, took: 0, dealt: 0, hits: 0, struck: 0, broke: false, parryT: 0, gOn: 99, lights: 0, sway: 0, walled2: 0, held: 0, rep: 0 }); const T = this.T = new Set(o.tech), C = this.C = new Set(o.charm), G = this.G = new Set(o.gm); this.M = moveTable(o.moves, o.avatar); this.sig = 0; this.qk = 1; this.brace = 0; this.fresh = 99; this.rules = [SIG[o.avatar], TWIST[o.twist]].filter(Boolean); this.spk = o.moves?.special?.slice(3) || o.avatar; this.cd = 0; this.sp = SP[this.spk] || SP.cinderhorn; this.parry = C.has('mirror') ? 16 : 8; if (C.has('fuse')) this.meter = Math.max(this.meter, 50); }
  get busy() { return !['idle', 'move', 'guard'].includes(this.st); }
}
export class Fight {
  constructor(a, b, o = {}) { this.p = [new F(a, 0), new F(b, 1)]; this.t = 0; this.len = Math.round((o.secs || 10) * FPS); this.ev = []; this.shots = []; this.stop = 0; this.over = null; this.first = null; this.rule = RULES[o.rule] || {}; this.human = o.human ?? -1; this.both = !!o.both; this.lvl = o.lvl ?? .5; this.rnd = o.rnd || Math.random; this.ease = o.ease || 1; this.q = null; this.live = !!o.live; this.p.forEach((q, i) => q.slots = o.slots?.[i] || 3); if (this.live) { this.len = Infinity; for (const q of this.p) for (const k of Object.keys(q.M)) if (k[0] === 'l' || k === 'h') { const M = q.M[k]; q.M[k] = { ...M, s: Math.max(3, Math.round(M.s * (k === 'h' ? .68 : .8))), a: M.a + 1, r: Math.max(5, Math.round(M.r * .68)), step: 0 }; } } for (const q of this.p) { if (this.rule.meter) q.meter = this.rule.meter; if (this.rule.spd) q.o.spd *= this.rule.spd; } }
  // every signature and style gets a say, in turn
  sig(k, q, ...a) { for (const R of q.rules) if (R[k]) R[k](this, q, ...a); }
  arm(q, n) { return q.rules.some(R => R.arm?.(q, n)); }
  heal(q, n) { if (this.live) n *= TOLL; q.hp = Math.min(q.o.max, q.hp + n); q.took = Math.max(0, q.took - n); }
  emit(k, d) { this.ev.push({ k, ...d }); }
  get left() { return Math.max(0, (this.len - this.t) / FPS); }
  // Live: the fighters ride the tops. D: how far apart the two tops are. While the tops run free they stand in the middle of theirs; once time stops they have the width of it to fight on.
  // flip: the camera sees them the other way round, so left and right have swapped
  stand(D, flip = this.flip) { this.flip = flip; const s = flip ? -1 : 1; this.D = Math.max(6, D); this.home = [-s * this.D / 2, s * this.D / 2]; this.p.forEach((q, i) => { q.x = this.home[i]; q.dir = i ? -s : s; }); }
  // While time is stopped they are off their tops and go where they like. P: where each one is, on the flat. The rules still see one line, the one between the two of them, and what they do along it is turned back into steps on the floor.
  // I.ix, I.iy: which way a fighter wants to go
  roam(A, B) {
    if (this.marked !== this.P) this.mark();
    const P = this.P, p = this.p, dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1], d = Math.max(.01, Math.hypot(dx, dy)), u = [dx / d, dy / d], s = this.flip ? -1 : 1, x0 = [-s * d / 2, s * d / 2], want = [A, B].map(I => { const l = Math.hypot(I.ix || 0, I.iy || 0); return l > .2 ? [I.ix / Math.max(1, l), I.iy / Math.max(1, l)] : null; }); this.D = d;
    p.forEach((q, i) => { const I = i ? B : A, w = want[i], g = i ? -1 : 1; q.x = x0[i]; q.dir = i ? -s : s; I.mv = w ? ((w[0] * u[0] + w[1] * u[1]) * g > -.3 ? q.dir : -q.dir) : 0; q.was = q.st; }); this.step(A, B);
    p.forEach((q, i) => {
      const w = want[i], g = i ? -1 : 1, m = (q.x - x0[i]) * s; if (q.st === 'dash' && (q.was !== 'dash' || !q.dv)) q.dv = w || [u[0] * g, u[1] * g];
      if (q.st === 'dash') { const k = Math.abs(m) * 1.75; P[i][0] += q.dv[0] * k; P[i][1] += q.dv[1] * k; } else if (q.st !== 'move') { P[i][0] += u[0] * m; P[i][1] += u[1] * m; }
      if (this.stop <= 0) { const V = q.vel ||= [0, 0], k = q.st === 'move' && w ? .33 * q.o.spd * (q.slow > 0 ? .5 : 1) : 0, sw = q.M[q.st] ? .07 : q.st === 'guard' ? (q.fs === 'guardian' ? .2 * q.o.spd : .06) : 0, g2 = k ? .24 : q.st === 'dash' ? 1 : q.st === 'hurt' || q.st === 'stun' ? .5 : .16; V[0] += ((w ? w[0] * (k || sw) : 0) - V[0]) * g2; V[1] += ((w ? w[1] * (k || sw) : 0) - V[1]) * g2; if (q.st === 'dash') { V[0] = q.dv[0] * .3; V[1] = q.dv[1] * .3; } else { P[i][0] += V[0]; P[i][1] += V[1]; q.dv = null; } }
    });
    // a swing carries its owner to whatever it is meant for, if that is near enough: the rival first, then the rival's frozen top
    if (this.stop <= 0) p.forEach((q, i) => {
      const M = q.M[q.st]; if (!M || q.shoot && q.st[0] === 'l' || q.st === 'sk' || q.done || q.f > M.s + M.a || !(q.st[0] === 'l' || q.st === 'h')) return; const h = q.st === 'h', far = M.reach + (h ? 9 : 7) + (q.rushed ? 5 : 0), rate = (h ? .85 : 1.15) * (q.rushed ? 1.6 : 1), go = (to, near) => { const x = to[0] - P[i][0], y = to[1] - P[i][1], l = Math.hypot(x, y) || 1, k = Math.min(rate, l - near); if (l > far) return false; if (k > 0) { P[i][0] += x / l * k; P[i][1] += y / l * k; } return true; };
      if (!go(P[1 - i], ROOM)) { const T = this.brawl?.T?.[1 - i]; if (T) go(T, 3.6); }
    });
    // a dash goes straight through; otherwise nobody stands in anybody
    if (p[0].st !== 'dash' && p[1].st !== 'dash') { const ex = P[1][0] - P[0][0], ey = P[1][1] - P[0][1], e = Math.hypot(ex, ey) || .01, k = (ROOM - e) / 2 * .5; if (k > 0) { P[0][0] -= ex / e * k; P[0][1] -= ey / e * k; P[1][0] += ex / e * k; P[1][1] += ey / e * k; } }
    // stone walls: nobody passes, and being knocked into one hurts like the edge of the ring does
    if (this.slabs?.length && this.stop <= 0) { for (const w of this.slabs) { w.life--; p.forEach((q, i) => { const a = P[i], s = (a[0] - w.p[0]) * w.n[0] + (a[1] - w.p[1]) * w.n[1], t = Math.abs((a[0] - w.p[0]) * -w.n[1] + (a[1] - w.p[1]) * w.n[0]), k = (w.was ||= [0, 0]); if (t > w.w) { k[i] = 0; return; } k[i] ||= s > 0 ? 1 : -1; if (s * k[i] >= 1.7) return; const m = 1.7 * k[i] - s; a[0] += w.n[0] * m; a[1] += w.n[1] * m; if (q.st === 'hurt' && Math.abs(q.v) > .08 && !(q.edgeT > this.t)) { q.edgeT = this.t + 50; this.stop = 10; this.emit('edge', { i, x: q.x }); this.hurt(p[1 - i], q, 6); this.push(i, .3, 6 / q.o.max, 1, 'edge'); if (q.st !== 'ko') { this.go(q, 'stun'); q.lock = 34; q.v = 0; q.open = 50; } } }); } this.slabs = this.slabs.filter(w => w.life > 0); }
    // keep running and the Gyre leans on you: it draws a runner back in, harder the longer it goes on, and feeds the special of whoever is giving chase
    if (this.stop <= 0) p.forEach((q, i) => {
      const w = want[i], o = p[1 - i], g = i ? -1 : 1, away = w ? (w[0] * u[0] + w[1] * u[1]) * g : 0, flees = (q.st === 'move' && away < -.25) || (q.st === 'dash' && q.dv && (q.dv[0] * u[0] + q.dv[1] * u[1]) * g < -.25), hard = ['hurt', 'stun', 'ko', 'crush', 'blocked'].includes(q.st);
      q.run = hard ? Math.max(0, (q.run || 0) - 4) : flees && d > 8 ? (q.run || 0) + (q.st === 'dash' ? 1.8 : 1) : Math.max(0, (q.run || 0) - (d < 9 ? 5 : 1)); if (q.run < 46) { q.drawn = 0; return; } q.run = Math.min(q.run, 130); if (!q.drawn) { q.drawn = 1; this.emit('drawn', { i, x: q.x }); } const k = Math.min(.24, (q.run - 46) * .0048); P[i][0] += u[0] * g * k; P[i][1] += u[1] * g * k; o.meter = Math.min(100, o.meter + .16); });
    // nobody is juggled for ever: after a second and a bit the one a person plays slips free
    if (this.stop <= 0 && this.human >= 0) for (const q of this.both ? p : [p[this.human]]) { q.pin = ['hurt', 'stun', 'crush', 'blocked'].includes(q.st) ? (q.pin || 0) + 1 : Math.max(0, (q.pin || 0) - 3); if (q.pin > 80) { q.pin = 0; q.v = 0; q.inv = 32; q.combo = 0; this.go(q, 'idle'); this.emit('slip', { i: q.i, x: q.x }); } }
    p.forEach((q, i) => { if (this.wall?.(P[i]) && q.st === 'hurt' && Math.abs(q.v) > .12 && !(q.edgeT > this.t)) { q.edgeT = this.t + 50; q.v *= -.55; this.stop = 9; this.emit('edge', { i, x: q.x }); this.hurt(p[1 - i], q, 4); this.push(i, .2, 4 / q.o.max, 1, 'edge'); } });
  }
  // thrown into a wall, or landed on by a top: it hurts, and leaves them open
  slam(i, dmg, lock) { const q = this.p[i], o = this.p[1 - i]; if (q.st === 'ko' || q.inv > 2) return false; const t0 = q.took; this.hurt(o, q, dmg); if (q.st !== 'ko') { this.go(q, 'stun'); q.lock = lock; q.v = 0; q.open = lock + 20; } this.stop = Math.max(this.stop, 7); this.push(i, 0, (q.took - t0) / q.o.max, 0, 'slam'); return true; }
  // a blow that lands moves the rival's top. v: how hard, along the line from the one who hit. d: share of a full spirit bar it cost
  push(i, v, d, big, m) { if (this.live) this.brawl?.store(i, v, d, big || 0); }
  step(A, B) {
    if (this.over) return; if (this.q) return this.qte(this.q.i ? B : A); if (this.stop > 0) { this.stop--; this.p.forEach((q, i) => { const I = i ? B : A; q.fresh++; if (I.d && q.st === 'hurt') q.burstQ = true; this.buffer(q, I); }); return; }
    this.t++; const odd = this.both && this.rnd() < .5, [a, b] = odd ? [this.p[1], this.p[0]] : this.p; /* with two people, neither always moves first */ this.act(a, b, odd ? B : A); if (this.over || this.q) return; this.act(b, a, odd ? A : B); if (this.over) return; this.shotsStep(); for (const q of this.p) this.after(q, this.p[1 - q.i]); if (this.live) return;
    const d = Math.abs(a.x - b.x); if (d < GAP) { const k = (GAP - d) / 2, s = a.x < b.x ? -1 : 1; a.x += s * k; b.x -= s * k; } for (const q of this.p) q.x = clamp(q.x, -HALF, HALF); { const d2 = GAP - Math.abs(a.x - b.x); if (d2 > 0) { const w = Math.abs(a.x) > Math.abs(b.x) ? b : a; w.x -= Math.sign(w === a ? b.x : a.x) * d2; } }
    if (this.over) return; if (this.t >= this.len) this.end('time');
  }
  end(how, loser = -1) { if (this.live) return; for (const q of this.p) q.x = clamp(q.x, -HALF, HALF); const [a, b] = this.p, x = a.took / a.o.max, y = b.took / b.o.max; this.over = { how, loser, took: [x, y], winner: loser >= 0 ? 1 - loser : Math.abs(x - y) < .015 ? -1 : x < y ? 0 : 1 }; this.emit('over', this.over); }
  // ---- quick time events: only for the side a person is playing ----
  ask(role, spec, i = this.human) { if (this.human < 0 || this.over || (i !== this.human && this.q)) return; this.q = makeQte(role, i, spec, this.rnd, this.ease); this.emit('qte', { role }); }
  qte(I) {
    const Q = this.q, q = this.p[Q.i], o = this.p[1 - Q.i], n = stepQte(Q, I); if (n) { this.emit('beat', { n, role: Q.role, i: Q.i });
      if (Q.role === 'chain' && n === 'perfect') { this.hurt(q, o, 3.2 * q.o.pow); this.emit('hit', { i: o.i, x: (q.x + o.x) / 2, d: 3, big: Q.at === Q.keys.length ? 2 : 1, combo: ++q.combo, m: ['l1', 'l2', 'l3'][Q.at % 3] }); q.show = Q.at; if (this.over) { this.q = null; return; } } }
    if (!Q.done) return; this.q = null; q.show = 0; const s = Q.score; this.emit('qend', { role: Q.role, score: s, i: Q.i });
    if (Q.role === 'burst' && s > .9) this.brawl?.strike(Q.i);
    if (Q.role === 'special') q.qk = .8 + .6 * s; if (Q.role === 'brace') q.brace = .6 * s;
    if (Q.role === 'lock') { const won = s > .3 + this.lvl * .45 + (this.rnd() - .5) * .3, w = won ? q : o, l = won ? o : q; this.go(w, 'idle'); this.go(l, 'stun'); l.lock = won ? 46 : 26; l.v = w.dir * .45; this.push(l.i, .9, 7 / l.o.max, 2, 'lock'); this.hurt(w, l, 7 * w.o.pow); this.emit('hit', { i: l.i, x: l.x, d: 7, big: 2, combo: 1, m: 'h' }); this.stop = 10; }
    if (Q.role === 'chain') { this.stop = 8; if (o.st !== 'ko') { this.go(o, 'hurt'); o.lock = 30; o.v = q.dir * (.4 + .5 * s); this.push(o.i, .5 + .7 * s, 0, 2, 'chain'); } }
  }
  buffer(q, I) { for (const k of ['s', 'u', 'h', 'l', 'd']) if (I[k]) { q.buf = k; q.bufT = 9; q.bufMv = I.mv; q.fresh = 0; break; } }
  go(q, st) { q.st = st; q.f = 0; q.done = false; q.swung = false; q.held = 0; if (st[0] === 'l' || st === 'h') this.sig('begin', q, st); }
  act(q, o, I) {
    if (q.st === 'guard' || q.st === 'dash') q.rep = 0; q.f++; q.fresh++; if (q.bufT > 0 && --q.bufT === 0) q.buf = null; this.buffer(q, I); q.gOn = I.g ? q.gOn + 1 : 99; if (I.g && q.gOn > 98) q.gOn = 0; if (q.gOn > 90 && I.g) q.gOn = 90;
    if (!q.busy) q.dir = o.x >= q.x ? 1 : -1; const slow = q.slow > 0 ? .5 : 1, M = q.st === 'sk' ? null : q.M[q.st];
    if (M) {
      const fast = slow; if (slow < 1 && this.t % 2) q.f--; let held = false; for (const R of q.rules) if (R.hold?.(this, q, I, M)) held = true; if (!held && q.o.style === 'brute' && q.st === 'h' && q.f === 3 && q.held < 18) { if (!q.held++) this.emit('tell', { i: q.i, x: q.x }); held = true; } if (held) q.f--; const lunge = q.st === 'h' && q.G.has('coil') && !q.sprung ? 2.4 : 1; if (M.step && q.f <= M.s + M.a) q.x += q.dir * M.step * lunge * q.o.spd * fast; else if (M.next && q.f <= M.s) q.x += q.dir * .09 * q.o.spd;
      if (q.f > M.s && q.f <= M.s + M.a && !q.done && !(q.shoot && q.st[0] === 'l') && Math.abs(o.x - q.x) <= M.reach + (lunge > 1 ? 1.4 : 0) + (this.live ? 1.2 : 0)) { q.done = true; this.hit(q, o, M, q.st); if (q.st === 'h') q.sprung = true; }
      if (q.f >= M.s && !q.swung) { q.swung = true; this.emit('swing', { i: q.i, m: q.st, pose: M.pose }); this.sig('swing', q, o, q.st, M); } if (this.over || this.q) return; if (q.done && q.f > M.s + 1 && M.next && q.buf === 'l') { q.buf = null; this.sig('chain', q); this.go(q, M.next); return; } if (q.done && q.f > M.s + 2 && q.buf === 's' && q.meter >= 100) { this.special(q); return; } if (q.done && q.st !== 'h' && q.f > M.s + 2 && q.buf === 'h') { q.buf = null; this.go(q, 'h'); return; } if (q.done && q.f > M.s + 2 && q.buf === 'u' && q.M.sk && q.cd <= 0) { this.skill(q); return; }
      if (this.P && q.f > M.s + M.a) { if (q.buf === 'd') { this.go(q, 'idle'); return this.act(q, o, { ...I, l: 0, h: 0, s: 0, u: 0, d: 0 }); } if (M.next && q.buf === 'l') { q.buf = null; this.go(q, M.next); return; } if (q.st !== 'h' && q.buf === 'h') { q.buf = null; this.go(q, 'h'); return; } if (I.mv && q.f > M.s + M.a + (q.done ? 3 : 6)) { this.go(q, 'move'); q.mv = I.mv; return; } }
      if (q.f >= M.s + M.a + M.r) this.go(q, 'idle'); return;
    }
    // burst: half the special meter blasts you free of a combo and throws the rival off
    if (q.st === 'hurt') { if ((I.d || q.burstQ) && q.meter >= 50) return this.burst(q, o); } q.burstQ = false;
    switch (q.st) {
      case 'sp': this.spStep(q, o); return;
      case 'sk': this.skStep(q, o); return;
      case 'tw': if (q.f > 38 && q.f < 72) { if (Math.abs(o.x - q.x) > 6.4) q.x += q.dir * .85; if (!q.done && Math.abs(o.x - q.x) < 7) { q.done = true; this.hit(q, o, { dmg: 15, hs: 34, bs: 20, kb: 1, gd: 45, m: 6, big: 2 }, 'tw'); } } if (q.st === 'tw' && q.f >= 88) this.go(q, 'idle'); return;
      case 'dash': { if (this.live && q.f >= 6 && q.buf && 'lhsu'.includes(q.buf)) { this.go(q, 'idle'); q.rush = 1; break; } if (this.live && q.f >= 12 && q.buf === 'd') { this.go(q, 'idle'); break; } const L = 13, k = (q.T.has('quickstep') ? 1.35 : 1) * (this.live && q.fs === 'assassin' ? 1.25 : 1) * (q.o.trait === 'slick' ? 1.3 : 1); if (q.f <= L) q.x += q.dd * .62 * k * slow * Math.min(1.12, q.o.spd) * (1.35 - q.f / L); q.inv = q.f > 1 && q.f < 11 ? 2 : 0; if (q.f >= (this.live ? 14 : q.o.trait === 'slick' ? 15 : 19)) this.go(q, 'idle'); return; }
      case 'hurt': case 'blocked': case 'stun': case 'crush': q.x += q.v; q.v *= .86; if (q.f >= q.lock) { q.st === 'crush' && (q.guard = 60); this.go(q, 'idle'); } return;
      case 'ko': if (this.live) { if (q.f >= 105 && !q.out) {  q.guard = 100; q.inv = 50; q.combo = 0; this.go(q, 'idle'); this.emit('up', { i: q.i }); } return; } q.x += q.v; q.v *= .93; return;
    }
    if (q.buf === 's' && q.meter >= 100) return this.special(q); if (q.buf === 's') q.buf = null;
    if (q.buf === 'u') { q.buf = null; if (q.M.sk && q.cd <= 0) return this.skill(q); }
    if (q.buf === 'd') { q.dd = (q.bufMv || I.mv) ? Math.sign(q.bufMv || I.mv) : -q.dir; q.buf = null; this.go(q, 'dash'); this.emit('dash', { i: q.i }); return; }
    if (q.buf === 'h') { q.buf = null; return this.go(q, 'h'); } if (q.buf === 'l') { q.buf = null; return this.go(q, 'l1'); }
    if (I.g) { if (q.st !== 'guard') this.go(q, 'guard'); q.x += I.mv * .03; return; }
    if (I.mv) { if (q.st !== 'move') this.go(q, 'move'); q.x += I.mv * .17 * q.o.spd * slow * (I.mv === q.dir ? 1 : .8); q.mv = I.mv; } else if (q.st !== 'idle') this.go(q, 'idle');
  }
  burst(q, o) { q.meter -= 50; q.burstQ = false; q.buf = null; q.v = 0; o.combo = 0; o.comboT = 0; this.go(q, 'idle'); if (Math.abs(o.x - q.x) < 13 && o.st !== 'ko') { this.go(o, 'hurt'); o.lock = 26; o.v = -o.dir * .55; this.push(o.i, .9, 0, 2, 'burst'); } this.stop = 10; this.emit('quake', { i: q.i, x: q.x }); this.emit('burst', { i: q.i }); }
  skill(q) { q.buf = null; q.cd = q.M.sk.cd; this.go(q, 'sk'); this.emit('skill', { i: q.i, id: q.M.sk.id }); }
  skStep(q, o) {
    const S = q.M.sk, f = q.f, id = S.id, on = f > S.s && f <= S.s + S.a, d = Math.abs(o.x - q.x), H = (x = {}) => this.hit(q, o, { dmg: S.dmg, hs: 26, bs: 14, kb: .4, gd: 26, m: 8, big: 1, sp: 1, ...x }, 'sk');
    if (id === 'bolt' && f === S.s + 1) if (this.P) fan(this, q.i, 5, 1.3, .7, S.dmg, 'feather'); else this.shots.push({ i: q.i, x: q.x + q.dir * 2.6, y: 7, vx: q.dir * .5, vy: 0, life: 70, dmg: S.dmg, kind: 'feather' });
    if (id === 'shock' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (d < S.reach) H(); }
    if (id === 'grab' && on && !q.done && d < S.reach) { q.done = true; H({ unblock: 1, hs: 40, kb: .7, big: 2 }); }
    if (id === 'rush' && on) { q.inv = 2; if (d > S.reach - 1) q.x += q.dir * .55; if (!q.done && d <= S.reach) { q.done = true; H(); } }
    if (id === 'blink') { if (f < S.s) q.inv = 2; if (f === S.s - 4) { q.x = clamp(o.x + q.dir * 6.4, -HALF, HALF); q.dir = o.x >= q.x ? 1 : -1; this.emit('dash', { i: q.i }); } if (on && !q.done && Math.abs(o.x - q.x) <= S.reach) { q.done = true; H(); } }
    const P = this.P, me = P?.[q.i], it = P?.[o.i], v = me && it ? [it[0] - me[0], it[1] - me[1]] : null, l = v ? Math.hypot(v[0], v[1]) || 1 : 1;
    if (id === 'slab' && f === S.s + 1 && P) { const n = [v[0] / l, v[1] / l]; (this.slabs ||= []).push({ i: q.i, p: [it[0] + n[0] * 5.4, it[1] + n[1] * 5.4], n, w: 7.5, life: 185 }); this.emit('slab', { i: q.i, x: o.x, p: this.slabs.at(-1).p, n, w: 7.5 }); }
    if (id === 'hook') { if (f === S.s + 1) { this.emit('hook', { i: q.i, x: o.x, hit: d < S.reach && !o.inv && o.st !== 'guard' }); if (d < S.reach && H({ hs: 34, kb: 0, gd: 20 })) q.done = true; } if (q.done && on && P && l > 6.4) { const k = Math.min(1.6, l - 6.4); it[0] -= v[0] / l * k; it[1] -= v[1] / l * k; o.v = 0; o.vel = [0, 0]; } }
    if (id === 'line') { if (f < S.s) q.inv = 2; if (f === S.s - 4) { if (P) { const a = this.out?.(o.i) ?? Math.atan2(-v[1], -v[0]); me[0] = it[0] - Math.cos(a) * 6.2; me[1] = it[1] - Math.sin(a) * 6.2; q.vel = [0, 0]; } this.emit('dash', { i: q.i }); } if (on && !q.done && d <= S.reach) { q.done = true; H({ kb: .75, big: 2 }); } }
    if (id === 'pound') { if (f > 5 && f < S.s) { q.inv = 2; if (P && l > 4) { const k = Math.min(1.5, l - 4); me[0] += v[0] / l * k; me[1] += v[1] / l * k; } } if (f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (d < S.reach) { if (o.st === 'guard') this.hurt(q, o, S.dmg * .5); H({ hs: 38, kb: .8, big: 2, gd: 60 }); } } }
    if (id === 'swap' && f === S.s + 1 && P && o.st !== 'ko') { const t = [...me]; me[0] = it[0]; me[1] = it[1]; it[0] = t[0]; it[1] = t[1]; q.vel = [0, 0]; o.vel = [0, 0]; q.inv = 14; this.emit('swap', { i: q.i, x: q.x }); if (!o.inv && o.st !== 'guard') { this.go(o, 'stun'); o.lock = 26; o.v = 0; o.open = 40; } }
    if (id === 'mend' && f === S.s + 1) { q.hp = Math.min(q.o.max, q.hp + (this.live ? 9 : 14)); this.emit('mend', { i: q.i }); }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  special(q) { q.meter = 0; q.buf = null; this.go(q, 'sp'); q.n = 0; q.qk = 1; const o = this.p[1 - q.i]; o.brace = 0; this.stop = 14; this.emit('special', { i: q.i }); if (this.live) { q.qk = 1.15; o.brace = .3; } else if (q.i === this.human) this.ask('special', KITS[q.spk].qte); else this.ask('brace', { kind: 'time', key: 'g', beats: [46], win: 5, say: 'Brace' }); }
  spStep(q, o) {
    const S = q.sp, f = q.f, on = f > S.s && f <= S.s + S.a, d = Math.abs(o.x - q.x), k = q.spk, H = (dmg, x = {}) => this.hit(q, o, { dmg, hs: 26, bs: 16, kb: .5, gd: 34, m: 0, big: 2, sp: 1, ...x }, 'sp');
    if (k === 'cinderhorn' && on) { q.x += q.dir * .6; if (f % 3 === 0) this.emit('trail', { i: q.i, x: q.x }); if (d < 7 && !q.done) { q.done = true; this.emit('sig', { i: q.i, sig: 'blaze', x: o.x }); o.burn = Math.max(o.burn, 60); H(24, { kb: 1.05, hs: 36 }); } }
    if (k === 'galewing' && this.P) { if (on && (f - S.s) % 4 === 1 && q.n < 5) { q.aim ??= 0; if (!q.n) q.aim = this.bearing(q.i); fan(this, q.i, 7, 1.7, .56, 6.4, 'feather', { a: q.aim + (q.n % 2 ? .14 : 0) }); q.n++; } } else if (k === 'galewing' && on && (f - S.s) % 4 === 1 && q.n < 5) this.shots.push({ i: q.i, x: q.x + q.dir * 2.4, y: 7.4 + (q.n - 2) * .9, vx: q.dir * .62, vy: (2 - q.n) * .012, life: 60, dmg: 5.4, n: q.n++, kind: 'feather' });
    if (k === 'palisade' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (d < 13) H(20, { unblock: 1, hs: 34, kb: .75 }); q.guard = 100; }
    if (k === 'tidecoil' && on) { if (d < 16.5) { o.x -= Math.sign(o.x - q.x) * .3 * (o.st === 'dash' ? 0 : 1); if ((f - S.s) % 7 === 0 && d < 11) { const w = q.hp; H(4.6, { hs: 12, kb: 0, gd: 9 }); q.hp = Math.min(q.o.max, w + 2.6); } } }
    if (k === 'stingshade' && on && !q.done && d < 15.5) { q.done = true; if (H(16, { hs: 30 })) o.poison = 180; }
    if (k === 'duskmoth' && this.P) { if (f === S.s + 1 || f === S.s + 13) { const a = f === S.s + 1 ? 0 : .26; ring(this, q.i, 12, .2, 5, 'dust', { a, more: { life: 230, w: a ? .006 : -.006 } }); } } else if (k === 'duskmoth' && f === S.s + 1) { this.shots.push({ i: q.i, x: q.x + q.dir * 4, y: 6, vx: q.dir * .14, vy: 0, life: 150, dmg: 3.6, kind: 'dust', every: 24, c: 0 }); }
    if (k === 'hollowking' && this.P) { if (on && (f - S.s) % 9 === 1 && q.n < 6) { // rows of blades come down across the ring, each with one gap in it, and the gap walks
        if (!q.n) { q.aim = this.bearing(q.i); q.gapAt = 1 + Math.floor(this.rnd() * 4); } const a = q.aim, c = [Math.cos(a), Math.sin(a)], M = this.P[q.i], R = 4.5 + q.n * 6; for (let k = 0; k < 6; k++) if (k !== q.gapAt) { const y = (k - 2.5) * 6.2; drop(this, q.i, [M[0] + c[0] * R - c[1] * y, M[1] + c[1] * R + c[0] * y], 40, 8, 2.9, { el: 'gold' }); } q.gapAt = clamp(q.gapAt + (this.rnd() < .5 ? -1 : 1), 0, 5); q.n++; } }
    else if (k === 'hollowking' && on && (f - S.s) % 11 === 1 && q.n < 6) { this.shots.push({ i: q.i, x: clamp(q.x + q.dir * (3.8 + q.n * 3.3), -HALF, HALF), y: 24, vx: 0, vy: -1.15, life: 21, dmg: 8, n: q.n++, kind: 'blade' }); }
    if (k === 'longwei' && this.P) { if (on && (f - S.s) % 14 === 1 && q.n < 3) { fan(this, q.i, 1, 0, .42, 9, 'pearl', { turn: (q.n - 1) * .35 }); q.n++; } if (on && (f - S.s) % 5 === 2) ring(this, q.i, 4, .34, 5, 'seed', { a: (f - S.s) * .075 }); } else if (k === 'longwei' && on && (f - S.s) % 14 === 1 && q.n < 3) { this.shots.push({ i: q.i, x: q.x + q.dir * 3, y: 7.6 + (q.n - 1) * .8, vx: q.dir * .46, vy: 0, life: 70, dmg: 8, n: q.n++, kind: 'pearl' }); }
    if (k === 'riverjaw' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (this.P) { const n = 15, gap = 3 + Math.floor(this.rnd() * 9), a = this.bearing(q.i); for (let k = 0; k < n; k++) if (k !== gap && k !== gap + 1) fan(this, q.i, 1, 0, .4, 18, 'wave', { a: a + (k / (n - 1) - .5) * 2.5 }); } else this.shots.push({ i: q.i, x: q.x + q.dir * 3, y: 0, vx: q.dir * .36, vy: 0, life: 90, dmg: 18, kind: 'wave' }); }
    if (k === 'emberskink' && on) { if (f % 3 === 0) this.emit('flame', { i: q.i, x: q.x }); if ((f - S.s) % 6 === 1 && d < 12.5) { if (H(3.4, { hs: 14, kb: .12, gd: 8 }) && f > S.s + 18) o.burn = 140; } }
    if (k === 'orchid' && on) { q.inv = 2; if (d > 7) q.x += q.dir * .8; if (f % 4 === 0) this.emit('petal', { i: q.i, x: q.x }); if ((f - S.s) % 7 === 1 && d <= 8.6 && q.n < 4) { q.n++; H(5.6, { hs: 18, kb: .08, gd: 11 }); } }
    if (k === 'kabuto' && on && !q.done) { q.x += q.dir * .55; if (d < 7.4) { q.done = true; H(19, { unblock: 1, hs: 50, kb: 1.15 }); } }
    // a grip on the throat from across the ring: guards do not help, a dash as the hand comes up does, and so does bursting free
    if (k === 'vorhelm') { const t = f - S.s, sq = () => { this.emit('grip', { i: q.i, x: o.x }); return H(3, { unblock: 1, hs: 18, kb: 0, big: 1 }); };
      if (t === 1) { q.n = 0; if (d < 19 && !o.inv && sq()) { q.n = 1; o.hang = 1; } }
      else if (q.n) { if (o.st !== 'hurt') { q.n = 0; o.hang = 0; } else if (t === S.a) { q.n = 0; o.hang = 0; H(11, { unblock: 1, hs: 38, kb: 1.1 }); this.emit('quake', { i: q.i, x: o.x }); } else { o.v = 0; if (t % 10 === 1) sq(); } } }
    // up out of reach, a beat to see where it is coming down, the drop, then three bolts that follow the rival
    if (k === 'zephyrax') {
      if (f > 8 && f <= S.s + 10) q.inv = 2; if (f === S.s) { q.x0 = q.x; q.tx = o.x; } if (f > S.s && f <= S.s + 10) q.x = q.x0 + (clamp(q.tx - q.dir * GAP, -HALF, HALF) - q.x0) * ((f - S.s) / 10);
      if (f === S.s + 10) { q.inv = 0; this.emit('quake', { i: q.i, x: q.tx }); if (Math.abs(o.x - q.tx) < 4.5) H(17, { hs: 34, kb: .8, gd: 48 }); }
      if (this.P) { if (f > S.s + 12 && (f - S.s) % 6 === 0 && q.n < 4) { q.n++; const C = this.P[o.i], M = this.P[q.i], a = this.rnd() * 6.283; if (q.n % 2) { drop(this, q.i, [...C], 38, 6.5, 3.2, { el: 'storm' }); for (let k = 0; k < 5; k++) drop(this, q.i, [C[0] + Math.cos(a + k * 1.2566) * 9.5, C[1] + Math.sin(a + k * 1.2566) * 9.5], 46, 6.5, 2.8, { el: 'storm' }); } else ring(this, q.i, 14, .36, 5, 'feather', { a }); } } else if (f > S.s + 12 && (f - S.s) % 7 === 0 && q.n < 3) { q.n++; this.shots.push({ i: q.i, x: o.x, y: 27, vx: 0, vy: -1.15, life: 22, dmg: 5.5, n: q.n, kind: 'storm' }); }
    }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  // the way from one fighter to the other, on the floor
  bearing(i) { const a = this.P[i], b = this.P[1 - i]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  shotsStep() {
    if (this.P) fly(this);
    for (const s of this.shots) { s.x += s.vx; s.y += s.vy; s.life--; const o = this.p[1 - s.i], q = this.p[s.i]; if (s.life <= 0) { if (s.kind === 'mark') { this.emit('erupt', { i: s.i, x: s.x, el: s.el }); if (Math.abs(o.x - s.x) < 2.6) this.hit(q, o, { dmg: s.dmg, hs: 22, bs: 12, kb: .15, gd: 16, m: 0, sp: 1, big: 1 }, 'mark'); } if (s.kind === 'blade' || s.kind === 'storm') { this.emit('quake', { i: s.i, x: s.x, small: 1 }); if (Math.abs(o.x - s.x) < 2.3) this.hit(q, o, { dmg: s.dmg, hs: 20, bs: 12, kb: .2, gd: 16, m: 0, sp: 1, big: 1 }, 'sp'); } continue; }
      if (s.kind === 'mote' && Math.abs(o.x - s.x) < 3.6 && !o.inv) o.slow = Math.max(o.slow, 10);
      if (s.kind === 'orb') { if (s.out > 0) { if (--s.out === 0 || Math.abs(s.x) > HALF) { s.out = 0; s.hit = false; } } else { s.vx = Math.sign(q.x - s.x) * .56; if (Math.abs(q.x - s.x) < 1.2) { s.life = 0; q.meter = Math.min(100, q.meter + 6); this.emit('sig', { i: s.i, sig: 'catch', x: s.x }); } } if (s.life > 0 && !s.hit && Math.abs(o.x - s.x) < 1.9 && !o.inv) { s.hit = true; this.hit(q, o, { dmg: s.dmg, hs: 15, bs: 9, kb: .06, gd: 9, m: 4, sp: 1 }, 'orb'); } }
      if (s.kind === 'dart' && Math.abs(o.x - s.x) < 1.9 && !o.inv) { s.life = 0; this.hit(q, o, { dmg: s.dmg, hs: s.big ? 22 : 13, bs: 9, kb: s.big ? .42 : .2, gd: 8, m: 5, big: s.big }, 'shot'); }
      if (s.kind === 'feather' && Math.abs(o.x - s.x) < 1.7 && !o.inv) { s.life = 0; this.hit(q, o, { dmg: s.dmg, hs: 16, bs: 9, kb: .2, gd: 9, m: 0, sp: 1 }, 'sp'); }
      if (s.kind === 'pearl' && Math.abs(o.x - s.x) < 2 && !o.inv) { s.life = 0; this.hit(q, o, { dmg: s.dmg, hs: 20, bs: 12, kb: .3, gd: 14, m: 0, sp: 1, big: 1 }, 'sp'); }
      if (s.kind === 'wave' && !s.done && Math.abs(o.x - s.x) < 2.2 && !o.inv) { s.done = true; if (this.hit(q, o, { dmg: s.dmg, hs: 32, bs: 18, kb: .55, gd: 36, m: 0, sp: 1, big: 2 }, 'sp')) o.slow = 150; }
      if (s.kind === 'dust' && Math.abs(o.x - s.x) < 3.8) { o.slow = 180; if (s.c++ % s.every === 0) this.hit(q, o, { dmg: s.dmg, hs: 8, bs: 6, kb: .05, gd: 6, m: 0, sp: 1 }, 'sp'); } }
    this.shots = this.shots.filter(s => s.life > 0);
  }
  hit(q, o, M, name) {
    if (!this.live) return this.strike(q, o, M, name);
    const t0 = o.took, ov = o.v, qv = q.v; o.v = q.v = 0; const r = this.strike(q, o, M, name), d = Math.max(0, o.took - t0) / o.o.max; this.push(o.i, o.v * q.dir, d, o.st === 'ko' ? 3 : o.st === 'crush' ? 2 : M.big, name); if (q.v) this.push(q.i, Math.abs(q.v) * 1.6, 0, 1, 'back'); if (this.P && r) o.v *= [1.15, 1.7, 2.3][M.big || 0] * (q.rushed ? 1.25 : 1); o.v ||= ov; q.v ||= qv; return r;
  }
  strike(q, o, M, name) {
    if (o.st === 'ko') return false; if (o.inv > 0 && !M.unblock) { this.emit('miss', { i: o.i }); if (this.P && o.st === 'dash' && o.f <= 9 && !M.sp && !M.echo && !(o.flurryT > this.t)) { o.flurryT = this.t + 90; this.go(q, 'stun'); q.lock = 62; q.v = 0; q.open = 70; q.combo = 0; this.brawl?.flurry(o.i); this.stop = 12; this.emit('flurry', { i: o.i, x: o.x }); } return false; } if (name === 'h' && o.st === 'h' && !o.done && o.f >= o.M.h.s - 8 && !this.locked && this.human >= 0) { this.locked = true; this.emit('lock', { i: q.i, x: (q.x + o.x) / 2 }); if (this.live) { // two heavies meet: both are thrown back, whoever wound up longer keeps their feet
      const w = Math.abs((q.held || 0) - (o.held || 0)) < 4 ? -1 : (q.held || 0) > (o.held || 0) ? q.i : o.i; for (const z of this.p) { this.go(z, 'hurt'); z.lock = z.i === w ? 8 : 24; z.v = -z.dir * (z.i === w ? .15 : .5); } this.stop = 12; this.locked = false; return false; }
      this.ask('lock', { kind: 'mash', key: 'h', n: 10, len: 75, say: 'Blades locked' }); return false; }
    if (!M.unblock && q.rules.some(R => R.through?.(q, name))) M = { ...M, unblock: 1 }; const x = (q.x + o.x) / 2 + q.dir * .8, guarding = o.st === 'guard' || o.st === 'blocked', B = M.sp ? { feather: 1 } : 0;
    if (o.st === 'guard' && o.gOn < o.parry && !M.unblock && !(M.sp && !B)) { this.emit('parry', { i: o.i, x }); this.sig('block', o, q, true); o.meter = Math.min(100, o.meter + 30); if (!M.sp) { this.go(q, 'stun'); q.lock = 40; q.v = -q.dir * .16; q.open = 60; } this.stop = 12; o.gOn = 50; return false; }
    let d = M.dmg * q.o.pow * (this.live ? .95 : 1); const t = q.o.trait, light = name[0] === 'l', hv = name === 'h';
    if (light && q.T.has('flurry')) d *= 1.3; if (hv && q.T.has('sledge')) d *= 1.25; if (hv && t === 'dense') d *= 1.25; if (hv && q.o.style === 'brute') d *= 1.45; if (light && o.st === 'h' && o.o.style === 'brute' && o.f <= o.M.h.s + 1) d *= .4; if (o.o.style === 'runner' && !M.sp && name !== 'sk' && q.rep < 2) d *= 1.35; if (hv && q.G.has('coil') && !q.sprung) d *= 1.5; if (M.sp && q.T.has('overdrive')) d *= 1.35; if (M.sp && o.G.has('canopy')) d *= .5; if (q.G.has('twist') && q.took > 0) d *= 1.2; if (o.open > 0 && q.T.has('counter')) d *= 1.6; if (q.T.has('opener') && !q.hits) d *= 2; if (q.T.has('finisher') && (this.live ? o.hp < o.o.max * .3 : this.left < 3)) d *= 1.35;
    for (const R of q.rules) if (R.dmg) d *= R.dmg(this, q, o, name); if (name === 'sp') d *= q.qk * (1 - o.brace); if (this.rule.dmg) d *= this.rule.dmg; if (hv && this.rule.heavy) d *= this.rule.heavy; const was = o.st;
    d *= Math.max(.5, .92 ** q.combo); if (light) q.rep++; else if (hv) q.rep = 0; const lim = o.o.style === 'brute' || o.o.style === 'runner' ? 4 : 6, stale = light && q.rep > lim; if (stale) { d *= Math.max(.4, 1 - .15 * (q.rep - lim)); if (q.rep === lim + 1) this.emit('stale', { i: q.i, x: o.x }); }      // longer than any string: only mashing gets here
    if (guarding && !M.unblock) {
      let g = M.gd * (o.wall || 1) * (this.rule.gd || 1) * (name === 'sp' ? 1 - o.brace : 1) / o.o.grd * (t === 'eat' ? 2 : 1) * (hv && q.G.has('flip') && q.o.flip === 'smash' ? 1.5 : 1) * (hv && o.o.style === 'wall' ? 2 : 1); o.guard -= g; const chip = o.G.has('jaw') ? 0 : d * .12; this.hurt(q, o, chip); q.meter = Math.min(100, q.meter + M.m * .4 * this.mk(q)); o.meter = Math.min(100, o.meter + 5 * this.mk(o));
      if (o.guard <= 0) { this.emit('crush', { i: o.i, x }); this.go(o, 'crush'); o.lock = 54; o.v = q.dir * .25; o.guard = 0; this.stop = 12; } else { this.emit('block', { i: o.i, x, big: M.big }); this.sig('block', o, q, false); this.go(o, 'blocked'); o.lock = M.bs; o.v = q.dir * M.kb * .5; this.stop = M.big ? 6 : 3; if (q.o.style === 'rusher' && !M.sp && !M.echo && ++q.walled2 % 2 === 0) { this.go(q, 'stun'); q.lock = 32; q.v = -q.dir * .2; q.open = 40; this.emit('tell', { i: q.i, x: q.x }); } } return false;
    }
    if (o.G.has('barrier') && !o.walled) { o.walled = true; this.emit('wall', { i: o.i, x }); this.stop = 8; o.v = q.dir * .1; return false; }
    q.hits++; o.struck++; q.combo++; q.comboT = 50; const om = o.M[o.st], ctr = om && om.s != null && o.f <= om.s; if (ctr) d *= 1.2; const armor = (this.arm(o, name) && name !== 'sp') || !M.big && !M.sp && (stale || (light && o.st === 'h' && o.o.style === 'brute' && o.f <= o.M.h.s + 1) || (o.st === 'h' && o.G.has('mail')) || (o.st === 'sp' && o.spk === 'cinderhorn')); if (light && t === 'burn' && ++q.lights % 3 === 0) { o.burn = 120; this.emit('burn', { i: o.i }); }
    q.meter = Math.min(100, q.meter + M.m * this.mk(q)); o.meter = Math.min(100, o.meter + d * .7 * this.mk(o)); this.hurt(q, o, d); this.sig('took', o, q, d, name); this.emit('hit', { i: o.i, x, d, big: M.big || 0, sp: M.sp, ctr, combo: q.combo, m: name });
    this.stop = this.live ? (M.sp && M.dmg > 15 ? 16 : M.big === 2 ? 12 : M.big ? 6 : 2) : M.sp && M.dmg > 15 ? 13 : M.big === 2 ? 11 : M.big ? 7 : 3; if (o.st === 'ko') return true; this.sig('land', q, o, name, d); if (this.over) return true;
    if (!armor) { this.go(o, 'hurt'); o.lock = M.hs + (ctr && o.o.style === 'brute' ? 18 : 0); o.v = q.dir * M.kb * (t === 'bounce' ? 1.5 : 1) * (hv && q.G.has('flip') && q.o.flip !== 'smash' ? 1.5 : 1) * (o.o.avatar === 'cinderhorn' ? .7 : 1); if ((hv && t === 'pull') || M.pull) o.v = -q.dir * .2; if (hv && this.rule.heavy) o.v *= 1.4; } if (hv && (q.i === this.human || this.both) && !this.chained && (was === 'stun' || was === 'crush')) { if (this.live) this.push(o.i, .45, 0, 2, 'chain'); else { this.chained = true; this.ask('chain', { kind: 'seq', n: 4, len: 105, say: 'Punish' }); } } return true;
  }
  mk(q) { return q.T.has('channel') ? 1.4 : 1; }
  // ---- one bar, in the live fight: the spin of the top is the health of its fighter ----
  // hp is the spin, and the game keeps it so. One freeze can knock one slot's worth out of it and no more: after that blows only fill the arrow. Start one with a slot or less and it can be your last.
  // floor: what the rival cannot get below this time. shut: they have got there. What you spend on your own swings comes on top, so the floor goes down with it.
  mark() { this.marked = this.P; for (const q of this.p) { q.floor = Math.max(0, q.hp - q.o.max / q.slots); q.shut = false; } }
  spare(o, d) {
    if (!this.P) return Math.max(0, Math.min(d, o.hp - .04 * o.o.max)); if (this.marked !== this.P) this.mark(); if (o.floor < .01 * o.o.max || o.hp - d > o.floor + .01) return d;
    d = Math.max(0, o.hp - o.floor); if (!o.shut) { o.shut = true; this.brawl?.pin(o.i, 1); this.emit('slot', { i: o.i, x: o.x, last: o.floor <= o.o.max / o.slots }); this.push(o.i, .5, 0, 2, 'slot'); this.stop = Math.max(this.stop, 12); } return d;
  }
  hurt(q, o, d) { if (this.live && o.hp > 0) d = this.spare(o, d * TOLL * (o.fs === 'assassin' ? 1.05 : 1)); if (d <= 0) return; d = Math.min(d, o.hp); o.hp -= d; o.took += d; if (q) q.dealt += d; if (o.hp <= .01) { if (o.G.has('split') && !o.o.usedSplit) { o.o.usedSplit = true; o.hp = o.o.max * .25; this.emit('split', { i: o.i }); return; } o.hp = 0; o.broke = true; this.go(o, 'ko'); o.v = (q ? q.dir : -o.dir) * .5; this.emit('ko', { i: o.i, x: o.x }); this.end('break', o.i); if (this.live) { this.go(o, 'ko'); o.v = .5; this.q = null; this.stop = 16; } else this.stop = 0; } }
  after(q, o) {
    if (this.over) return; this.sig('tick', q, o); if (this.over) return; if (this.rule.rails && q.st === 'hurt' && Math.abs(q.x) > HALF - .2 && !(q.zap > this.t)) { q.zap = this.t + 45; q.v = -Math.sign(q.x) * .3; this.emit('zap', { i: q.i, x: q.x }); this.hurt(o, q, 6); if (this.over) return; }
    if (q.hang && o.st !== 'sp') q.hang = 0; if (q.cd > 0) q.cd--;
    if (q.comboT > 0 && --q.comboT === 0) q.combo = 0; if (q.slow > 0) q.slow--; if (q.open > 0) q.open--; if (q.st !== 'dash' && q.inv && !(this.live && q.inv > 2 && --q.inv > 2)) q.inv = 0; if (!['guard', 'blocked', 'crush'].includes(q.st)) q.guard = Math.min(100, q.guard + (q.o.trait === 'hard' ? .5 : .25)); q.meter = Math.min(100, q.meter + .05 * this.mk(q));
    if (q.burn > 0 && q.burn-- % 20 === 0) this.hurt(o, q, 1); if (q.poison > 0 && q.poison-- % 22 === 0) this.hurt(o, q, 1); if (o.o.trait === 'glow' && Math.abs(q.x - o.x) < 7 && this.t % 30 === 0) this.hurt(o, q, .7);
  }
}
// ---- the rival's hands. lvl 0 is a kid with a chalk circle, 1 is the Hollow King ----
export class Brain {
  constructor(lvl, rnd = Math.random, style = null) { this.style = style; this.pun = 0; this.l = lvl; this.r = rnd; this.wait = 24; this.I = { ...NONE }; this.hold = 0; }
  think(f, i) {
    const q = f.p[i], o = f.p[1 - i], L = this.l, I = this.I; I.l = I.h = I.s = I.d = I.u = 0; if (o.st === 'tw' && o.f > 26 && o.f < 60 && this.r() < .05 + .1 * L) { I.g = 1; this.hold = 14; return I; } { const m = f.shots.find(s => s.i !== i && s.kind === 'mark' && s.life < 30 && Math.abs(s.x - q.x) < 2.8); if (m && !q.busy && this.r() < .02 + .1 * L) { I.g = 0; I.mv = q.x >= m.x ? 1 : -1; if (Math.abs(q.x) > HALF - 3) I.mv = -Math.sign(q.x); this.hold = 14; return I; } } if (q.st === 'hurt' && q.meter >= 50 && o.combo >= 2 && this.r() < .002 + .01 * L) { I.d = 1; return I; } if (this.style === 'wall' && q.st === 'blocked') { this.pun = 1; this.hold = 0; this.wait = 1; I.g = 0; return I; } if (this.style && this.style !== 'brute' && !q.busy && this.hold <= 0 && o.st[0] === 'l' && Math.abs(o.x - q.x) < 10 && this.r() < (this.style === 'runner' ? .05 + .14 * L : .02 + .06 * L)) { this.pun = 1; if (this.style === 'runner' && this.r() < .4) { I.d = 1; I.g = 0; I.mv = -Math.sign(o.x - q.x); } else { I.mv = 0; I.g = 1; this.hold = 16 + this.r() * 12; } return I; } if (this.hold > 0) { this.hold--; return I; } if (--this.wait > 0) return I; const r = this.r, d = Math.abs(o.x - q.x), to = Math.sign(o.x - q.x); I.g = 0; I.mv = 0; I.hh = r() < .55 ? 1 : 0; this.wait = Math.round(4 + (1 - L) * 15 * (.6 + .8 * r()));
    const M = o.M[o.st], threat = (M && o.f <= M.s + 1 && d < (M.reach || 10) + 1.5) || (o.st === 'sp' && d < 14);
    if (this.pun && !q.busy && d < 9.5) { this.pun = 0; I.l = 1; this.wait = 2; return I; }
    if (threat && r() < (.1 + .62 * L) * (this.style === 'brute' ? .7 : this.style === 'wall' ? 1.3 : 1)) { if ((o.st === 'h' && r() < .3 + .4 * L) || (o.st === 'sp' && r() < .6)) { I.d = 1; I.mv = -to; } else { I.g = 1; this.hold = o.st === 'sp' ? 30 : 12 + r() * 8; } return I; }
    if (styleThink(f, q, o, I, r, L, d, to, n => this.hold = n)) return I;
    if (q.meter >= 100 && r() < .3 + .5 * L && d < { cinderhorn: 15, galewing: 22, palisade: 12, tidecoil: 10.5, stingshade: 14.5, duskmoth: 14, hollowking: 20, vorhelm: 18, zephyrax: 24, longwei: 22, riverjaw: 19, emberskink: 11.5, orchid: 15, kabuto: 14 }[q.spk]) { I.s = 1; return I; }
    if (q.M.sk && q.cd <= 0 && r() < .06 + .3 * L) { const id = q.M.sk.id; if (id === 'mend' ? q.hp < q.o.max * .6 && d > 11 : id === 'bolt' ? d > 9 : id === 'grab' ? d < 8 : id === 'hook' ? d > 9 && d < 23 && o.st !== 'guard' : id === 'slab' ? d < 15 && o.st !== 'dash' : id === 'pound' ? d < 17 : id === 'swap' ? d < 20 && r() < .5 : id === 'shock' ? d < 10.5 : d < 18) { I.u = 1; return I; } }
    if (q.st[0] === 'l' && q.M[q.st]?.next && q.done) { if (r() < .35 + .6 * L) { I.l = 1; this.wait = 3; } return I; }
    const open = ['stun', 'crush'].includes(o.st) || (M && o.f > M.s + M.a);
    // habits: most of the time a rival does its own thing
    if (this.style && !open && r() < .55 + .3 * L) {
      const x = r();
      if (this.style === 'brute') { if (d < 10) { if (x < .9) I.h = 1; else I.mv = to; } else I.mv = to; return I; }
      if (this.style === 'wall') { if (d < 10) { if (x < .8) { I.g = 1; this.hold = 18 + r() * 22; } else I.l = 1; } else if (x < .7) I.mv = to; return I; }
      if (this.style === 'rusher') { if (d < 8.2) I.l = 1; else { I.mv = to; if (x < .45) I.d = 1; } return I; }
      if (this.style === 'runner') { if (d < 11) { I.mv = -to; if (x < .5) I.d = 1; else if (x > .85) I.l = 1; } else if (x < .1) I.mv = to; return I; }
    }
    if (d < 9 && !['guard', 'dash'].includes(o.st) && r() < .15 + .4 * L && ({ cinderhorn: q.sig >= 100, palisade: q.sig >= 90, orchid: q.sig >= 4, emberskink: q.sig > 65, galewing: q.sig >= 5 })[q.o.avatar]) { I.h = 1; return I; }
    if (d < 8.2) { const x = r(); if (open && x < .5 + .4 * L) { I[o.st === 'stun' || o.st === 'crush' ? 'h' : 'l'] = 1; return I; } if (o.st === 'guard' && x < .35 + .3 * L) { I.h = 1; return I; } if (x < .38 + .12 * L) I.l = 1; else if (x < .54 + .1 * L) I.h = 1; else if (x < .72) { I.g = 1; this.hold = 10 + r() * 14; } else if (x < .84) { I.d = 1; I.mv = -to; } else { I.mv = -to; this.wait += 6; } }
    else if (d < 11.2) { const x = r(); if (x < .55 + .2 * L) I.mv = to; else if (x < .72) I.h = 1; else if (x < .85) { I.d = 1; I.mv = to; } }
    else { I.mv = to; if (r() < .12 + .25 * L) I.d = 1; } return I;
  }
}
