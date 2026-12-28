// The timed fight. The tops go where the physics sends them; the fighters only get a say when the blades are about to meet.
// Each meeting is a beat. Both sides pick a move and try to land it on the moment of contact.
//   light beats heavy (it gets there first), heavy beats guard (it goes through), guard beats light (and on the mark it is a parry)
import { KITS, VERSUS } from './kits.js';
import { HABITS } from './fight.js';
// how far from the moment of contact, in real seconds, still counts: perfect, good, weak
export const WINDOW = { l: [.065, .14, .23], h: [.055, .115, .18], g: [.085, .2, .3], s: [.08, .17, .28], u: [.08, .17, .28] };
export const GRADE = ['Missed', 'Weak', 'Good', 'Perfect'];
export const BEAT = { gap: .5, peak: 45 };      // seconds between beats in the tops' own time, and the softest touch that counts
export const grade = (k, dt, ease = 1) => { const W = WINDOW[k], a = Math.abs(dt) / ease; return a <= W[0] ? 3 : a <= W[1] ? 2 : a <= W[2] ? 1 : 0; };
const POWER = [0, .55, 1, 1.5], down = q => ['stun', 'crush', 'ko'].includes(q.st);
const STYLE = { none: [.45, .28, .27], brute: [.22, .66, .12], wall: [.26, .2, .54], rusher: [.76, .18, .06], runner: [.42, .26, .1] };
export class Duel {
  constructor(f, lvl, style, rnd = Math.random) { this.f = f; this.lvl = lvl; this.style = style; this.r = rnd; this.str = [0, 0]; }
  can(i) { return !down(this.f.p[i]); }
  // what the rival means to do at the next beat, shown as soon as the ring is. n is how good its timing will be
  plan() {
    const q = this.f.p[1], L = this.lvl, r = this.r; if (!this.can(1)) return null; let k; const W = STYLE[this.style] || STYLE.none, x = r();
    if (q.meter >= 100 && r() < .45 + .35 * L) k = 's'; else if (q.M.sk && q.cd <= 0 && r() < .16 + .2 * L) k = 'u'; else if (x < W[0]) k = 'l'; else if (x < W[0] + W[1]) k = 'h'; else if (x < W[0] + W[1] + W[2]) k = 'g'; else return null;
    const z = r(), n = z < .06 + .24 * L ? 3 : z < .42 + .42 * L ? 2 : z < .78 + .18 * L ? 1 : 0; return { k, n };
  }
  // the fighter rears back as soon as the move is chosen, and holds it there until the blades meet
  ready(i, k) { const q = this.f.p[i]; if (k === 'g' || k === 's' || k === 'u') return; const n = this.name(i, k); this.f.go(q, n); q.done = true; q.swung = true; q.cock = true; }
  name(i, k) { if (k === 'h') return 'h'; let n = 'l' + (this.str[i] + 1); if (!this.f.p[i].M[n]) n = 'l1'; return n; }
  // two choices, two grades, one moment
  meet(a, b) {
    const f = this.f, P = f.p, C = [a, b].map((c, i) => c && c.n > 0 && this.can(i) ? c : null), out = [null, null]; for (const q of P) q.cock = false;
    [a, b].forEach((c, i) => { if (c && !C[i]) this.whiff(i, c.k); });
    let [A, B] = C; const big = i => C[i] && (C[i].k === 's' || C[i].k === 'u');
    // specials and skills go first; the better timed one if both try
    if (big(0) || big(1)) { const i = big(0) && big(1) ? (A.n >= B.n ? 0 : 1) : big(0) ? 0 : 1, c = C[i], o = C[1 - i]; if (c.k === 'u' && o?.k === 'l' && o.n >= c.n) { this.land(1 - i, 'l', o.n); return { win: 1 - i, C }; } if (o?.k === 'g') this.brace(1 - i, o.n); P[i].st === 'hurt' && f.go(P[i], 'idle'); if (c.k === 's') f.special(P[i]); else f.skill(P[i]); return { win: i, C, big: c.k }; }
    if (!A && !B) return { win: -1, C }; if (!A || !B) { const i = A ? 0 : 1, c = C[i]; if (c.k === 'g') { this.brace(i, c.n); return { win: -1, C, held: i }; } this.land(i, c.k, c.n); return { win: i, C }; }
    const k = A.k + B.k; if (k === 'gg') { this.brace(0, A.n); this.brace(1, B.n); return { win: -1, C }; }
    if (A.k === 'g' || B.k === 'g') { const g = A.k === 'g' ? 0 : 1, h = 1 - g; this.brace(g, C[g].n, C[h].k === 'l' || C[g].n > C[h].n); this.land(h, C[h].k, C[h].n); return { win: C[h].k === 'h' ? h : g, C, held: g }; }
    if (A.k === B.k) { if (A.n === B.n) { if (A.k === 'h' && A.n > 1 && f.human >= 0 && !f.locked) { f.locked = true; f.emit('lock', { i: 0, x: 0 }); f.ask('lock', { kind: 'mash', key: 'h', n: 10, len: 75, say: 'Blades locked' }); return { win: -1, C, lock: 1 }; } this.land(0, A.k, A.n, .7); this.land(1, B.k, B.n, .7); return { win: -1, C, trade: 1 }; } const i = A.n > B.n ? 0 : 1; this.whiff(1 - i, C[1 - i].k); this.land(i, C[i].k, C[i].n); return { win: i, C }; }
    // light against heavy: the light gets there first, unless the heavy was on the mark and the light was not
    const l = A.k === 'l' ? 0 : 1, i = C[1 - l].n === 3 && C[l].n < 3 ? 1 - l : l; this.whiff(1 - i, C[1 - i].k); this.land(i, C[i].k, C[i].n); return { win: i, C };
  }
  whiff(i, k) { const q = this.f.p[i]; if (down(q)) return; if (k === 'l' || k === 'h') { const n = this.name(i, k); if (q.st !== n) this.f.go(q, n); q.done = true; q.swung = false; q.f = Math.max(q.f, q.M[n].s - 1); } this.str[i] = 0; }
  // the guard goes up; parry says whether it was sharp enough to turn a blow aside
  brace(i, n, clean = true) { const q = this.f.p[i]; if (down(q)) return; this.f.go(q, 'guard'); q.gT = 22; q.gOn = n === 3 && clean ? 0 : 40; }
  land(i, k, n, part = 1) {
    const f = this.f, q = f.p[i], o = f.p[1 - i], nm = this.name(i, k), M = q.M[nm], av = q.o.avatar; if (q.st !== nm) f.go(q, nm); q.done = true; q.swung = false; q.f = M.s + 1; q.cock = false;
    // timing feeds the gauges that used to come from walking and dashing
    if (av === 'cinderhorn' && !q.lit) q.sig = Math.min(100, q.sig + [0, 8, 20, 42][n]); if (av === 'stingshade' && n === 3) q.sig = 100; if (av === 'kabuto' && k === 'h') q.sig = [0, 20, 55, 100][n]; if (av === 'orchid' && k === 'l' && n === 3) { q.fresh = 0; f.sig('chain', q); }
    const hit = f.hit(q, o, { ...M, dmg: M.dmg * POWER[n] * part, kb: M.kb * [0, .7, 1, 1.35][n], gd: M.gd * [0, .6, 1, 1.3][n], big: n === 3 ? Math.max(1, M.big || 0) : M.big || 0 }, nm); if (n === 3) q.meter = Math.min(100, q.meter + 7); if (q.combo) q.comboT = 170; if (hit && k === 'l') this.str[i] = q.M['l' + (this.str[i] + 2)] ? this.str[i] + 1 : 0; else this.str[i] = 0; return hit;
  }
  // before every step of the rules: hold a readied blow at the top of its swing, keep a guard up for its moment
  hold() { for (const q of this.f.p) { if (q.cock) { const M = q.M[q.st]; if (!M) q.cock = false; else if (q.f > M.s - 3) q.f = Math.max(0, M.s - 3); } if (q.gT > 0) q.gT--; } }
}
// what the cards say about each fighter, now that nobody walks or dashes
const SAY = { cinderhorn: ['Well-timed blows stoke the fire. When it is full your next heavy burns, cannot be interrupted and hits 45% harder.', 'Once its horns burn, guard the heavy.'], stingshade: ['A perfect hit comes out of the shade: 55% more damage, and poison.', 'Guard when it shows a light. Its perfect hits bite.'], orchid: ['Every perfect light opens a petal. Petals add damage. With all four, your heavy bursts into bloom.'], kabuto: ['The better you time a heavy, the harder the horn comes up, to 70% more.', 'Beat its heavy to the punch with a light.'], galewing: [null, 'Its heavy sets off every feather stuck in you. Answer it with a light.'], tidecoil: [null, 'Guard while its tide is high, hit when it falls.'], duskmoth: [null, 'Its dust makes every hit worse. Do not let it string lights together.'], longwei: [null, 'The pearl comes back. Guard on its way home.'], vorhelm: ['Fear builds while the tops are apart, and eats your special. When it fills he drags you in.', 'Keep hitting. Distance feeds the dread.'], zephyrax: ['The sky marks the floor under you, then strikes it.', 'When the floor lights up, guard.'], palisade: [null, 'Guarding is how it arms itself. Break the shield with heavies.'] };
for (const [k, [n, v]] of Object.entries(SAY)) { if (n) KITS[k].sig.note = n; if (v) VERSUS[k] = v; }
Object.assign(HABITS.brute, { tip: 'Swings heavies. Beat them with lights.' }); Object.assign(HABITS.wall, { tip: 'Guards a lot. Go through it with heavies.' }); Object.assign(HABITS.rusher, { tip: 'All lights, all the time. Guard them.' }); Object.assign(HABITS.runner, { tip: 'Often hangs back. Anything you land hurts more.' });
