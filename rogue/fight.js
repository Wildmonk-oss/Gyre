// The ten second fight. Pure rules at 60 steps a second, no drawing: view.js reads the state, tools can play thousands of rounds.
//   light beats heavy (it is faster), heavy beats guard (it cracks it), guard beats light (and a well-timed guard is a parry)
import { moveTable } from './moves.js';
export const FPS = 60, HALF = 15, GAP = 6;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const MOVES = moveTable();
const SP = { cinderhorn: { s: 18, a: 26, r: 22 }, galewing: { s: 16, a: 20, r: 18 }, palisade: { s: 24, a: 6, r: 26 }, tidecoil: { s: 16, a: 30, r: 18 }, stingshade: { s: 11, a: 5, r: 24 }, duskmoth: { s: 18, a: 10, r: 18 }, hollowking: { s: 26, a: 70, r: 20 }, zephyrax: { s: 22, a: 34, r: 22 }, longwei: { s: 20, a: 40, r: 18 }, riverjaw: { s: 22, a: 6, r: 28 }, emberskink: { s: 14, a: 36, r: 20 }, orchid: { s: 10, a: 30, r: 20 }, kabuto: { s: 16, a: 24, r: 24 } };
// How a rival likes to fight. Each habit has one answer that beats it.
export const STYLES = {
  brute: { name: 'Brute', tip: 'Big wind-ups that jabs can\u2019t stop. Guard, then punish.' },
  wall: { name: 'Stonewall', tip: 'Blocks, then hits back. Break the guard with heavies.' },
  rusher: { name: 'Rusher', tip: 'Never stops coming. Guard, then punish.' },
  runner: { name: 'Skirmisher', tip: 'Keeps away. Dash in: they fold up close.' },
};
export const NONE = { mv: 0, l: 0, h: 0, s: 0, g: 0, d: 0, u: 0 };
class F {
  constructor(o, i) { Object.assign(this, { o, i, x: i ? 6.5 : -6.5, dir: i ? -1 : 1, v: 0, st: 'idle', f: 0, hp: o.hp ?? o.max, meter: o.meter ?? 0, guard: 100, combo: 0, comboT: 0, slow: 0, burn: 0, poison: 0, buf: null, bufT: 0, inv: 0, took: 0, dealt: 0, hits: 0, struck: 0, broke: false, parryT: 0, gOn: 99, lights: 0, sway: 0, walled2: 0, held: 0, rep: 0, jabbed: 0, jabT: 0, tumble: 0 }); const T = this.T = new Set(o.tech), C = this.C = new Set(o.charm), G = this.G = new Set(o.gm); this.M = moveTable(o.moves); this.spk = o.moves?.special?.slice(3) || o.avatar; this.cd = 0; this.sp = SP[this.spk] || SP.cinderhorn; this.parry = C.has('mirror') ? 16 : 8; if (C.has('fuse')) this.meter = Math.max(this.meter, 50); }
  get busy() { return !['idle', 'move', 'guard'].includes(this.st); }
}
export class Fight {
  constructor(a, b, o = {}) { this.p = [new F(a, 0), new F(b, 1)]; this.t = 0; this.len = Math.round((o.secs || 10) * FPS); this.ev = []; this.shots = []; this.stop = 0; this.over = null; this.first = null; }
  emit(k, d) { this.ev.push({ k, ...d }); }
  get left() { return Math.max(0, (this.len - this.t) / FPS); }
  step(A, B) {
    if (this.over) return; if (this.stop > 0) { this.stop--; this.p.forEach((q, i) => { const I = i ? B : A; if (I.d && q.st === 'hurt') q.burstQ = true; this.buffer(q, I); }); return; }
    this.t++; const [a, b] = this.p; this.act(a, b, A); this.act(b, a, B); this.shotsStep(); for (const q of this.p) this.after(q, this.p[1 - q.i]);
    const d = Math.abs(a.x - b.x); if (d < GAP) { const k = (GAP - d) / 2, s = a.x < b.x ? -1 : 1; a.x += s * k; b.x -= s * k; } for (const q of this.p) q.x = clamp(q.x, -HALF, HALF); { const d2 = GAP - Math.abs(a.x - b.x); if (d2 > 0) { const w = Math.abs(a.x) > Math.abs(b.x) ? b : a; w.x -= Math.sign(w === a ? b.x : a.x) * d2; } }
    if (this.over) return; if (this.t >= this.len) this.end('time');
  }
  end(how, loser = -1) { const [a, b] = this.p, x = a.took / a.o.max, y = b.took / b.o.max; this.over = { how, loser, took: [x, y], winner: loser >= 0 ? 1 - loser : Math.abs(x - y) < .015 ? -1 : x < y ? 0 : 1 }; this.emit('over', this.over); }
  buffer(q, I) { for (const k of ['s', 'u', 'h', 'l', 'd']) if (I[k]) { q.buf = k; q.bufT = 9; q.bufMv = I.mv; break; } }
  go(q, st) { q.st = st; q.f = 0; q.done = false; q.held = 0; }
  act(q, o, I) {
    if (q.st === 'guard' || q.st === 'dash') q.rep = 0; q.f++; if (q.bufT > 0 && --q.bufT === 0) q.buf = null; this.buffer(q, I); q.gOn = I.g ? q.gOn + 1 : 99; if (I.g && q.gOn > 98) q.gOn = 0; if (q.gOn > 90 && I.g) q.gOn = 90;
    if (!q.busy) q.dir = o.x >= q.x ? 1 : -1; const slow = q.slow > 0 ? .5 : 1, M = q.st === 'sk' ? null : q.M[q.st];
    if (M) {
      const fast = slow; if (slow < 1 && this.t % 2) q.f--; if (q.o.style === 'brute' && q.st === 'h' && q.f === 3 && q.held < 18) { if (!q.held++) this.emit('tell', { i: q.i, x: q.x }); q.f--; } const lunge = q.st === 'h' && q.G.has('coil') && !q.sprung ? 2.4 : 1; if (M.step && q.f <= M.s + M.a) q.x += q.dir * M.step * lunge * q.o.spd * fast; else if (M.next && q.f <= M.s) q.x += q.dir * .09 * q.o.spd;
      if (q.f > M.s && q.f <= M.s + M.a && !q.done && Math.abs(o.x - q.x) <= M.reach + (lunge > 1 ? 1.4 : 0)) { q.done = true; this.hit(q, o, M, q.st); if (q.st === 'h') q.sprung = true; }
      if (q.f === M.s) this.emit('swing', { i: q.i, m: q.st }); if (q.done && q.f > M.s + 1 && M.next && q.buf === 'l') { q.buf = null; this.go(q, M.next); return; } if (q.done && q.f > M.s + 2 && q.buf === 's' && q.meter >= 100) { this.special(q); return; } if (q.done && q.st !== 'h' && q.f > M.s + 2 && q.buf === 'h') { q.buf = null; this.go(q, 'h'); return; } if (q.done && q.f > M.s + 2 && q.buf === 'u' && q.M.sk && q.cd <= 0) { this.skill(q); return; }
      if (q.f >= M.s + M.a + M.r) this.go(q, 'idle'); return;
    }
    // burst: half the special meter blasts you free of a combo and throws the rival off
    if (q.st === 'hurt') { if ((I.d || q.burstQ) && q.meter >= 50) return this.burst(q, o); } q.burstQ = false;
    switch (q.st) {
      case 'sp': this.spStep(q, o); return;
      case 'sk': this.skStep(q, o); return;
      case 'dash': { const L = 13, k = (q.T.has('quickstep') ? 1.35 : 1) * (q.o.trait === 'slick' ? 1.3 : 1); if (q.f <= L) q.x += q.dd * .62 * k * slow * Math.min(1.12, q.o.spd) * (1.35 - q.f / L); q.inv = q.f > 1 && q.f < 11 ? 2 : 0; if (q.f >= (q.o.trait === 'slick' ? 15 : 19)) this.go(q, 'idle'); return; }
      case 'hurt': case 'blocked': case 'stun': case 'crush': q.x += q.v; q.v *= .86; if (q.f >= q.lock) { q.st === 'crush' && (q.guard = 60); this.go(q, 'idle'); } return;
      case 'ko': q.x += q.v; q.v *= .93; return;
    }
    if (q.buf === 's' && q.meter >= 100) return this.special(q); if (q.buf === 's') q.buf = null;
    if (q.buf === 'u') { q.buf = null; if (q.M.sk && q.cd <= 0) return this.skill(q); }
    if (q.buf === 'd') { q.dd = (q.bufMv || I.mv) ? Math.sign(q.bufMv || I.mv) : -q.dir; q.buf = null; this.go(q, 'dash'); this.emit('dash', { i: q.i }); return; }
    if (q.buf === 'h') { q.buf = null; return this.go(q, 'h'); } if (q.buf === 'l') { q.buf = null; return this.go(q, 'l1'); }
    if (I.g) { if (q.st !== 'guard') this.go(q, 'guard'); q.x += I.mv * .03; return; }
    if (I.mv) { if (q.st !== 'move') this.go(q, 'move'); q.x += I.mv * .17 * q.o.spd * slow * (I.mv === q.dir ? 1 : .8); q.mv = I.mv; } else if (q.st !== 'idle') this.go(q, 'idle');
  }
  burst(q, o) { q.meter -= 50; q.burstQ = false; q.buf = null; q.v = 0; o.combo = 0; o.comboT = 0; this.go(q, 'idle'); if (Math.abs(o.x - q.x) < 13 && o.st !== 'ko') { this.go(o, 'hurt'); o.lock = 26; o.v = -o.dir * .55; } this.stop = 10; this.emit('quake', { i: q.i, x: q.x }); this.emit('burst', { i: q.i }); }
  skill(q) { q.buf = null; q.cd = q.M.sk.cd; this.go(q, 'sk'); this.emit('skill', { i: q.i, id: q.M.sk.id }); }
  skStep(q, o) {
    const S = q.M.sk, f = q.f, id = S.id, on = f > S.s && f <= S.s + S.a, d = Math.abs(o.x - q.x), H = (x = {}) => this.hit(q, o, { dmg: S.dmg, hs: 26, bs: 14, kb: .4, gd: 26, m: 8, big: 1, sp: 1, ...x }, 'sk');
    if (id === 'bolt' && f === S.s + 1) this.shots.push({ i: q.i, x: q.x + q.dir * 2.6, y: 7, vx: q.dir * .5, vy: 0, life: 70, dmg: S.dmg, kind: 'feather' });
    if (id === 'shock' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (d < S.reach) H(); }
    if (id === 'grab' && on && !q.done && d < S.reach) { q.done = true; H({ unblock: 1, hs: 40, kb: .7, big: 2 }); }
    if (id === 'rush' && on) { q.inv = 2; if (d > S.reach - 1) q.x += q.dir * .55; if (!q.done && d <= S.reach) { q.done = true; H(); } }
    if (id === 'blink') { if (f < S.s) q.inv = 2; if (f === S.s - 4) { q.x = clamp(o.x + q.dir * 6.4, -HALF, HALF); q.dir = o.x >= q.x ? 1 : -1; this.emit('dash', { i: q.i }); } if (on && !q.done && Math.abs(o.x - q.x) <= S.reach) { q.done = true; H(); } }
    if (id === 'mend' && f === S.s + 1) { q.hp = Math.min(q.o.max, q.hp + 14); this.emit('mend', { i: q.i }); }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  special(q) { q.meter = 0; q.buf = null; this.go(q, 'sp'); q.n = 0; this.stop = 14; this.emit('special', { i: q.i }); }
  spStep(q, o) {
    const S = q.sp, f = q.f, on = f > S.s && f <= S.s + S.a, d = Math.abs(o.x - q.x), k = q.spk, H = (dmg, x = {}) => this.hit(q, o, { dmg, hs: 26, bs: 16, kb: .5, gd: 34, m: 0, big: 2, sp: 1, ...x }, 'sp');
    if (k === 'cinderhorn' && on) { q.x += q.dir * .6; if (d < 7 && !q.done) { q.done = true; H(24, { kb: 1.05, hs: 36 }); } }
    if (k === 'galewing' && on && (f - S.s) % 4 === 1 && q.n < 5) this.shots.push({ i: q.i, x: q.x + q.dir * 2.4, y: 7.4 + (q.n - 2) * .9, vx: q.dir * .62, vy: (2 - q.n) * .012, life: 60, dmg: 5.4, n: q.n++, kind: 'feather' });
    if (k === 'palisade' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); if (d < 13) H(20, { unblock: 1, hs: 34, kb: .75 }); q.guard = 100; }
    if (k === 'tidecoil' && on) { if (d < 16.5) { o.x -= Math.sign(o.x - q.x) * .3 * (o.st === 'dash' ? 0 : 1); if ((f - S.s) % 7 === 0 && d < 11) { const w = q.hp; H(4.6, { hs: 12, kb: 0, gd: 9 }); q.hp = Math.min(q.o.max, w + 2.6); } } }
    if (k === 'stingshade' && on && !q.done && d < 15.5) { q.done = true; if (H(16, { hs: 30 })) o.poison = 180; }
    if (k === 'duskmoth' && f === S.s + 1) { this.shots.push({ i: q.i, x: q.x + q.dir * 4, y: 6, vx: q.dir * .14, vy: 0, life: 150, dmg: 3.6, kind: 'dust', every: 24, c: 0 }); }
    if (k === 'hollowking' && on && (f - S.s) % 11 === 1 && q.n < 6) { this.shots.push({ i: q.i, x: clamp(q.x + q.dir * (3.8 + q.n * 3.3), -HALF, HALF), y: 24, vx: 0, vy: -1.15, life: 21, dmg: 8, n: q.n++, kind: 'blade' }); }
    if (k === 'longwei' && on && (f - S.s) % 14 === 1 && q.n < 3) { this.shots.push({ i: q.i, x: q.x + q.dir * 3, y: 7.6 + (q.n - 1) * .8, vx: q.dir * .46, vy: 0, life: 70, dmg: 8, n: q.n++, kind: 'pearl' }); }
    if (k === 'riverjaw' && f === S.s + 1) { this.emit('quake', { i: q.i, x: q.x }); this.shots.push({ i: q.i, x: q.x + q.dir * 3, y: 0, vx: q.dir * .36, vy: 0, life: 90, dmg: 18, kind: 'wave' }); }
    if (k === 'emberskink' && on) { if (f % 3 === 0) this.emit('flame', { i: q.i, x: q.x }); if ((f - S.s) % 6 === 1 && d < 12.5) { if (H(3.4, { hs: 14, kb: .12, gd: 8 }) && f > S.s + 18) o.burn = 140; } }
    if (k === 'orchid' && on) { q.inv = 2; if (d > 7) q.x += q.dir * .8; if (f % 4 === 0) this.emit('petal', { i: q.i, x: q.x }); if ((f - S.s) % 7 === 1 && d <= 8.6 && q.n < 4) { q.n++; H(5.6, { hs: 18, kb: .08, gd: 11 }); } }
    if (k === 'kabuto' && on && !q.done) { q.x += q.dir * .55; if (d < 7.4) { q.done = true; H(19, { unblock: 1, hs: 50, kb: 1.15 }); } }
    // up out of reach, a beat to see where it is coming down, the drop, then three bolts that follow the rival
    if (k === 'zephyrax') {
      if (f > 8 && f <= S.s + 10) q.inv = 2; if (f === S.s) { q.x0 = q.x; q.tx = o.x; } if (f > S.s && f <= S.s + 10) q.x = q.x0 + (clamp(q.tx - q.dir * GAP, -HALF, HALF) - q.x0) * ((f - S.s) / 10);
      if (f === S.s + 10) { q.inv = 0; this.emit('quake', { i: q.i, x: q.tx }); if (Math.abs(o.x - q.tx) < 4.5) H(17, { hs: 34, kb: .8, gd: 48 }); }
      if (f > S.s + 12 && (f - S.s) % 7 === 0 && q.n < 3) { q.n++; this.shots.push({ i: q.i, x: o.x, y: 27, vx: 0, vy: -1.15, life: 22, dmg: 5.5, n: q.n, kind: 'storm' }); }
    }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  shotsStep() {
    for (const s of this.shots) { s.x += s.vx; s.y += s.vy; s.life--; const o = this.p[1 - s.i], q = this.p[s.i]; if (s.life <= 0) { if (s.kind === 'blade' || s.kind === 'storm') { this.emit('quake', { i: s.i, x: s.x, small: 1 }); if (Math.abs(o.x - s.x) < 2.3) this.hit(q, o, { dmg: s.dmg, hs: 20, bs: 12, kb: .2, gd: 16, m: 0, sp: 1, big: 1 }, 'sp'); } continue; }
      if (s.kind === 'feather' && Math.abs(o.x - s.x) < 1.7 && !o.inv) { s.life = 0; this.hit(q, o, { dmg: s.dmg, hs: 16, bs: 9, kb: .2, gd: 9, m: 0, sp: 1 }, 'sp'); }
      if (s.kind === 'pearl' && Math.abs(o.x - s.x) < 2 && !o.inv) { s.life = 0; this.hit(q, o, { dmg: s.dmg, hs: 20, bs: 12, kb: .3, gd: 14, m: 0, sp: 1, big: 1 }, 'sp'); }
      if (s.kind === 'wave' && !s.done && Math.abs(o.x - s.x) < 2.2 && !o.inv) { s.done = true; if (this.hit(q, o, { dmg: s.dmg, hs: 32, bs: 18, kb: .55, gd: 36, m: 0, sp: 1, big: 2 }, 'sp')) o.slow = 150; }
      if (s.kind === 'dust' && Math.abs(o.x - s.x) < 3.8) { o.slow = 180; if (s.c++ % s.every === 0) this.hit(q, o, { dmg: s.dmg, hs: 8, bs: 6, kb: .05, gd: 6, m: 0, sp: 1 }, 'sp'); } }
    this.shots = this.shots.filter(s => s.life > 0);
  }
  hit(q, o, M, name) {
    if (o.st === 'ko') return false; if (o.inv > 0 && !M.unblock) { this.emit('miss', { i: o.i }); return false; } const x = (q.x + o.x) / 2 + q.dir * .8, guarding = o.st === 'guard' || o.st === 'blocked', B = M.sp ? { feather: 1 } : 0;
    if (o.st === 'guard' && o.gOn < o.parry && !M.unblock && !(M.sp && !B)) { this.emit('parry', { i: o.i, x }); o.meter = Math.min(100, o.meter + 30); if (!M.sp) { this.go(q, 'stun'); q.lock = 40; q.v = -q.dir * .16; q.open = 60; } this.stop = 12; o.gOn = 50; return false; }
    let d = M.dmg * q.o.pow; const t = q.o.trait, light = name[0] === 'l', hv = name === 'h';
    if (light && q.T.has('flurry')) d *= 1.3; if (hv && q.T.has('sledge')) d *= 1.25; if (hv && t === 'dense') d *= 1.25; if (hv && q.o.style === 'brute') d *= 1.6; if (o.o.style === 'runner' && !M.sp && name !== 'sk') d *= 1.35; if (hv && q.G.has('coil') && !q.sprung) d *= 1.5; if (M.sp && q.T.has('overdrive')) d *= 1.35; if (M.sp && o.G.has('canopy')) d *= .5; if (q.G.has('twist') && q.took > 0) d *= 1.2; if (o.open > 0 && q.T.has('counter')) d *= 1.6; if (q.T.has('opener') && !q.hits) d *= 2; if (q.T.has('finisher') && this.left < 3) d *= 1.35;
    d *= Math.max(.5, .92 ** q.combo); q.rep = light ? q.rep + 1 : 0; d *= Math.max(.4, 1 - .15 * Math.max(0, q.rep - 3));
    if (guarding && !M.unblock) {
      let g = M.gd / o.o.grd * (t === 'eat' ? 2 : 1) * (hv && q.G.has('flip') && q.o.flip === 'smash' ? 1.5 : 1) * (hv && o.o.style === 'wall' ? 2 : 1); o.guard -= g; const chip = o.G.has('jaw') ? 0 : d * .12; this.hurt(q, o, chip); q.meter = Math.min(100, q.meter + M.m * .4 * this.mk(q)); o.meter = Math.min(100, o.meter + 5 * this.mk(o));
      if (o.guard <= 0) { this.emit('crush', { i: o.i, x }); this.go(o, 'crush'); o.lock = 54; o.v = q.dir * .25; o.guard = 0; this.stop = 12; } else { this.emit('block', { i: o.i, x, big: M.big }); this.go(o, 'blocked'); o.lock = M.bs; o.v = q.dir * M.kb * .5; this.stop = M.big ? 6 : 3; if (q.o.style === 'rusher' && !M.sp && ++q.walled2 % 2 === 0) { this.go(q, 'stun'); q.lock = 32; q.v = -q.dir * .2; q.open = 40; this.emit('tell', { i: q.i, x: q.x }); } } return false;
    }
    if (o.G.has('barrier') && !o.walled) { o.walled = true; this.emit('wall', { i: o.i, x }); this.stop = 8; o.v = q.dir * .1; return false; }
    if (light) { o.jabbed++; o.jabT = 70; } q.hits++; o.struck++; q.combo++; q.comboT = 50; const om = o.M[o.st], ctr = om && om.s != null && o.f <= om.s; if (ctr) d *= 1.2; const brace = light && o.st === 'h' && o.o.style === 'brute' && o.f <= o.M.h.s + 1; const stale = light && q.rep > 3; if (stale && q.rep === 4) this.emit('stale', { i: q.i, x: o.x }); const armor = !M.big && !M.sp && (stale || brace || (o.st === 'h' && o.G.has('mail')) || (o.st === 'sp' && o.spk === 'cinderhorn')); if (light && t === 'burn' && ++q.lights % 3 === 0) { o.burn = 120; this.emit('burn', { i: o.i }); }
    q.meter = Math.min(100, q.meter + M.m * this.mk(q)); o.meter = Math.min(100, o.meter + d * .7 * this.mk(o)); this.hurt(q, o, d); this.emit('hit', { i: o.i, x, d, big: M.big || 0, sp: M.sp, ctr, combo: q.combo, m: name });
    this.stop = M.sp && M.dmg > 15 ? 13 : M.big === 2 ? 11 : M.big ? 7 : 3; if (o.st === 'ko') return true;
    if (!armor) { this.go(o, 'hurt'); o.lock = M.hs + (ctr && o.o.style === 'brute' ? 18 : 0); o.v = q.dir * M.kb * (t === 'bounce' ? 1.5 : 1) * (hv && q.G.has('flip') && q.o.flip !== 'smash' ? 1.5 : 1) * (o.o.avatar === 'cinderhorn' ? .7 : 1); if (hv && t === 'pull') o.v = -q.dir * .2; if (!M.sp && q.combo >= 3) { o.v = q.dir * 1.15; o.tumble = 34; q.combo = 0; q.buf = null; this.go(q, 'stun'); q.lock = 16; q.v = -q.dir * .22; } } return true;
  }
  mk(q) { return q.T.has('channel') ? 1.4 : 1; }
  hurt(q, o, d) { if (d <= 0) return; d = Math.min(d, o.hp); o.hp -= d; o.took += d; if (q) q.dealt += d; if (o.hp <= .01) { if (o.G.has('split') && !o.o.usedSplit) { o.o.usedSplit = true; o.hp = o.o.max * .25; this.emit('split', { i: o.i }); return; } o.hp = 0; o.broke = true; this.go(o, 'ko'); o.v = (q ? q.dir : -o.dir) * .5; this.emit('ko', { i: o.i, x: o.x }); this.end('break', o.i); this.stop = 0; } }
  after(q, o) {
    if (q.cd > 0) q.cd--;
    if (q.comboT > 0 && --q.comboT === 0) q.combo = 0; if (q.slow > 0) q.slow--; if (q.open > 0) q.open--; if (q.st !== 'dash' && q.inv) q.inv = 0; if (q.tumble > 0) { q.tumble--; q.inv = 2; } if (!['guard', 'blocked', 'crush'].includes(q.st)) q.guard = Math.min(100, q.guard + (q.o.trait === 'hard' ? .5 : .25)); q.meter = Math.min(100, q.meter + .05 * this.mk(q));
    if (q.jabT > 0 && --q.jabT === 0) q.jabbed = 0; if (q.burn > 0 && q.burn-- % 20 === 0) this.hurt(o, q, 1); if (q.poison > 0 && q.poison-- % 22 === 0) this.hurt(o, q, 1); if (o.o.trait === 'glow' && Math.abs(q.x - o.x) < 7 && this.t % 30 === 0) this.hurt(o, q, .7);
  }
}
// ---- the rival's hands. lvl 0 is a kid with a chalk circle, 1 is the Hollow King ----
export class Brain {
  constructor(lvl, rnd = Math.random, style = null) { this.style = style; this.pun = 0; this.l = lvl; this.r = rnd; this.wait = 24; this.I = { ...NONE }; this.hold = 0; }
  think(f, i) {
    const q = f.p[i], o = f.p[1 - i], L = this.l, I = this.I; I.l = I.h = I.s = I.d = I.u = 0; if (q.st === 'hurt' && q.meter >= 50 && o.combo >= 2 && this.r() < .002 + .01 * L) { I.d = 1; return I; } if (this.style === 'wall' && q.st === 'blocked') { this.pun = 1; this.hold = 0; this.wait = 1; I.g = 0; return I; } if (this.style !== 'brute' && !q.busy && this.hold <= 0 && o.st[0] === 'l' && Math.abs(o.x - q.x) < 10 && this.r() < .03 + .09 * L) { this.pun = 1; if (this.style === 'runner') { I.d = 1; I.g = 0; I.mv = -Math.sign(o.x - q.x); } else { I.mv = 0; I.g = 1; this.hold = 16 + this.r() * 12; } return I; } if ((q.jabbed >= 2 || (q.tumble > 0 && q.st === 'idle')) && !q.busy && this.r() < .35 + .5 * L) { q.jabbed = 0; I.mv = 0; I.g = 1; this.hold = 14 + this.r() * 10; this.pun = 1; return I; } if (this.hold > 0) { this.hold--; return I; } if (--this.wait > 0) return I; const r = this.r, d = Math.abs(o.x - q.x), to = Math.sign(o.x - q.x); I.g = 0; I.mv = 0; this.wait = Math.round(4 + (1 - L) * 15 * (.6 + .8 * r()));
    const M = o.M[o.st], threat = (M && o.f <= M.s + 1 && d < (M.reach || 10) + 1.5) || (o.st === 'sp' && d < 14);
    if (this.pun && !q.busy && d < 9.5) { this.pun = 0; I.l = 1; this.wait = 2; return I; }
    if (threat && r() < (.1 + .62 * L) * (this.style === 'brute' ? .4 : this.style === 'wall' ? 1.3 : 1)) { if ((o.st === 'h' && r() < .3 + .4 * L) || (o.st === 'sp' && r() < .6)) { I.d = 1; I.mv = -to; } else { I.g = 1; this.hold = o.st === 'sp' ? 30 : 12 + r() * 8; } return I; }
    if (q.meter >= 100 && r() < .3 + .5 * L && d < { cinderhorn: 15, galewing: 22, palisade: 12, tidecoil: 10.5, stingshade: 14.5, duskmoth: 14, hollowking: 20, zephyrax: 24, longwei: 22, riverjaw: 19, emberskink: 11.5, orchid: 15, kabuto: 14 }[q.spk]) { I.s = 1; return I; }
    if (q.M.sk && q.cd <= 0 && r() < .06 + .3 * L) { const id = q.M.sk.id; if (id === 'mend' ? q.hp < q.o.max * .6 && d > 11 : id === 'bolt' ? d > 9 : id === 'grab' ? d < 8 : id === 'shock' ? d < 10.5 : d < 18) { I.u = 1; return I; } }
    if (q.st[0] === 'l' && q.M[q.st]?.next && q.done) { if (r() < .35 + .6 * L) { I.l = 1; this.wait = 3; } return I; }
    const open = ['stun', 'crush'].includes(o.st) || (M && o.f > M.s + M.a);
    // habits: most of the time a rival does its own thing
    if (this.style && !open && r() < .55 + .3 * L) {
      const x = r();
      if (this.style === 'brute') { if (d < 10) { if (x < .75) I.h = 1; else I.mv = to; } else I.mv = to; return I; }
      if (this.style === 'wall') { if (d < 10) { if (x < .8) { I.g = 1; this.hold = 18 + r() * 22; } else I.l = 1; } else if (x < .7) I.mv = to; return I; }
      if (this.style === 'rusher') { if (d < 8.2) I.l = 1; else { I.mv = to; if (x < .45) I.d = 1; } return I; }
      if (this.style === 'runner') { if (d < 11) { I.mv = -to; if (x < .5) I.d = 1; else if (x > .85) I.l = 1; } else if (x < .1) I.mv = to; return I; }
    }
    if (d < 8.2) { const x = r(); if (open && x < .5 + .4 * L) { I[o.st === 'stun' || o.st === 'crush' ? 'h' : 'l'] = 1; return I; } if (o.st === 'guard' && x < .35 + .3 * L) { I.h = 1; return I; } if (x < .38 + .12 * L) I.l = 1; else if (x < .54 + .1 * L) I.h = 1; else if (x < .72) { I.g = 1; this.hold = 10 + r() * 14; } else if (x < .84) { I.d = 1; I.mv = -to; } else { I.mv = -to; this.wait += 6; } }
    else if (d < 11.2) { const x = r(); if (x < .55 + .2 * L) I.mv = to; else if (x < .72) I.h = 1; else if (x < .85) { I.d = 1; I.mv = to; } }
    else { I.mv = to; if (r() < .12 + .25 * L) I.d = 1; } return I;
  }
}
