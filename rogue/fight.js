// The ten second fight. Pure rules at 60 steps a second, no drawing: view.js reads the state, tools can play thousands of rounds.
//   light beats heavy (it is faster), heavy beats the shield (it cracks it), the shield beats light (and one put up just in time is a parry), a grab goes round the shield, and two blows at once bounce off
import { moveTable } from './moves.js';

import { SIG, TWIST } from './signature.js';
import { makeQte, stepQte } from './qte.js';
import { styleThink } from './styles.js';
import { fan, ring, fly } from './bullets.js';
import { FIST } from './reach.js';
// how much of a blow comes off the spin in the live fight
export const TOLL = 0.8;
export const FPS = 60,
  HALF = 15,
  GAP = 6,
  ROOM = 7.4; // ROOM: how close two fighters stand in the live fight

// ---- weight ----
// A swing is a promise. Nothing gets you out of one early: it has to land before you may go on to the next, and until it is over you can be hit for it.
// LATE: frames on top of a move's own recovery when it found nobody [light, last of a string, heavy, grab], when it was blocked, and when it landed. A landed light is quick, the end of a string is not.
export const LATE = { miss: [8, 14, 20, 12], block: [4, 9, 13, 0], hit: [0, 7, 4, 0] },
  PUNISH = { dmg: 1.3, lock: 12, kb: 1.35 },
  DAZE = 78,
  DASH = { len: 20, out: 11, again: 34 };
// ---- hitboxes ----
// A blow lands when what you see touches them: the end of the fist (reach.js, measured off the models) against a body. Everyone's body is the same size here, however wide they are drawn.
export const BODY = 3.2,
  LONG = { l1: 8.6, l2: 9, l3: 9.6, h: 10 }; // a found move that says it goes further than an ordinary one still does
// two blows that would land within this many frames of each other bounce off
const SAME = 3;
// a press is kept this long, and goes off the moment it can
export const KEEP = 15;
// Balance: each thing done sets up a different one. Block and the next swing is harder, land one and the next dash is ready, dash and the guard is stronger.
// One at a time, for about a second (len, frames). How much of it a top gets is o.make.flow
export const FLOW = { len: 60, swing: 0.2, dash: 0.9, guard: 0.6 };
// ---- the shield ----
// Smash rules: it shrinks while you hold it and with every blow it takes, grows back while it is down, and leaves whoever breaks theirs reeling. Shares of a full one, in per cent, a frame
// heavy: the most one heavy takes off it, and breaker: one made for the job, or a grappler's. Only a shield worn down to 'thin' can be broken by one, so it takes two or three, or one after somebody has been holding it
export const SHIELD = { drain: 0.33, grow: 0.25, broken: 84, heavy: 50, breaker: 70, thin: 30 };
const blow = (n) => n[0] === 'l' || n === 'h';
const heft = (n, M) => (n === 'gb' ? 3 : n === 'h' ? 2 : M?.next ? 0 : 1);
// how much longer this swing holds its owner
export const late = (q, M) =>
  (q.shoot && q.st[0] === 'l' ? LATE.hit : q.con === 2 ? LATE.hit : q.con === 1 ? LATE.block : LATE.miss)[heft(q.st, M)];
// caught with nothing to stop it: past the swing and not yet back, or on the last steps of a dash
export const caught = (q) => {
  const M = q.st === 'sk' ? q.M.sk : q.M[q.st];
  return q.st === 'dash' ? q.f > DASH.out : !!M && q.st !== 'hold' && q.st !== 'toss' && q.f > M.s + M.a && q.con !== 2;
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  speed = (q) => Math.max(Math.abs(q.v), q.fling ? Math.hypot(...q.fling) : 0);

const SP = {
  cinderhorn: { s: 18, a: 26, r: 22 },
  galewing: { s: 16, a: 20, r: 18 },
  palisade: { s: 24, a: 6, r: 26 },
  tidecoil: { s: 16, a: 30, r: 18 },
  stingshade: { s: 11, a: 5, r: 24 },
  duskmoth: { s: 18, a: 10, r: 18 },
  hollowking: { s: 26, a: 70, r: 20 },
  vorhelm: { s: 22, a: 41, r: 24 },
  zephyrax: { s: 22, a: 34, r: 22 },
  longwei: { s: 20, a: 40, r: 18 },
  riverjaw: { s: 22, a: 6, r: 28 },
  emberskink: { s: 14, a: 36, r: 20 },
  orchid: { s: 10, a: 30, r: 20 },
  kabuto: { s: 16, a: 24, r: 24 },
};
// How a plain rival likes to fight. Each habit has one answer that beats it. Tough rivals and bosses have a twist (kits.js) instead.
export const HABITS = {
  brute: { name: 'Brute', tip: 'Big wind-ups that jabs can\u2019t stop. Guard, then punish.' },
  wall: { name: 'Stonewall', tip: 'Blocks, then hits back. Break the guard with heavies.' },
  rusher: { name: 'Rusher', tip: 'Never stops coming. Guard, then punish.' },
  runner: { name: 'Skirmisher', tip: 'Keeps away. Dash in: they fold up close.' },
};
export const NONE = { mv: 0, l: 0, h: 0, s: 0, g: 0, d: 0, u: 0, t: 0, hh: 0, gp: 0 };
// ---- grab and throw ----
// The answer to somebody who only guards. Short, and slow enough to be hit out of or dashed away from. Whoever is caught has a moment to grab back and break it.
// what stopped you, in the words shown when you press something anyway
const CAUSE = {
  parry: 'You were parried',
  dodge: 'They dodged through you',
  wall: 'You hit the wall',
  shield: 'Your shield broke',
  swap: 'They swapped places',
};
const GRIP = { gb: 'reach', hold: 'lift', held: 'dangle', toss: 'follow' },
  BREAK = 14,
  HOLD = 46,
  HAUL = 1.25;
class F {
  constructor(o, i) {
    Object.assign(this, {
      o,
      i,
      x: i ? 6.5 : -6.5,
      dir: i ? -1 : 1,
      v: 0,
      st: 'idle',
      mv: 0,
      f: 0,
      hp: o.hp ?? o.max,
      meter: o.meter ?? 0,
      guard: 100,
      combo: 0,
      comboT: 0,
      slow: 0,
      burn: 0,
      poison: 0,
      buf: null,
      bufT: 0,
      inv: 0,
      took: 0,
      dealt: 0,
      hits: 0,
      struck: 0,
      broke: false,
      parryT: 0,
      gOn: 99,
      sway: 0,
      walled2: 0,
      held: 0,
      rep: 0,
      boost: null,
      boostT: 0,
      lit: 1,
    });
    const T = (this.T = new Set(o.tech)),
      C = (this.C = new Set(o.charm)),
      G = (this.G = new Set(o.gm));
    this.M = moveTable(o.moves, o.avatar);
    this.sig = 0;
    this.qk = 1;
    this.brace = 0;
    this.fresh = 99;
    this.rules = [SIG[o.avatar], TWIST[o.twist]].filter(Boolean);
    this.spk = o.moves?.special?.slice(3) || o.avatar;
    this.cd = 0;
    this.sp = SP[this.spk] || SP.cinderhorn;
    this.parry = C.has('mirror') ? 16 : 8;
    if (C.has('fuse')) this.meter = Math.max(this.meter, 50);
  }
  get busy() {
    return !['idle', 'move', 'guard'].includes(this.st);
  }
}
export class Fight {
  constructor(a, b, o = {}) {
    this.p = [new F(a, 0), new F(b, 1)];
    this.t = 0;
    this.len = Math.round((o.secs || 10) * FPS);
    this.ev = [];
    this.stop = 0;
    this.over = null;
    this.first = null;
    this.human = o.human ?? -1;
    this.both = !!o.both;
    this.lvl = o.lvl ?? 0.5;
    this.rnd = o.rnd || Math.random;
    this.ease = o.ease || 1;
    this.q = null;
    this.live = !!o.live;
    this.p.forEach((q, i) => (q.slots = o.slots?.[i] || 3));
    if (this.live) {
      this.len = Infinity;
      for (const q of this.p)
        for (const k of Object.keys(q.M))
          if (k[0] === 'l' || k === 'h') {
            const M = q.M[k];
            const fist = FIST[q.o.avatar]?.[M.pose] ?? M.reach - 1,
              found = k === 'h' ? (q.o.moves?.heavy || 'smash') !== 'smash' : (q.o.moves?.light || 'jab') !== 'jab';
            q.M[k] = {
              ...M,
              s: Math.max(4, Math.round(M.s * 0.92)),
              a: M.a + 1,
              r: M.r,
              hs: k !== 'h' && !M.big ? 14 : M.hs,
              step: 0,
              touch: fist + BODY + (found ? Math.max(0, M.reach - (LONG[M.pose] ?? 9)) : 0),
            };
          }
    }
  }
  // every signature and style gets a say, in turn
  sig(k, q, ...a) {
    for (const R of q.rules) if (R[k]) R[k](this, q, ...a);
  }
  arm(q, n) {
    return q.rules.some((R) => R.arm?.(q, n));
  }
  heal(q, n) {
    if (this.live) n *= TOLL;
    q.hp = Math.min(q.o.max, q.hp + n);
    q.took = Math.max(0, q.took - n);
  }
  emit(k, d) {
    this.ev.push({ k, ...d });
  }
  get left() {
    return Math.max(0, (this.len - this.t) / FPS);
  }
  // Live: the fighters ride the tops. D: how far apart the two tops are. While the tops run free they stand in the middle of theirs; once time stops they have the width of it to fight on.
  // flip: the camera sees them the other way round, so left and right have swapped
  stand(D, flip = this.flip) {
    this.flip = flip;
    const s = flip ? -1 : 1;
    this.D = Math.max(6, D);
    this.home = [(-s * this.D) / 2, (s * this.D) / 2];
    this.p.forEach((q, i) => {
      q.x = this.home[i];
      q.dir = i ? -s : s;
    });
  }
  // While time is stopped they are off their tops and go where they like. P: where each one is, on the flat. The rules still see one line, the one between the two of them, and what they do along it is turned back into steps on the floor.
  // I.ix, I.iy: which way a fighter wants to go
  roam(A, B) {
    if (this.marked !== this.P) this.mark();
    const P = this.P,
      p = this.p,
      dx = P[1][0] - P[0][0],
      dy = P[1][1] - P[0][1],
      d = Math.max(0.01, Math.hypot(dx, dy)),
      u = [dx / d, dy / d],
      s = this.flip ? -1 : 1,
      x0 = [(-s * d) / 2, (s * d) / 2],
      want = [A, B].map((I) => {
        const l = Math.hypot(I.ix || 0, I.iy || 0);
        return l > 0.2 ? [I.ix / Math.max(1, l), I.iy / Math.max(1, l)] : null;
      });
    this.D = d;
    p.forEach((q, i) => {
      const I = i ? B : A,
        w = want[i],
        g = i ? -1 : 1;
      q.x = x0[i];
      q.dir = i ? -s : s;
      I.mv = w ? ((w[0] * u[0] + w[1] * u[1]) * g > -0.3 ? q.dir : -q.dir) : 0;
      q.was = q.st;
    });
    this.step(A, B);
    p.forEach((q, i) => {
      const w = want[i],
        g = i ? -1 : 1,
        m = (q.x - x0[i]) * s;
      if (q.st === 'dash' && (q.was !== 'dash' || !q.dv)) q.dv = w || [u[0] * g, u[1] * g];
      if (q.st === 'dash') {
        const k = Math.abs(m) * 1.75;
        P[i][0] += q.dv[0] * k;
        P[i][1] += q.dv[1] * k;
      } else if (q.st !== 'move') {
        P[i][0] += u[0] * m;
        P[i][1] += u[1] * m;
      }
      if (this.stop <= 0) {
        const V = (q.vel ||= [0, 0]),
          k = q.st === 'move' && w ? 0.33 * q.o.spd * (q.slow > 0 ? 0.5 : 1) : 0,
          sw = q.M[q.st] ? 0.07 : q.st === 'guard' ? (q.fs === 'guardian' ? 0.2 * q.o.spd : 0) : 0,
          g2 = k ? 0.24 : q.st === 'dash' ? 1 : q.st === 'hurt' || q.st === 'stun' ? 0.5 : 0.16;
        V[0] += ((w ? w[0] * (k || sw) : 0) - V[0]) * g2;
        V[1] += ((w ? w[1] * (k || sw) : 0) - V[1]) * g2;
        if (q.st === 'dash') {
          V[0] = q.dv[0] * 0.3;
          V[1] = q.dv[1] * 0.3;
        } else {
          P[i][0] += V[0];
          P[i][1] += V[1];
          q.dv = null;
        }
      }
    });
    // a swing carries its owner the last step to the rival, and no further: distance is yours to judge
    if (this.stop <= 0)
      p.forEach((q, i) => {
        const M = q.M[q.st];
        if (!M || (q.shoot && q.st[0] === 'l') || q.st === 'sk' || q.done || q.f > M.s + M.a || !(q.st[0] === 'l' || q.st === 'h')) return;
        const h = q.st === 'h',
          far = M.reach + (h ? 3.5 : 2) + (q.rushed ? 4 : 0),
          rate = (h ? 0.5 : 0.6) * (q.rushed ? 1.8 : 1),
          go = (to, near) => {
            const x = to[0] - P[i][0],
              y = to[1] - P[i][1],
              l = Math.hypot(x, y) || 1,
              k = Math.min(rate, l - near);
            if (l > far) return false;
            if (k > 0) {
              P[i][0] += (x / l) * k;
              P[i][1] += (y / l) * k;
            }
            return true;
          };
        go(P[1 - i], ROOM);
      });
    // somebody held goes where the one holding them is; somebody thrown keeps going
    const up = p.find((q) => q.st === 'held');
    if (up) {
      const a = P[1 - up.i],
        b = P[up.i];
      b[0] += (a[0] + u[0] * (up.i ? 1 : -1) * 1.4 - b[0]) * 0.4;
      b[1] += (a[1] + u[1] * (up.i ? 1 : -1) * 1.4 - b[1]) * 0.4;
    }
    if (this.stop <= 0)
      p.forEach((q, i) => {
        const F = q.fling;
        if (!F) return;
        if (q.st !== 'hurt' && q.st !== 'ko') {
          q.fling = null;
          return;
        }
        P[i][0] += F[0];
        P[i][1] += F[1];
        F[0] *= 0.92;
        F[1] *= 0.92;
        if (Math.hypot(F[0], F[1]) < 0.06) q.fling = null;
      });
    // a dash goes straight through; otherwise nobody stands in anybody
    if (!up && p[0].st !== 'dash' && p[1].st !== 'dash') {
      const ex = P[1][0] - P[0][0],
        ey = P[1][1] - P[0][1],
        e = Math.hypot(ex, ey) || 0.01,
        k = ((ROOM - e) / 2) * 0.5;
      if (k > 0) {
        P[0][0] -= (ex / e) * k;
        P[0][1] -= (ey / e) * k;
        P[1][0] += (ex / e) * k;
        P[1][1] += (ey / e) * k;
      }
    }
    // stone walls: nobody passes, and being knocked into one hurts like the edge of the ring does
    if (this.slabs?.length && this.stop <= 0) {
      for (const w of this.slabs) {
        w.life--;
        p.forEach((q, i) => {
          const a = P[i],
            s = (a[0] - w.p[0]) * w.n[0] + (a[1] - w.p[1]) * w.n[1],
            t = Math.abs((a[0] - w.p[0]) * -w.n[1] + (a[1] - w.p[1]) * w.n[0]),
            k = (w.was ||= [0, 0]);
          if (t > w.w) {
            k[i] = 0;
            return;
          }
          k[i] ||= s > 0 ? 1 : -1;
          if (s * k[i] >= 1.7) return;
          const m = 1.7 * k[i] - s;
          a[0] += w.n[0] * m;
          a[1] += w.n[1] * m;
          if (q.st === 'hurt' && speed(q) > 0.08 && !(q.edgeT > this.t)) {
            q.edgeT = this.t + 50;
            q.fling = null;
            this.stop = 10;
            this.emit('edge', { i, x: q.x });
            this.hurt(p[1 - i], q, 6);
            this.push(i, 0.3, 6 / q.o.max, 1, 'edge');
            if (q.st !== 'ko') {
              this.go(q, 'stun', 'wall');
              q.lock = 34;
              q.v = 0;
              q.open = 50;
            }
          }
        });
      }
      this.slabs = this.slabs.filter((w) => w.life > 0);
    }
    // keep running and the Gyre leans on you: it draws a runner back in, harder the longer it goes on, and feeds the special of whoever is giving chase
    if (this.stop <= 0)
      p.forEach((q, i) => {
        const w = want[i],
          o = p[1 - i],
          g = i ? -1 : 1,
          away = w ? (w[0] * u[0] + w[1] * u[1]) * g : 0,
          flees = (q.st === 'move' && away < -0.25) || (q.st === 'dash' && q.dv && (q.dv[0] * u[0] + q.dv[1] * u[1]) * g < -0.25),
          hard = ['hurt', 'stun', 'ko', 'crush', 'blocked'].includes(q.st);
        q.run = hard
          ? Math.max(0, (q.run || 0) - 4)
          : flees && d > 8
            ? (q.run || 0) + (q.st === 'dash' ? 1.8 : 1)
            : Math.max(0, (q.run || 0) - (d < 9 ? 5 : 1));
        if (q.run < 46) {
          q.drawn = 0;
          return;
        }
        q.run = Math.min(q.run, 130);
        if (!q.drawn) {
          q.drawn = 1;
          this.emit('drawn', { i, x: q.x });
        }
        const k = Math.min(0.24, (q.run - 46) * 0.0048);
        P[i][0] += u[0] * g * k;
        P[i][1] += u[1] * g * k;
        o.meter = Math.min(100, o.meter + 0.16);
      });
    // nobody is juggled for ever: after a second and a bit the one a person plays slips free
    if (this.stop <= 0 && this.human >= 0)
      for (const q of this.both ? p : [p[this.human]]) {
        q.pin = q.daze > 0 ? 0 : ['hurt', 'stun', 'crush', 'blocked'].includes(q.st) ? (q.pin || 0) + 1 : Math.max(0, (q.pin || 0) - 3);
        if (q.pin > 80) {
          q.pin = 0;
          q.v = 0;
          q.inv = 32;
          q.combo = 0;
          this.go(q, 'idle');
          this.emit('slip', { i: q.i, x: q.x });
        }
      }
    p.forEach((q, i) => {
      if (this.wall?.(P[i]) && q.st === 'hurt' && speed(q) > 0.12 && !(q.edgeT > this.t)) {
        q.edgeT = this.t + 50;
        q.v *= -0.55;
        if (q.fling) {
          q.fling[0] *= -0.4;
          q.fling[1] *= -0.4;
        }
        this.stop = 9;
        this.emit('edge', { i, x: q.x });
        this.hurt(p[1 - i], q, 4);
        this.push(i, 0.2, 4 / q.o.max, 1, 'edge');
      }
    });
  }
  // thrown into a wall, or landed on by a top: it hurts, and leaves them open
  slam(i, dmg, lock) {
    const q = this.p[i],
      o = this.p[1 - i];
    if (q.st === 'ko' || q.inv > 2) return false;
    const t0 = q.took;
    this.hurt(o, q, dmg);
    if (q.st !== 'ko') {
      this.go(q, 'stun', 'wall');
      q.lock = lock;
      q.v = 0;
      q.open = lock + 20;
    }
    this.stop = Math.max(this.stop, 7);
    this.push(i, 0, (q.took - t0) / q.o.max, 0, 'slam');
    return true;
  }
  // a blow that lands moves the rival's top. v: how hard, along the line from the one who hit. d: share of a full spirit bar it cost
  push(i, v, d, big, m) {
    if (this.live) this.brawl?.store(i, v, d, big || 0);
  }
  step(A, B) {
    if (this.over) return;
    if (this.q) return this.qte(this.q.i ? B : A);
    if (this.stop > 0) {
      this.stop--;
      this.p.forEach((q, i) => {
        const I = i ? B : A;
        q.fresh++;
        if (I.d && q.st === 'hurt') q.burstQ = true;
        this.buffer(q, I);
      });
      return;
    }
    this.t++;
    const odd = this.both && this.rnd() < 0.5,
      [a, b] = odd ? [this.p[1], this.p[0]] : this.p;
    /* with two people, neither always moves first */ this.act(a, b, odd ? B : A);
    if (this.over || this.q) return;
    this.act(b, a, odd ? A : B);
    if (this.over) return;
    this.shotsStep();
    for (const q of this.p) this.after(q, this.p[1 - q.i]);
    if (this.live) return;
    const d = Math.abs(a.x - b.x);
    if (d < GAP) {
      const k = (GAP - d) / 2,
        s = a.x < b.x ? -1 : 1;
      a.x += s * k;
      b.x -= s * k;
    }
    for (const q of this.p) q.x = clamp(q.x, -HALF, HALF);
    {
      const d2 = GAP - Math.abs(a.x - b.x);
      if (d2 > 0) {
        const w = Math.abs(a.x) > Math.abs(b.x) ? b : a;
        w.x -= Math.sign(w === a ? b.x : a.x) * d2;
      }
    }
    if (this.over) return;
    if (this.t >= this.len) this.end('time');
  }
  end(how, loser = -1) {
    if (this.live) return;
    for (const q of this.p) q.x = clamp(q.x, -HALF, HALF);
    const [a, b] = this.p,
      x = a.took / a.o.max,
      y = b.took / b.o.max;
    this.over = { how, loser, took: [x, y], winner: loser >= 0 ? 1 - loser : Math.abs(x - y) < 0.015 ? -1 : x < y ? 0 : 1 };
    this.emit('over', this.over);
  }
  // ---- quick time events: only for the side a person is playing ----
  ask(role, spec, i = this.human) {
    if (this.human < 0 || this.over || (i !== this.human && this.q)) return;
    this.q = makeQte(role, i, spec, this.rnd, this.ease);
    this.emit('qte', { role });
  }
  qte(I) {
    const Q = this.q,
      q = this.p[Q.i],
      o = this.p[1 - Q.i],
      n = stepQte(Q, I);
    if (n) {
      this.emit('beat', { n, role: Q.role, i: Q.i });
    }
    if (!Q.done) return;
    this.q = null;
    q.show = 0;
    const s = Q.score;
    this.emit('qend', { role: Q.role, score: s, i: Q.i });
    if (Q.role === 'burst' && s > 0.9) this.brawl?.strike(Q.i);
  }
  buffer(q, I) {
    for (const k of ['s', 'u', 't', 'h', 'l', 'd'])
      if (I[k]) {
        q.buf = k;
        q.bufT = KEEP;
        q.bufMv = I.mv;
        q.fresh = 0;
        this.refuse(q, k, KEEP);
        break;
      }
  }
  // why a press is going nowhere right now, or null if nothing is in its way
  why(q, k) {
    const M = q.st === 'sk' ? null : q.M[q.st],
      s = (n) => (Math.max(1, Math.ceil(n / 6)) / 10).toFixed(1) + ' s';
    if (q.daze > 0) return 'Spin slot broken';
    if (q.st === 'stun' || q.st === 'crush') return CAUSE[q.cause] || 'Stunned';
    if (q.st === 'ko') return 'Knocked down';
    if (q.st === 'held') return q.f <= BREAK ? 'Grabbed: grab back' : 'Grabbed';
    if (q.st === 'hurt') return q.cause === 'clank' ? 'Blows bounced off' : q.meter >= 50 ? 'Being hit: Dash breaks free' : 'Being hit';
    if (q.st === 'blocked') return 'Shield is taking a hit';
    if (q.st === 'sp') return 'Still in your special';
    if (q.st === 'sk') return 'Still using your skill';
    if (q.st === 'dash') return 'Still dashing';
    if (GRIP[q.st]) return q.st === 'gb' ? 'Grab missed' : 'Still throwing';
    if (M && blow(q.st))
      return q.f <= M.s + M.a || q.con === 2 ? 'Still swinging' : q.con === 1 ? 'Shielded, recovering' : 'Missed, recovering';
    if (k === 'd' && q.dcd > 0) return 'Dash again in ' + s(q.dcd);
    if (k === 'u') return !q.M.sk ? 'No skill fitted' : q.cd > 0 ? 'Skill in ' + s(q.cd) : null;
    if (k === 's' && q.meter < 100) return 'Special not full yet';
    return null;
  }
  // say so, not over and over. left: how long the press will still be kept; nothing is said while it may yet go off
  refuse(q, k, left = 0) {
    const w = this.live && this.P ? this.why(q, k) : null;
    if (!w || (left && !(this.stuck(q) > left)) || (q.deniedT > this.t && q.denied === w)) return;
    q.denied = w;
    q.deniedT = this.t + 40;
    this.emit('deny', { i: q.i, key: k, why: w });
  }
  // frames until somebody who has been stopped can move again
  stuck(q) {
    return q.st === 'ko'
      ? 105 - q.f
      : q.daze > 0
        ? q.daze
        : ['stun', 'crush', 'hurt', 'blocked'].includes(q.st)
          ? Math.max(0, q.lock - q.f)
          : 0;
  }
  // what a fighter is right now, for the colour they are drawn in: free (nothing can touch them), parry (a hit now is turned), armor (small hits do not stop them)
  tone(q) {
    if (q.st === 'ko') return null;
    if (q.st === 'guard' && q.gOn < q.parry) return 'parry';
    if (q.inv > 0) return 'free';
    if (q.st === 'h' && (this.arm(q, 'l1') || q.G.has('mail'))) return 'armor';
    if (q.st === 'sp' && q.spk === 'cinderhorn') return 'armor';
    if (q.lit > 1 && (q.st[0] === 'l' || q.st === 'h')) return 'swing';
    return q.boost || null;
  }
  flow(q, k) {
    const n = this.live && q.st !== 'ko' ? q.o.make?.flow || 0 : 0;
    if (!n) return;
    if (q.boost !== k) this.emit('flow', { i: q.i, to: k, x: q.x });
    q.boost = k;
    q.boostT = FLOW.len;
    if (k === 'dash' && q.dcd > 0) q.dcd = Math.round(q.dcd * (1 - FLOW.dash * n));
  }
  // what the boost they have now is worth to this, 0 if it is for something else
  worth(q, k) {
    return q.boost === k ? FLOW[k] * (q.o.make?.flow || 0) : 0;
  }
  shatter(o, x, v = 0) {
    this.emit('crush', { i: o.i, x });
    this.go(o, 'crush', 'shield');
    o.lock = SHIELD.broken;
    o.v = v;
    o.guard = 0;
    this.stop = 12;
  }
  go(q, st, cause = '') {
    q.cause = cause;
    q.st = st;
    q.f = 0;
    q.done = false;
    q.con = 0;
    q.air = 0;
    q.swung = false;
    q.held = 0;
    if (st[0] === 'l' || st === 'h') {
      q.lit = 1 + this.worth(q, 'swing');
      if (q.lit > 1) q.boost = null;
      this.sig('begin', q, st);
    }
  }
  act(q, o, I) {
    if (q.st === 'guard' || q.st === 'dash') q.rep = 0;
    q.f++;
    q.fresh++;
    if (q.bufT > 0 && --q.bufT === 0) {
      if (q.buf) this.refuse(q, q.buf);
      q.buf = null;
    }
    this.buffer(q, I);
    q.gOn = I.g ? q.gOn + 1 : 99;
    if (I.g && q.gOn > 98) q.gOn = 0;
    if (q.gOn > 90 && I.g) q.gOn = 90;
    if (!q.busy) q.dir = o.x >= q.x ? 1 : -1;
    const slow = q.slow > 0 ? 0.5 : 1;
    if (GRIP[q.st]) return this[GRIP[q.st]](q, o, I);
    const M = q.st === 'sk' ? null : q.M[q.st];
    if (M) {
      const fast = slow;
      if (slow < 1 && this.t % 2 && q.f <= M.s + M.a) q.f--;
      let held = false;
      for (const R of q.rules) if (R.hold?.(this, q, I, M)) held = true;
      if (!held && q.o.style === 'brute' && q.st === 'h' && q.f === 3 && q.held < 18) {
        if (!q.held++) this.emit('tell', { i: q.i, x: q.x });
        held = true;
      }
      if (held) q.f--;
      const lunge = q.st === 'h' && q.G.has('coil') && !q.sprung ? 2.4 : 1;
      if (M.step && q.f <= M.s + M.a) q.x += q.dir * M.step * lunge * q.o.spd * fast;
      else if (M.next && q.f <= M.s) q.x += q.dir * 0.09 * q.o.spd;
      if (
        q.f > M.s &&
        q.f <= M.s + M.a &&
        !q.done &&
        !(q.shoot && q.st[0] === 'l') &&
        Math.abs(o.x - q.x) <= (M.touch ?? M.reach) + (lunge > 1 ? 1.4 : 0)
      ) {
        q.done = true;
        this.hit(q, o, M, q.st);
        if (q.st === 'h') q.sprung = true;
      }
      if (q.f >= M.s && !q.swung) {
        q.swung = true;
        this.emit('swing', { i: q.i, m: q.st, pose: M.pose });
        this.sig('swing', q, o, q.st, M);
      }
      if (this.over || this.q) return;
      // going on: only from a blow that landed (or, for the next light, one that met a guard). Shots from a distance count as landed for the string, not for anything else
      const met = q.con === 2,
        on = met || q.con === 1 || (q.shoot && q.st[0] === 'l' && q.swung);
      if (q.done || on) {
        if (on && q.f > M.s + (met ? 1 : 4) && M.next && q.buf === 'l') {
          q.buf = null;
          this.sig('chain', q);
          this.go(q, M.next);
          return;
        }
        if (met && q.f > M.s + 2) {
          if (q.buf === 's' && q.meter >= 100) {
            this.special(q);
            return;
          }
          if (M.next && q.buf === 'h') {
            q.buf = null;
            this.go(q, 'h');
            return;
          }
          if (q.buf === 'u' && q.M.sk && q.cd <= 0) {
            this.skill(q);
            return;
          }
          if (M.next && q.buf === 'd' && !(q.dcd > 0) && q.f > M.s + M.a + 3) {
            this.go(q, 'idle');
            return this.act(q, o, { ...I, l: 0, h: 0, s: 0, u: 0, d: 0 });
          }
        }
      }
      if (this.P && q.f === M.s + M.a + 1 && !q.con && !(q.shoot && q.st[0] === 'l') && !q.air) {
        q.air = 1;
        this.emit('whiff', { i: q.i, x: q.x, big: q.st === 'h' ? 1 : 0 });
      }
      if (q.f >= M.s + M.a + M.r + (this.live ? late(q, M) : 0)) this.go(q, 'idle');
      return;
    }
    // burst: half the special meter blasts you free of a combo and throws the rival off
    if (q.st === 'hurt' && !(q.daze > 0)) {
      if ((I.d || q.burstQ) && q.meter >= 50) return this.burst(q, o);
    }
    q.burstQ = false;
    switch (q.st) {
      case 'sp':
        this.spStep(q, o);
        return;
      case 'sk':
        this.skStep(q, o);
        return;
      case 'tw':
        if (q.f > 38 && q.f < 72) {
          if (Math.abs(o.x - q.x) > 6.4) q.x += q.dir * 0.85;
          if (!q.done && Math.abs(o.x - q.x) < 7) {
            q.done = true;
            this.hit(q, o, { dmg: 15, hs: 34, bs: 20, kb: 1, gd: 45, m: 6, big: 2 }, 'tw');
          }
        }
        if (q.st === 'tw' && q.f >= 88) this.go(q, 'idle');
        return;
      case 'dash': {
        if (this.live && q.f >= 9 && q.buf && 'lhsu'.includes(q.buf)) {
          this.go(q, 'idle');
          q.rush = 1;
          break;
        }
        const L = 13,
          k = (q.T.has('quickstep') ? 1.35 : 1) * (this.live && q.fs === 'assassin' ? 1.25 : 1) * (q.o.make?.far || 1);
        if (q.f <= L) q.x += q.dd * 0.62 * k * slow * Math.min(1.12, q.o.spd) * (1.35 - q.f / L);
        q.inv = q.f > 1 && q.f < 11 ? 2 : 0;
        if (q.f >= (this.live ? DASH.len : 19)) this.go(q, 'idle');
        return;
      }
      case 'hurt':
      case 'blocked':
      case 'stun':
      case 'crush':
        q.x += q.v;
        q.v *= 0.86;
        if (q.daze > 0) {
          if (q.st !== 'stun' && q.f >= Math.min(q.lock, 16)) {
            this.go(q, 'stun');
            q.lock = q.daze;
          }
          return;
        }
        if (q.f >= q.lock) {
          q.st === 'crush' && (q.guard = 60);
          this.go(q, 'idle');
        }
        return;
      case 'ko':
        if (this.live) {
          if (q.f >= 105 && !q.out) {
            q.guard = 100;
            q.inv = 50;
            q.combo = 0;
            this.go(q, 'idle');
            this.emit('up', { i: q.i });
          }
          return;
        }
        q.x += q.v;
        q.v *= 0.93;
        return;
    }
    if (q.buf === 's' && q.meter >= 100) return this.special(q);
    if (q.buf === 's') {
      this.refuse(q, 's');
      q.buf = null;
    }
    if (q.buf === 'u' && !(q.M.sk && q.cd > 0)) {
      if (!q.M.sk) this.refuse(q, 'u');
      q.buf = null;
      if (q.M.sk) return this.skill(q);
    }
    if (q.buf === 't') {
      q.buf = null;
      if (this.P) {
        this.brawl?.spend(q.i, 0.012);
        return this.go(q, 'gb');
      }
    }
    if (q.buf === 'd' && !(q.dcd > 0)) {
      if (this.live) q.dcd = Math.round(DASH.again * (q.fs === 'assassin' ? 0.72 : 1) * (q.o.make?.again || 1));
      q.dd = q.bufMv || I.mv ? Math.sign(q.bufMv || I.mv) : -q.dir;
      q.buf = null;
      this.go(q, 'dash');
      this.emit('dash', { i: q.i });
      this.flow(q, 'guard');
      return;
    }
    if (q.buf === 'h') {
      q.buf = null;
      return this.go(q, 'h');
    }
    if (q.buf === 'l') {
      q.buf = null;
      return this.go(q, 'l1');
    }
    if (I.g) {
      if (q.st !== 'guard') this.go(q, 'guard');
      if (this.P) {
        q.guard -= (SHIELD.drain * (q.fs === 'guardian' ? 0.5 : 1)) / ((q.o.make?.guard || 1) * (1 + this.worth(q, 'guard')));
        if (q.guard <= 0) return this.shatter(q, q.x);
      }
      q.x += I.mv * 0.03;
      return;
    }
    if (I.mv) {
      if (q.st !== 'move') this.go(q, 'move');
      q.x += I.mv * 0.17 * q.o.spd * slow * (I.mv === q.dir ? 1 : 0.8);
      q.mv = I.mv;
    } else if (q.st !== 'idle') this.go(q, 'idle');
  }
  burst(q, o) {
    q.meter -= 50;
    q.burstQ = false;
    q.buf = null;
    q.v = 0;
    o.combo = 0;
    o.comboT = 0;
    this.go(q, 'idle');
    if (Math.abs(o.x - q.x) < 13 && o.st !== 'ko') {
      this.go(o, 'hurt');
      o.lock = 26;
      o.v = -o.dir * 0.55;
      this.push(o.i, 0.9, 0, 2, 'burst');
    }
    this.stop = 10;
    this.emit('quake', { i: q.i, x: q.x });
    this.emit('burst', { i: q.i });
  }
  skill(q) {
    q.buf = null;
    q.cd = q.M.sk.cd;
    this.go(q, 'sk');
    this.emit('skill', { i: q.i, id: q.M.sk.id });
  }
  skStep(q, o) {
    const S = q.M.sk,
      f = q.f,
      id = S.id,
      on = f > S.s && f <= S.s + S.a,
      d = Math.abs(o.x - q.x),
      H = (x = {}) => this.hit(q, o, { dmg: S.dmg, hs: 26, bs: 14, kb: 0.4, gd: 26, m: 8, big: 1, sp: 1, ...x }, 'sk');
    if (id === 'bolt' && f === S.s + 1) if (this.P) fan(this, q.i, 2, 0.5, 0.5, S.dmg * 0.8, 'feather');
    if (id === 'shock' && f === S.s + 1) {
      this.emit('quake', { i: q.i, x: q.x });
      if (d < S.reach) H();
    }
    if (id === 'rush' && on) {
      q.inv = 2;
      if (d > S.reach - 1) q.x += q.dir * 0.55;
      if (!q.done && d <= S.reach) {
        q.done = true;
        H();
      }
    }
    if (id === 'blink') {
      if (f < S.s) q.inv = 2;
      if (f === S.s - 4) {
        q.x = clamp(o.x + q.dir * 6.4, -HALF, HALF);
        q.dir = o.x >= q.x ? 1 : -1;
        this.emit('dash', { i: q.i });
      }
      if (on && !q.done && Math.abs(o.x - q.x) <= S.reach) {
        q.done = true;
        H();
      }
    }
    const P = this.P,
      me = P?.[q.i],
      it = P?.[o.i],
      v = me && it ? [it[0] - me[0], it[1] - me[1]] : null,
      l = v ? Math.hypot(v[0], v[1]) || 1 : 1;
    if (id === 'slab' && f === S.s + 1 && P) {
      const n = [v[0] / l, v[1] / l];
      (this.slabs ||= []).push({ i: q.i, p: [it[0] + n[0] * 5.4, it[1] + n[1] * 5.4], n, w: 7.5, life: 185 });
      this.emit('slab', { i: q.i, x: o.x, p: this.slabs.at(-1).p, n, w: 7.5 });
    }
    if (id === 'hook') {
      if (f === S.s + 1) {
        this.emit('hook', { i: q.i, x: o.x, hit: d < S.reach && !o.inv && o.st !== 'guard' });
        if (d < S.reach && H({ hs: 34, kb: 0, gd: 20 })) q.done = true;
      }
      if (q.done && on && P && l > 6.4) {
        const k = Math.min(1.6, l - 6.4);
        it[0] -= (v[0] / l) * k;
        it[1] -= (v[1] / l) * k;
        o.v = 0;
        o.vel = [0, 0];
      }
    }
    if (id === 'line') {
      if (f < S.s) q.inv = 2;
      if (f === S.s - 4) {
        if (P) {
          const a = this.out?.(o.i) ?? Math.atan2(-v[1], -v[0]);
          me[0] = it[0] - Math.cos(a) * 6.2;
          me[1] = it[1] - Math.sin(a) * 6.2;
          q.vel = [0, 0];
        }
        this.emit('dash', { i: q.i });
      }
      if (on && !q.done && d <= S.reach) {
        q.done = true;
        H({ kb: 0.75, big: 2 });
      }
    }
    if (id === 'pound') {
      if (f > 5 && f < S.s) {
        q.inv = 2;
        if (P && l > 4) {
          const k = Math.min(1.5, l - 4);
          me[0] += (v[0] / l) * k;
          me[1] += (v[1] / l) * k;
        }
      }
      if (f === S.s + 1) {
        this.emit('quake', { i: q.i, x: q.x });
        if (d < S.reach) {
          if (o.st === 'guard') this.hurt(q, o, S.dmg * 0.5);
          H({ hs: 38, kb: 0.8, big: 2, gd: 60 });
        }
      }
    }
    if (id === 'swap' && f === S.s + 1 && P && o.st !== 'ko') {
      const t = [...me];
      me[0] = it[0];
      me[1] = it[1];
      it[0] = t[0];
      it[1] = t[1];
      q.vel = [0, 0];
      o.vel = [0, 0];
      q.inv = 14;
      this.emit('swap', { i: q.i, x: q.x });
      if (!o.inv && o.st !== 'guard') {
        this.go(o, 'stun', 'swap');
        o.lock = 26;
        o.v = 0;
        o.open = 40;
      }
    }
    if (id === 'mend' && f === S.s + 1) {
      q.hp = Math.min(q.o.max, q.hp + (this.live ? 9 : 14));
      this.emit('mend', { i: q.i });
    }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  reach(q, o) {
    const M = q.M.gb,
      d = Math.abs(o.x - q.x);
    if (q.f <= M.s + M.a && d > 7) q.x += q.dir * 0.34;
    if (q.f === M.s) this.emit('swing', { i: q.i, m: 'gb', pose: 'l3' });
    if (
      q.f > M.s &&
      q.f <= M.s + M.a &&
      d <= M.reach &&
      !(o.inv > 0) &&
      !['ko', 'held', 'hold', 'toss'].includes(o.st) &&
      !(o.grabT > this.t)
    ) {
      if (o.st === 'gb') return this.apart(q, o); // both had the same idea
      this.go(q, 'hold');
      this.go(o, 'held');
      q.v = o.v = 0;
      o.buf = q.buf = null;
      q.vel = [0, 0];
      o.vel = [0, 0];
      o.fling = null;
      q.to = null;
      this.stop = 8;
      this.emit('grab', { i: q.i, x: o.x });
      return;
    }
    if (q.f >= M.s + M.a + M.r + LATE.miss[3]) this.go(q, 'idle');
  }
  apart(q, o) {
    for (const z of [q, o]) {
      this.go(z, 'hurt');
      z.lock = 16;
      z.v = -z.dir * 0.5;
      z.grabT = this.t + 40;
      z.buf = null;
    }
    this.stop = 8;
    this.emit('unhand', { i: o.i, x: (q.x + o.x) / 2 });
  }
  // over the head. Lean on a direction to choose where they go; any attack lets go early
  lift(q, o, I) {
    if (o.st !== 'held' || !this.P) {
      this.go(q, 'idle');
      return;
    }
    const l = Math.hypot(I.ix || 0, I.iy || 0);
    if (l > 0.3) q.to = [I.ix / l, I.iy / l];
    const now = q.f > BREAK && q.buf && 'tlhsu'.includes(q.buf);
    if (!now && q.f < HOLD) return;
    q.buf = null;
    const a = this.P[q.i],
      b = this.P[o.i],
      w = this.bearing(q.i),
      D = q.to || (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.1 ? [Math.cos(w), Math.sin(w)] : [q.dir, 0]);
    b[0] = a[0] + D[0] * 4;
    b[1] = a[1] + D[1] * 4;
    this.go(o, 'stun');
    this.along = D;
    this.hit(q, o, { dmg: q.M.gb.dmg, hs: 38, bs: 0, kb: 0.95, gd: 0, m: 14, big: 2, sp: 1, unblock: 1 }, 'gb');
    this.along = null;
    if (o.st !== 'ko') {
      o.v = 0;
      o.fling = [D[0] * HAUL, D[1] * HAUL];
    }
    o.grabT = this.t + 80;
    this.go(q, 'toss');
    this.emit('toss', { i: q.i, x: o.x, d: D });
  }
  dangle(q, o) {
    if (o.st !== 'hold') {
      this.go(q, 'idle');
      return;
    }
    if (q.buf === 't' && q.f <= BREAK) this.apart(o, q);
  }
  follow(q) {
    if (q.f >= 22) this.go(q, 'idle');
  }
  special(q) {
    q.meter = 0;
    q.buf = null;
    this.go(q, 'sp');
    q.n = 0;
    q.qk = 1;
    const o = this.p[1 - q.i];
    o.brace = 0;
    this.stop = 14;
    this.emit('special', { i: q.i });
    q.qk = 1.15;
    o.brace = 0.3;
  }
  spStep(q, o) {
    const S = q.sp,
      f = q.f,
      on = f > S.s && f <= S.s + S.a,
      d = Math.abs(o.x - q.x),
      k = q.spk,
      H = (dmg, x = {}) => this.hit(q, o, { dmg, hs: 26, bs: 16, kb: 0.5, gd: 34, m: 0, big: 2, sp: 1, ...x }, 'sp');
    if (k === 'cinderhorn' && on) {
      q.x += q.dir * 0.6;
      if (f % 3 === 0) this.emit('trail', { i: q.i, x: q.x });
      if (d < 7 && !q.done) {
        q.done = true;
        this.emit('sig', { i: q.i, sig: 'blaze', x: o.x });
        o.burn = Math.max(o.burn, 60);
        H(24, { kb: 1.05, hs: 36 });
      }
    }
    if (k === 'galewing' && this.P) {
      if (on && (f - S.s) % 7 === 1 && q.n < 3) {
        if (!q.n) q.aim = this.bearing(q.i);
        fan(this, q.i, q.n % 2 ? 2 : 3, q.n % 2 ? 0.7 : 1.4, 0.42, 6, 'feather', { a: q.aim });
        q.n++;
      }
    }
    if (k === 'palisade' && f === S.s + 1) {
      this.emit('quake', { i: q.i, x: q.x });
      if (d < 13) H(20, { unblock: 1, hs: 34, kb: 0.75 });
      q.guard = 100;
    }
    if (k === 'tidecoil' && on) {
      if (d < 16.5) {
        o.x -= Math.sign(o.x - q.x) * 0.3 * (o.st === 'dash' ? 0 : 1);
        if ((f - S.s) % 7 === 0 && d < 11) {
          const w = q.hp;
          H(4.6, { hs: 12, kb: 0, gd: 9 });
          q.hp = Math.min(q.o.max, w + 2.6);
        }
      }
    }
    if (k === 'stingshade' && on && !q.done && d < 15.5) {
      q.done = true;
      if (H(16, { hs: 30 })) o.poison = 180;
    }
    if (k === 'duskmoth' && this.P) {
      if (f === S.s + 1) ring(this, q.i, 7, 0.2, 5, 'dust', { a: this.bearing(q.i) + 0.45, more: { life: 200, w: 0.006 } });
    }
    if (k === 'hollowking' && this.P) {
      if (on && (f - S.s) % 18 === 1 && q.n < 3) {
        fan(this, q.i, 3, 1.6, 0.36, 8, 'pearl', { turn: (q.n - 1) * 0.35 });
        q.n++;
      }
    }
    if (k === 'longwei' && this.P) {
      if (on && (f - S.s) % 14 === 1 && q.n < 3) {
        fan(this, q.i, 1, 0, 0.38, 8, 'pearl', { turn: (q.n - 1) * 0.55, more: { w: (1 - q.n) * 0.01 } });
        q.n++;
      }
    }
    if (k === 'riverjaw' && f === S.s + 1) {
      this.emit('quake', { i: q.i, x: q.x });
      if (this.P) fan(this, q.i, 5, 2, 0.32, 15, 'wave');
    }
    if (k === 'emberskink' && on) {
      if (f % 3 === 0) this.emit('flame', { i: q.i, x: q.x });
      if ((f - S.s) % 6 === 1 && d < 12.5) {
        if (H(3.4, { hs: 14, kb: 0.12, gd: 8 }) && f > S.s + 18) o.burn = 140;
      }
    }
    if (k === 'orchid' && on) {
      q.inv = 2;
      if (d > 7) q.x += q.dir * 0.8;
      if (f % 4 === 0) this.emit('petal', { i: q.i, x: q.x });
      if ((f - S.s) % 7 === 1 && d <= 8.6 && q.n < 4) {
        q.n++;
        H(5.6, { hs: 18, kb: 0.08, gd: 11 });
      }
    }
    if (k === 'kabuto' && on && !q.done) {
      q.x += q.dir * 0.55;
      if (d < 7.4) {
        q.done = true;
        H(19, { unblock: 1, hs: 50, kb: 1.15 });
      }
    }
    // a grip on the throat from across the ring: guards do not help, a dash as the hand comes up does, and so does bursting free
    if (k === 'vorhelm') {
      const t = f - S.s,
        sq = () => {
          this.emit('grip', { i: q.i, x: o.x });
          return H(3, { unblock: 1, hs: 18, kb: 0, big: 1 });
        };
      if (t === 1) {
        q.n = 0;
        if (d < 19 && !o.inv && sq()) {
          q.n = 1;
          o.hang = 1;
        }
      } else if (q.n) {
        if (o.st !== 'hurt') {
          q.n = 0;
          o.hang = 0;
        } else if (t === S.a) {
          q.n = 0;
          o.hang = 0;
          H(11, { unblock: 1, hs: 38, kb: 1.1 });
          this.emit('quake', { i: q.i, x: o.x });
        } else {
          o.v = 0;
          if (t % 10 === 1) sq();
        }
      }
    }
    // up out of reach, a beat to see where it is coming down, the drop, then a ring of orbs
    if (k === 'zephyrax') {
      if (f > 8 && f <= S.s + 10) q.inv = 2;
      if (f === S.s) {
        q.x0 = q.x;
        q.tx = o.x;
      }
      if (f > S.s && f <= S.s + 10) q.x = q.x0 + (clamp(q.tx - q.dir * GAP, -HALF, HALF) - q.x0) * ((f - S.s) / 10);
      if (f === S.s + 10) {
        q.inv = 0;
        this.emit('quake', { i: q.i, x: q.tx });
        if (Math.abs(o.x - q.tx) < 4.5) H(17, { hs: 34, kb: 0.8, gd: 48 });
      }
      if (this.P) {
        if (f === S.s + 13) ring(this, q.i, 6, 0.3, 5.5, 'feather', { a: this.bearing(q.i) });
      }
    }
    if (f >= S.s + S.a + S.r) this.go(q, 'idle');
  }
  // the way from one fighter to the other, on the floor
  bearing(i) {
    const a = this.P[i],
      b = this.P[1 - i];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  }
  shotsStep() {
    if (this.P) fly(this);
  }
  hit(q, o, M, name) {
    if (!this.live) return this.strike(q, o, M, name);
    const t0 = o.took,
      ov = o.v,
      qv = q.v;
    o.v = q.v = 0;
    const r = this.strike(q, o, M, name),
      d = Math.max(0, o.took - t0) / o.o.max;
    this.push(o.i, o.v * q.dir, d, o.st === 'ko' ? 3 : o.st === 'crush' ? 2 : M.big, name);
    if (q.v) this.push(q.i, Math.abs(q.v) * 1.6, 0, 1, 'back');
    if (this.P && r) o.v *= [1.15, 1.7, 2.3][M.big || 0] * (q.rushed ? 1.25 : 1);
    o.v ||= ov;
    q.v ||= qv;
    return r;
  }
  strike(q, o, M, name) {
    if (o.st === 'ko') return false;
    if (o.inv > 0 && !M.unblock) {
      this.emit('miss', { i: o.i });
      if (this.P && o.st === 'dash' && o.f <= 9 && !M.sp && !M.echo && !(o.flurryT > this.t)) {
        o.flurryT = this.t + 90;
        this.go(q, 'stun', 'dodge');
        q.lock = 62;
        q.v = 0;
        q.open = 70;
        q.combo = 0;
        this.brawl?.flurry(o.i);
        this.stop = 12;
        this.emit('flurry', { i: o.i, x: o.x });
      }
      return false;
    }
    if (name === 'h' && o.st === 'h' && !o.done && o.f >= o.M.h.s - 8 && !this.locked && this.human >= 0) {
      this.locked = true;
      this.emit('lock', { i: q.i, x: (q.x + o.x) / 2 });
      {
        // two heavies meet: both are thrown back, whoever wound up longer keeps their feet
        const w = Math.abs((q.held || 0) - (o.held || 0)) < 4 ? -1 : (q.held || 0) > (o.held || 0) ? q.i : o.i;
        for (const z of this.p) {
          this.go(z, 'hurt');
          z.lock = z.i === w ? 8 : 24;
          z.v = -z.dir * (z.i === w ? 0.15 : 0.5);
        }
        this.stop = 12;
        this.locked = false;
        return false;
      }
    }
    // two blows at the same moment: neither wins, and nobody is hurt
    const OM = o.M[o.st];
    if (
      this.P &&
      blow(name) &&
      !M.echo &&
      blow(o.st) &&
      !(q.shoot && name !== 'h') &&
      !(o.shoot && o.st !== 'h') &&
      !o.done &&
      o.f >= OM.s - SAME &&
      o.f <= OM.s + OM.a &&
      Math.abs(o.x - q.x) <= OM.touch
    ) {
      this.emit('clank', { i: q.i, x: (q.x + o.x) / 2, big: name === 'h' || o.st === 'h' ? 1 : 0 });
      for (const z of this.p) {
        this.go(z, 'hurt', 'clank');
        z.lock = 15;
        z.v = -z.dir * 0.42;
      }
      this.stop = 9;
      return false;
    }
    if (!M.unblock && q.rules.some((R) => R.through?.(q, name))) M = { ...M, unblock: 1 };
    const x = (q.x + o.x) / 2 + q.dir * 0.8,
      guarding = o.st === 'guard' || o.st === 'blocked',
      B = M.sp ? { feather: 1 } : 0;
    if (o.st === 'guard' && o.gOn < o.parry && !M.unblock && !(M.sp && !B)) {
      this.emit('parry', { i: o.i, x });
      this.sig('block', o, q, true);
      this.flow(o, 'swing');
      o.meter = Math.min(100, o.meter + 30);
      if (!M.sp) {
        this.go(q, 'stun', 'parry');
        q.lock = 40;
        q.v = -q.dir * 0.16;
        q.open = 60;
      }
      this.stop = 12;
      o.gOn = 50;
      return false;
    }
    let d = M.dmg * q.o.pow * (this.live ? 0.95 : 1);
    const light = name[0] === 'l',
      hv = name === 'h';
    if (light || hv) d *= q.lit || 1;
    if (light && q.T.has('flurry')) d *= 1.3;
    if (hv && q.T.has('sledge')) d *= 1.25;
    if (hv && q.o.style === 'brute') d *= 1.45;
    if (light && o.st === 'h' && o.o.style === 'brute' && o.f <= o.M.h.s + 1) d *= 0.4;
    if (o.o.style === 'runner' && !M.sp && name !== 'sk' && q.rep < 2) d *= 1.35;
    if (hv && q.G.has('coil') && !q.sprung) d *= 1.5;
    if (M.sp && q.T.has('overdrive')) d *= 1.35;
    if (M.sp && o.G.has('canopy')) d *= 0.5;
    if (q.G.has('twist') && q.took > 0) d *= 1.2;
    if (o.open > 0 && q.T.has('counter')) d *= 1.6;
    if (q.T.has('opener') && !q.hits) d *= 2;
    if (q.T.has('finisher') && (this.live ? o.hp < o.o.max * 0.3 : this.left < 3)) d *= 1.35;
    for (const R of q.rules) if (R.dmg) d *= R.dmg(this, q, o, name);
    {
      const D = q.o.drill,
        m = q.o.moves,
        id = light ? m?.light : hv ? m?.heavy : name === 'sk' ? m?.skill : null;
      if (q.o.hands) d *= 1 + 0.05 * q.o.hands;
      if (D && id && D[id]) d *= 1 + 0.1 * D[id];
    }
    if (name === 'sp') d *= q.qk * (1 - o.brace);
    const was = o.st;
    d *= Math.max(0.5, 0.92 ** q.combo);
    if (light) q.rep++;
    else if (hv) q.rep = 0;
    const lim = o.o.style === 'brute' || o.o.style === 'runner' ? 4 : 6,
      stale = light && q.rep > lim;
    if (stale) {
      d *= Math.max(0.4, 1 - 0.15 * (q.rep - lim));
      if (q.rep === lim + 1) this.emit('stale', { i: q.i, x: o.x });
    } // longer than any string: only mashing gets here
    if (guarding && !M.unblock) {
      if (!M.sp && !M.echo) q.con = 1;
      let g =
        ((M.gd * (o.wall || 1) * (name === 'sp' ? 1 - o.brace : 1)) / o.o.grd) *
        (hv && q.G.has('flip') && q.o.flip === 'smash' ? 1.5 : 1) *
        (hv && o.o.style === 'wall' ? 2 : 1);
      g /= 1 + this.worth(o, 'guard');
      for (const R of q.rules) if (hv && R.bite) g *= R.bite;
      if (hv) g = Math.min(g, M.gd > 60 || q.fs === 'grappler' ? SHIELD.breaker : SHIELD.heavy, o.guard > SHIELD.thin ? o.guard - 3 : 999);
      o.guard -= g;
      const chip = o.G.has('jaw') ? 0 : d * (o.o.make?.chip ?? 0.12) * (1 - this.worth(o, 'guard'));
      this.hurt(q, o, chip);
      q.meter = Math.min(100, q.meter + M.m * 0.4 * this.mk(q));
      o.meter = Math.min(100, o.meter + 5 * this.mk(o));
      if (o.guard <= 0) {
        this.shatter(o, x, q.dir * 0.25);
      } else {
        this.emit('block', { i: o.i, x, big: M.big });
        this.sig('block', o, q, false);
        this.flow(o, 'swing');
        this.go(o, 'blocked');
        o.lock = M.bs;
        o.v = q.dir * M.kb * 0.5;
        this.stop = M.big ? 6 : 3;
        if (q.o.style === 'rusher' && !M.sp && !M.echo && ++q.walled2 % 2 === 0) {
          this.go(q, 'stun');
          q.lock = 32;
          q.v = -q.dir * 0.2;
          q.open = 40;
          this.emit('tell', { i: q.i, x: q.x });
        }
      }
      return false;
    }
    if (o.G.has('barrier') && !o.walled) {
      o.walled = true;
      this.emit('wall', { i: o.i, x });
      this.stop = 8;
      o.v = q.dir * 0.1;
      return false;
    }
    q.hits++;
    o.struck++;
    q.combo++;
    q.comboT = 50;
    const om = o.M[o.st],
      ctr = om && om.s != null && o.f <= om.s,
      pun = this.live && !ctr && !(o.daze > 0) && caught(o);
    if (ctr) d *= 1.2;
    if (pun) d *= PUNISH.dmg;
    if (!M.sp && !M.echo) q.con = 2;
    const armor =
      (this.arm(o, name) && name !== 'sp') ||
      (!M.big &&
        !M.sp &&
        (stale ||
          (light && o.st === 'h' && o.o.style === 'brute' && o.f <= o.M.h.s + 1) ||
          (o.st === 'h' && o.G.has('mail')) ||
          (o.st === 'sp' && o.spk === 'cinderhorn')));
    q.meter = Math.min(100, q.meter + M.m * this.mk(q));
    o.meter = Math.min(100, o.meter + d * 0.7 * this.mk(o));
    this.hurt(q, o, d);
    this.sig('took', o, q, d, name);
    this.emit('hit', { i: o.i, x, d, big: M.big || 0, sp: M.sp, ctr, pun, combo: q.combo, m: name });
    this.stop = this.live
      ? (M.sp && M.dmg > 15 ? 16 : M.big === 2 ? 14 : M.big ? 8 : 3) + (pun ? 3 : 0)
      : M.sp && M.dmg > 15
        ? 13
        : M.big === 2
          ? 11
          : M.big
            ? 7
            : 3;
    if (o.st === 'ko') return true;
    this.sig('land', q, o, name, d);
    if (!M.echo) this.flow(q, 'dash');
    if (this.over) return true;
    if (!armor) {
      this.go(o, 'hurt');
      o.lock = M.hs + (ctr && o.o.style === 'brute' ? 18 : 0) + (pun ? PUNISH.lock : 0);
      o.v =
        q.dir *
        M.kb *
        (pun ? PUNISH.kb : 1) *
        (hv && q.G.has('flip') && q.o.flip !== 'smash' ? 1.5 : 1) *
        (o.o.avatar === 'cinderhorn' ? 0.7 : 1);
      if (M.pull) o.v = -q.dir * 0.2;
    }
    if (hv && (q.i === this.human || this.both) && !this.chained && (was === 'stun' || was === 'crush')) {
      this.push(o.i, 0.45, 0, 2, 'chain');
    }
    return true;
  }
  mk(q) {
    return q.T.has('channel') ? 1.4 : 1;
  }
  // ---- one bar, in the live fight: the spin of the top is the health of its fighter ----
  // hp is the spin, and the game keeps it so. One freeze can knock one slot's worth out of it and no more: after that blows only fill the arrow. Start one with a slot or less and it can be your last.
  // floor: what the rival cannot get below this time. shut: they have got there. What you spend on your own swings comes on top, so the floor goes down with it.
  mark() {
    this.marked = this.P;
    for (const q of this.p) {
      q.floor = Math.max(0, q.hp - q.o.max / q.slots);
      q.shut = false;
      q.daze = 0;
      q.dcd = 0;
      q.boost = null;
    }
  }
  spare(o, d) {
    if (!this.P) return Math.max(0, Math.min(d, o.hp - 0.04 * o.o.max));
    if (this.marked !== this.P) this.mark();
    if (o.floor < 0.01 * o.o.max || o.hp - d > o.floor + 0.01) return d;
    d = Math.max(0, o.hp - o.floor);
    if (!o.shut) {
      o.shut = true;
      this.brawl?.pin(o.i, 1);
      this.emit('slot', { i: o.i, x: o.x, last: o.floor <= o.o.max / o.slots });
      this.push(o.i, 0.5, 0, 2, 'slot');
      this.stop = Math.max(this.stop, 14);
      o.daze = DAZE;
      o.open = DAZE + 10;
      o.buf = null;
      this.go(o, 'stun');
      o.lock = DAZE;
      o.v = 0;
    }
    return d;
  }
  hurt(q, o, d) {
    if (this.live && o.hp > 0) d = this.spare(o, d * TOLL * (o.fs === 'assassin' ? 1.05 : 1));
    if (d <= 0) return;
    d = Math.min(d, o.hp);
    o.hp -= d;
    o.took += d;
    if (q) q.dealt += d;
    if (o.hp <= 0.01) {
      if (o.G.has('split') && !o.o.usedSplit) {
        o.o.usedSplit = true;
        o.hp = o.o.max * 0.25;
        this.emit('split', { i: o.i });
        return;
      }
      o.hp = 0;
      o.broke = true;
      this.go(o, 'ko');
      o.v = (q ? q.dir : -o.dir) * 0.5;
      this.emit('ko', { i: o.i, x: o.x });
      this.end('break', o.i);
      if (this.live) {
        this.go(o, 'ko');
        o.v = 0.5;
        this.q = null;
        this.stop = 16;
      } else this.stop = 0;
    }
  }
  after(q, o) {
    if (this.over) return;
    this.sig('tick', q, o);
    if (this.over) return;
    if (q.daze > 0 && q.daze % 13 === 0) this.emit('dizzy', { i: q.i, x: q.x });
    if (q.daze > 0 && --q.daze === 0 && ['hurt', 'stun'].includes(q.st)) {
      this.go(q, 'idle');
      q.inv = 14;
    }
    if (q.st === 'ko') q.daze = 0;
    if (q.hang && o.st !== 'sp') q.hang = 0;
    if (q.cd > 0) q.cd--;
    if (q.dcd > 0) q.dcd--;
    // it waits while they cannot use it
    if (q.boost && !['blocked', 'dash', 'hurt', 'stun'].includes(q.st) && --q.boostT <= 0) q.boost = null;
    if (q.comboT > 0 && --q.comboT === 0) q.combo = 0;
    if (q.slow > 0) q.slow--;
    if (q.open > 0) q.open--;
    if (q.st !== 'dash' && q.inv && !(this.live && q.inv > 2 && --q.inv > 2)) q.inv = 0;
    if (!['guard', 'blocked', 'crush'].includes(q.st)) q.guard = Math.min(100, q.guard + SHIELD.grow * (q.o.make?.guard || 1));
    q.meter = Math.min(100, q.meter + 0.05 * this.mk(q));
    if (q.burn > 0 && q.burn-- % 20 === 0) this.hurt(o, q, 1);
    if (q.poison > 0 && q.poison-- % 22 === 0) this.hurt(o, q, 1);
  }
}
// ---- the rival's hands. lvl 0 is a kid with a chalk circle, 1 is the Hollow King ----
export class Brain {
  constructor(lvl, rnd = Math.random, style = null) {
    this.style = style;
    this.pun = 0;
    this.l = lvl;
    this.r = rnd;
    this.wait = 24;
    this.I = { ...NONE };
    this.hold = 0;
  }
  think(f, i) {
    const q = f.p[i],
      o = f.p[1 - i],
      L = this.l,
      I = this.I;
    I.l = I.h = I.s = I.d = I.u = I.t = 0;
    if (q.st === 'held') {
      I.g = 0;
      if (q.f > 4 && this.r() < 0.01 + 0.05 * L) I.t = 1;
      return I;
    }
    if (o.st === 'tw' && o.f > 26 && o.f < 60 && this.r() < 0.05 + 0.1 * L) {
      I.g = 1;
      this.hold = 14;
      return I;
    }
    if (q.st === 'hurt' && q.meter >= 50 && o.combo >= 2 && this.r() < 0.002 + 0.01 * L) {
      I.d = 1;
      return I;
    }
    if (this.style === 'wall' && q.st === 'blocked') {
      this.pun = 1;
      this.hold = 0;
      this.wait = 1;
      I.g = 0;
      return I;
    }
    if (
      this.style &&
      this.style !== 'brute' &&
      !q.busy &&
      this.hold <= 0 &&
      o.st[0] === 'l' &&
      Math.abs(o.x - q.x) < 10 &&
      this.r() < (this.style === 'runner' ? 0.05 + 0.14 * L : 0.02 + 0.06 * L)
    ) {
      this.pun = 1;
      if (this.style === 'runner' && this.r() < 0.4) {
        I.d = 1;
        I.g = 0;
        I.mv = -Math.sign(o.x - q.x);
      } else {
        I.mv = 0;
        I.g = 1;
        this.hold = 16 + this.r() * 12;
      }
      return I;
    }
    if (this.hold > 0) {
      this.hold--;
      return I;
    }
    if (--this.wait > 0) return I;
    const r = this.r,
      d = Math.abs(o.x - q.x),
      to = Math.sign(o.x - q.x);
    I.g = 0;
    I.mv = 0;
    I.hh = r() < 0.55 ? 1 : 0;
    this.wait = Math.round(4 + (1 - L) * 15 * (0.6 + 0.8 * r()));
    const M = o.M[o.st],
      threat = (M && o.f <= M.s + 1 && d < (M.touch ?? (M.reach || 10) + 1.2) + 0.3) || (o.st === 'sp' && d < 14);
    if (this.pun && !q.busy && d < 9.5) {
      this.pun = 0;
      I.l = 1;
      this.wait = 2;
      return I;
    }
    // a boost is there to be used
    if (q.boost && !threat && !q.busy && r() < 0.25 + 0.5 * L) {
      if (q.boost === 'swing' && d < 9.5) {
        I[r() < 0.5 ? 'h' : 'l'] = 1;
        return I;
      }
      if (q.boost === 'dash' && d < 11 && q.dcd <= 0 && r() < 0.35) {
        I.d = 1;
        I.mv = r() < 0.5 ? to : -to;
        return I;
      }
    }
    if (threat && r() < (0.1 + 0.62 * L) * (this.style === 'brute' ? 0.7 : this.style === 'wall' ? 1.3 : 1)) {
      if ((o.st === 'h' && r() < 0.3 + 0.4 * L) || (o.st === 'sp' && r() < 0.6)) {
        I.d = 1;
        I.mv = -to;
      } else {
        I.g = 1;
        this.hold = o.st === 'sp' ? 30 : 12 + r() * 8;
      }
      return I;
    }
    if (styleThink(f, q, o, I, r, L, d, to, (n) => (this.hold = n))) return I;
    if (
      q.meter >= 100 &&
      r() < 0.3 + 0.5 * L &&
      d <
        {
          cinderhorn: 15,
          galewing: 22,
          palisade: 12,
          tidecoil: 10.5,
          stingshade: 14.5,
          duskmoth: 14,
          hollowking: 20,
          vorhelm: 18,
          zephyrax: 24,
          longwei: 22,
          riverjaw: 19,
          emberskink: 11.5,
          orchid: 15,
          kabuto: 14,
        }[q.spk]
    ) {
      I.s = 1;
      return I;
    }
    if (q.M.sk && q.cd <= 0 && r() < 0.06 + 0.3 * L) {
      const id = q.M.sk.id;
      if (
        id === 'mend'
          ? q.hp < q.o.max * 0.6 && d > 11
          : id === 'bolt'
            ? d > 9
            : id === 'hook'
              ? d > 9 && d < 23 && o.st !== 'guard'
              : id === 'slab'
                ? d < 15 && o.st !== 'dash'
                : id === 'pound'
                  ? d < 17
                  : id === 'swap'
                    ? d < 20 && r() < 0.5
                    : id === 'shock'
                      ? d < 10.5
                      : d < 18
      ) {
        I.u = 1;
        return I;
      }
    }
    if (q.st[0] === 'l' && q.M[q.st]?.next && (q.con === 2 || (q.con === 1 && r() < 0.3) || (q.shoot && q.swung))) {
      if (r() < 0.35 + 0.6 * L) {
        I.l = 1;
        this.wait = 3;
      }
      return I;
    }
    const open = ['stun', 'crush'].includes(o.st) || (M && o.f > M.s + M.a);
    // habits: most of the time a rival does its own thing
    if (this.style && !open && r() < 0.55 + 0.3 * L) {
      const x = r();
      if (this.style === 'brute') {
        if (d < 10) {
          if (x < 0.9) I.h = 1;
          else I.mv = to;
        } else I.mv = to;
        return I;
      }
      if (this.style === 'wall') {
        if (d < 10) {
          if (x < 0.8) {
            I.g = 1;
            this.hold = 18 + r() * 22;
          } else I.l = 1;
        } else if (x < 0.7) I.mv = to;
        return I;
      }
      if (this.style === 'rusher') {
        if (d < 8.2) I.l = 1;
        else {
          I.mv = to;
          if (x < 0.45) I.d = 1;
        }
        return I;
      }
      if (this.style === 'runner') {
        if (d < 11) {
          I.mv = -to;
          if (x < 0.5) I.d = 1;
          else if (x > 0.85) I.l = 1;
        } else if (x < 0.1) I.mv = to;
        return I;
      }
    }
    if (
      d < 9 &&
      !['guard', 'dash'].includes(o.st) &&
      r() < 0.15 + 0.4 * L &&
      { cinderhorn: q.sig >= 100, palisade: q.sig >= 90, orchid: q.sig >= 4, emberskink: q.sig > 65, galewing: q.sig >= 5 }[q.o.avatar]
    ) {
      I.h = 1;
      return I;
    }
    if (d < 8.2) {
      const x = r();
      if (open && x < 0.5 + 0.4 * L) {
        I[o.st === 'stun' || o.st === 'crush' ? 'h' : 'l'] = 1;
        return I;
      }
      if (o.st === 'guard' && x < 0.35 + 0.3 * L) {
        I[f.P && r() < 0.3 + 0.3 * L ? 't' : 'h'] = 1;
        return I;
      }
      if (f.P && x > 0.94 && !(o.grabT > f.t)) {
        I.t = 1;
        return I;
      }
      if (x < 0.38 + 0.12 * L) I.l = 1;
      else if (x < 0.54 + 0.1 * L) I.h = 1;
      else if (x < 0.72) {
        I.g = 1;
        this.hold = 10 + r() * 14;
      } else if (x < 0.84) {
        I.d = 1;
        I.mv = -to;
      } else {
        I.mv = -to;
        this.wait += 6;
      }
    } else if (d < 11.2) {
      const x = r();
      if (x < 0.55 + 0.2 * L) I.mv = to;
      else if (x < 0.72) I.h = 1;
      else if (x < 0.85) {
        I.d = 1;
        I.mv = to;
      }
    } else {
      I.mv = to;
      if (r() < 0.12 + 0.25 * L) I.d = 1;
    }
    return I;
  }
}
