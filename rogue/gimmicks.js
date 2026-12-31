// Gyromancer's moving parts, run inside the physics. Each gimmick changes the actual top (its outline, tip, momentum or pieces);
// nothing here decides a battle by itself. The same class spots the hits that are big enough to call the avatars out.
import { pitOpen, lipAt, LIPS } from './stadiums.js';
import { omega, frame, slope, RATE, panelAt } from '../physics.js';
import { N } from '../parts.js';
import { PRICE, broke, coolOf, synergy } from './abilities.js';
import { TIPS } from '../parts.js';
import { kin, railOf, BIT_TYPE } from './xparts.js';
import { INSTINCT } from './instinct.js';
import { arenaStep } from './arenafx.js';
const X = 0,
  V = 3,
  L = 6,
  A = 19,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// scale the spin about the top's own axis
// Attack beats Stamina: an attack top's own slam, on any top and on one made to last, which it knocks about and grinds down far more
// A top at an angle. most: how far one may lean before it is helped up (radians, 12.8 degrees). settle: seconds for a leaning launch to come down to that.
// free: lean that costs nothing (3 degrees). burn: share of its spin a second, times the sine of the rest
export const LEAN = { most: 0.224, settle: 5, free: 0.052, burn: 0.09 };
// The first hit of the round, for the two launches made for it. until: how soon it has to come. lean: how squarely it has to be going at them
// Snipe is thrown at whoever sits in the middle. Flash comes in tilted, so its edge gets under them: a harder throw, for the launch that burns the most spin
export const OPENER = {
  snipe: { until: 2.5, push: 0.4, up: 0, cut: 0.07, lean: 0.45 },
  flash: { until: 4, push: 0.75, up: 0.12, cut: 0.13, lean: 0 },
};
export const SLAM = {
  other: { peak: 180, push: 0.28, cut: 0.015, cd: 3, lean: 0.35 },
  stamina: { peak: 110, push: 0.45, cut: 0.11, cd: 0.7, lean: 0 },
};
export function scaleSpin(b, k) {
  const s = b.s,
    La = s[L] * s[A] + s[L + 1] * s[A + 1] + s[L + 2] * s[A + 2],
    d = (k - 1) * La;
  for (let i = 0; i < 3; i++) s[L + i] += d * s[A + i];
  omega(b);
  b.spin = La * k * b.iIa;
}
// calm the wobble: keep the spin, shrink everything across the axis
export function calm(b, k) {
  const s = b.s,
    La = s[L] * s[A] + s[L + 1] * s[A + 1] + s[L + 2] * s[A + 2];
  for (let i = 0; i < 3; i++) {
    const ax = La * s[A + i];
    s[L + i] = ax + (s[L + i] - ax) * k;
  }
  omega(b);
}

// lean the whole top back toward upright by a share k of its tilt, momentum and all
export function upright(b, k) {
  const s = b.s,
    ax = s[A],
    ay = s[A + 1],
    h = Math.hypot(ax, ay);
  if (h < 1e-4) return;
  const an = k * Math.atan2(h, s[A + 2]),
    ux = ay / h,
    uy = -ax / h,
    c = Math.cos(an / 2),
    n = Math.sin(an / 2),
    qx = ux * n,
    qy = uy * n,
    [w, x, y, z] = [s[9], s[10], s[11], s[12]];
  s[9] = c * w - qx * x - qy * y;
  s[10] = c * x + qx * w + qy * z;
  s[11] = c * y - qx * z + qy * w;
  s[12] = c * z + qx * y - qy * x;
  const C = Math.cos(an),
    S = Math.sin(an),
    [lx, ly, lz] = [s[L], s[L + 1], s[L + 2]],
    d = (ux * lx + uy * ly) * (1 - C);
  s[L] = lx * C + uy * lz * S + ux * d;
  s[L + 1] = ly * C - ux * lz * S + uy * d;
  s[L + 2] = lz * C + (ux * ly - uy * lx) * S;
  frame(s);
  omega(b);
}

// How much longer the tops spin in the arena before the avatars may come out, in seconds: before the first clash, and between later ones.
// keep: the share of the spin lost in that extra time that is handed back, so the longer show does not cost the battle its later clashes.
// A top knocked out with over half its spin left hangs past the edge for a moment, and one well-timed ability brings it back.
// len: seconds of the tops' own time; band: when the press counts, as a share of it; tax: the share of its spin the way back costs
export const BRINK = { len: 0.4, band: [0.42, 0.74], need: 0.5, tax: 0.1, back: 0.36 };
const SPIN = { first: 4.8, next: 1.4, keep: 0.7 };
// moves that keep you from losing spin to hits while they run
const SAFE = new Set(['jump', 'tilt', 'magnet', 'anchor']);
// what the first hit after these is worth: d, the share of their spin it takes; v, how hard it sends them; after, how long past the move's own time it still counts
const PAY = {
  tilt: { d: 0.09, v: 0.9, after: 0 },
  magnet: { d: 0.09, v: 0.7, after: 0.2 },
  anchor: { d: 0.07, v: 0.9, after: 0 },
  ghost: { d: 0.1, v: 0.8, after: 2.5 },
};
// newtons on an ordinary ratchet that knock one of its three pins loose
const KNOCK = 150;
export class Gimmicks {
  constructor(sim, cfg) {
    this.sim = sim;
    this.cfg = cfg;
    this.ei = 0;
    this.lastHit = -99;
    this.lastClash = -1;
    this.clashes = 0;
    this.brink = null;
    this.saved = [0, 0];
    if (cfg.live) sim.loosen = 0.55;
    this.live = !!cfg.live;
    this.met = 0;
    this.free = 0;
    this.kick = [-9, -9];
    this.max = cfg.maxClashes ?? 6;
    this.held = null;
    this.contact = -99;
    if (this.live && sim.arena.gap && sim.arena.wall) sim.lip = (k) => lipAt(k, sim.t, sim.arena.cfg.seq);
    this.bumped = -9;
    if (sim.arena.cfg.fade) {
      sim.panels = new Float32Array(sim.arena.cfg.fade).fill(1);
      this.pt = 0;
    }
    this.fx = [];
    this.ab = cfg.specs.map((_, i) => (cfg.abilities?.[i] || []).map((id) => ({ id, at: 0 })));
    this.ready = [0, 0];
    this.think = 2.5;
    this.g = cfg.specs.map((s) => ({ has: new Set(s.gm || []), charge: 0, hits: 0, bit: TIPS[s.tip] || {}, rail: railOf(s.tip) }));
    this.pre = cfg.specs.map(() => null);
    this.own = cfg.specs.map((s) => ({ type: BIT_TYPE[s.tip] || 'balance', at: 0 }));
    const old = sim.burst.bind(sim);
    sim.burst = (b, how = 'Burst') => {
      const q = this.g[b.id];
      if (how === 'Burst' && this.early()) {
        b.clicks = 2;
        b.lockPhi = 2 / 3;
        b.slip = 0;
        return;
      }
      if (how === 'Burst' && q?.has.has('split') && !q.split) this.split(b, old);
      else old(b, how);
    };
    // no battle ends before the avatars have met once: a top that would drop early is caught and set back on its tip
    const smash = sim.shatter.bind(sim);
    sim.shatter = (b, ...a) => {
      if (this.live && this.early()) return;
      smash(b, ...a);
    }; // nor does the first knock break glass
    const kill = sim.kill.bind(sim);
    this.drop = kill;
    sim.kill = (b, how) => {
      if (this.brink?.i === b.id || (b.id < 2 && b.ghost)) return;
      if (this.hangs(b, how)) return;
      if (how === 'Spin out' && this.early() && b.active) {
        b.downT = 0;
        upright(b, 0.9);
        calm(b, 0.3);
        const k = Math.abs(b.spin) / b.spin0;
        if (k < 0.45) {
          if (Math.abs(b.spin) < 1) return kill(b, how);
          scaleSpin(b, 0.45 / k);
        }
        b.s[V + 2] = 0.25;
        return;
      }
      kill(b, how);
    };
  }
  early() {
    return this.live ? this.sim.t < LIPS.first : this.max > 0 && this.clashes === 0 && this.sim.t < 9 + SPIN.first;
  }
  // what a top does by itself (instinct.js): is it this kind, and has it had time to gather itself? Asking uses it up
  own_(i, type, cd = INSTINCT[type].cd) {
    const q = this.own[i],
      s = this.sim;
    if (!q || q.type !== type || s.t < q.at || this.g[i].split) return false;
    q.at = s.t + cd;
    this.say(s.bodies[i], 'own', { id: type });
    return true;
  }
  // seconds since the last clash, less the extra arena time: a clash is not on the cards while this is low
  say(b, k, extra) {
    this.sim.events.push({ type: 'gim', k, t: this.sim.t, a: b.id, p: [b.s[X], b.s[X + 1], b.s[X + 2]], ...extra });
  }
  chunkEnd() {
    this.ei = 0;
  }
  // knocked out, but not beaten: is there spin and an ability left to come back with?
  hangs(b, how) {
    const s = this.sim,
      i = b.id;
    if (
      !this.live ||
      i > 1 ||
      !b.alive ||
      !b.active ||
      this.saved[i] ||
      s.over ||
      this.g[i].split ||
      (how !== 'Ring out' && how !== 'Fly out')
    )
      return false;
    const o = s.bodies[1 - i];
    if (!o.alive || !o.active || Math.abs(b.spin) < BRINK.need * b.spin0) return false;
    const a = this.ab[i].find((q) => s.t >= q.at);
    if (!a || (i && !this.cfg.versus && s.rand() > 0.1 + 0.32 * (this.cfg.ai || 0))) return false;
    b.ghost = true;
    b.downT = 0;
    this.brink = { i, id: a.id, how, t0: s.t, z: Math.max(0.035, b.s[X + 2]) };
    this.say(b, 'brink', { id: a.id });
    return true;
  }
  rescue(i) {
    const s = this.sim,
      B = this.brink,
      b = s.bodies[i];
    if (!B || B.i !== i || B.go || s.over) return false;
    const a = this.ab[i].find((q) => q.id === B.id);
    a.at = s.t + coolOf(a.id, this.cfg.specs[i].tip) * 1.5;
    this.ready[i] = s.t + 0.7;
    this.saved[i] = 1;
    const o = s.bodies[1 - i],
      r = Math.hypot(b.s[X], b.s[X + 1]) + 1e-6,
      w = s.arena.R * 0.3;
    let x = (b.s[X] / r) * w,
      y = (b.s[X + 1] / r) * w;
    if (Math.hypot(o.s[X] - x, o.s[X + 1] - y) < 0.06) {
      x = (-b.s[X + 1] / r) * w;
      y = (b.s[X] / r) * w;
    }
    B.go = [b.s[X], b.s[X + 1], b.s[X + 2], x, y];
    B.t1 = s.t;
    scaleSpin(b, 1 - BRINK.tax);
    calm(b, 0.1);
    upright(b, 1);
    this.say(b, 'saved', { id: B.id });
    return true;
  }
  // hanging there, then thrown back in over the wall
  hang(s) {
    const B = this.brink,
      b = s.bodies[B.i],
      q = b.s;
    if (s.over || !b.alive || !b.active) {
      b.ghost = false;
      this.brink = null;
      return;
    }
    if (!B.go) {
      if (B.i && !this.cfg.versus && s.t - B.t0 > BRINK.len * 0.6) {
        this.rescue(1);
        return;
      }
      if (s.t - B.t0 > BRINK.len) {
        b.ghost = false;
        this.brink = null;
        this.drop(b, B.how);
        return;
      }
      const k = Math.max(0, 1 - (40 / RATE) * 32);
      q[V] *= 0.9;
      q[V + 1] *= 0.9;
      q[V + 2] = (B.z + 0.012 - q[X + 2]) * 9;
      return;
    }
    const u = clamp((s.t - B.t1) / BRINK.back, 0, 1),
      [x, y, z, X1, Y1] = B.go,
      T = BRINK.back * (1 - u);
    s.arena.floor(X1, Y1, (B.f ||= [0, 0, 0, 0]));
    const z1 = B.f[0] + b.def.zc + 0.004,
      n = Math.min(1, u + 32 / RATE / BRINK.back),
      at = (v) => z + (z1 - z) * v + 0.3 * v * (1 - v),
      dt = 32 / RATE;
    if (T <= 32 / RATE) {
      b.ghost = false;
      this.brink = null;
      q[V] = q[V + 1] = 0;
      q[V + 2] = -0.3;
      this.free = s.t + 0.5;
      this.met = s.t + 0.3;
      this.say(b, 'slam');
      const o = s.bodies[1 - B.i],
        dx = o.s[X] - q[X],
        dy = o.s[X + 1] - q[X + 1],
        l = Math.hypot(dx, dy) + 1e-6;
      if (l < 0.1 && o.active) {
        o.s[V] += (dx / l) * 0.8;
        o.s[V + 1] += (dy / l) * 0.8;
      }
      return;
    }
    q[V] = (x + (X1 - x) * n - q[X]) / dt;
    q[V + 1] = (y + (Y1 - y) * n - q[X + 1]) / dt;
    q[V + 2] = (at(n) - q[X + 2]) / dt;
    upright(b, 0.4);
    calm(b, 0.7);
  }
  // fire an ability now. Returns false if it cannot be used.
  use(i, id) {
    if (this.brink) return this.rescue(i);
    const s = this.sim,
      b = s.bodies[i],
      o = s.bodies[i ? 0 : 1],
      a = this.ab[i]?.find((q) => q.id === id);
    if (!a || s.t < a.at || s.over || s.t < 0.5 || s.t < this.ready[i] || !b.alive || !b.active || this.g[i].split) return false;
    if (broke(id, Math.abs(b.spin) / b.spin0)) return false;
    if (PRICE[id]) {
      const k = Math.abs(b.spin) / b.spin0;
      scaleSpin(b, (k - PRICE[id]) / k);
      this.g[i].was = 0; // the live fight gives half of what a top loses back to it, but not this
    }
    a.at = s.t + coolOf(id, this.cfg.specs[i].tip);
    this.ready[i] = s.t + 0.7;
    const tip = kin(this.cfg.specs[i].tip),
      syn = !!synergy(id, tip),
      // aimed at where the rival will be, not where it was
      lead = id === 'jump' ? 0.13 : id === 'tilt' ? 0.08 : 0,
      dx = o.s[X] + o.s[V] * lead - b.s[X],
      dy = o.s[X + 1] + o.s[V + 1] * lead - b.s[X + 1],
      l = Math.hypot(dx, dy) + 1e-6,
      F = { id, i, syn, t0: s.t, until: s.t };
    if (id === 'jump') {
      const t = 0.13,
        v = Math.min(1.3, (l / t) * 0.85);
      b.s[V] = (dx / l) * v;
      b.s[V + 1] = (dy / l) * v;
      b.s[V + 2] = 0.62;
      F.until = s.t + 1;
    }
    if (id === 'tilt') {
      const v = syn && tip === 'flat' ? 1.75 : 1.2;
      b.s[V] = (dx / l) * v;
      b.s[V + 1] = (dy / l) * v;
      upright(b, -0.6);
      F.until = s.t + 1.2;
    }
    if (id === 'slime') {
      // thrown at the rival: it lands under them
      F.x = o.s[X] + o.s[V] * 0.1;
      F.y = o.s[X + 1] + o.s[V + 1] * 0.1;
      F.r = syn ? 0.07 : 0.05;
      F.until = s.t + (syn ? 9 : 6);
    }
    if (id === 'anchor') {
      F.until = s.t + 2.5;
      if (syn) {
        const k = Math.abs(b.spin) / b.spin0;
        if (k > 0.05) scaleSpin(b, Math.min(1.25, (k + 0.07) / k));
      }
    }
    if (id === 'antigrav') {
      F.until = s.t + (syn ? 4 : 3);
      b.s[V + 2] = 0.22;
      F.spin = Math.abs(b.spin) * (syn ? 1.06 : 1);
    }
    if (id === 'ghost') {
      F.until = s.t + (syn ? 2.4 : 1.6);
      b.veil = true;
    }
    if (id === 'magnet') F.until = s.t + 1.8;
    if (id === 'boost') {
      const k = Math.abs(b.spin) / b.spin0;
      if (k > 0.02) scaleSpin(b, Math.min(1.05, k + (syn ? 0.2 : 0.12)) / k);
    }
    this.fx.push(F);
    this.say(b, 'ab', { id, syn, r: F.r, at: [F.x, F.y], dur: F.until - s.t });
    return true;
  }
  // ---- the live fight: fighters ride the tops, so every blow lands on the metal ----
  // One hit. v: the shove, in metres a second away from the one who threw it. d: share of a full spirit bar it cost, paid in spin; the hitter winds a little back.
  shove(m) {
    // a top in two pieces: the blow lands on the core, since that is what the fighter is standing on
    const s = this.sim,
      two = (i) => (this.g[i].split ? this.g[i].core : s.bodies[i]),
      b = two(m.i),
      o = two(m.i ? 0 : 1);
    if (s.over || !s.bodies[m.i].alive || !b.active || b.ghost) return false;
    if (this.g[m.i].split) m = { ...m, pin: 0, burst: 0 };
    // a defence top digs in when the fighter on the other one lands something big
    if (m.v > 0 && !m.own && (m.abs ? m.v > 1.2 : (m.big || 0) > 1) && this.own_(m.i, 'defense')) m = { ...m, v: m.v * 0.75 };
    if (m.pin) this.pin(b, m.pin);
    if (m.burst && !this.early()) {
      b.clicks = 3;
      b.lockPhi = 1;
      s.burst(b);
      return true;
    }
    const dx = b.s[X] - o.s[X],
      dy = b.s[X + 1] - o.s[X + 1],
      l = Math.hypot(dx, dy) + 1e-6,
      nx = m.dir ? m.dir[0] : dx / l,
      ny = m.dir ? m.dir[1] : dy / l;
    // what stasis stored: the top forgets how it was moving and goes the way it was sent
    if (m.abs && m.v) {
      const held = this.fx.some((F) => F.id === 'anchor' && F.i === m.i && s.t < F.until) ? 0.3 : 1,
        v =
          m.v *
          held *
          clamp(Math.sqrt(0.05 / b.def.m), 0.82, 1.2) *
          (m.i ? 1 : 1 - 0.3 * (this.cfg.grace || 0)); /* the first few rivals of a run do not throw you quite as far */
      b.s[V] = b.s[V] * 0.15 + nx * v;
      b.s[V + 1] = b.s[V + 1] * 0.15 + ny * v;
      if (v > 1.1) b.s[V + 2] += Math.min(0.46, 0.16 * v);
      if (v > 1.6) {
        const La = b.s[L] * b.s[A] + b.s[L + 1] * b.s[A + 1] + b.s[L + 2] * b.s[A + 2],
          w = 0.03 * v;
        b.s[L] += La * w * -ny;
        b.s[L + 1] += La * w * nx;
        omega(b);
      }
      this.free = Math.max(this.free, s.t + 0.25 + 0.14 * v);
      (this.sent ||= [-9, -9])[m.i] = s.t + 0.3 + 0.3 * v;
      this.met = Math.max(this.met, s.t + 0.25);
    } else if (m.v) {
      const big = m.big || 0,
        G = this.cfg.punch ?? 1,
        held = this.fx.some((F) => F.id === 'anchor' && F.i === m.i && s.t < F.until) ? 0.25 : 1,
        k = Math.sqrt(0.04 / b.def.m),
        v = clamp(m.v * [1.8, 2.9, 3.9, 4.6][big] * G * clamp(k, 0.8, 1.25) * held, -3.4, 3.4),
        was = b.s[V] * nx + b.s[V + 1] * ny,
        add = v > 0 ? Math.max(0, v - Math.max(0, was)) : v;
      b.s[V] += nx * add;
      b.s[V + 1] += ny * add;
      if (big > 1 && held === 1 && v > 0) {
        b.s[V + 2] += Math.min(0.42, 0.19 * v);
        const La = b.s[L] * b.s[A] + b.s[L + 1] * b.s[A + 1] + b.s[L + 2] * b.s[A + 2],
          w = 0.035 * Math.min(2.5, v);
        b.s[L] += La * w * -ny;
        b.s[L + 1] += La * w * nx;
        omega(b);
      }
      this.free = Math.max(this.free, s.t + 0.07 + 0.12 * Math.min(3, Math.abs(v)));
      this.flung = { i: m.i, t: s.t, v: Math.abs(v) };
      this.kick[m.i] = s.t;
    }
    if (m.c) {
      const k = Math.abs(b.spin) / b.spin0;
      if (k > 0.02) scaleSpin(b, clamp(k - m.c, Math.min(k, 0.1), Math.max(k, 1.05)) / k);
    } // what its own swings cost it, or won back
    if (m.d > 0) {
      scaleSpin(b, clamp(1 - 0.55 * m.d, 0.7, 1));
      if (!m.own && o.alive && o.active) {
        const w = Math.abs(o.spin) || 1,
          cap = o.spin0 * 1.05;
        scaleSpin(o, Math.max(1, Math.min(1 + 0.16 * m.d * (m.steal ?? 1), cap / w)));
      }
    }
    // the Sleeper only wakes once somebody has really hurt it
    if (this.cfg.twist === 'sleeper' && m.i === 1 && !this.woke && (this.hurt = (this.hurt || 0) + (m.d || 0) + (m.hurt || 0)) > 0.35) {
      this.woke = true;
      const w = Math.abs(b.spin);
      if (w > 1) scaleSpin(b, Math.min(1.2, Math.max(1.12, (b.spin0 * 1.02) / w)));
      upright(b, 0.8);
      calm(b, 0.8);
      this.say(b, 'wake');
    }
    if (m.big === 3) {
      scaleSpin(b, 0.86);
      if (b.clicks < 2) this.pin(b, 1);
    }
    for (const q of this.g) q.was = 0;
    return true;
  }
  // the three pins that hold a top together: n more slip, or one clicks home. A blow can loosen the last one but never take it: that is what the Burst Strike is for
  pin(b, n, why) {
    const s = this.sim,
      was = b.clicks;
    b.clicks = clamp(b.clicks + n, 0, Math.max(2, b.clicks));
    b.lockPhi = b.clicks / 3;
    b.slip = 0;
    if (b.clicks > was) s.events.push({ type: 'click', t: s.t, a: b.id, n: b.clicks, why });
    else if (b.clicks < was) this.say(b, 'relock', { n: b.clicks });
  }
  // a solid knock on the ratchet itself, under the blade, works the lock loose: how hard it has to be goes by how well that ratchet holds. With two pins gone, the third takes the top apart
  knocked(b, peak, s) {
    if (!s.burstsOn || s.t < 1.5 || s.t - (b.ratT ?? -9) < 0.6 || peak < KNOCK * (b.def.lock / 0.06)) return;
    b.ratT = s.t;
    if (b.clicks < 2) this.pin(b, 1, 'ratchet');
    else s.burst(b);
  }
  effects(s, dt) {
    // the Magnet Man's top never stops pulling
    if (this.cfg.twist === 'magnet' && !s.over) {
      const [a, b] = s.bodies,
        dx = b.s[X] - a.s[X],
        dy = b.s[X + 1] - a.s[X + 1],
        l = Math.hypot(dx, dy) + 1e-6;
      if (a.active && b.active && a.alive && b.alive && l > 0.05)
        for (const [q, g] of [
          [a, 1],
          [b, -1],
        ]) {
          q.s[V] += ((g * dx) / l) * 0.9 * dt;
          q.s[V + 1] += ((g * dy) / l) * 0.9 * dt;
        }
    }
    for (let i = 0; i < 2; i++) {
      const b = s.bodies[i],
        o = s.bodies[1 - i];
      if (
        b.veil &&
        !this.fx.some((F) => F.id === 'ghost' && F.i === i && s.t < F.until) &&
        Math.hypot(o.s[X] - b.s[X], o.s[X + 1] - b.s[X + 1]) > b.Rm + o.Rm + 0.001
      ) {
        b.veil = false;
        this.say(b, 'solid');
      }
    }
    // a stamina top sees a rush coming and slips to the side of it, whichever side has more floor. It runs from the hit; it never goes looking for one
    for (let i = 0; i < 2; i++) {
      if (this.own[i].type !== 'stamina' || s.t < Math.max(1, this.own[i].at) || s.over) continue;
      const b = s.bodies[i],
        o = s.bodies[1 - i];
      if (!b.alive || !b.active || !o.alive || !o.active || b.ghost || o.veil || this.sent?.[i] > s.t || b.s[X + 2] > 0.05) continue;
      const dx = b.s[X] - o.s[X],
        dy = b.s[X + 1] - o.s[X + 1],
        l = Math.hypot(dx, dy) + 1e-6,
        nx = dx / l,
        ny = dy / l,
        rush = o.s[V] * nx + o.s[V + 1] * ny,
        shut = rush - (b.s[V] * nx + b.s[V + 1] * ny);
      if (
        l > 0.14 ||
        l < b.Rm + o.Rm + 0.004 ||
        rush < 0.3 ||
        shut < 0.35 ||
        (!this.own[1 - i]?.type !== 'attack' && this.own_(i, 'stamina'))
      )
        continue;
      const side = b.s[X] * -ny + b.s[X + 1] * nx > 0 ? -1 : 1,
        v = Math.min(0.75, 0.35 + 0.4 * shut);
      b.s[V] += -ny * side * v;
      b.s[V + 1] += nx * side * v;
    }
    for (const F of this.fx) {
      const b = s.bodies[F.i],
        o = s.bodies[F.i ? 0 : 1],
        age = s.t - F.t0;
      if (s.t > F.until || !o.alive) continue;
      const live = b.alive && b.active,
        dx = o.s[X] - b.s[X],
        dy = o.s[X + 1] - b.s[X + 1],
        l = Math.hypot(dx, dy) + 1e-6;
      if (F.id === 'slime') {
        if (o.active && Math.hypot(o.s[X] - F.x, o.s[X + 1] - F.y) < F.r && o.s[X + 2] < 0.04) {
          // sticky: slow to leave, and it grinds the tip the whole time
          const k = Math.max(0, 1 - 7 * dt);
          o.s[V] = o.s[V] * k + (F.x - o.s[X]) * 6 * dt;
          o.s[V + 1] = o.s[V + 1] * k + (F.y - o.s[X + 1]) * 6 * dt;
          scaleSpin(o, 1 - 0.08 * dt);
        }
        continue;
      }
      if (!live) continue;
      if (F.id === 'jump' && age > 0.1 && !F.done && b.s[V + 2] <= 0 && b.s[X + 2] < 0.03) {
        F.done = true;
        if (o.active && l < 0.075) {
          const J = F.syn ? 1.5 : 0.8;
          o.s[V] += (dx / l) * J;
          o.s[V + 1] += (dy / l) * J;
          o.s[V + 2] += 0.15;
          scaleSpin(o, F.syn ? 0.86 : 0.93);
        }
        this.say(b, 'slam');
      }
      if (F.id === 'anchor') {
        const k = Math.max(0, 1 - 7 * dt);
        b.s[V] *= k;
        b.s[V + 1] *= k;
        upright(b, Math.min(0.5, 8 * dt));
        calm(b, 0.9);
        b.slip = 0;
      }
      if (F.id === 'antigrav') {
        if (b.s[V + 2] < 0.12) b.s[V + 2] += 9.81 * (b.s[X + 2] < 0.035 ? 1.6 : 0.92) * dt;
        upright(b, Math.min(0.5, 10 * dt));
        const w = Math.abs(b.spin);
        if (w > 1 && w < F.spin) scaleSpin(b, F.spin / w);
      }
      if (F.id === 'magnet' && o.active && l > 0.045) {
        for (const [q, g] of [
          [b, 1],
          [o, -1],
        ]) {
          // it is they who come to you: your own top digs in and waits
          const k = g > 0 ? 0.25 : 4.4;
          q.s[V] += ((g * dx) / l) * k * dt;
          q.s[V + 1] += ((g * dy) / l) * k * dt;
        }
        b.s[V] *= Math.max(0, 1 - 3 * dt);
        b.s[V + 1] *= Math.max(0, 1 - 3 * dt);
        if (F.syn) scaleSpin(o, 1 - 0.035 * dt);
      }
    }
  }
  // the rival uses its own, more eagerly the better it is
  rival(s) {
    if (this.cfg.versus || this.brink || s.t < this.think) return;
    this.think = s.t + 0.5;
    // it keeps some spin back rather than firing itself to a stop
    const L = this.ab[1].filter((a) => s.t >= a.at && Math.abs(s.bodies[1].spin) / s.bodies[1].spin0 > PRICE[a.id] * 2.5);
    if (!L.length) return;
    const [a, b] = s.bodies,
      d = Math.hypot(a.s[X] - b.s[X], a.s[X + 1] - b.s[X + 1]),
      k = Math.abs(b.spin) / b.spin0;
    const want = L.find((q) =>
      q.id === 'boost'
        ? k < 0.6
        : q.id === 'anchor' || q.id === 'antigrav'
          ? b.s[A + 2] < 0.95 || k < 0.45
          : q.id === 'ghost'
            ? d < 0.11 && Math.hypot(a.s[V], a.s[V + 1]) > 0.8
            : q.id === 'jump' || q.id === 'tilt'
              ? d > 0.05 && d < (s.t - (this.met || 0) > 2.5 ? 0.4 : 0.14)
              : d < 0.12,
    );
    if (want && this.use(1, want.id)) this.think = s.t + 6 - 3 * (this.cfg.ai || 0);
  }
  after(s) {
    if (s.hitF > 0) this.contact = s.n;
    if ((s.n & 7) === 0 && s.n - this.contact > 12)
      for (let i = 0; i < s.tops; i++) {
        const b = s.bodies[i],
          q = b.s;
        this.pre[i] = [b.spin, q[V], q[V + 1], q[V + 2]];
      }
    if ((s.n & 31) === 0) {
      this.slow(s, 32 / RATE);
      if (this.brink) this.hang(s);
      this.effects(s, 32 / RATE);
      arenaStep(this, s, 32 / RATE);
      this.rival(s);
    }
    for (; this.ei < s.events.length; this.ei++) {
      const e = s.events[this.ei];
      if (e.type === 'hit') this.hit(s, e);
      else if (e.type === 'wall' && e.a < s.tops) {
        if (s.panels) this.wear(s, e);
        if (s.lip) this.bump(s, e);
      }
    }
  }
  // a knock on the fading wall: the panel it lands on thins out, a hard one shatters it
  // a raised lip throws tops straight back in
  bump(s, e) {
    const b = s.bodies[e.a],
      T = Math.PI * 2,
      x = b.s[X],
      y = b.s[X + 1],
      r = Math.hypot(x, y) + 1e-6,
      a = Math.atan2(y, x),
      n = s.arena.gap.findIndex((g) => {
        let q = a - g[0];
        q -= Math.floor(q / T) * T;
        return q < g[1];
      });
    if (n < 0 || s.lip(n) < 0.4 || !b.alive || !b.active || s.t - this.bumped < 0.12) return;
    this.bumped = s.t;
    const ux = x / r,
      uy = y / r,
      add = Math.max(0, 0.8 + b.s[V] * ux + b.s[V + 1] * uy);
    b.s[V] -= ux * add;
    b.s[V + 1] -= uy * add;
    this.say(b, 'bump', { n });
  }
  wear(s, e) {
    const n = s.panels.length,
      k = panelAt(e.p[0], e.p[1], n);
    {
      const b = s.bodies[e.a],
        x = b.s[X],
        y = b.s[X + 1],
        r = Math.hypot(x, y) + 1e-6,
        ux = x / r,
        uy = y / r,
        vr = b.s[V] * ux + b.s[V + 1] * uy,
        vt = -b.s[V] * uy + b.s[V + 1] * ux,
        j = this.g[e.a];
      if (s.panels[k] > 0 && s.t - (j.wallAt ?? -9) > 0.3 && s.t - (j.knock ?? -9) > 0.5) {
        j.wallAt = s.t;
        const t2 = clamp(vt, -0.8, 0.8),
          r2 = Math.min(vr, -0.55 - 0.2 * Math.abs(vt));
        b.s[V] = ux * r2 - uy * t2;
        b.s[V + 1] = uy * r2 + ux * t2;
      }
    } // the wall throws a top back in; it is not something to roll along if (e.peak < 25 || s.panels[k] <= 0 || s.t - (this.wornAt?.[k] ?? -9) < .12) return; (this.wornAt ||= {})[k] = s.t; const sent = s.t - (this.g[e.a]?.knock ?? -9) < .9; s.panels[k] = Math.max(sent ? 0 : .2, Math.min(s.panels[k], s.panels[k] - (sent ? clamp(e.peak / 300, .22, .8) : .1))); if (s.panels[k] < .08) s.panels[k] = 0;   // a top that merely ran into the wall marks it, but only one that was knocked there can break it
    s.events.push({ type: 'panel', t: s.t, a: e.a, n: k, left: s.panels[k], p: e.p });
  }
  slow(s, dt) {
    if (s.t > 24) s.airK = 1 + (s.t - 24) * 0.4; // overtime: the air thickens so nobody waits it out
    if (this.live)
      for (let i = 0; i < s.tops; i++) {
        const b = s.bodies[i],
          q = this.g[i],
          now = Math.abs(b.spin);
        if (q.was > now && now > 1 && b.active && b.alive && !q.split && !s.over && !(b.pit > 0))
          scaleSpin(
            b,
            1 + (((this.cfg.keep ?? 0.5) + (q.has.has('stage') && this.cfg.specs[i].mods?.lift > 0 ? 0.14 : 0)) * (q.was - now)) / now,
          );
        q.was = Math.abs(b.spin);
      }
    for (let i = 0; i < s.tops; i++) {
      const b = s.bodies[i],
        q = this.g[i];
      if (b.ghost) continue;
      const k = b.spin0 ? Math.abs(b.spin) / b.spin0 : 0;
      if (q.split) {
        const c = q.core;
        if (c.active) {
          b.s.set(c.s);
          b.spin = c.spin;
        }
        continue;
      }
      if (!b.active || !b.alive) continue;
      // while there is real spin left the avatar keeps its top on its feet and inside the ring for the opening exchange; after that, physics wins
      // down in a pocket nothing helps it: how it stands and whether it gets out is the blade, the ratchet and the bit
      // how it was let go is how it stays: a leaning launch is given time to right itself, and only past that is it helped
      q.lean0 ??= Math.acos(clamp(b.s[A + 2], -1, 1));
      const most = LEAN.most + Math.max(0, q.lean0 + 0.05 - LEAN.most) * Math.exp(-s.t / LEAN.settle);
      // and a top at an angle rides the side of its bit and wobbles round, which all comes out of its spin
      // level with the floor it is on is as good as upright: that is what a bank is for
      s.arena.floor(b.s[X], b.s[X + 1], (this.fl ||= [0, 0, 0, 0]));
      const g = this.fl,
        flat = (b.s[A + 2] - g[1] * b.s[A] - g[2] * b.s[A + 1]) / Math.sqrt(1 + g[1] * g[1] + g[2] * g[2]);
      const over = Math.acos(clamp(Math.max(flat, b.s[A + 2]), -1, 1)) - LEAN.free;
      if (over > 0 && k > 0.02 && !(b.pit > 0)) scaleSpin(b, 1 - LEAN.burn * Math.sin(over) * dt);
      if (k > 0.24 && b.s[A + 2] < Math.cos(most) && !(b.pit > 0))
        upright(b, Math.min(0.5, dt * (s.t < 6 ? 14 : 8) * Math.min(1, k * 1.6)));
      if (this.live ? s.t < 1.6 : s.t < 3 || this.early()) {
        const x = b.s[X],
          y = b.s[X + 1],
          r = Math.hypot(x, y),
          R = s.arena.polar(Math.atan2(y, x), s.arena.R) - b.def.Rm * 1.05,
          o = (x * b.s[V] + y * b.s[V + 1]) / (r + 1e-6);
        if (r > R && o > 0) for (let i = 0; i < 2; i++) b.s[V + i] -= (1.5 * o * b.s[X + i]) / r;
        if (r > R * 0.75 && b.s[V + 2] > 0.35) b.s[V + 2] = 0.35; /* nor over the wall */
      }
      // the rail: a fast top that catches the teeth is carried round by its own spin, the way a gear runs along a rack. Where the rail kicks in it is thrown across the ring,
      // wherever that happens to point. It picks nobody out: meeting the other one is up to the launch, the abilities and luck
      const RL = s.arena.rail;
      if (RL && !s.railOff && s.t > 0.5 && k > 0.22 && b.onRail > 0.5 && b.s[X + 2] < 0.06 && !(this.sent?.[i] > s.t)) {
        const o = (RL.o_ ||= [0, 0, 0, 0]),
          T2 = Math.PI * 2;
        (RL.rho || s.arena.rho)(b.s[X], b.s[X + 1], o);
        const ex = o[1] / o[3],
          ey = o[2] / o[3],
          dir = b.spin > 0 ? -1 : 1,
          tx = -ey * dir,
          ty = ex * dir,
          vt = b.s[V] * tx + b.s[V + 1] * ty,
          a = Math.atan2(b.s[X + 1], b.s[X]),
          bare = RL.smooth?.some((g) => {
            let q_ = a - g[0];
            q_ -= Math.floor(q_ / T2) * T2;
            return q_ < g[1];
          });
        if (bare) {
          const f = Math.max(0, 1 - 2.4 * dt);
          b.s[V] *= f;
          b.s[V + 1] *= f;
        } else {
          const top = (0.75 + 0.75 * k) * q.rail.v;
          if (vt < top) {
            const dv = Math.min(top - vt, 11 * dt);
            b.s[V] += tx * dv;
            b.s[V + 1] += ty * dv;
          }
          const kick = RL.kicks?.some(([c, n, w]) => {
            let u = a - c;
            u -= Math.round(u / T2) * T2;
            return Math.abs(u) < n + w;
          });
          if (kick && vt > 0.5 && s.t - (q.dashAt ?? -9) > 0.5) {
            const v = Math.max(vt, 0.8) * (0.62 + 0.3 * k) * Math.sqrt(q.rail.v);
            b.s[V] = b.s[V] - tx * vt * 0.55 - ex * v;
            b.s[V + 1] = b.s[V + 1] - ty * vt * 0.55 - ey * v;
            q.dashAt = s.t;
            if (s.arena.cfg.hop || q.bit.rise) b.s[V + 2] = Math.max(s.arena.cfg.hop || 0, q.bit.rise || 0);
            this.say(b, 'dash');
            if (b.clicks && this.live) this.pin(b, -1);
          } else if (!RL.kicks && vt > 0.95 * top && s.t - (q.dashAt ?? -9) > (s.arena.cfg.dashGap ?? 3.2) * q.rail.gap) {
            q.dashAt = s.t;
            b.s[V] -= ex * 0.5;
            b.s[V + 1] -= ey * 0.5;
            this.say(b, 'dash');
          }
        }
      }
      // a slanted tip hops as it goes round, and comes down wherever it likes
      if (q.bit.hop && k > 0.3 && s.t > 1 && s.t - (q.hopAt ?? 0) > 0.62 && b.s[X + 2] < 0.04 && !s.over) {
        const w = s.rand() * Math.PI * 2;
        q.hopAt = s.t;
        b.s[V + 2] = 0.2;
        b.s[V] += Math.cos(w) * 0.3;
        b.s[V + 1] += Math.sin(w) * 0.3;
      }
      // Turbo: once it has slowed, the slider lets go and it picks up again
      if (q.bit.surge && !q.surged && k < 0.42 && k > 0.05 && !s.over) {
        q.surged = true;
        scaleSpin(b, (k + q.bit.surge) / k);
        const l = Math.hypot(b.s[V], b.s[V + 1]) + 1e-6;
        b.s[V] += (b.s[V] / l) * 0.7;
        b.s[V + 1] += (b.s[V + 1] / l) * 0.7;
        this.say(b, 'dash');
      }
      // the lowered centre: tops are drawn in, and the second rail round it flings them at each other
      const pit = s.arena.cfg.pit;
      if (pit && k > 0.3 && pitOpen(pit, s.t)) {
        const r = Math.hypot(b.s[X], b.s[X + 1]) + 1e-6;
        if (r > pit.R) for (let j = 0; j < 2; j++) b.s[V + j] -= (1.3 * dt * b.s[X + j]) / r;
        else if (r > pit.R * 0.55 && s.t - (q.pitAt ?? -9) > 1.4) {
          const v = 0.6 + 0.4 * k,
            d = b.spin > 0 ? -1 : 1,
            ux = b.s[X] / r,
            uy = b.s[X + 1] / r;
          b.s[V] = (-uy * d * 0.75 - ux * 0.66) * v;
          b.s[V + 1] = (ux * d * 0.75 - uy * 0.66) * v;
          q.pitAt = s.t;
          this.say(b, 'dash');
        }
      }
      if (q.has.has('barrier')) {
        if (!q.out && k > 0.55 && (b.railT > 0.02 || s.t > 1.2)) this.barrier(b, q, true);
        else if (q.out && k < 0.38) this.barrier(b, q, false);
      }
      if (q.has.has('coil')) {
        const sp = Math.hypot(b.s[V], b.s[V + 1]);
        q.charge = Math.min(1, q.charge + dt * (b.onRail > 0.5 ? 2.6 : sp * 0.55));
      }
    }
  }
  // heading for a way out that is open right now
  leaving(b) {
    const s = this.sim,
      G = s.arena.gap;
    if (!G || !s.lip) return false;
    const x = b.s[X],
      y = b.s[X + 1],
      T = Math.PI * 2,
      a = Math.atan2(y, x);
    return (
      x * b.s[V] + y * b.s[V + 1] > 0 &&
      G.some((g, i) => {
        if (s.lip(i) > 0.4) return false;
        let q = a - g[0] + 0.09;
        q -= Math.floor(q / T) * T;
        return q < g[1] + 0.18;
      })
    );
  }
  // the ring of guards slides out and fills the notches, so the rim turns almost round and blows glance off it
  barrier(b, q, on) {
    const C = b.c;
    if (on) {
      let mx = 0;
      for (let i = 0; i < N; i++) if (C.R[i] > mx) mx = C.R[i];
      const to = mx - 0.0004;
      q.add = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        const d = to - C.R[i];
        if (d > 0) {
          q.add[i] = d;
          C.R[i] = to;
        }
      }
    } else for (let i = 0; i < N; i++) C.R[i] -= q.add[i];
    for (let i = 0; i < N; i++) slope(C, i);
    b.Rm = Math.max(...C.R) + 1e-5;
    q.out = on;
    b.dent += 1e-6;
    this.say(b, 'barrier', { on });
  }
  split(b, burst) {
    const s = this.sim,
      q = this.g[b.id],
      n0 = s.events.length,
      f = this.foe(b);
    b.alive = false;
    const at = s.bodies.length;
    burst(b, 'Split');
    b.alive = true;
    b.active = false;
    s.events.length = n0;
    const [ring, core] = [s.bodies[at], s.bodies[at + 1]];
    q.split = true;
    q.core = core;
    scaleSpin(core, 1.35);
    calm(core, 0.2);
    core.s[V + 2] = Math.min(core.s[V + 2], 0.05);
    core.s[V] *= 0.3;
    core.s[V + 1] *= 0.3;
    if (f && ring) {
      const dx = f.s[X] - ring.s[X],
        dy = f.s[X + 1] - ring.s[X + 1],
        l = Math.hypot(dx, dy) + 1e-6;
      ring.s[V] = (dx / l) * 2.6;
      ring.s[V + 1] = (dy / l) * 2.6;
      ring.s[V + 2] = 0.35;
    }
    this.say(b, 'split');
  }
  foe(b) {
    const o = this.sim.bodies[b.id ? 0 : 1];
    return o && o.active ? o : null;
  }
  hit(s, e) {
    if (e.b < 0) return;
    if (e.peak > 40) this.met = s.t;
    const own = (i) => s.bodies[i]?.owner,
      ia = own(e.a),
      ib = own(e.b);
    if (ia === ib) return;
    for (const i of [ia, ib]) {
      const b = s.bodies[i],
        q = this.g[i],
        p = this.pre[i],
        o = s.bodies[i ? 0 : 1];
      if (!q || !b.active || !b.alive || q.split) continue;
      if (e.part?.[e.a === b.id ? 0 : 1] === 'core') this.knocked(b, e.peak, s);
      if (!b.alive) continue;
      if (e.peak > 180) {
        q.hits++;
        q.knock = s.t;
      }
      // moves that pay out on the next hit: dragged into you, run into you while you were dug in, or hit by you just out of thin air
      for (const F of this.fx) {
        const pay = PAY[F.id];
        // whatever a hit takes out of you while one of these runs comes straight back
        if (F.i === i && SAFE.has(F.id) && s.t <= F.until + 0.05 && p && Math.abs(p[0]) > Math.abs(b.spin) && b.spin)
          scaleSpin(b, Math.min(1.2, Math.abs(p[0] / b.spin)));
        if (!pay || F.i !== i || F.done || e.peak < 50 || !o.active || s.t > F.until + pay.after || (F.id === 'ghost' && b.veil)) continue;
        F.done = true;
        const dx = o.s[X] - b.s[X],
          dy = o.s[X + 1] - b.s[X + 1],
          l = Math.hypot(dx, dy) + 1e-6;
        o.s[V] += (dx / l) * pay.v;
        o.s[V + 1] += (dy / l) * pay.v;
        scaleSpin(o, 1 - pay.d);
        this.say(b, 'slam', { id: F.id });
      }
      if (q.has.has('coil') && q.charge > 0.35 && e.peak > 90 && o.active) {
        const dx = o.s[X] - b.s[X],
          dy = o.s[X + 1] - b.s[X + 1],
          l = Math.hypot(dx, dy) + 1e-6,
          J = 0.04 * q.charge;
        o.s[V] += ((dx / l) * J) / o.def.m;
        o.s[V + 1] += ((dy / l) * J) / o.def.m;
        o.s[V + 2] += 0.12 * q.charge;
        b.s[V] -= (((dx / l) * J) / b.def.m) * 0.35;
        b.s[V + 1] -= (((dy / l) * J) / b.def.m) * 0.35;
        this.say(b, 'coil', { c: q.charge });
        q.charge = 0;
      }
      if (!p) continue;
      {
        const dx = o.s[X] - b.s[X],
          dy = o.s[X + 1] - b.s[X + 1],
          l = Math.hypot(dx, dy) + 1e-6;
        const how = this.cfg.pulls?.[i]?.stance,
          O = OPENER[how];
        if (O && this.opened == null && s.t < O.until && o.active && (p[1] * dx + p[2] * dy) / l > O.lean) {
          this.opened = i;
          o.s[V] += (dx / l) * O.push;
          o.s[V + 1] += (dy / l) * O.push;
          o.s[V + 2] += O.up;
          scaleSpin(o, 1 - O.cut);
          this.say(b, 'slam', { id: how });
        }
        const K = this.own[1 - i].type === 'stamina' ? SLAM.stamina : SLAM.other;
        if (e.peak > K.peak && o.active && (p[1] * dx + p[2] * dy) / l > K.lean && this.own_(i, 'attack', K.cd)) {
          o.s[V] += (dx / l) * K.push;
          o.s[V + 1] += (dy / l) * K.push;
          scaleSpin(o, 1 - K.cut);
        }
        if (e.peak > 260 && this.own_(i, 'defense')) {
          for (let k = 0; k < 2; k++) b.s[V + k] += (p[1 + k] - b.s[V + k]) * 0.45;
          b.slip = 0;
          calm(b, 0.5);
        }
        if (e.peak > 260 && this.own_(i, 'balance')) {
          upright(b, 0.7);
          calm(b, 0.3);
          const k = Math.abs(b.spin) / b.spin0;
          if (k > 0.05) scaleSpin(b, Math.min(1.03, k + 0.02) / k);
        }
      }
      if (q.has.has('jaw') && Math.abs(p[0]) > Math.abs(b.spin) && b.spin) {
        const lost = Math.abs(p[0]) - Math.abs(b.spin);
        scaleSpin(b, 1 + (0.5 * lost) / Math.abs(b.spin));
        if (e.peak > 200) this.say(b, 'jaw');
      }
      if (q.has.has('canopy')) {
        calm(b, 0.45);
        if (b.s[V + 2] > 0.25) b.s[V + 2] *= 0.4;
        if (e.peak > 240) this.say(b, 'canopy');
      }
      // rollers: most of the push along the line between the two tops is turned into a slide past
      if (q.has.has('roller') && e.peak > 70) {
        const dx = b.s[X] - o.s[X],
          dy = b.s[X + 1] - o.s[X + 1],
          l = Math.hypot(dx, dy) + 1e-6,
          nx = dx / l,
          ny = dy / l,
          got = (b.s[V] - p[1]) * nx + (b.s[V + 1] - p[2]) * ny;
        if (got > 0) {
          const g = b.spin > 0 ? 1 : -1;
          b.s[V] -= nx * got * 0.5 - ny * got * 0.35 * g;
          b.s[V + 1] -= ny * got * 0.5 + nx * got * 0.35 * g;
        }
        const lost = Math.abs(p[0]) - Math.abs(b.spin);
        if (lost > 0 && b.spin) scaleSpin(b, 1 + (0.5 * lost) / Math.abs(b.spin));
        if (e.peak > 170 && !(q.rolled > s.t)) {
          q.rolled = s.t + 1;
          this.say(b, 'roller');
        }
      }
      if (q.has.has('stage') && this.cfg.specs[i].mods?.lift < 0 && e.peak > 110 && o.active && !(q.scoop > s.t)) {
        q.scoop = s.t + 0.5;
        o.s[V + 2] = Math.max(o.s[V + 2], 0.24);
        const La = o.s[L] * o.s[A] + o.s[L + 1] * o.s[A + 1] + o.s[L + 2] * o.s[A + 2];
        const dx = o.s[X] - b.s[X],
          dy = o.s[X + 1] - b.s[X + 1],
          l = Math.hypot(dx, dy) + 1e-6;
        o.s[L] += (La * 0.05 * -dy) / l;
        o.s[L + 1] += (La * 0.05 * dx) / l;
        omega(o);
        this.say(b, 'stage');
      }
      // the lower ring takes a click with every hit, and lets them all go at once
      if (q.has.has('ratch') && e.peak > 90 && !(q.clk > s.t)) {
        q.clk = s.t + 0.12;
        const lost = Math.abs(p[0]) - Math.abs(b.spin);
        if (lost > 0 && b.spin) scaleSpin(b, 1 + (0.25 * lost) / Math.abs(b.spin));
        q.wind = (q.wind || 0) + 1;
        if (q.wind > 5 && o.active) {
          q.wind = 0;
          const dx = o.s[X] - b.s[X],
            dy = o.s[X + 1] - b.s[X + 1],
            l = Math.hypot(dx, dy) + 1e-6;
          o.s[V] += (dx / l) * 1.15;
          o.s[V + 1] += (dy / l) * 1.15;
          o.s[V + 2] += 0.12;
          (this.g[1 - i] || {}).knock = s.t;
          scaleSpin(o, 0.96);
          this.say(b, 'ratch');
        }
      }
      if (q.has.has('split') && this.live && s.t > 3 && e.peak > 260 && !b.veil) {
        s.burst(b);
        continue;
      }
      if (q.has.has('mail') && e.peak > 220) {
        for (let k = 0; k < 2; k++) b.s[V + k] += (p[1 + k] - b.s[V + k]) * 0.5;
        b.slip = 0;
        b.tww *= 0.3;
        this.say(b, 'mail');
      }
      if (q.has.has('twist') && !q.twisted && q.hits >= 3) {
        q.twisted = true;
        b.def.tipRings = b.def.tipRings.map((r, k) => (k ? r : { ...r, rd: 0.0025, rf: 0.0006, mu: 0.27, E: 2e7, free: false }));
        b.def.gear = Math.max(b.def.gear, 0.0058);
        this.say(b, 'twist');
      }
      if (q.has.has('split') && e.peak > 620 && Math.abs(b.spin) < 0.4 * b.spin0) s.burst(b);
    }
  }
  finish() {
    for (let i = 0; i < this.sim.tops; i++) {
      const q = this.g[i],
        b = this.sim.bodies[i];
      if (q.out && q.add && b.c) this.barrier(b, q, false);
    }
  }
}
