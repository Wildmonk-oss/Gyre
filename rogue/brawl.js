import { STYLE_OF, RULES_OF } from './styles.js';
import { XBITS, fold } from './xparts.js';
import { dodge } from './bullets.js';
// The stasis brawl. The tops belong to the physics. When they clash, or when somebody calls for it, time stops:
// the tops lock where they are and the fighters on their backs go at it. Every blow is stored in the metal it lands on, and lets go all at once when time comes back.
// len: frames a fight lasts. auto: seconds of spinning before a clash starts the next one.
// size: how big the fighters stand (see LIVE in view.js). huge, soon: a hit this hard (newtons) starts one early, once this many seconds have gone by
export const STASIS = { len: 330, auto: 8, size: 178, huge: 600, soon: 2.5 };
// ---- spin is the ammunition ----
// Every swing is paid for out of the top's own spin, as a share of a full one. Land it and all of that is won back; miss and it is gone. Dashes are free.
// Under FUMES there is nothing left to swing with: blows still land, but at half strength, and cost nothing.
// Who takes spin with a blow, and how much against the usual 22% of what it cost the other: a top that turns left, a little for Tidecoil, and whoever wears the leech ring. Nobody else
export const stealOf = (spin, avatar, leech) => (spin < 0 ? 1 : 0) + (avatar === 'tidecoil' ? 0.4 : 0) + (leech ? 1 : 0);
export const COST = { l: 0.02, h: 0.055, d: 0, u: 0.04 },
  WON = 1,
  FUMES = 0.08;
// ---- bits ----
// The bit decides how the top moves, and how its fighter has to fight. Each asks for its own plan and has something it is bad at.
export const TYPES = { attack: ['Attack'], stamina: ['Stamina'], defense: ['Defence'], balance: ['Balance'] };
// attack beats stamina, stamina beats defence, defence beats attack: blows land this much harder for whoever has the edge
export const EDGE = { attack: 1.4, stamina: 2, defense: 1.25 },
  BEATS = { attack: 'stamina', stamina: 'defense', defense: 'attack' };
const B = (type, plan, o) => ({ type, plan, ...o });
export const BITS = {
  flat: B('attack', 'Rush', { heavy: 0.5, knock: 1.4, miss: 2, dmg: 1.2, cost: 0.85 }),
  rubber: B('attack', 'All in', { dmg: 1.45, knock: 1.55, burn: 0.003, cost: 0.8 }),
  dash: B('attack', 'Rail rider', { rail: 1, dmg: 1.3, knock: 1.3, cost: 0.75 }),
  needle: B('defense', 'Counter', { held: 0.65, dmg: 0.9, riposte: 1.9 }),
  orb: B('defense', 'Wall', { guard: 0.006, wall: 0.4, dmg: 0.98, held: 0.85 }),
  ball: B('stamina', 'Patience', { wait: 0.3, held: 1 }),
  bearing: B('stamina', 'Long game', { cost: 0.5, dmg: 0.78, knock: 0.55, drain: 1.25 }),
  taper: B('balance', 'Mix-up', { mix: 1.25 }),
  ...XBITS,
};
const kind = (n) => (n[0] === 'l' ? 'l' : n === 'h' ? 'h' : null);
// The bit's say in the fight, in the same form as a signature (signature.js)
const RULE = {
  // a wound-up heavy shrugs off lights, so it takes a heavy, a grab or a dodge to answer one
  arm: (q, n) => q.st === 'h' && (q.chg || 0) > 3 && n[0] === 'l',
  // hold the heavy at the top of its swing and it keeps growing
  hold(f, q, I, M) {
    if (!f.P || q.st !== 'h' || q.o.avatar === 'kabuto' || !I.hh || q.f !== M.s - 1 || (q.chg || 0) >= 34) return false;
    q.chg = (q.chg || 0) + 1;
    if (q.chg % 11 === 0) f.emit('charge', { i: q.i, n: q.chg / 11, x: q.x });
    return true;
  },
  begin(f, q, n) {
    q.chg = 0;
    q.rushed = !!q.rush;
    q.rush = 0;
    f.brawl.swing(q.i, kind(n));
    if (q.rushed) {
      const m = f.brawl.mul[q.i];
      m[0] *= 1.25;
      m[1] *= 1.35;
    }
  },
  dmg: (f, q, o, n) => f.brawl.dmg(q.i, n),
  land(f, q, o, n) {
    f.brawl.landed(q.i, n);
    if (kind(n) === 'h') f.brawl.crack(q, o);
  },
  took(f, q, o, d) {
    f.brawl.wait[q.i] = 0;
  },
  block(f, q, o, parry) {
    const w = f.brawl,
      b = w.bit[q.i];
    w.win(q.i, (b.guard || 0) + (parry ? 0.02 : 0));
    if (parry && b.riposte) w.rip[q.i] = true;
    if (parry && w.pins[q.i] > 0) w.pin(q.i, -1);
  },
};
export class Brawl {
  constructor(f, tips = [], more = []) {
    this.f = f;
    f.brawl = this;
    this.bit = [0, 1].map((i) => fold(BITS[tips[i]], more[i]));
    this.spin = [1, 1];
    this.paid = [0, 0];
    this.wait = [0, 0];
    this.last = [null, null];
    this.rail = [0, 0];
    this.free = [false, false];
    this.rip = [false, false];
    this.mul = [
      [1, 1],
      [1, 1],
    ];
    this.from = [1, 1];
    this.lost = [0, 0];
    this.steal = [0, 0];
    this.force = [
      [0, 0],
      [0, 0],
    ];
    this.cost_ = [0, 0];
    this.blows = [0, 0];
    this.T = null;
    this.edge = [0, 1].map((i) =>
      BEATS[this.bit[i].type] && BEATS[this.bit[i].type] === this.bit[1 - i].type ? EDGE[this.bit[i].type] : 1,
    );
    f.p.forEach((q, i) => {
      q.fs = STYLE_OF[q.o.avatar] || 'brawler';
      q.rules = [...q.rules, RULE, RULES_OF[q.fs]];
      q.wall = (this.bit[i].wall || 1) * (q.fs === 'guardian' ? 0.5 : 1);
    });
  }
  // ---- the lock ----
  // Three pins hold a top together. Losing a slot of spin slips one, a perfect guard clicks one home. On the last pin a heavy that lands offers the Burst Strike: time it and the top comes apart.
  pins = [0, 0];
  slip = [0, 0];
  broke = -1;
  tried = [0, 0];
  pin(i, n) {
    if (n > 0 ? this.slip[i] > 0 || this.pins[i] >= 2 : this.slip[i] < 0) return;
    if (n > 0 && this.f.p[i].G?.has('fused') && ((this.odd ||= [0, 0]), (this.odd[i] ^= 1))) return;
    this.slip[i] += n;
    this.pins[i] = Math.max(0, this.pins[i] + n);
    this.f.emit('pin', { i, n, left: 3 - this.pins[i] });
  }
  crack(q, o) {
    const f = this.f,
      i = q.i;
    if (!f.P) return;
    if (this.broke >= 0 || this.tried[i] || this.pins[o.i] < 2 || o.st === 'ko') return;
    this.tried[i] = 1;
    if (i === f.human || f.both) return f.ask('burst', { kind: 'time', key: 'h', beats: [46], win: 4.5, say: 'Burst Strike' }, i);
    f.emit('bside', { i });
    if (f.rnd() < 0.2 + 0.42 * f.lvl) this.strike(i);
  }
  // a launch this hard rattles a pin loose by itself
  jar(i, v) {
    if (v > 1.35 && !this.f.p[i].G?.has('fused') && this.slip[i] < 1) this.slip[i]++;
  }
  strike(i) {
    this.broke = 1 - i;
    this.f.emit('strike', { i });
  }
  // spin: how much each top has, 0 to 1, told by the game. While time runs the fighter's health simply follows it; in a freeze the fight changes it, and bill() is the difference
  sync(i, s = this.spin[i]) {
    const q = this.f.p[i];
    q.hp = Math.max(0.02, Math.min(1, s)) * q.o.max;
    q.took = q.o.max - q.hp;
  }
  bill(i) {
    return this.from[i] - this.left(i);
  }
  spend(i, n) {
    const q = this.f.p[i],
      m = q.o.max;
    n = Math.min(n * m, Math.max(0, q.hp - 0.02 * m));
    q.hp = Math.min(m, q.hp - n);
    q.took = m - q.hp;
    if (q.floor > 0) q.floor = Math.max(0, q.floor - n);
  }
  win(i, n) {
    if (this.f.p[i].st !== 'ko') this.spend(i, -n);
  }
  left(i) {
    return this.f.p[i].hp / this.f.p[i].o.max;
  }
  cost(i, k) {
    const b = this.bit[i];
    let c = COST[k] || 0;
    if (this.free[i] || !c) return 0;
    c *= b.cost || 1;
    {
      const q = this.f.p[i];
      if (q.G?.has('stage') && q.o.stage === 'high') c *= 0.8;
    }
    c *= this.f.p[i].o.make?.swing || 1;
    if (k === 'h') c *= b.heavy || 1;
    if (b.mix && (k === 'l' || k === 'h')) c *= this.last[i] === k ? 1.25 : 0.75;
    return c + (k === 'l' || k === 'h' ? b.burn || 0 : 0);
  }
  can(i, k) {
    return this.left(i) - this.cost(i, k) >= FUMES;
  }
  // returns true when there was nothing left to pay with
  pay(i, k) {
    if (this.miss?.[i]) {
      this.spend(i, this.miss[i]);
      this.miss[i] = 0;
    }
    const c = this.cost(i, k);
    if (c && !this.can(i, k)) {
      this.paid[i] = 0;
      return true;
    }
    this.spend(i, c);
    this.paid[i] = c;
    if (this.bit[i].miss && k === 'h') (this.miss ||= [0, 0])[i] = c * (this.bit[i].miss - 1);
    return false;
  }
  swing(i, k) {
    if (!k) return;
    const b = this.bit[i],
      dry = this.pay(i, k);
    let D = dry ? 0.5 : 1,
      K = D;
    if (b.wait) {
      D += b.wait * this.wait[i];
      K += 0.2 * this.wait[i];
    }
    if (b.mix && this.last[i] && this.last[i] !== k) {
      D *= b.mix;
      K *= 1.1;
    }
    if (this.free[i]) {
      if (this.truck) {
        D *= 1.7;
        K *= 1.8;
      }
    }
    if (this.rip[i]) {
      D *= b.riposte;
      K *= 1.4;
    }
    this.mul[i] = [D, K];
    this.wait[i] = 0;
    this.last[i] = k;
    this.idle = this.idle || [0, 0];
    this.idle[i] = 0;
  }
  dmg(i, n) {
    const b = this.bit[i];
    return (b.dmg || 1) * (b.drain || 1) * this.edge[i] * (kind(n) ? this.mul[i][0] * this.grown(i) : 1) * this.mood(i);
  }
  // what the parts add: some hit harder while the top is fast or once it is slow, some on the first blow, some on every one after; and some soak up the first they take
  mood(i) {
    const b = this.bit[i],
      o = this.bit[1 - i],
      x = this.left(i),
      n = this.blows[1 - i];
    return (
      (b.early && x > 0.6 ? 1 + b.early : 1) *
      (b.late && x < 0.5 ? 1 + b.late : 1) *
      (b.first && !n ? 1 + b.first : 1) *
      (b.chain && n ? 1 + b.chain * Math.min(5, n) : 1) *
      (o.soak && !n ? 1 - o.soak : 1) *
      (this.f.p[1 - i].G?.has('ratch') && n % 3 === 2 ? 0.5 : 1)
    );
  }
  // lights are for opening them up; it is the finisher and the heavy that move metal
  heft(i) {
    const q = this.f.p[i],
      k = kind(q.st);
    return k === 'h' ? 1.5 : k === 'l' ? (q.M[q.st]?.next ? 0.26 : 0.46) : 1;
  }
  grown(i) {
    const q = this.f.p[i];
    return q.st === 'h' && q.o.avatar !== 'kabuto' ? 1 + (q.chg || 0) / 34 : 1;
  }
  // a perfect dodge: a little spin back, and the next few swings are free
  flurry(i) {
    this.win(i, 0.02);
    this.free[i] = true;
    this.flow = this.flow || [0, 0];
    this.flow[i] = 75;
  }
  landed(i, n) {
    const k = kind(n);
    if (this.miss) this.miss[i] = 0;
    if (k && this.paid[i]) {
      this.win(i, Math.max(0, this.paid[i] - (this.bit[i].burn || 0)) * WON * (1 - (this.f.p[i].o.make?.tax || 0)));
      this.paid[i] = 0;
    }
    this.rip[i] = false;
    if (this.free[i]) this.truck = false;
  }
  dashed(i) {
    this.rail[i] = 6;
  }
  // the bill for a heavy that never landed
  settle() {
    for (let i = 0; i < 2; i++)
      if (this.miss?.[i]) {
        this.spend(i, this.miss[i]);
        this.miss[i] = 0;
      }
  }
  // time stops. by: who called it
  open() {
    this.slip = [0, 0];
    this.tried = [0, 0];
    this.broke = -1;
    this.miss = [0, 0];
    this.paid = [0, 0];
    this.lost = [0, 0];
    this.sync(0);
    this.sync(1);
    this.from = [this.left(0), this.left(1)];
    for (const i of [0, 1]) if (this.bit[i].sip) this.win(i, this.bit[i].sip);
    this.flow = [0, 0];
    this.force = [
      [0, 0],
      [0, 0],
    ];
    this.cost_ = [0, 0];
    this.blows = [0, 0];
    this.idle = [0, 0];
    this.free = [0, 1].map((i) => !!this.bit[i].rail && this.rail[i] > 0);
    this.truck = this.free.some(Boolean);
  }
  shut() {
    this.free = [false, false];
    this.rail = [0, 0];
  }
  // a blow goes into the metal of the one it hit, along the line it came from. v: its shove; d: share of a full spin it cost. Only a thief gets some of that (stealOf)
  store(i, v, d) {
    const j = 1 - i,
      b = this.bit[j],
      P = this.f.P;
    if (v > 0 && P) {
      const A = this.f.along,
        x = A ? A[0] : P[i][0] - P[j][0],
        y = A ? A[1] : P[i][1] - P[j][1],
        l = Math.hypot(x, y) || 1;
      const shove =
        v *
        (b.knock || 1) *
        this.edge[j] *
        this.mul[j][1] *
        this.grown(j) *
        this.heft(j) *
        (this.bit[i].held || 1) *
        (this.f.p[i].G?.has('roller') ? 0.75 : 1) *
        (this.f.p[j].G?.has('stage') && this.f.p[j].o.stage === 'low' && this.f.p[j].st === 'h' ? 1.2 : 1);
      this.add(i, x / l, y / l, shove);
      this.ease(j, shove);
      this.blows[i]++;
    }
    if (P) {
      this.lost[i] += d;
      if (d > 0) this.win(j, 0.22 * d * this.steal[j]);
    } else this.cost_[i] += d;
  }
  add(i, x, y, v) {
    const F = this.force[i];
    F[0] += x * v;
    F[1] += y * v;
  }
  // tug of war: a blow you land takes as much off the push waiting in your own top as it puts into theirs
  ease(i, v) {
    const F = this.force[i],
      l = Math.hypot(F[0], F[1]);
    if (!l) return;
    const k = Math.max(0, 1 - v / l);
    F[0] *= k;
    F[1] *= k;
  }
  // one frame. on: time is stopped
  tick(on) {
    const f = this.f;
    if (!on) {
      this.sync(0);
      this.sync(1);
    }
    for (let i = 0; i < 2; i++) {
      if (this.flow?.[i] > 0 && !f.q && f.stop <= 0 && --this.flow[i] === 0) this.free[i] = false;
      const q = f.p[i],
        b = this.bit[i],
        act = q.busy && !['hurt', 'blocked', 'stun', 'crush'].includes(q.st);
      if (this.rail[i] > 0) this.rail[i] -= 1 / 60;
      if (on && b.wait && !act && q.st !== 'hurt' && f.stop <= 0 && ++this.idle[i] % 38 === 0) this.wait[i] = Math.min(3, this.wait[i] + 1);
    }
  }
  // the launch that is waiting in top i: how hard, in metres a second, and which way
  launch(i, ko) {
    const F = Math.hypot(...this.force[i]);
    return ko ? 3.4 : F <= 0.02 ? 0 : Math.min(3.3, 0.35 + 1.34 * Math.pow(F, 0.82));
  }
  way(i) {
    const F = this.force[i];
    return Math.atan2(F[1], F[0]);
  }
  // how a rival moves: the brain says closer or further, this adds the footwork. want: the way it would like to send the other top
  steer(i, I, want, lvl, rnd = Math.random) {
    if (this.f.p[i].st === 'hold') {
      if (want != null) {
        I.ix = Math.cos(want);
        I.iy = Math.sin(want);
      }
      if (rnd() < 0.05) I.t = 1;
      return I;
    }
    if (this.f.p[i].st === 'held') return I;
    const P = this.f.P,
      x = P[1 - i][0] - P[i][0],
      y = P[1 - i][1] - P[i][1],
      l = Math.hypot(x, y) || 1,
      u = [x / l, y / l],
      to = Math.sign(I.mv || 0) * this.f.p[i].dir;
    let side = 0;
    {
      const D = dodge(this.f, i, lvl),
        q = this.f.p[i],
        S = (this.see ||= [{}, {}])[i],
        now = this.f.t >> 4;
      if (D && !['hurt', 'stun', 'ko', 'crush', 'blocked'].includes(q.st)) {
        if (S.on !== now) {
          S.on = now;
          S.go = rnd() < 0.15 + 0.65 * lvl;
        }
        if (S.go) {
          if (!q.busy) {
            I.l = I.h = I.s = 0;
            I.g = 0;
          }
          if (D[2] < 7 && this.can(i, 'd') && rnd() < 0.04 + 0.16 * lvl) I.d = 1;
          I.mv = I.mv || 1;
          I.ix = D[0];
          I.iy = D[1];
          return I;
        }
      }
    } // out of the way of what is coming, if they saw it in time
    if (want != null) {
      let w = want - Math.atan2(y, x);
      w -= Math.round(w / (Math.PI * 2)) * Math.PI * 2;
      if (Math.abs(w) > 0.3) side = -Math.sign(w) * (0.35 + 0.65 * lvl);
    }
    if (l < 13 && !I.g && !this.f.p[i].busy && side && rnd() < 0.012 + 0.03 * lvl && this.can(i, 'd')) {
      I.d = 1;
      I.l = I.h = 0;
      const f = l < 8 ? 0.75 : 0.3;
      I.ix = u[0] * f - u[1] * side;
      I.iy = u[1] * f + u[0] * side;
      return I;
    }
    // no twitching: the way it wants to go turns gradually
    const A = (this.feet_ ||= [
        [0, 0],
        [0, 0],
      ]),
      F = A[i];
    F[0] += (u[0] * to - u[1] * side * 0.8 - F[0]) * 0.1;
    F[1] += (u[1] * to + u[0] * side * 0.8 - F[1]) * 0.1;
    I.ix = F[0];
    I.iy = F[1];
    return I;
  }
}
// The nearest thing to a sure exit for a top standing here, as a world angle. Null in a closed ring.
export function exitFrom(ar, panels, at) {
  let best = null,
    s = -9;
  const add = (a, worth) => {
    const r = ar.polar(a, ar.R),
      x = Math.cos(a) * r - at[0],
      y = Math.sin(a) * r - at[1],
      v = worth - Math.hypot(x, y) * 6;
    if (v > s) {
      s = v;
      best = Math.atan2(y, x);
    }
  };
  if (ar.gap) ar.gap.forEach((g, i) => add(g[0] + g[1] / 2, (i ? 2 : 2.8) - (ar.shut?.[i] ? 1.6 : 0)));
  if (panels)
    panels.forEach((v, i) => {
      if (v <= 0.3) add(((i + 0.5) / panels.length) * Math.PI * 2, v <= 0 ? 2 : 1);
    });
  return best;
}
// Is a launch from here pointed at a way out? 'xtreme', 'over', or null. at: the top. a: the way it will go
export function linedUp(ar, panels, at, a) {
  const c = Math.cos(a),
    n = Math.sin(a),
    o = [0, 0, 0, 0];
  let r = 0;
  for (; r < 0.5; r += 0.004) {
    ar.rho(at[0] + c * r, at[1] + n * r, o);
    if (o[0] >= ar.R) break;
  }
  const p = Math.atan2(at[1] + n * r, at[0] + c * r),
    T = Math.PI * 2;
  if (ar.gap)
    for (let i = 0; i < ar.gap.length; i++) {
      let q = p - (ar.gap[i][0] + ar.gap[i][1] / 2);
      q -= Math.round(q / T) * T;
      if (Math.abs(q) < (ar.gap[i][1] / 2) * 0.8) return ar.shut?.[i] ? 'gate' : i ? 'over' : 'xtreme';
    }
  if (panels) {
    let k = p / T;
    k -= Math.floor(k);
    if (panels[Math.min(panels.length - 1, Math.floor(k * panels.length))] <= 0.3) return 'over';
  }
  return null;
}
