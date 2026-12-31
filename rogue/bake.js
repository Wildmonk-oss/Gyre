// The battle baker with three additions: launches the player has a say in, gimmicks, and a pause whenever the avatars come out.
import { Baker } from '../baker.js';
import { rng } from '../physics.js';
import { launcherRpm } from '../parts.js';
import { Gimmicks } from './gimmicks.js';
import './stadiums.js';
// Five ways to let go, the ones players really use. Every one is only a place, a push, a lean and a spin; the physics makes the path.
// r: how far out you let go, as a share of the ring. v: the push, metres a second. turn: radians round from straight in, toward the way its spin will carry it.
// lean: degrees, over toward the middle, the way a banked launcher holds it. rpm: what the trick costs the pull.
export const STANCES = {
  flat: {
    name: 'Flat',
    note: 'Level, over the middle. Starts with the most spin and loses the least.',
    r: 0.24,
    v: 0.16,
    turn: 0,
    lean: 0.4,
    rpm: 1.02,
  },
  bank: {
    name: 'Bank',
    note: 'Tipped to match the slope. Circles the middle, so it is hard to line up. Costs a little spin.',
    r: 0.42,
    v: 0.35,
    turn: 1.5,
    lean: 8,
    rpm: 1,
  },
  slide: {
    name: 'Slide',
    note: 'Pushed forward as you pull. Straight onto the rail: the fastest start, and it costs some spin.',
    r: 0.45,
    v: 1.5,
    turn: 2.2,
    lean: 3,
    rpm: 0.97,
  },
  snipe: {
    name: 'Snipe',
    note: 'Thrown straight across. If your first hit lands early, it throws them and takes 7% of their spin. It misses a top that is circling.',
    r: 0.7,
    v: 1.5,
    turn: 0,
    lean: 2,
    rpm: 0.98,
  },
  flash: {
    name: 'Flash',
    note: 'Steep and wild. The tilt burns the most spin, but your first hit gets under them: it throws them far and takes 13% of theirs.',
    r: 0.6,
    v: 1.05,
    turn: 0.9,
    lean: 18,
    rpm: 1,
  },
};
export const BEST = { attack: 'slide', defense: 'flat', stamina: 'flat', balance: 'bank' }; // what suits each kind of top, until you choose
// a: where round the ring you let go. shaky: 0 goes exactly where it was meant to, 1 is a poor pull
export function release(ar, def, spec, S, a, shaky, rpm, r) {
  const g = () => (r() + r() + r() - 1.5) * shaky,
    way = spec.spin > 0 ? -1 : 1,
    A = a + g() * 0.1,
    R = Math.min(ar.polar(A, ar.R) * S.r * (1 + g() * 0.12), ar.lid ? Math.max(0.02, ar.polar(A, ar.lid.ro) - 0.029) : 9),
    x = Math.cos(A),
    y = Math.sin(A),
    h = A + Math.PI - way * S.turn + g() * 0.3,
    v = S.v * (1 + g() * 0.2) * (ar.open ? 0.4 : 1);
  return {
    x: x * R,
    y: y * R,
    z: 0.02,
    vx: Math.cos(h) * v,
    vy: Math.sin(h) * v,
    vz: -0.3,
    tilt: Math.max(0, S.lean + Math.abs(g()) * 3),
    dir: (A * 180) / Math.PI - 90,
    phase: r() * 6.283,
    rpm: launcherRpm(def, rpm, 'winder') * S.rpm,
  };
}
export class RogueBaker extends Baker {
  constructor(cfg) {
    super(cfg);
    const r = rng(cfg.seed * 7919 + 13),
      s = this.sim,
      L = cfg.launch || {},
      first = cfg.pulls?.[0]?.angle ?? r() * 6.283;
    s.shut = true; // once they are in, the dome is closed over them
    this.defs.forEach((d, i) => {
      const q = cfg.pulls?.[i] || {},
        S = STANCES[q.stance] || STANCES.bank,
        a = i ? (q.angle ?? first + Math.PI + (r() - 0.5) * 1.4) : first;
      s.launch(i, release(this.ar, d, cfg.specs[i], S, a, q.shaky ?? 0.5, (L.rpm ?? 10000) * (q.power ?? 1), r));
    });
    if (cfg.solo) s.bodies[1].active = false; // a look at where it would go, with nobody else there
    const q = (s.dice = { s: (cfg.seed % 2147483646) + 1 });
    s.rand = () => (q.s = (q.s * 16807) % 2147483647) / 2147483647; // chance kept where a rewind can reach it (rewind.js)
    this.hook = new Gimmicks(s, cfg);
  }
  chunk(d) {
    this.hook.chunkEnd();
    if (this.sim.over && this.sim.t > this.sim.over.t + 1.4 && !this.done) {
      this.done = true;
      this.why = 'rest';
      this.hook.finish();
    }
    if (!this.done && this.sim.t >= 45 && !this.sim.over) this.judge();
    return super.chunk(d);
  }
  // nobody sits through a stalemate: after 34 seconds the faster top takes it
  judge() {
    const s = this.sim,
      [a, b] = s.bodies,
      w = Math.abs(a.spin) / a.spin0 >= Math.abs(b.spin) / b.spin0 ? 0 : 1;
    s.over = { winner: w, how: 'Time', t: s.t };
  }
}
