// Out of the tunnel and into the ring: the last moment before the physics begins. Each top comes in the way it was let go, still carrying the speed of the tunnel,
// and arrives at the very place, speed and lean the recording starts from, so nothing jumps when the simulator takes over. Only a picture: it changes no result.
export const DROP = 0.74,
  SETTLE = 0.6; // seconds in the air, and seconds after it lands before the camera is back in its seat
// how a top comes in for each way of letting go. up: how high it starts, in metres, and it falls at a steady speed, so it lands with weight. run: how much faster than its own launch it is
// going when it leaves the tunnel, as extra metres behind it. lean: degrees it is tipped on the way. curl: how much the path bends round. wob: how wildly it swings about. hop: how high it skips over the lip of the ring at the last
const WAY = {
  flat: { up: 0.34, run: 0.26, lean: 5, curl: 0, wob: 0, hop: 0 },
  bank: { up: 0.28, run: 0.62, lean: 34, curl: 1.3, wob: 0, hop: 0.02 },
  slide: { up: 0.22, run: 0.5, lean: 15, curl: 0.15, wob: 0, hop: 0.05 },
  snipe: { up: 0.25, run: 0.55, lean: 22, curl: 0, wob: 0, hop: 0.12 },
  flash: { up: 0.32, run: 0.45, lean: 46, curl: -0.6, wob: 1, hop: 0.06 },
};
const len = (...v) => Math.hypot(...v) || 1e-6,
  unit = (v) => {
    const l = len(...v);
    return v.map((x) => x / l);
  },
  mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k),
  ease = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * x * (x * (x * 6 - 15) + 10);
  };
export class Drop {
  // bodies: as they stand at the start of the recording. ways: how each was let go. pace: how fast the recording will run. room: how far out the painted world goes, in metres
  constructor(bodies, ar, ways, pace, room = 0.92) {
    this.t = 0;
    this.L = [0, 1].map((i) => {
      const s = bodies[i].s,
        W = WAY[ways[i]] || WAY.bank,
        p = [s[0], s[1], s[2]],
        v = [s[3] * pace, s[4] * pace, s[5] * pace],
        h = Math.hypot(v[0], v[1]) > 0.05 ? unit([v[0], v[1]]) : unit([-p[0], -p[1]]),
        L = {
          p,
          v,
          h,
          sp: Math.hypot(v[0], v[1]),
          S: 0.55,
          run: W.run,
          curl: W.curl,
          W,
          up: W.up,
          q: [s[9], s[10], s[11], s[12]],
          ax: [s[19], s[20], s[21]],
        };
      // the run in starts inside the picture, with room behind it for the camera
      for (let n = 0; n < 30; n++) {
        const a = this.at(L, DROP);
        if (Math.hypot(a[0], a[1]) <= room - 0.17) break;
        L.S *= 0.93;
        L.run *= 0.93;
      }
      // over the wall and through the hole in the glass, never through either: from higher up until it is clear
      const top = Math.max(ar.lid?.zo || 0, ar.wall?.top || 0) + 0.015,
        r = (ar.lid?.ro || ar.R) - 0.01;
      for (let n = 0; n < 6; n++) {
        let bad = false;
        for (let u = 0.02; u < 1 && !bad; u += 0.02) {
          const a = this.at(L, u * DROP);
          bad = a[2] < top && Math.hypot(a[0], a[1]) > r;
        }
        if (!bad) break;
        L.up *= 1.09;
      }
      return L;
    });
    // two tops from the same side: the rival's swings wide, so that it is not between you and the camera
    const [A, B] = this.L;
    for (let n = 0; n < 8; n++) {
      const a = this.at(A, DROP),
        b = this.at(B, DROP);
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.55) break;
      B.curl += 0.4;
    }
  }
  // where it is, back seconds before it lands. Across the floor it meets the first frame at that frame's own speed; down it simply arrives
  at(L, back) {
    const u = back / DROP,
      d = L.S * (1 - Math.exp((-L.sp * back) / L.S)) + L.run * u * u,
      a = L.curl * u,
      c = Math.cos(a),
      n = Math.sin(a),
      hx = -(L.h[0] * c - L.h[1] * n),
      hy = -(L.h[0] * n + L.h[1] * c),
      w = L.W.wob * 0.06 * u;
    return [
      L.p[0] + hx * d + w * Math.sin(back * 17),
      L.p[1] + hy * d + w * Math.cos(back * 17) - w,
      L.p[2] + L.up * (0.88 * u + 0.12 * u * u) + L.W.hop * (1 - Math.exp(-back / 0.03)),
    ];
  }
  get done() {
    return this.t >= DROP;
  }
  get back() {
    return Math.max(0, DROP - this.t);
  }
  // put the two tops where they are now. Call it after the recording has been read
  pose(bodies) {
    const b = this.back;
    if (b > 0)
      this.L.forEach((L, i) => {
        const s = bodies[i].s,
          p = this.at(L, b),
          u = b / DROP,
          k = ((L.W.lean * Math.PI) / 180) * Math.min(1, 2.9 * u * Math.pow(1 - u, 0.55)),
          /* level as it leaves the tunnel, tipped on the way, and as the recording has it when it lands */ a = L.W.wob
            ? b * 15
            : L.W.curl
              ? Math.atan2(L.h[1], L.h[0])
              : Math.atan2(L.h[0], -L.h[1]),
          x = Math.cos(a) * Math.sin(k / 2),
          y = Math.sin(a) * Math.sin(k / 2),
          w = Math.cos(k / 2),
          [q0, q1, q2, q3] = L.q;
        s[0] = p[0];
        s[1] = p[1];
        s[2] = p[2];
        const Q = [w * q0 - x * q1 - y * q2, w * q1 + x * q0 + y * q3, w * q2 + y * q0 - x * q3, w * q3 + x * q2 - y * q1];
        for (let j = 0; j < 4; j++) s[9 + j] = Q[j];
        s[19] = 2 * (Q[1] * Q[3] + Q[0] * Q[2]);
        s[20] = 2 * (Q[2] * Q[3] - Q[0] * Q[1]);
        s[21] = 1 - 2 * (Q[1] * Q[1] + Q[2] * Q[2]);
      });
  }
  // The camera: right behind yours as it leaves the tunnel, level with it and with the ring ahead, then falling back and round into its own seat. seat: { p, l, fov }, in centimetres. Null when there is nothing left to do
  cam(bodies, seat, tall) {
    const T = DROP + SETTLE;
    if (this.t >= T) return null;
    const w = ease((this.t / T - 0.2) / 0.8),
      b = this.back,
      L = this.L[0],
      P = bodies[0].s,
      now = [P[0] * 100, P[1] * 100, P[2] * 100],
      o = this.at(L, Math.max(b, 0.02) + 0.02),
      n = this.at(L, Math.max(b, 0.02)),
      d = [n[0] - o[0], n[1] - o[1]],
      f0 = tall ? 60 : 50;
    let H = Math.hypot(...d) > 1e-4 ? unit(d) : L.h;
    {
      const c = Math.hypot(now[0], now[1]) > 12 ? unit([-now[0], -now[1]]) : H;
      H = unit(mix(H, c, 0.7));
    }
    this.H = this.H ? unit(mix(this.H, H, 1 - Math.exp(-(this.t - this.was) * 9))) : H;
    this.was = this.t; // where it is going, leaning toward where the ring is
    const far = (tall ? 13 : 10.5) + 24 * w,
      p = [now[0] - this.H[0] * far, now[1] - this.H[1] * far, now[2] + 3.6 + 10 * w],
      l = [now[0] + this.H[0] * 5, now[1] + this.H[1] * 5, now[2] - (tall ? 8 : 3)],
      p1 = mix(p, seat.p, w);
    p1[2] += 30 * 4 * w * (1 - w);
    /* over the ring, not through it */ let l1 = mix(l, seat.l, w);
    // wherever it is looking, yours stays in the picture
    const a = [0, 1, 2].map((i) => l1[i] - p1[i]),
      n2 = len(...a),
      u1 = unit(a),
      u2 = unit([0, 1, 2].map((i) => now[i] - p1[i])),
      ang = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2]))),
      lim = (tall ? 0.3 : 0.26) + 0.5 * w * w;
    if (ang > lim) {
      const g = unit(mix(u2, u1, lim / ang));
      l1 = p1.map((x, i) => x + g[i] * n2);
    }
    return { p: p1, l: l1, fov: f0 + (seat.fov - f0) * w, w };
  }
}
