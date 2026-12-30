// The rule behind each avatar's gauge. q is the owner, o the rival, f the Fight. q.sig is the gauge, 0 to 100 (or a count, where the kit has pips).
//   tick: every frame.  dmg: multiplies a hit about to land.  land: after it has.  swing: a move goes active.  block: q has blocked (or parried) one of o's.  took: q has been hurt
import { put } from './bullets.js';
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const light = (n) => n[0] === 'l';
const poke = (f, q, o, dmg, x = {}) =>
  f.hurt(q, o, dmg * q.o.pow) || f.emit('hit', { i: o.i, x: o.x, d: dmg, big: 1, sp: 1, combo: q.combo, m: 'x', ...x });
export const SIG = {
  cinderhorn: {
    tick(f, q) {
      const fwd = q.st === 'move' && q.mv === q.dir ? 1.5 : q.st === 'dash' && q.dd === q.dir ? 2.4 : -0.1;
      q.sig = cl(q.sig + fwd, 0, 100);
      if (q.st !== 'h') q.lit = false;
    },
    begin(f, q, n) {
      if (n === 'h' && q.sig >= 100) {
        q.lit = true;
        q.sig = 0;
        f.emit('sig', { i: q.i, sig: 'stoke', x: q.x });
      }
    },
    dmg: (f, q, o, n) => (n === 'h' && q.lit ? 1.45 : 1),
    arm: (q) => q.lit,
    land(f, q, o, n) {
      if (n === 'h' && q.lit) {
        o.burn = 130;
        f.emit('sig', { i: q.i, sig: 'blaze', x: o.x });
      } else if (n === 'sp') o.burn = 130;
      else q.sig = cl(q.sig + 7, 0, 100);
    },
    took(f, q) {
      q.sig = cl(q.sig + 6, 0, 100);
    },
  },
  galewing: {
    land(f, q, o, n) {
      if (light(n)) q.sig = Math.min(6, q.sig + 1);
      else if (n === 'h' && q.sig) {
        const k = q.sig;
        q.sig = 0;
        f.emit('sig', { i: q.i, sig: 'recall', x: o.x, n: k });
        poke(f, q, o, 2.6 * k);
      }
    },
  },
  palisade: {
    block(f, q, o, parry) {
      q.sig = cl(q.sig + (parry ? 60 : 30), 0, 100);
      f.emit('sig', { i: q.i, sig: 'store', x: q.x });
    },
    begin(f, q, n) {
      q.full = n === 'h' && q.sig >= 100;
    },
    through: (q, n) => n === 'h' && q.full,
    dmg: (f, q, o, n) => (n === 'h' ? 1 + 0.007 * q.sig : 1),
    land(f, q, o, n) {
      if (n === 'h' && q.sig > 20) {
        f.emit('sig', { i: q.i, sig: 'release', x: o.x, n: q.sig });
        q.sig = 0;
      }
    },
  },
  tidecoil: {
    tick(f, q) {
      q.sig = 50 - 50 * Math.cos((f.t / 150) * Math.PI * 2);
      q.high = q.sig > 62;
    },
    dmg: (f, q) => (q.high ? 1.35 : 1),
    land(f, q, o, n, d) {
      if (q.high && n !== 'sp') {
        f.heal(q, d * 0.4);
        f.emit('sig', { i: q.i, sig: 'drink', x: o.x });
      }
    },
  },
  stingshade: {
    tick(f, q) {
      if (q.st === 'dash') q.sig = 100;
      else q.sig = Math.max(0, q.sig - 2.1);
    },
    dmg: (f, q, o, n) => (q.sig > 0 && n !== 'sp' ? 1.55 : 1),
    land(f, q, o, n) {
      if (q.sig > 0 && n !== 'sp') {
        q.sig = 0;
        o.poison = Math.max(o.poison, 110);
        f.emit('sig', { i: q.i, sig: 'ambush', x: o.x });
      }
    },
  },
  duskmoth: {
    tick(f, q) {
      q.sig = (f.shells || []).filter((s) => s.i === q.i && s.kind === 'mine').length;
    },
    dmg: (f, q, o) => (o.slow > 0 ? 1.2 : 1),
    swing(f, q, o, n, M) {
      if ((n === 'h' || (light(n) && !M.next)) && q.sig < 3)
        if (f.P) {
          const a = f.bearing(q.i);
          put(f, q.i, f.P[q.i][0] + Math.cos(a) * 4.5, f.P[q.i][1] + Math.sin(a) * 4.5, 0, 0, 0, 'mine', { life: 170, r: 3.4 });
        }
    },
  },
  longwei: {
    tick(f, q) {
      q.sig = (f.shells || []).some((s) => s.i === q.i && s.kind === 'orb') ? 0 : 100;
    },
    swing(f, q, o, n) {
      if (n === 'h' && q.sig >= 100) if (f.P) put(f, q.i, ...f.P[q.i], f.bearing(q.i), 0.62, 4.6, 'orb', { life: 260, back: 30 });
    },
  },
  riverjaw: {
    tick(f, q) {
      q.soak = Math.max(0, (q.soak || 0) - 0.07);
      q.sig = cl(q.soak * 4, 0, 100);
    },
    took(f, q, o, d) {
      q.soak = Math.min(25, (q.soak || 0) + d * 0.6);
    },
    land(f, q, o, n, d) {
      const h = Math.min(q.soak || 0, d * 0.7);
      if (h > 0.5) {
        q.soak -= h;
        f.heal(q, h);
        f.emit('sig', { i: q.i, sig: 'soak', x: q.x });
      }
    },
  },
  emberskink: {
    tick(f, q) {
      q.sig = Math.max(0, q.sig - 0.12);
    },
    dmg: (f, q, o, n) => 1 + 0.004 * q.sig,
    land(f, q, o, n) {
      if (n === 'h') {
        if (q.sig > 25) {
          const k = q.sig;
          q.sig = 0;
          o.burn = Math.max(o.burn, k * 1.6);
          f.emit('sig', { i: q.i, sig: 'vent', x: o.x, n: k });
          poke(f, q, o, k * 0.06);
        }
      } else if (n !== 'sp') {
        q.sig += 11;
        if (q.sig >= 100) {
          q.sig = 0;
          f.emit('sig', { i: q.i, sig: 'overheat', x: q.x });
          f.hurt(o, q, 7);
          if (q.st !== 'ko') q.burn = 60;
        }
      }
    },
  },
  orchid: {
    chain(f, q) {
      if (q.fresh <= 4) {
        q.sig = Math.min(4, q.sig + 1);
        f.emit('sig', { i: q.i, sig: 'petal', x: q.x, n: q.sig });
      }
    },
    dmg: (f, q) => 1 + 0.07 * q.sig,
    land(f, q, o, n) {
      if (n === 'h' && q.sig >= 4) {
        q.sig = 0;
        f.emit('sig', { i: q.i, sig: 'bloom', x: o.x });
        poke(f, q, o, 11, { big: 2 });
      }
    },
    took(f, q) {
      if (q.sig > 0) q.sig = Math.max(0, q.sig - 0.5);
    },
  },
  kabuto: {
    begin(f, q) {
      q.sig = 0;
    },
    tick(f, q) {
      if (q.st !== 'h' && q.sig > 0) q.sig = Math.max(0, q.sig - 5);
    },
    hold(f, q, I, M) {
      if (q.st === 'h' && I.hh && q.f === M.s - 2 && q.sig < 100) {
        q.sig = Math.min(100, q.sig + 2.4);
        q.dug = true;
        return true;
      }
      q.dug = false;
    },
    arm: (q) => q.dug,
    dmg: (f, q, o, n) => (n === 'h' ? 1 + 0.007 * q.sig : 1),
  },
  hollowking: {
    swing(f, q, o, n, M) {
      (q.echo ||= []).push({ t: 26, M, x: q.x, dir: q.dir });
      q.sig = 100;
    },
    tick(f, q, o) {
      q.sig = Math.max(0, q.sig - 3.8);
      if (!q.echo) return;
      for (const e of q.echo)
        if (--e.t === 0) {
          f.emit('sig', { i: q.i, sig: 'echo', x: e.x + e.dir * 3, dir: e.dir });
          if ((o.x - e.x) * e.dir > 0 && Math.abs(o.x - e.x) <= e.M.reach)
            f.hit(
              q,
              o,
              { ...e.M, dmg: e.M.dmg * (q.hp < q.o.max * 0.5 ? 0.45 : 0.27), big: 0, kb: 0.1, hs: 12, gd: e.M.gd * 0.4, m: 0, echo: 1 },
              'echo',
            );
        }
      q.echo = q.echo.filter((e) => e.t > 0);
    },
  },
  vorhelm: {
    tick(f, q, o) {
      const far = Math.abs(o.x - q.x) > 9.5;
      if (q.pull > 0) {
        q.pull--;
        if (Math.abs(o.x - q.x) > 7.4 && !(o.inv > 0)) o.x += Math.sign(q.x - o.x) * 0.7;
        return;
      }
      q.sig = cl(q.sig + (far ? 0.9 : -0.15), 0, 100);
      if (far) o.meter = Math.max(0, o.meter - 0.1);
      if (q.sig >= 100 && !q.busy && !['ko', 'hurt'].includes(o.st)) {
        q.sig = 0;
        q.pull = 30;
        f.emit('sig', { i: q.i, sig: 'drag', x: o.x });
      }
    },
  },
  zephyrax: {
    tick(f, q, o) {
      q.sig = Math.min(100, q.sig + (q.hp < q.o.max * 0.5 ? 1.1 : 0.8));
      if (q.sig >= 100 && q.st !== 'sp' && o.st !== 'hurt') {
        q.sig = 0;
        if (f.P) put(f, q.i, ...f.P[q.i], f.bearing(q.i), 0.3, 6, 'pearl');
        f.emit('sig', { i: q.i, sig: 'mark', x: o.x });
      }
    },
  },
};
// what a rival's style, or a boss's trick, adds on top
export const TWIST = {
  iron: {
    arm: (q, n) => light(n) && !q.dented,
    took(f, q, o, d, n) {
      if (n === 'h' || n === 'sp') q.dented = true;
    },
    tick(f, q) {
      if (q.st === 'crush') q.dented = true;
    },
  },
  grudge: {
    tick(f, q) {
      if (!q.mad && q.hp < q.o.max * 0.5) {
        q.mad = true;
        q.o.spd *= 1.2;
        f.emit('sig', { i: q.i, sig: 'mad', x: q.x });
      }
    },
    dmg: (f, q) => (q.mad ? 1.3 : 1),
  },
  counter: {
    block(f, q) {
      q.cocked = 90;
      f.emit('sig', { i: q.i, sig: 'cocked', x: q.x });
    },
    tick(f, q) {
      if (q.cocked > 0) q.cocked--;
    },
    dmg: (f, q) => (q.cocked > 0 ? 1.5 : 1),
    land(f, q) {
      q.cocked = 0;
    },
  },
  feint: {
    begin(f, q, n) {
      q.late = n === 'h' ? Math.floor(f.rnd() * 16) : 0;
    },
    hold(f, q, I, M) {
      if (q.st === 'h' && q.late > 0 && q.f === M.s - 2) {
        q.late--;
        return true;
      }
    },
  },
  siphon: {
    land(f, q, o, n) {
      const k = Math.min(o.meter, n === 'h' ? 14 : 6);
      o.meter -= k;
      q.meter = Math.min(100, q.meter + k);
      if (k > 1) f.emit('sig', { i: q.i, sig: 'siphon', x: o.x });
    },
  },
  graves: {
    tick(f, q, o) {
      q.gv = (q.gv ?? 80) - (q.hp < q.o.max * 0.5 ? 1.5 : 1);
      if (q.gv <= 0 && q.st !== 'sp') {
        q.gv = 170;
        const s = Math.sign(o.x - q.x) || 1;
        if (f.P) {
          for (let n = -1; n < 2; n++) put(f, q.i, ...f.P[q.i], f.bearing(q.i) + n * 0.7, 0.28, 5, 'pearl');
        }
        f.emit('sig', { i: q.i, sig: 'graves', x: o.x });
      }
    },
  },
  express: {
    tick(f, q, o) {
      q.tr = (q.tr ?? 100) - 1;
      if (q.tr <= 0 && !q.busy && Math.abs(o.x - q.x) > 8.5) {
        q.tr = 210;
        q.dir = o.x >= q.x ? 1 : -1;
        f.go(q, 'tw');
        f.emit('sig', { i: q.i, sig: 'whistle', x: q.x });
      }
    },
  },
};
