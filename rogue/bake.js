// The battle baker with three additions: launches the player has a say in, gimmicks, and a pause whenever the avatars come out.
import { Baker } from '../baker.js';
import { openers, rng } from '../physics.js';
import { launcherRpm } from '../parts.js';
import { Gimmicks } from './gimmicks.js';
import { ROUND } from './stadiums.js';
export const STANCES = { center: { name: 'Hold centre', note: 'Drops in upright and slow. Best for stamina.', v: .35, tilt: .5, rpm: 1 }, strike: { name: 'Straight at them', note: 'Fast and direct. First hit lands early and hard.', v: 1.6, tilt: 1.2, rpm: .985 }, sweep: { name: 'Sweep the wall', note: 'Rides the edge first. Feeds rail and coil gimmicks.', v: 1.4, tilt: 1.4, rpm: .99, turn: 1.1 } };
export class RogueBaker extends Baker {
  constructor(cfg) {
    super(cfg); const r = rng(cfg.seed * 7919 + 13), s = this.sim, L = openers(cfg.specs.length, this.ar, r, cfg.launch || {});
    L.forEach((o, i) => { const q = cfg.pulls?.[i] || {}, S = STANCES[q.stance] || STANCES.sweep, sp = Math.hypot(o.vx, o.vy) * S.v, f = L[1 - i], h = S === STANCES.strike && f ? Math.atan2(f.y - o.y, f.x - o.x) : Math.atan2(o.vy, o.vx) + (S.turn || 0); s.launch(i, { ...o, tilt: o.tilt * S.tilt, vx: Math.cos(h) * sp, vy: Math.sin(h) * sp, rpm: launcherRpm(this.defs[i], o.rpm, 'winder') * S.rpm * (q.power ?? 1) }); });
    const q = s.dice = { s: cfg.seed % 2147483646 + 1 }; s.rand = () => (q.s = q.s * 16807 % 2147483647) / 2147483647; // chance kept where a rewind can reach it (rewind.js)
    this.hook = new Gimmicks(s, cfg);
  }
  chunk(d) {
    this.hook.chunkEnd(); if (this.sim.over && this.sim.t > this.sim.over.t + 2.4 && !this.done) { this.done = true; this.why = 'rest'; this.hook.finish(); }
    if (!this.done && this.sim.t >= (this.hook.live ? ROUND : 45) && !this.sim.over) this.judge(); const h = this.hook; const self = this, was = h.held; if (!was) this.hold = null;
    const orig = h.clash; h.clash = (s, e) => { orig.call(h, s, e); if (h.held) self.hold = h.held; }; const c = super.chunk(d); h.clash = orig; return c;
  }
  // nobody sits through a stalemate: after 34 seconds the faster top takes it
  judge() { const s = this.sim, [a, b] = s.bodies, w = Math.abs(a.spin) / a.spin0 >= Math.abs(b.spin) / b.spin0 ? 0 : 1; s.over = { winner: w, how: 'Time', t: s.t }; }
  resolve(r) { this.hook.chunkEnd(); const d = this.hook.resolve(r); this.hold = null; return d; }
}
