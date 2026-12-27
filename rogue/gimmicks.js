// Gyrebound's moving parts, run inside the physics. Each gimmick changes the actual top (its outline, tip, momentum or pieces);
// nothing here decides a battle by itself. The same class spots the hits that are big enough to call the avatars out.
import { omega, frame, slope, RATE } from '../physics.js';
import { N } from '../parts.js';
const X = 0, V = 3, L = 6, A = 19, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// scale the spin about the top's own axis
export function scaleSpin(b, k) { const s = b.s, La = s[L] * s[A] + s[L + 1] * s[A + 1] + s[L + 2] * s[A + 2], d = (k - 1) * La; for (let i = 0; i < 3; i++) s[L + i] += d * s[A + i]; omega(b); b.spin = La * k * b.iIa; }
// calm the wobble: keep the spin, shrink everything across the axis
export function calm(b, k) { const s = b.s, La = s[L] * s[A] + s[L + 1] * s[A + 1] + s[L + 2] * s[A + 2]; for (let i = 0; i < 3; i++) { const ax = La * s[A + i]; s[L + i] = ax + (s[L + i] - ax) * k; } omega(b); }

// lean the whole top back toward upright by a share k of its tilt, momentum and all
export function upright(b, k) {
  const s = b.s, ax = s[A], ay = s[A + 1], h = Math.hypot(ax, ay); if (h < 1e-4) return; const an = k * Math.atan2(h, s[A + 2]), ux = ay / h, uy = -ax / h, c = Math.cos(an / 2), n = Math.sin(an / 2), qx = ux * n, qy = uy * n, [w, x, y, z] = [s[9], s[10], s[11], s[12]];
  s[9] = c * w - qx * x - qy * y; s[10] = c * x + qx * w + qy * z; s[11] = c * y - qx * z + qy * w; s[12] = c * z + qx * y - qy * x;
  const C = Math.cos(an), S = Math.sin(an), [lx, ly, lz] = [s[L], s[L + 1], s[L + 2]], d = (ux * lx + uy * ly) * (1 - C); s[L] = lx * C + uy * lz * S + ux * d; s[L + 1] = ly * C - ux * lz * S + uy * d; s[L + 2] = lz * C + (ux * ly - uy * lx) * S; frame(s); omega(b);
}

export class Gimmicks {
  constructor(sim, cfg) {
    this.sim = sim; this.cfg = cfg; this.ei = 0; this.lastHit = -99; this.lastClash = -1; this.clashes = 0; this.max = cfg.maxClashes ?? 6; this.held = null; this.contact = -99;
    this.g = cfg.specs.map(s => ({ has: new Set(s.gm || []), charge: 0, hits: 0 })); this.pre = cfg.specs.map(() => null);
    const old = sim.burst.bind(sim); sim.burst = (b, how = 'Burst') => { const q = this.g[b.id]; if (how === 'Burst' && this.early()) { b.clicks = 2; b.lockPhi = 2 / 3; b.slip = 0; return; } if (how === 'Burst' && q?.has.has('split') && !q.split) this.split(b, old); else old(b, how); };
    // no battle ends before the avatars have met once: a top that would drop early is caught and set back on its tip
    const kill = sim.kill.bind(sim); sim.kill = (b, how) => { if (how === 'Spin out' && this.early() && b.active) { b.downT = 0; upright(b, 0.9); calm(b, 0.3); const k = Math.abs(b.spin) / b.spin0; if (k < 0.45) { if (Math.abs(b.spin) < 1) return kill(b, how); scaleSpin(b, 0.45 / k); } b.s[V + 2] = 0.25; return; } kill(b, how); };
  }
  early() { return this.max > 0 && this.clashes === 0 && this.sim.t < 9; }
  say(b, k, extra) { this.sim.events.push({ type: 'gim', k, t: this.sim.t, a: b.id, p: [b.s[X], b.s[X + 1], b.s[X + 2]], ...extra }); }
  chunkEnd() { this.ei = 0; }
  after(s) {
    if (s.hitF > 0) this.contact = s.n;
    if ((s.n & 7) === 0 && s.n - this.contact > 12) for (let i = 0; i < s.tops; i++) { const b = s.bodies[i], q = b.s; this.pre[i] = [b.spin, q[V], q[V + 1], q[V + 2]]; }
    if ((s.n & 31) === 0) this.slow(s, 32 / RATE);
    for (; this.ei < s.events.length; this.ei++) { const e = s.events[this.ei]; if (e.type === 'hit') this.hit(s, e); }
  }
  slow(s, dt) {
    if (s.t > 15) s.airK = 1 + (s.t - 15) * 0.4;            // overtime: the air thickens so nobody waits it out
    // two tops that keep missing each other are drawn together, harder the longer it has been
    { const [a, b] = s.bodies, w = s.t - Math.max(0, this.lastClash) - 2.6; if (w > 0 && this.clashes < this.max && a.active && b.active && a.alive && b.alive) { const dx = b.s[X] - a.s[X], dy = b.s[X + 1] - a.s[X + 1], l = Math.hypot(dx, dy) + 1e-6, dv = Math.min(2.4, 0.5 + 0.5 * w) * dt; if (l > 0.052) for (const [q, g] of [[a, 1], [b, -1]]) { q.s[V] += g * dx / l * dv; q.s[V + 1] += g * dy / l * dv; } } }
    for (let i = 0; i < s.tops; i++) {
      const b = s.bodies[i], q = this.g[i], k = b.spin0 ? Math.abs(b.spin) / b.spin0 : 0;
      if (q.split) { const c = q.core; if (c.active) { b.s.set(c.s); b.spin = c.spin; } continue; } if (!b.active || !b.alive) continue;
      // while there is real spin left the avatar keeps its top on its feet and inside the ring for the opening exchange; after that, physics wins
      if (k > 0.24 && b.s[A + 2] < 0.975) upright(b, Math.min(0.5, dt * (s.t < 6 ? 14 : 8) * Math.min(1, k * 1.6)));
      if (s.t < 3 || this.early()) { const x = b.s[X], y = b.s[X + 1], r = Math.hypot(x, y), R = s.arena.polar(Math.atan2(y, x), s.arena.R) - b.def.Rm * 1.05, o = (x * b.s[V] + y * b.s[V + 1]) / (r + 1e-6); if (r > R && o > 0) for (let i = 0; i < 2; i++) b.s[V + i] -= 1.5 * o * b.s[X + i] / r; }
      if (q.has.has('barrier')) { if (!q.out && k > 0.55 && (b.railT > 0.02 || s.t > 1.2)) this.barrier(b, q, true); else if (q.out && k < 0.38) this.barrier(b, q, false); }
      if (q.has.has('coil')) { const sp = Math.hypot(b.s[V], b.s[V + 1]); q.charge = Math.min(1, q.charge + dt * (b.onRail > 0.5 ? 2.6 : sp * 0.55)); }
    }
  }
  // the ring of guards slides out and fills the notches, so the rim turns almost round and blows glance off it
  barrier(b, q, on) {
    const C = b.c; if (on) { let mx = 0; for (let i = 0; i < N; i++) if (C.R[i] > mx) mx = C.R[i]; const to = mx - 0.0004; q.add = new Float64Array(N); for (let i = 0; i < N; i++) { const d = to - C.R[i]; if (d > 0) { q.add[i] = d; C.R[i] = to; } } }
    else for (let i = 0; i < N; i++) C.R[i] -= q.add[i];
    for (let i = 0; i < N; i++) slope(C, i); b.Rm = Math.max(...C.R) + 1e-5; q.out = on; b.dent += 1e-6; this.say(b, 'barrier', { on });
  }
  split(b, burst) {
    const s = this.sim, q = this.g[b.id], n0 = s.events.length, f = this.foe(b); b.alive = false; const at = s.bodies.length; burst(b, 'Split'); b.alive = true; b.active = false; s.events.length = n0;
    const [ring, core] = [s.bodies[at], s.bodies[at + 1]]; q.split = true; q.core = core; scaleSpin(core, 1.35); calm(core, 0.2); core.s[V + 2] = Math.min(core.s[V + 2], 0.05); core.s[V] *= 0.3; core.s[V + 1] *= 0.3;
    if (f && ring) { const dx = f.s[X] - ring.s[X], dy = f.s[X + 1] - ring.s[X + 1], l = Math.hypot(dx, dy) + 1e-6; ring.s[V] = dx / l * 2.6; ring.s[V + 1] = dy / l * 2.6; ring.s[V + 2] = 0.35; }
    this.say(b, 'split');
  }
  foe(b) { const o = this.sim.bodies[b.id ? 0 : 1]; return o && o.active ? o : null; }
  hit(s, e) {
    if (e.b < 0) return; const own = i => s.bodies[i]?.owner, ia = own(e.a), ib = own(e.b); if (ia === ib) return;
    for (const i of [ia, ib]) {
      const b = s.bodies[i], q = this.g[i], p = this.pre[i], o = s.bodies[i ? 0 : 1]; if (!q || !b.active || !b.alive || q.split) continue; if (e.peak > 180) q.hits++;
      if (q.has.has('coil') && q.charge > 0.35 && e.peak > 90 && o.active) {
        const dx = o.s[X] - b.s[X], dy = o.s[X + 1] - b.s[X + 1], l = Math.hypot(dx, dy) + 1e-6, J = 0.040 * q.charge; o.s[V] += dx / l * J / o.def.m; o.s[V + 1] += dy / l * J / o.def.m; o.s[V + 2] += 0.12 * q.charge; b.s[V] -= dx / l * J / b.def.m * 0.35; b.s[V + 1] -= dy / l * J / b.def.m * 0.35; this.say(b, 'coil', { c: q.charge }); q.charge = 0;
      }
      if (!p) continue;
      if (q.has.has('jaw') && Math.abs(p[0]) > Math.abs(b.spin) && b.spin) { const lost = Math.abs(p[0]) - Math.abs(b.spin); scaleSpin(b, 1 + 0.5 * lost / Math.abs(b.spin)); if (e.peak > 200) this.say(b, 'jaw'); }
      if (q.has.has('canopy')) { calm(b, 0.45); if (b.s[V + 2] > 0.25) b.s[V + 2] *= 0.4; if (e.peak > 240) this.say(b, 'canopy'); }
      if (q.has.has('mail') && e.peak > 220) { for (let k = 0; k < 2; k++) b.s[V + k] += (p[1 + k] - b.s[V + k]) * 0.5; b.slip = 0; b.tww *= 0.3; this.say(b, 'mail'); }
      if (q.has.has('twist') && !q.twisted && q.hits >= 3) { q.twisted = true; b.def.tipRings = b.def.tipRings.map((r, k) => k ? r : { ...r, rd: 0.0025, rf: 0.0006, mu: 0.27, E: 2e7, free: false }); b.def.gear = Math.max(b.def.gear, 0.0058); this.say(b, 'twist'); }
      if (q.has.has('split') && e.peak > 620 && Math.abs(b.spin) < 0.4 * b.spin0) s.burst(b);
    }
    this.clash(s, e);
  }
  // Big hits call the avatars out. The bar starts high after each clash and sinks, so a quiet battle still gets its fights.
  clash(s, e) {
    if (this.clashes >= this.max || this.held || s.over || s.t < 0.7 || e.a >= s.tops || e.b >= s.tops || e.part) return; const a = s.bodies[e.a], b = s.bodies[e.b]; if (!a.alive || !b.alive || this.g[0].split || this.g[1].split) return; for (const q of [a, b]) if (Math.abs(q.spin) < 0.12 * q.spin0 || q.s[A + 2] < 0.8) return;
    const since = s.t - Math.max(0, this.lastClash); if (this.lastClash >= 0 && since < 1.6) return; const bar = Math.max(60, (this.clashes ? 330 : 270) - 62 * since); if (e.peak < bar) return;
    this.clashes++; this.lastClash = s.t; this.held = { t: s.t, peak: e.peak, p: e.p, n: this.clashes, spin: s.bodies.slice(0, 2).map(q => Math.abs(q.spin) / q.spin0), rpm: s.bodies.slice(0, 2).map(q => Math.abs(q.spin) * 9.5493), gim: this.g.map(q => ({ out: !!q.out, twisted: !!q.twisted, charge: q.charge })) };
  }
  // What the avatars did to each other, handed back to the metal. took = damage each side took, as a share of a full spirit bar.
  resolve(r) {
    const s = this.sim, [a, b] = s.bodies, dx = b.s[X] - a.s[X], dy = b.s[X + 1] - a.s[X + 1], l = Math.hypot(dx, dy) + 1e-6, out = [];
    [a, b].forEach((q, i) => {
      const t = clamp(r.took[i], 0, 1), g = clamp(r.took[1 - i], 0, 1), was = Math.abs(q.spin), sg = i ? 1 : -1; scaleSpin(q, clamp(1 - 0.32 * t - (r.broke === i ? 0.17 : 0) + 0.16 * g * (r.steal?.[i] ?? 1), 0.3, 1.2));
      const cap = q.spin0 * 1.05; if (Math.abs(q.spin) > cap) scaleSpin(q, cap / Math.abs(q.spin));
      const kv = 0.15 + 1.5 * Math.max(0, t - 0.4 * g) + (r.broke === i ? 0.9 : 0); q.s[V] = q.s[V] * 0.4 + sg * dx / l * kv; q.s[V + 1] = q.s[V + 1] * 0.4 + sg * dy / l * kv;
      if (r.broke === i && q.clicks < 2) { q.clicks++; q.lockPhi = q.clicks / 3; s.events.push({ type: 'click', t: s.t, a: q.id, n: q.clicks }); } else if (g > 0.25 && t < 0.05 && q.clicks) { q.clicks--; q.lockPhi = q.clicks / 3; }
      calm(q, 0.5); out.push((Math.abs(q.spin) - was) * 9.5493);
    });
    this.held = null; this.contact = s.n; this.lastClash = s.t; this.pre = [null, null]; return out;
  }
  finish() { for (let i = 0; i < this.sim.tops; i++) { const q = this.g[i], b = this.sim.bodies[i]; if (q.out && q.add && b.c) this.barrier(b, q, false); } }
}
