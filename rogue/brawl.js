// The stasis brawl. The tops belong to the physics. When they clash, or when somebody calls for it, time stops:
// the tops lock where they are and the fighters on their backs go at it. Every blow is stored in the metal it lands on, and lets go all at once when time comes back.
export const STASIS = { len: 285, reach: .1, auto: 3.6, again: 1.7, size: 178 };      // frames it lasts; how far apart the tops may be, in metres; seconds before a clash freezes by itself, and before anyone may call one; how big the fighters stand (see LIVE in view.js)
// ---- stamina ----
// Swings and dashes cost breath, and it comes back when you stop. Swing without it and the rest is paid in spin.
export const COST = { l: 11, h: 25, d: 7, u: 20 }, BREATH = { max: 100, back: 17 };
// ---- bits ----
// The bit decides how the top moves, and how its fighter has to fight. Each asks for its own plan and has something it is bad at.
export const TYPES = { attack: ['Attack'], stamina: ['Stamina'], defense: ['Defence'], balance: ['Balance'] };
// attack beats stamina, stamina beats defence, defence beats attack: blows land this much harder for whoever has the edge
export const EDGE = 1.15, BEATS = { attack: 'stamina', stamina: 'defense', defense: 'attack' };
const B = (type, plan, good, bad, o) => ({ type, plan, good, bad, ...o });
export const BITS = {
  flat: B('attack', 'Rush', 'Heavies cost far less and store more force.', 'Your breath comes back slowly. Win early.', { heavy: .58, knock: 1.4, back: .92, dmg: 1.14 }),
  rubber: B('attack', 'All in', 'Everything you land hits a third harder and stores much more force.', 'Every swing also burns your own spin.', { dmg: 1.33, knock: 1.5, burn: .006 }),
  dash: B('attack', 'Rail rider', 'After a rail dash, your swings in the next freeze cost nothing and the first to land hits like a truck.', 'Without a rail it is only an ordinary bit.', { rail: 1, dmg: 1.12, knock: 1.1 }),
  needle: B('defense', 'Counter', 'Hard to launch. After a parry your next blow does double.', 'Blows you start yourself are weak.', { held: .6, dmg: .8, riposte: 2 }),
  orb: B('defense', 'Wall', 'Blocking gives breath back instead of costing it, and heavies barely crack your guard.', 'You hit a little softer.', { guard: 11, wall: .4, dmg: .95, held: .78 }),
  ball: B('stamina', 'Patience', 'Hold back and it builds: the next blow lands up to twice as hard.', 'Take a hit and you lose the build-up.', { wait: .3, back: 1.12, held: 1 }),
  bearing: B('stamina', 'Long game', 'Your breath comes back much faster, and blows take more spin.', 'They store little force, so knockouts are rare.', { back: 1.45, dmg: .78, knock: .55, drain: 1.25 }),
  taper: B('balance', 'Mix-up', 'Switch between lights and heavies and each one hits 25% harder and costs less.', 'Repeat a string and it costs more.', { mix: 1.25 }),
};
// how to beat each one, for the card before a round
export const BEATIT = { flat: 'It tires fast. Get through the start and it has nothing left.', rubber: 'Every swing burns its spin. Guard and let it burn.', dash: 'After a rail dash it comes in swinging for free. Guard, then answer.', needle: 'It waits for a parry. Bait the guard, then heavy.', orb: 'It lives behind its guard. Make it swing first, or grab.', ball: 'It holds back to build one big blow. Tag it and the build-up is gone.', bearing: 'It hardly launches you, but it outlasts you. Go for the knockout.', taper: 'It never does the same thing twice. Watch what it did last.' };
const kind = n => n[0] === 'l' ? 'l' : n === 'h' ? 'h' : null;
// The bit's say in the fight, in the same form as a signature (signature.js)
const RULE = {
  // a wound-up heavy shrugs off lights, so it takes a heavy, a grab or a dodge to answer one
  arm: (q, n) => q.st === 'h' && (q.chg || 0) > 3 && n[0] === 'l',
  // hold the heavy at the top of its swing and it keeps growing
  hold(f, q, I, M) { if (!f.P || q.st !== 'h' || q.o.avatar === 'kabuto' || !I.hh || q.f !== M.s - 1 || (q.chg || 0) >= 34) return false; q.chg = (q.chg || 0) + 1; if (q.chg % 11 === 0) f.emit('charge', { i: q.i, n: q.chg / 11, x: q.x }); return true; },
  begin(f, q, n) { q.chg = 0; q.rushed = !!q.rush; q.rush = 0; f.brawl.swing(q.i, kind(n)); if (q.rushed) { const m = f.brawl.mul[q.i]; m[0] *= 1.25; m[1] *= 1.35; } },
  dmg: (f, q, o, n) => f.brawl.dmg(q.i, n),
  land(f, q, o, n) { f.brawl.landed(q.i, n); },
  took(f, q, o, d) { f.brawl.wait[q.i] = 0; },
  block(f, q, o, parry) { const w = f.brawl, b = w.bit[q.i]; w.gain(q.i, b.guard ?? (parry ? 12 : -5)); if (parry && b.riposte) w.rip[q.i] = true; },
};
export class Brawl {
  constructor(f, tips = []) {
    this.f = f; f.brawl = this; this.bit = [0, 1].map(i => BITS[tips[i]] || {}); this.breath = [BREATH.max, BREATH.max]; this.wait = [0, 0]; this.last = [null, null]; this.rail = [0, 0]; this.free = [false, false]; this.rip = [false, false]; this.mul = [[1, 1], [1, 1]]; this.burn = [0, 0]; this.force = [[0, 0], [0, 0]]; this.cost_ = [0, 0]; this.blows = [0, 0]; this.T = null;
    this.edge = [0, 1].map(i => BEATS[this.bit[i].type] && BEATS[this.bit[i].type] === this.bit[1 - i].type ? EDGE : 1); f.p.forEach((q, i) => { q.rules = [...q.rules, RULE]; q.wall = this.bit[i].wall || 1; });
  }
  gain(i, n) { this.breath[i] = Math.max(0, Math.min(BREATH.max, this.breath[i] + n)); }
  cost(i, k) { const b = this.bit[i]; let c = COST[k] || 0; if (this.free[i]) return 0; if (k === 'h') c *= b.heavy || 1; if (b.mix && (k === 'l' || k === 'h')) c *= this.last[i] === k ? 1.2 : .75; return Math.round(c); }
  pay(i, k) { const c = this.cost(i, k), short = Math.max(0, c - this.breath[i]); this.gain(i, -c); this.burn[i] += short * .0032 + (k === 'l' || k === 'h' ? this.bit[i].burn || 0 : 0); return short > 0; }
  can(i, k) { return this.breath[i] >= this.cost(i, k); }
  swing(i, k) { if (this.rang) this.rang[i] = 0; if (!k) return; const b = this.bit[i]; this.pay(i, k); let D = 1, K = 1; if (b.wait) { D += b.wait * this.wait[i]; K += .2 * this.wait[i]; } if (b.mix && this.last[i] && this.last[i] !== k) { D *= b.mix; K *= 1.1; } if (this.free[i]) { if (this.truck) { D *= 1.7; K *= 1.8; } } if (this.rip[i]) { D *= b.riposte; K *= 1.4; } this.mul[i] = [D, K]; this.wait[i] = 0; this.last[i] = k; this.idle = this.idle || [0, 0]; this.idle[i] = 0; }
  dmg(i, n) { const b = this.bit[i]; return (b.dmg || 1) * this.edge[i] * (kind(n) ? this.mul[i][0] * this.grown(i) : 1); }
  // lights are for opening them up; it is the finisher and the heavy that move metal
  heft(i) { const q = this.f.p[i], k = kind(q.st); return k === 'h' ? 1.5 : k === 'l' ? q.M[q.st]?.next ? .26 : .46 : 1; }
  grown(i) { const q = this.f.p[i]; return q.st === 'h' && q.o.avatar !== 'kabuto' ? 1 + (q.chg || 0) / 34 : 1; }
  // a perfect dodge: breath back, and the next few swings are free
  flurry(i) { this.gain(i, 45); this.free[i] = true; this.flow = this.flow || [0, 0]; this.flow[i] = 75; }
  landed(i, n) { const k = kind(n); if (k && !this.free[i]) this.gain(i, COST[k] * .45); this.rip[i] = false; if (this.free[i]) this.truck = false; }
  dashed(i) { this.rail[i] = 6; }
  // time stops. by: who called it
  open() { this.flow = [0, 0]; this.force = [[0, 0], [0, 0]]; this.cost_ = [0, 0]; this.blows = [0, 0]; this.idle = [0, 0]; this.free = [0, 1].map(i => !!this.bit[i].rail && this.rail[i] > 0); this.truck = this.free.some(Boolean); }
  shut() { this.free = [false, false]; this.rail = [0, 0]; }
  // a blow goes into the metal of the one it hit, along the line it came from. v: its shove; d: share of a spirit bar it cost
  store(i, v, d) { const j = 1 - i, b = this.bit[j], P = this.f.P; if (v > 0 && P) { const x = P[i][0] - P[j][0], y = P[i][1] - P[j][1], l = Math.hypot(x, y) || 1; this.add(i, x / l, y / l, v * (b.knock || 1) * this.edge[j] * this.mul[j][1] * this.grown(j) * this.heft(j) * (this.bit[i].held || 1)); this.blows[i]++; } this.cost_[i] += d * (b.drain || 1); }
  add(i, x, y, v) { const F = this.force[i]; F[0] += x * v; F[1] += y * v; }
  // a swing that finds no fighter but does find the rival's frozen top still counts, for about half
  clang(i) { const f = this.f, q = f.p[i], M = q.M[q.st], T = this.T?.[1 - i], P = f.P?.[i]; if (!M || !T || !P || q.f !== M.s + 1 || q.done || !kind(q.st) || this.rang?.[i]) return; const x = T[0] - P[0], y = T[1] - P[1], l = Math.hypot(x, y) || 1; if (l > M.reach) return; const b = this.bit[i]; (this.rang ||= [0, 0])[i] = 1; this.add(1 - i, x / l, y / l, M.kb * .5 * (b.knock || 1) * this.mul[i][1]); q.meter = Math.min(100, q.meter + 3); f.stop = Math.max(f.stop, 3); f.emit('clang', { i: 1 - i, big: q.st === 'h' ? 1 : 0 }); }
  // one frame. on: time is stopped
  tick(on) {
    const f = this.f; for (let i = 0; i < 2; i++) { if (on) this.clang(i); if (this.flow?.[i] > 0 && !f.q && f.stop <= 0 && --this.flow[i] === 0) this.free[i] = false; const q = f.p[i], b = this.bit[i], act = q.busy && !['hurt', 'blocked', 'stun', 'crush'].includes(q.st); if (q.st === 'dash' && q.f === 1) this.pay(i, 'd'); if (!f.q && f.stop <= 0 && !(on && (act || q.st === 'guard'))) this.gain(i, BREATH.back * (b.back || 1) * (on ? 1 : .8) / 60); if (this.rail[i] > 0) this.rail[i] -= 1 / 60; if (on && b.wait && !act && q.st !== 'hurt' && f.stop <= 0 && ++this.idle[i] % 38 === 0) this.wait[i] = Math.min(3, this.wait[i] + 1); }
  }
  // the launch that is waiting in top i: how hard, in metres a second, and which way
  launch(i, ko) { const F = Math.hypot(...this.force[i]); return ko ? 3.4 : F <= .02 ? 0 : Math.min(3.3, .35 + 1.12 * Math.pow(F, .82)); }
  way(i) { const F = this.force[i]; return Math.atan2(F[1], F[0]); }
  // how a rival moves: the brain says closer or further, this adds the footwork. want: the way it would like to send the other top
  steer(i, I, want, lvl, rnd = Math.random) {
    const P = this.f.P, x = P[1 - i][0] - P[i][0], y = P[1 - i][1] - P[i][1], l = Math.hypot(x, y) || 1, u = [x / l, y / l], to = Math.sign(I.mv || 0) * this.f.p[i].dir; let side = 0; if (want != null) { let w = want - Math.atan2(y, x); w -= Math.round(w / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(w) > .3) side = -Math.sign(w) * (.35 + .65 * lvl); }
    if (l < 13 && !I.g && !this.f.p[i].busy && side && rnd() < .012 + .03 * lvl && this.can(i, 'd')) { I.d = 1; I.l = I.h = 0; const f = l < 8 ? .75 : .3; I.ix = u[0] * f - u[1] * side; I.iy = u[1] * f + u[0] * side; return I; }
    // no twitching: the way it wants to go turns gradually
    const A = this.feet_ ||= [[0, 0], [0, 0]], F = A[i]; F[0] += (u[0] * to - u[1] * side * .8 - F[0]) * .1; F[1] += (u[1] * to + u[0] * side * .8 - F[1]) * .1; I.ix = F[0]; I.iy = F[1]; return I;
  }
}
// The nearest thing to a sure exit for a top standing here, as a world angle. Null in a closed ring.
export function exitFrom(ar, panels, at) {
  let best = null, s = -9; const add = (a, worth) => { const r = ar.polar(a, ar.R), x = Math.cos(a) * r - at[0], y = Math.sin(a) * r - at[1], v = worth - Math.hypot(x, y) * 6; if (v > s) { s = v; best = Math.atan2(y, x); } };
  if (ar.gap) ar.gap.forEach((g, i) => add(g[0] + g[1] / 2, i ? 2 : 2.8)); if (panels) panels.forEach((v, i) => { if (v <= .3) add((i + .5) / panels.length * Math.PI * 2, v <= 0 ? 2 : 1); }); return best;
}
// Is a launch from here pointed at a way out? 'xtreme', 'over', or null. at: the top. a: the way it will go
export function linedUp(ar, panels, at, a) {
  const c = Math.cos(a), n = Math.sin(a), o = [0, 0, 0, 0]; let r = 0; for (; r < .5; r += .004) { ar.rho(at[0] + c * r, at[1] + n * r, o); if (o[0] >= ar.R) break; } const p = Math.atan2(at[1] + n * r, at[0] + c * r), T = Math.PI * 2;
  if (ar.gap) for (let i = 0; i < ar.gap.length; i++) { let q = p - (ar.gap[i][0] + ar.gap[i][1] / 2); q -= Math.round(q / T) * T; if (Math.abs(q) < ar.gap[i][1] / 2 * .8) return i ? 'over' : 'xtreme'; } if (panels) { let k = p / T; k -= Math.floor(k); if (panels[Math.min(panels.length - 1, Math.floor(k * panels.length))] <= .3) return 'over'; } return null;
}
