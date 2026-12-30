// One big thing each arena can do, on a clock both the physics and the picture read, so what you are warned about is what happens.
// Loaded by the worker too: the first half may not touch the page. clamp, times in seconds of the tops' own time, lengths in metres.
const TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  ease = (k) => {
    k = clamp(k, 0, 1);
    return k * k * (3 - 2 * k);
  };
const X = 0,
  V = 3;
export const SHOW = {
  charge: { name: 'Charged rail', warn: 'Rail charged', used: 'Overcharge' },
  press: { name: 'Closing walls', warn: 'Walls closing' },
  turn: { name: 'Turning floor', warn: 'Floor turning' },
  portal: { name: 'Portals', warn: 'Portals open', used: 'Warp' },
  piston: { name: 'Pistons', warn: '', used: 'Piston' },
  pop: { name: 'Pop-up rail', warn: 'Rail up', used: 'Rail up' },
  order: { name: 'Door rhythm', warn: '' },
};
export const CHARGE = 7;
export const chargeAt = (t, last) => clamp((t - Math.max(1, last)) / CHARGE, 0, 1);
// the wall of plates: how far in it stands, as a share of the ring; and how close the next move is
const PR = { first: 6, cyc: 11.5, in: 1.1, hold: 3, out: 0.9, to: 0.64, warn: 1.5 };
export const pressAt = (t) => {
  const u = t - PR.first;
  if (u < 0) return 1;
  const q = u % PR.cyc,
    d = 1 - PR.to;
  return q < PR.in
    ? 1 - d * ease(q / PR.in)
    : q < PR.in + PR.hold
      ? PR.to
      : q < PR.in + PR.hold + PR.out
        ? PR.to + d * ease((q - PR.in - PR.hold) / PR.out)
        : 1;
};
export const pressSoon = (t) => {
  const u = t - PR.first,
    q = u < 0 ? -u : PR.cyc - (u % PR.cyc);
  return q < PR.warn ? 1 - q / PR.warn : 0;
};
export const PRESS_TO = PR.to;
// the floor: which way it turns, 1 or -1, and how fast
const TN = { every: 6.5, w: 7, ramp: 0.9, warn: 1.4 };
export const turnAt = (t) => {
  if (t < 2) return 0;
  const u = t - 2,
    n = Math.floor(u / TN.every),
    q = u % TN.every,
    now = n % 2 ? -1 : 1,
    was = n ? -now : 0;
  return (was + (now - was) * ease(q / TN.ramp)) * TN.w;
};
export const turnSoon = (t) => {
  if (t < 2) return t > 0.8 ? (t - 0.8) / 1.2 : 0;
  const q = TN.every - ((t - 2) % TN.every);
  return q < TN.warn ? 1 - q / TN.warn : 0;
};
// two doors, open together, shut together; each time they open somewhere else
const PO = { first: 3.4, open: 5, shut: 2.4, r: 0.021 };
export const portalAt = (t, R) => {
  const u = t - PO.first,
    c = PO.open + PO.shut,
    n = Math.max(0, Math.floor(u / c)),
    q = u - n * c,
    a = 0.5 + n * 1.1,
    d = R * 0.56,
    k = u < 0 ? 0 : q < PO.open ? Math.min(1, q / 0.3, (PO.open - q) / 0.3) : 0;
  const nx = q >= PO.open || u < 0 ? n + (u < 0 ? 0 : 1) : n,
    b = 0.5 + nx * 1.1,
    to = u < 0 ? -u : q >= PO.open ? c - q : 9;
  return {
    on: k > 0.5,
    k,
    soon: to < 1.2 ? 1 - to / 1.2 : 0,
    r: PO.r,
    p: [0, 1].map((i) => [Math.cos(a + i * Math.PI) * d, Math.sin(a + i * Math.PI) * d]),
    next: [0, 1].map((i) => [Math.cos(b + i * Math.PI) * d, Math.sin(b + i * Math.PI) * d]),
  };
};
// five pads in a star. Two go at a time, always the next two round, so the order can be learned
const PI = { first: 3, every: 2.6, warn: 1.15, n: 5, r: 0.026 };
export const padsOf = (R) =>
  Array.from({ length: PI.n }, (_, i) => {
    const a = Math.PI / 2 + (i * TAU) / PI.n;
    return [Math.cos(a) * R * 0.54, Math.sin(a) * R * 0.54];
  });
export const pistonAt = (t) => {
  const u = t - PI.first,
    n = Math.floor(u / PI.every),
    q = u - n * PI.every,
    pair = (m) => [(((m * 2) % PI.n) + PI.n) % PI.n, (((m * 2 + 2) % PI.n) + PI.n) % PI.n];
  return {
    n,
    up: n >= 0 && q < 0.5 ? Math.sin(Math.min(1, q / 0.5) * Math.PI) : 0,
    at: pair(n),
    next: pair(n + 1),
    soon: PI.every - q < PI.warn && u > -PI.warn ? 1 - (PI.every - q) / PI.warn : 0,
    fire: n >= 0 && q < 0.05,
  };
};
export const PAD_R = PI.r;

// the button in the floor, off to one side, and how long the rail stays
export const POP = { r: 0.012, len: 7, rest: 1.6 };
export const popAt = (R) => [R * 0.42, -R * 0.1];

// what it does to the tops. h: the battle's gimmicks (its state is saved and rewound with the battle), dt seconds
export function arenaStep(h, s, dt) {
  const kind = s.arena.cfg.gim;
  if (!kind || s.over) return;
  const t = s.t,
    G = (h.af ||= { last: 0, warp: [-9, -9], n: -1 }),
    R = s.arena.R;
  for (let i = 0; i < 2; i++) {
    const b = s.bodies[i],
      o = s.bodies[i ? 0 : 1],
      q = h.g[i];
    if (!b.active || !b.alive || b.ghost || q.split) continue;
    const x = b.s[X],
      y = b.s[X + 1],
      r = Math.hypot(x, y) + 1e-6,
      dx = o.s[X] - x,
      dy = o.s[X + 1] - y,
      l = Math.hypot(dx, dy) + 1e-6,
      k = b.spin0 ? Math.abs(b.spin) / b.spin0 : 0;
    if (
      kind === 'charge' &&
      s.arena.rail &&
      k > 0.15 &&
      o.active &&
      o.alive &&
      chargeAt(t, G.last) >= 1 &&
      (b.onRail > 0.5 || r > s.arena.rail.R - b.def.Rm * 0.6) &&
      b.s[X + 2] < 0.06
    ) {
      G.last = t;
      const v = 1.75 + 0.55 * k,
        d = b.spin > 0 ? -1 : 1;
      b.s[V] = ((-x * 0.94 - y * d * 0.34) / r) * v;
      b.s[V + 1] = ((-y * 0.94 + x * d * 0.34) / r) * v;
      b.s[V + 2] = 0.12;
      q.dashAt = t;
      h.fx.push({ id: 'tilt', i, syn: false, t0: t, until: t + 1 });
      h.say(b, 'arena', { g: kind });
    }
    if (kind === 'press') {
      const W = pressAt(t),
        lim = R * W - b.def.Rm - 0.002;
      if (W < 0.995 && r > lim) {
        const v = (b.s[V] * x + b.s[V + 1] * y) / r,
          want = -Math.min(1.6, 0.35 + (r - lim) * 30 + Math.max(0, v) * 0.7);
        if (v > want) {
          const d = want - v;
          b.s[V] += (d * x) / r;
          b.s[V + 1] += (d * y) / r;
          if (v > 0.5 && t - (q.plate ?? -9) > 0.3) {
            q.plate = t;
            h.say(b, 'arena', { g: kind });
          }
        }
      }
    }
    if (kind === 'portal') {
      const P = portalAt(t, R);
      if (P.on && t - G.warp[i] > 1.1 && b.s[X + 2] < 0.05)
        for (let j = 0; j < 2; j++)
          if (Math.hypot(x - P.p[j][0], y - P.p[j][1]) < P.r) {
            const Q = P.p[1 - j],
              ax = -Q[0],
              ay = -Q[1],
              m = Math.hypot(ax, ay) + 1e-6,
              v = Math.max(1.15, Math.hypot(b.s[V], b.s[V + 1]) * 1.2),
              z = [0, 0, 0];
            s.arena.floor(x, y, z);
            const h0 = b.s[X + 2] - z[0];
            s.arena.floor(Q[0], Q[1], z);
            const from = [x, y, b.s[X + 2]];
            if (Math.hypot(o.s[X] - Q[0], o.s[X + 1] - Q[1]) < b.def.Rm + o.def.Rm + 0.006) break;
            b.s[X] = Q[0];
            b.s[X + 1] = Q[1];
            b.s[X + 2] = z[0] + h0 + 0.002;
            b.s[V] = (ax / m) * v;
            b.s[V + 1] = (ay / m) * v;
            G.warp[i] = t;
            h.pre[i] = null;
            h.say(b, 'arena', { g: kind, from });
            break;
          }
    }
    if (kind === 'piston') {
      const P = pistonAt(t);
      if (P.fire && (G.hit ||= [-1, -1])[i] !== P.n)
        for (const j of P.at) {
          const c = padsOf(R)[j];
          if (Math.hypot(x - c[0], y - c[1]) < PI.r + 0.006 && b.s[X + 2] < 0.05) {
            G.hit[i] = P.n;
            const w = r > 0.03 ? Math.atan2(-y, -x) : s.rand() * Math.PI * 2,
              v = Math.min(0.95, 0.25 + r / 0.17);
            b.s[V] = Math.cos(w) * v;
            b.s[V + 1] = Math.sin(w) * v;
            b.s[V + 2] = 0.82;
            h.fx.push({ id: 'jump', i, syn: false, t0: t, until: t + 1 });
            h.say(b, 'arena', { g: kind, pad: j });
            break;
          }
        }
    }
  }
  // the pop-up rail: down until a top runs over the button, then up for a while
  if (kind === 'pop') {
    s.railOff = !(G.up > t);
    if (s.railOff && t > 1 && t > (G.up || 0) + POP.rest)
      for (let i = 0; i < 2; i++) {
        const b = s.bodies[i],
          p = popAt(R);
        if (b.active && b.alive && b.s[X + 2] < 0.05 && Math.hypot(b.s[X] - p[0], b.s[X + 1] - p[1]) < POP.r + b.def.Rm * 0.55) {
          G.up = t + POP.len;
          s.railOff = false;
          s.events.push({ type: 'gim', k: 'arena', g: 'pop', t, a: i, p: [p[0], p[1], 0.01], until: G.up });
          break;
        }
      }
  }
  if (kind === 'turn') s.spinFloor = turnAt(t);
}
