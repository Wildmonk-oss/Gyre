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
// ---- stamina ----
// Every swing costs breath, and it comes back slowly, so nobody can fight for every meeting. Swing without it and the rest is paid in spin.
export const COST = { l: 15, h: 32, g: 7, u: 24, s: 0 }, BREATH = { max: 100, back: 10.5 };
// ---- bits ----
// The bit decides how the top moves, and how its fighter has to fight. None is simply better: each asks for its own plan and has something it is bad at.
export const TYPES = { attack: ['Attack'], stamina: ['Stamina'], defense: ['Defence'], balance: ['Balance'] };
// attack beats stamina, stamina beats defence, defence beats attack: blows land this much harder for whoever has the edge
export const EDGE = 1.15, BEATS = { attack: 'stamina', stamina: 'defense', defense: 'attack' };
const B = (type, plan, good, bad, o) => ({ type, plan, good, bad, ...o });
export const BITS = {
  flat: B('attack', 'Rush', 'Heavies cost far less and knock further.', 'Your breath comes back slowly. Win early.', { heavy: .6, knock: 1.4, back: .85, dmg: 1.05 }),
  rubber: B('attack', 'All in', 'Everything you land hits a third harder and knocks much further.', 'Every swing also burns your own spin.', { dmg: 1.36, knock: 1.6, burn: .014 }),
  dash: B('attack', 'Rail rider', 'After a rail dash your next blow is free and lands like a truck. ', 'Useless without a rail, and swings cost a little more.', { swing: 1.05, rail: 1, dmg: 1.08 }),
  needle: B('defense', 'Counter', 'Hard to move. After a parry your next blow does double.', 'Blows you start yourself are weak.', { held: .58, dmg: .76, riposte: 2 }),
  orb: B('defense', 'Wall', 'Guarding gives breath back instead of costing it, and heavies barely crack you.', 'You hit a little softer, and winning takes a while.', { guard: -9, wall: .4, dmg: .86, held: .8 }),
  ball: B('stamina', 'Patience', 'Every meeting you sit out makes your next blow half as big again, up to three times.', 'Take a hit and you lose the build-up.', { wait: .5, back: 1.35, drain: 1.5, held: .9 }),
  bearing: B('stamina', 'Long game', 'Your breath comes back a quarter faster, and blows take more spin.', 'They hardly hurt or knock at all, and you get pushed around.', { back: 1.24, dmg: .58, knock: .5, drain: 1.2, held: 1.15 }),
  taper: B('balance', 'Mix-up', 'Change your move each time and it hits 25% harder and costs less.', 'Repeat yourself and it costs half again.', { mix: 1.25 }),
};
// how to beat each one, for the card before a round
export const BEATIT = { flat: 'It tires fast. Get through the start and it has nothing left.', rubber: 'Every swing burns its spin. Guard and let it burn.', dash: 'Its blow after a rail dash is the big one. Guard that.', needle: 'It waits for a light to turn aside. Give it heavies.', orb: 'It sits behind its guard but hits softly. Save your breath and pick your moment.', ball: 'It sits out to build a big blow. Land anything and the build-up is gone.', bearing: 'It hardly hurts, but it outlasts you. Go for the knockout.', taper: 'It avoids doing the same thing twice. Watch what it did last.' };
const POWER = [0, .55, 1, 1.5], down = q => ['stun', 'crush', 'ko'].includes(q.st);
const STYLE = { none: [.45, .28, .27], brute: [.22, .66, .12], wall: [.26, .2, .54], rusher: [.76, .18, .06], runner: [.42, .26, .1] };
export class Duel {
  constructor(f, lvl, style, rnd = Math.random, tips = []) { this.f = f; this.lvl = lvl; this.style = style; this.r = rnd; this.str = [0, 0]; this.bit = [0, 1].map(i => BITS[tips[i]] || { back: 1 }); this.breath = [BREATH.max, BREATH.max]; this.wait = [0, 0]; this.last = [null, null]; this.rail = [0, 0]; this.rip = [false, false]; this.edge = [0, 1].map(i => BEATS[this.bit[i].type] && BEATS[this.bit[i].type] === this.bit[1 - i].type ? EDGE : 1); f.held = this.bit.map(b => b.held || 1); }
  // what a move costs this side right now
  cost(i, k) { const b = this.bit[i]; let c = COST[k]; if (k === 'g') return b.guard ?? c; if (k === 's') return 0; if (this.rail[i] > 0 && b.rail) return 0; if (k === 'h') c *= b.heavy || 1; c *= b.swing || 1; if (b.mix) c *= this.last[i] === k ? 1.5 : .85; return Math.round(c); }
  // pay for it. Whatever the breath cannot cover comes out of the top's spin
  pay(i, k) { const c = this.cost(i, k), have = this.breath[i], b = this.bit[i]; this.breath[i] = Math.max(0, Math.min(BREATH.max, have - c)); const short = Math.max(0, c - have), burn = short * .0042 + (k !== 'g' && k !== 's' ? b.burn || 0 : 0); if (burn > 0) this.f.emit('push', { i, v: 0, d: burn, big: 0, own: 1, m: 'breath' }); return short > 0; }
  dashed(i) { this.rail[i] = 3; }
  can(i) { return !down(this.f.p[i]); }
  // what the rival means to do at the next beat, shown as soon as the ring is. n is how good its timing will be
  plan(i = 1, L = this.lvl) {
    const q = this.f.p[i], r = this.r, b = this.bit[i], left = this.breath[i]; if (!this.can(i)) return null; let k; const W = [...(i && STYLE[this.style] || STYLE.none)], x = r();
    // play to the bit
    if (b.type === 'attack') W[1] += .14; if (b.type === 'defense') { W[2] += .2; W[0] -= .1; W[1] -= .06; } if (b.wait) { if (this.wait[i] < 2 && r() < .35 + .35 * L) return r() < .35 ? { k: 'g', n: 2 } : null; W[1] += .1; } if (this.rip[i]) { W[1] += .5; W[2] = 0; } if (this.rail[i] > 0 && b.rail) W[1] += .6; if (b.mix && this.last[i]) { const j = { l: 0, h: 1, g: 2 }[this.last[i]]; if (j != null) W[j] *= .15; }
    // out of breath: sit back, or guard
    if (left < 34 && !b.burn && r() < .55 + .4 * L && !(this.rail[i] > 0 && b.rail)) return r() < (b.guard < 0 ? .85 : .4) ? { k: 'g', n: r() < .3 + .4 * L ? 2 : 1 } : null; { const t = W[0] + W[1] + W[2]; if (t > 1) for (let j = 0; j < 3; j++) W[j] /= t * 1.04; }
    if (q.meter >= 100 && r() < .45 + .35 * L) k = 's'; else if (q.M.sk && q.cd <= 0 && r() < .16 + .2 * L) k = 'u'; else if (x < W[0]) k = 'l'; else if (x < W[0] + W[1]) k = 'h'; else if (x < W[0] + W[1] + W[2]) k = 'g'; else return null;
    const z = r(), n = z < .06 + .24 * L ? 3 : z < .42 + .42 * L ? 2 : z < .78 + .18 * L ? 1 : 0; return { k, n };
  }
  // the fighter rears back as soon as the move is chosen, and holds it there until the blades meet
  ready(i, k) { const q = this.f.p[i]; if (k === 'g' || k === 's' || k === 'u') return; const n = this.name(i, k); this.f.go(q, n); q.done = true; q.swung = true; q.cock = true; }
  name(i, k) { if (k === 'h') return 'h'; let n = 'l' + (this.str[i] + 1); if (!this.f.p[i].M[n]) n = 'l1'; return n; }
  // two choices, two grades, one moment
  meet(a, b) {
    [a, b].forEach((c, i) => { if (!c) { this.wait[i] = Math.min(3, this.wait[i] + 1); this.breath[i] = Math.min(BREATH.max, this.breath[i] + 4); return; } if (this.can(i) && c.paid == null) { const s = this.pay(i, c.k); c.paid = 1; if (s && c.n > 2) c.n = 2; } });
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
  whiff(i, k) { const q = this.f.p[i]; if (down(q)) return; this.wait[i] = 0; this.last[i] = k; if (k === 'l' || k === 'h') { const n = this.name(i, k); if (q.st !== n) this.f.go(q, n); q.done = true; q.swung = false; q.f = Math.max(q.f, q.M[n].s - 1); } this.str[i] = 0; }
  // the guard goes up; parry says whether it was sharp enough to turn a blow aside
  brace(i, n, clean = true) { const q = this.f.p[i]; if (down(q)) return; this.f.go(q, 'guard'); q.gT = 22; q.gOn = n === 3 && clean ? 0 : 40; this.last[i] = 'g'; if (n === 3 && clean && this.bit[i].riposte) this.rip[i] = true; }
  land(i, k, n, part = 1) {
    const f = this.f, q = f.p[i], o = f.p[1 - i], nm = this.name(i, k), M = q.M[nm], av = q.o.avatar; if (q.st !== nm) f.go(q, nm); q.done = true; q.swung = false; q.f = M.s + 1; q.cock = false;
    // timing feeds the gauges that used to come from walking and dashing
    if (av === 'cinderhorn' && !q.lit) q.sig = Math.min(100, q.sig + [0, 8, 20, 42][n]); if (av === 'stingshade' && n === 3) q.sig = 100; if (av === 'kabuto' && k === 'h') q.sig = [0, 20, 55, 100][n]; if (av === 'orchid' && k === 'l' && n === 3) { q.fresh = 0; f.sig('chain', q); }
    const b = this.bit[i], ob = this.bit[1 - i]; let D = (b.dmg || 1) * this.edge[i], K = (b.knock || 1) * this.edge[i]; if (b.wait) { D *= 1 + b.wait * this.wait[i]; K *= 1 + .2 * this.wait[i]; } if (b.mix && this.last[i] && this.last[i] !== k) D *= b.mix; if (b.rail && this.rail[i] > 0) { D *= 1.9; K *= 1.9; this.rail[i] = 0; } if (this.rip[i]) { D *= b.riposte; K *= 1.3; this.rip[i] = false; } this.wait[i] = 0; this.wait[1 - i] = 0; this.last[i] = k; f.drain = b.drain || 1; if (n === 3) this.breath[i] = Math.min(BREATH.max, this.breath[i] + COST[k] * .3);
    const hit = f.hit(q, o, { ...M, dmg: M.dmg * POWER[n] * part * D, kb: M.kb * [0, .7, 1, 1.35][n] * K, gd: M.gd * [0, .6, 1, 1.3][n] * (ob.wall || 1), big: n === 3 ? Math.max(1, M.big || 0) : M.big || 0 }, nm); f.drain = 1; if (n === 3) q.meter = Math.min(100, q.meter + 7); if (q.combo) q.comboT = 170; if (hit && k === 'l') this.str[i] = q.M['l' + (this.str[i] + 2)] ? this.str[i] + 1 : 0; else this.str[i] = 0; return hit;
  }
  // before every step of the rules: hold a readied blow at the top of its swing, keep a guard up for its moment
  hold() { const f = this.f, slow = f.q || f.off; for (let i = 0; i < 2; i++) { if (!slow) this.breath[i] = Math.min(BREATH.max, this.breath[i] + BREATH.back * (this.bit[i].back || 1) / 60); if (this.rail[i] > 0) this.rail[i] -= 1 / 60; } for (const q of f.p) { if (q.cock) { const M = q.M[q.st]; if (!M) q.cock = false; else if (q.f > M.s - 3) q.f = Math.max(0, M.s - 3); } if (q.gT > 0) q.gT--; } }
}
// what the cards say about each fighter, now that nobody walks or dashes
const SAY = { cinderhorn: ['Well-timed blows stoke the fire. When it is full your next heavy burns, cannot be interrupted and hits 45% harder.', 'Once its horns burn, guard the heavy.'], stingshade: ['A perfect hit comes out of the shade: 55% more damage, and poison.', 'Guard when it shows a light. Its perfect hits bite.'], orchid: ['Every perfect light opens a petal. Petals add damage. With all four, your heavy bursts into bloom.'], kabuto: ['The better you time a heavy, the harder the horn comes up, to 70% more.', 'Beat its heavy to the punch with a light.'], galewing: [null, 'Its heavy sets off every feather stuck in you. Answer it with a light.'], tidecoil: [null, 'Guard while its tide is high, hit when it falls.'], duskmoth: [null, 'Its dust makes every hit worse. Do not let it string lights together.'], longwei: [null, 'The pearl comes back. Guard on its way home.'], vorhelm: ['Fear builds while the tops are apart, and eats your special. When it fills he drags you in.', 'Keep hitting. Distance feeds the dread.'], zephyrax: ['The sky marks the floor under you, then strikes it.', 'When the floor lights up, guard.'], palisade: [null, 'Guarding is how it arms itself. Break the shield with heavies.'] };
for (const [k, [n, v]] of Object.entries(SAY)) { if (n) KITS[k].sig.note = n; if (v) VERSUS[k] = v; }
Object.assign(HABITS.brute, { tip: 'Swings heavies. Beat them with lights.' }); Object.assign(HABITS.wall, { tip: 'Guards a lot. Go through it with heavies.' }); Object.assign(HABITS.rusher, { tip: 'All lights, all the time. Guard them.' }); Object.assign(HABITS.runner, { tip: 'Often hangs back. Anything you land hurts more.' });
