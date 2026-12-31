// The metal of a blade as you see it: broad plates wrapped round the edge, each one's nose lying over the start of the next, with a creature worked into it.
// Looks only, but the rim is the outline the simulator collides, exactly. Lengths in cm, angles in radians.
import * as THREE from 'three';
const TAU = Math.PI * 2;

// ---- what is worked into a plate. Drawn as if the nose pointed right at x = 0: x runs back from it along the rim, y in from the rim.
// m: which color (main, acc, dark, or metal), h: how far it stands up. A head looks out over the nose; the rest is hide, feathers, shell.
const row = (n, x0, dx, f) => Array.from({ length: n }, (_, i) => f(x0 + i * dx, i));
const dia = (x, y, w, h) => [
  [x - w, y],
  [x, y - h],
  [x + w, y],
  [x, y + h],
];
const eye = (x, y, s = 1) => ({
  m: 'acc',
  h: 0.11,
  p: [
    [x - 0.13 * s, y + 0.02],
    [x, y - 0.07 * s],
    [x + 0.14 * s, y - 0.03],
    [x + 0.03, y + 0.07 * s],
  ],
});
export const MOTIF = {
  // ---- the ones in the game ----
  bull: [
    {
      m: 'main',
      h: 0.07,
      p: [
        [0.1, 0.42],
        [0.22, 0.24],
        [0.6, 0.2],
        [0.95, 0.24],
        [1.15, 0.45],
        [0.95, 0.7],
        [0.5, 0.72],
        [0.18, 0.62],
      ],
    },
    {
      m: 'acc',
      h: 0.13,
      p: [
        [0.9, 0.26],
        [0.72, 0.1],
        [0.36, 0.05],
        [0.12, 0.08],
        [0.4, 0.12],
        [0.62, 0.22],
        [0.78, 0.36],
      ],
    },
    eye(0.62, 0.38, 0.9),
    {
      m: 'dark',
      h: 0.1,
      p: [
        [0.13, 0.46],
        [0.24, 0.42],
        [0.26, 0.54],
        [0.16, 0.56],
      ],
    },
    ...row(3, 1.45, 0.34, (x) => ({
      m: 'dark',
      h: 0.04,
      p: [
        [x, 0.16],
        [x + 0.1, 0.16],
        [x + 0.26, 0.66],
        [x + 0.14, 0.66],
      ],
    })),
  ],
  falcon: [
    {
      m: 'main',
      h: 0.07,
      p: [
        [0.3, 0.2],
        [0.7, 0.1],
        [1.15, 0.16],
        [1.5, 0.36],
        [1.1, 0.52],
        [0.7, 0.58],
        [0.36, 0.46],
      ],
    },
    {
      m: 'acc',
      h: 0.12,
      p: [
        [0.34, 0.2],
        [0.1, 0.24],
        [0.04, 0.4],
        [0.12, 0.52],
        [0.16, 0.42],
        [0.36, 0.44],
      ],
    },
    eye(0.66, 0.3, 0.8),
    ...row(3, 1.5, 0.42, (x, i) => ({
      m: i % 2 ? 'dark' : 'main',
      h: 0.05,
      p: [
        [x, 0.12],
        [x + 0.6, 0.2],
        [x + 0.75, 0.34],
        [x + 0.2, 0.36],
      ],
    })),
  ],
  feather: row(4, 0.1, 0.42, (x, i) => ({
    m: ['acc', 'main', 'dark', 'main'][i],
    h: 0.1 - i * 0.02,
    p: [
      [x, 0.1 + i * 0.02],
      [x + 0.5, 0.06 + i * 0.02],
      [x + 1.0, 0.3],
      [x + 0.9, 0.62],
      [x + 0.5, 0.34],
    ],
  })),
  claw: row(3, 0.08, 0.3, (x, i) => ({
    m: i === 1 ? 'acc' : 'main',
    h: 0.12,
    p: [
      [x, 0.08 + i * 0.05],
      [x + 0.36, 0.12 + i * 0.04],
      [x + 0.78, 0.4],
      [x + 0.9, 0.72],
      [x + 0.72, 0.74],
      [x + 0.5, 0.44],
      [x + 0.2, 0.22 + i * 0.03],
    ],
  })),
  knight: [
    {
      m: 'main',
      h: 0.06,
      p: [
        [0.14, 0.14],
        [0.9, 0.12],
        [0.9, 0.66],
        [0.3, 0.66],
        [0.14, 0.5],
      ],
    },
    {
      m: 'dark',
      h: 0.09,
      p: [
        [0.2, 0.3],
        [0.8, 0.26],
        [0.8, 0.36],
        [0.2, 0.4],
      ],
    },
    ...row(3, 1.12, 0.4, (x) => ({ m: 'acc', h: 0.08, p: dia(x, 0.24, 0.09, 0.09) })),
    {
      m: 'dark',
      h: 0.04,
      p: [
        [1.05, 0.5],
        [2.1, 0.46],
        [2.1, 0.56],
        [1.05, 0.6],
      ],
    },
  ],
  snake: [
    {
      m: 'main',
      h: 0.09,
      p: [
        [0.08, 0.34],
        [0.24, 0.16],
        [0.66, 0.06],
        [1.04, 0.1],
        [1.32, 0.3],
        [1.1, 0.56],
        [0.66, 0.68],
        [0.24, 0.56],
      ],
    },
    {
      m: 'dark',
      h: 0.11,
      p: [
        [0.1, 0.38],
        [0.5, 0.45],
        [0.95, 0.42],
        [0.5, 0.52],
      ],
    },
    {
      m: 'acc',
      h: 0.13,
      p: [
        [0.2, 0.42],
        [0.3, 0.42],
        [0.24, 0.6],
      ],
    },
    eye(0.6, 0.24),
    ...row(4, 1.52, 0.3, (x, i) => ({ m: i % 2 ? 'dark' : 'acc', h: 0.05, p: dia(x, 0.34 + (i % 2) * 0.06, 0.13, 0.17) })),
  ],
  sting: [
    {
      m: 'acc',
      h: 0.13,
      p: [
        [0.02, 0.1],
        [0.34, 0.1],
        [0.52, 0.3],
        [0.4, 0.5],
        [0.2, 0.26],
      ],
    },
    ...row(4, 0.56, 0.36, (x, i) => ({
      m: i % 2 ? 'dark' : 'main',
      h: 0.1 - i * 0.012,
      p: [
        [x, 0.14],
        [x + 0.28, 0.12],
        [x + 0.32, 0.6],
        [x + 0.06, 0.56],
      ],
    })),
  ],
  moth: [
    {
      m: 'main',
      h: 0.05,
      p: Array.from({ length: 12 }, (_, i) => [0.62 + 0.42 * Math.cos((i / 12) * TAU), 0.4 + 0.3 * Math.sin((i / 12) * TAU)]),
    },
    {
      m: 'acc',
      h: 0.09,
      p: Array.from({ length: 10 }, (_, i) => [0.62 + 0.26 * Math.cos((i / 10) * TAU), 0.4 + 0.19 * Math.sin((i / 10) * TAU)]),
    },
    {
      m: 'dark',
      h: 0.13,
      p: Array.from({ length: 8 }, (_, i) => [0.62 + 0.11 * Math.cos((i / 8) * TAU), 0.4 + 0.1 * Math.sin((i / 8) * TAU)]),
    },
    ...row(3, 1.2, 0.3, (x) => ({
      m: 'dark',
      h: 0.04,
      p: [
        [x, 0.12],
        [x + 0.08, 0.12],
        [x + 0.2, 0.7],
        [x + 0.12, 0.7],
      ],
    })),
  ],
  dragon: [
    {
      m: 'main',
      h: 0.09,
      p: [
        [0.06, 0.3],
        [0.3, 0.2],
        [0.44, 0.1],
        [0.8, 0.12],
        [1.14, 0.3],
        [1.0, 0.54],
        [0.6, 0.66],
        [0.2, 0.58],
        [0.34, 0.46],
      ],
    },
    {
      m: 'acc',
      h: 0.14,
      p: [
        [0.78, 0.18],
        [1.1, 0.06],
        [1.66, 0.08],
        [1.24, 0.16],
        [1.02, 0.28],
      ],
    },
    {
      m: 'acc',
      h: 0.12,
      p: [
        [0.92, 0.4],
        [1.3, 0.36],
        [1.74, 0.46],
        [1.26, 0.5],
      ],
    },
    eye(0.62, 0.28, 0.9),
    {
      m: 'dark',
      h: 0.11,
      p: [
        [0.1, 0.36],
        [0.46, 0.4],
        [0.66, 0.5],
        [0.36, 0.46],
      ],
    },
    ...row(3, 1.86, 0.32, (x) => ({ m: 'main', h: 0.05, p: dia(x, 0.4, 0.15, 0.2) })),
  ],
  gill: [
    {
      m: 'main',
      h: 0.08,
      p: [
        [0.08, 0.4],
        [0.2, 0.18],
        [0.7, 0.12],
        [1.1, 0.3],
        [1.1, 0.6],
        [0.6, 0.72],
        [0.18, 0.62],
      ],
    },
    {
      m: 'dark',
      h: 0.1,
      p: [
        [0.1, 0.44],
        [0.6, 0.52],
        [1.0, 0.46],
        [0.6, 0.6],
      ],
    },
    eye(0.66, 0.28, 0.7),
    ...row(3, 1.2, 0.3, (x, i) => ({
      m: 'acc',
      h: 0.09 - i * 0.02,
      p: [
        [x, 0.5],
        [x + 0.14, 0.16],
        [x + 0.34, 0.08],
        [x + 0.26, 0.4],
        [x + 0.14, 0.66],
      ],
    })),
  ],
  flame: row(4, 0.06, 0.46, (x, i) => ({
    m: i % 2 ? 'main' : 'acc',
    h: 0.11 - i * 0.015,
    p: [
      [x, 0.12],
      [x + 0.34, 0.16],
      [x + 0.3, 0.3],
      [x + 0.66, 0.34],
      [x + 0.72, 0.62],
      [x + 0.36, 0.6],
      [x + 0.14, 0.36],
    ],
  })),
  petal: [0, 1, 2].map((i) => ({
    m: ['acc', 'main', 'dark'][i],
    h: 0.11 - i * 0.025,
    p: [
      [0.08 + i * 0.5, 0.2],
      [0.36 + i * 0.5, 0.08],
      [0.8 + i * 0.5, 0.16],
      [1.06 + i * 0.5, 0.42],
      [0.76 + i * 0.5, 0.62],
      [0.34 + i * 0.5, 0.5],
    ],
  })),
  beetle: [
    {
      m: 'main',
      h: 0.07,
      p: [
        [0.66, 0.16],
        [1.3, 0.08],
        [2.1, 0.16],
        [2.3, 0.4],
        [1.9, 0.66],
        [1.2, 0.72],
        [0.7, 0.54],
      ],
    },
    {
      m: 'dark',
      h: 0.1,
      p: [
        [0.9, 0.38],
        [2.2, 0.32],
        [2.2, 0.4],
        [0.9, 0.46],
      ],
    },
    {
      m: 'acc',
      h: 0.14,
      p: [
        [0.8, 0.26],
        [0.42, 0.22],
        [0.08, 0.06],
        [0.2, 0.24],
        [0.06, 0.4],
        [0.42, 0.34],
        [0.8, 0.42],
      ],
    },
  ],
  boar: [
    {
      m: 'main',
      h: 0.08,
      p: [
        [0.06, 0.34],
        [0.16, 0.24],
        [0.6, 0.16],
        [1.06, 0.1],
        [1.4, 0.3],
        [1.2, 0.62],
        [0.56, 0.7],
        [0.1, 0.56],
      ],
    },
    {
      m: 'acc',
      h: 0.14,
      p: [
        [0.52, 0.58],
        [0.26, 0.48],
        [0.16, 0.2],
        [0.34, 0.36],
        [0.6, 0.44],
      ],
    },
    eye(0.76, 0.3, 0.8),
    ...row(4, 1.36, 0.24, (x, i) => ({
      m: 'dark',
      h: 0.07,
      p: [
        [x, 0.1],
        [x + 0.3, 0.06],
        [x + 0.2, 0.5 - i * 0.05],
        [x + 0.08, 0.4],
      ],
    })),
  ],
  crown: row(3, 0.1, 0.5, (x, i) => ({
    m: i % 2 ? 'main' : 'acc',
    h: 0.11,
    p: [
      [x, 0.62],
      [x + 0.06, 0.1],
      [x + 0.2, 0.36],
      [x + 0.32, 0.12],
      [x + 0.42, 0.62],
    ],
  })),
  // ---- the ones who are still to come ----
  shrimp: [
    {
      m: 'acc',
      h: 0.13,
      p: Array.from({ length: 10 }, (_, i) => [0.36 + 0.3 * Math.cos((i / 10) * TAU), 0.36 + 0.26 * Math.sin((i / 10) * TAU)]),
    },
    ...row(4, 0.72, 0.34, (x, i) => ({
      m: i % 2 ? 'dark' : 'main',
      h: 0.08 - i * 0.01,
      p: [
        [x, 0.12],
        [x + 0.26, 0.1],
        [x + 0.34, 0.68],
        [x + 0.1, 0.68],
      ],
    })),
  ],
  badger: [
    {
      m: 'dark',
      h: 0.08,
      p: [
        [0.08, 0.36],
        [0.2, 0.22],
        [0.7, 0.12],
        [1.2, 0.18],
        [1.3, 0.5],
        [0.7, 0.7],
        [0.14, 0.56],
      ],
    },
    {
      m: 'acc',
      h: 0.11,
      p: [
        [0.3, 0.2],
        [0.76, 0.08],
        [1.9, 0.12],
        [1.9, 0.26],
        [0.8, 0.24],
      ],
    },
    eye(0.6, 0.4, 0.7),
    ...row(3, 1.42, 0.24, (x) => ({
      m: 'main',
      h: 0.08,
      p: [
        [x, 0.34],
        [x + 0.12, 0.34],
        [x + 0.26, 0.72],
        [x + 0.16, 0.72],
      ],
    })),
  ],
  hornet: [
    {
      m: 'acc',
      h: 0.13,
      p: [
        [0.02, 0.12],
        [0.5, 0.16],
        [0.56, 0.36],
      ],
    },
    ...row(5, 0.56, 0.26, (x, i) => ({
      m: i % 2 ? 'dark' : 'acc',
      h: 0.08,
      p: [
        [x, 0.14 - i * 0.01],
        [x + 0.24, 0.12],
        [x + 0.28, 0.44 + i * 0.05],
        [x + 0.03, 0.38 + i * 0.05],
      ],
    })),
  ],
  jackal: [
    {
      m: 'dark',
      h: 0.09,
      p: [
        [0.04, 0.4],
        [0.1, 0.28],
        [0.7, 0.22],
        [1.0, 0.16],
        [1.2, 0.4],
        [0.96, 0.62],
        [0.6, 0.5],
        [0.1, 0.5],
      ],
    },
    {
      m: 'acc',
      h: 0.13,
      p: [
        [0.94, 0.22],
        [1.3, 0.06],
        [1.86, 0.08],
        [1.34, 0.24],
        [1.1, 0.36],
      ],
    },
    eye(0.78, 0.33, 0.8),
    ...row(3, 1.4, 0.3, (x) => ({
      m: 'acc',
      h: 0.05,
      p: [
        [x, 0.4],
        [x + 0.16, 0.4],
        [x + 0.2, 0.7],
        [x + 0.04, 0.7],
      ],
    })),
  ],
  fox: [
    {
      m: 'main',
      h: 0.09,
      p: [
        [0.04, 0.36],
        [0.5, 0.2],
        [0.8, 0.14],
        [1.1, 0.36],
        [0.86, 0.6],
        [0.5, 0.54],
      ],
    },
    {
      m: 'dark',
      h: 0.12,
      p: [
        [0.78, 0.18],
        [1.08, 0.04],
        [1.2, 0.3],
        [1.0, 0.38],
      ],
    },
    eye(0.58, 0.32, 0.7),
    ...row(3, 1.2, 0.4, (x, i) => ({
      m: 'acc',
      h: 0.08 - i * 0.015,
      p: [
        [x, 0.46],
        [x + 0.3, 0.14],
        [x + 0.72, 0.08],
        [x + 0.6, 0.34],
        [x + 0.24, 0.66],
      ],
    })),
  ],
  thorn: row(4, 0.12, 0.48, (x, i) => ({
    m: i % 2 ? 'dark' : 'main',
    h: 0.09,
    p: [
      [x, 0.1],
      [x + 0.26, 0.24],
      [x + 0.62, 0.3],
      [x + 0.6, 0.4],
      [x + 0.22, 0.4],
      [x + 0.16, 0.6],
      [x + 0.08, 0.36],
    ],
  })),
  glyph: [
    {
      m: 'acc',
      h: 0.09,
      p: [
        [0.16, 0.36],
        [0.5, 0.2],
        [0.92, 0.34],
        [0.5, 0.5],
      ],
    },
    { m: 'dark', h: 0.12, p: dia(0.52, 0.35, 0.12, 0.1) },
    ...row(3, 1.16, 0.32, (x, i) => ({
      m: i % 2 ? 'main' : 'dark',
      h: 0.05,
      p: [
        [x, 0.18],
        [x + 0.18, 0.18],
        [x + 0.18, 0.6],
        [x, 0.6],
      ],
    })),
  ],
};

// g = { n plates, motif, weight }. R: the outline in metres, dir: which way it spins. base: the core as an outline of its own
export function plan(g, R, dir, ri = 0) {
  const N = R.length,
    top = Math.max(...R),
    core = Math.max(ri + 0.0012, top * 0.5),
    pitch = TAU / g.n,
    // how far on, past its own nose, a plate's front edge runs before it is under the plastic
    on = g.n > 8 ? 0.95 : g.n > 5 ? 0.85 : g.n > 2 ? 0.7 : g.n > 1 ? 0.5 : 0.3;
  const at = (a) => {
    const q = ((((a / TAU) * N) % N) + N) % N,
      i = Math.floor(q);
    return (R[i] + (R[(i + 1) % N] - R[i]) * (q - i)) * 100;
  };
  const C = core * 100;
  // the front edge of a plate, u from its nose (0) to where it goes under the plastic (1)
  const seam = (u, r0) => r0 + (C - 0.12 - r0) * u + 0.3 * Math.sin(Math.PI * u) * (1 - u * 0.4);
  // a point of plate i: x cm back from its nose along the rim, y cm in from it
  const put = (x, y, i) => {
    const a = dir * ((i + 1) * pitch - x / (top * 100)),
      r = at(a) - y;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  return { base: new Float64Array(N).fill(core), core: C, top: top * 100, pitch, on, at, seam, put, n: g.n };
}
// the same as flat outlines, for the icons: the whole rim, and each front edge
export const flat = (P, dir) => ({
  rim: Array.from({ length: 180 }, (_, i) => [
    P.at((i / 180) * TAU) * Math.cos((i / 180) * TAU),
    P.at((i / 180) * TAU) * Math.sin((i / 180) * TAU),
  ]),
  seams: Array.from({ length: P.n }, (_, k) =>
    Array.from({ length: 13 }, (_, j) => {
      const u = j / 12,
        a = dir * (k * P.pitch + u * P.on * P.pitch),
        r = P.seam(u, P.at(dir * (k * P.pitch - 0.02)));
      return [r * Math.cos(a), r * Math.sin(a)];
    }),
  ),
});

// a shape a little bigger all round
const grown = (Q, w) => {
  const n = Q.length,
    A = Q.reduce((s, q, i) => s + q[0] * Q[(i + 1) % n][1] - Q[(i + 1) % n][0] * q[1], 0) > 0 ? 1 : -1;
  return Q.map((q, i) => {
    const a = Q[(i + n - 1) % n],
      b = Q[(i + 1) % n],
      u = [q[0] - a[0], q[1] - a[1]],
      v = [b[0] - q[0], b[1] - q[1]],
      lu = Math.hypot(...u) || 1,
      lv = Math.hypot(...v) || 1,
      nx = u[1] / lu + v[1] / lv,
      ny = -u[0] / lu - v[0] / lv,
      l = Math.max(0.7, Math.hypot(nx, ny));
    return [q[0] + (A * w * nx * 1.3) / l, q[1] + (A * w * ny * 1.3) / l];
  });
};

class Soup {
  // loose flat triangles, with what the plastic's shader asks for
  constructor() {
    this.p = [];
  }
  quad(a, b, c, d) {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  // a flat shape standing up from the surface, with sloped sides
  stud(Q, z, h, back) {
    const cx = Q.reduce((s, q) => s + q[0], 0) / Q.length,
      cy = Q.reduce((s, q) => s + q[1], 0) / Q.length;
    if (back) Q = Q.slice().reverse();
    const lo = Q.map(([x, y]) => [x, y, z(x, y) - 0.06]),
      k = 0.86,
      hi = Q.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]).map(([x, y]) => [x, y, z(x, y) + h]);
    for (let i = 0; i < Q.length; i++) {
      const j = (i + 1) % Q.length;
      this.quad(lo[i], lo[j], hi[j], hi[i]);
    }
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(
      hi.map((q) => new THREE.Vector2(q[0], q[1])),
      [],
    ))
      this.p.push(...hi[a], ...hi[b], ...hi[c]);
  }
  // a ready-made solid, put down where m says
  add(geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo,
      q = g.attributes.position,
      v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) {
      v.fromBufferAttribute(q, i).applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
    }
    geo.dispose();
  }
  mesh(mat, plastic) {
    if (!this.p.length) return null;
    const g = new THREE.BufferGeometry(),
      n = this.p.length / 3,
      uv = new Float32Array(n * 2);
    // nothing here wears the hub's paint
    for (let i = 0; i < n; i++) {
      const r = Math.max(1, 1.95 / Math.hypot(this.p[i * 3], this.p[i * 3 + 1]));
      uv[i * 2] = (this.p[i * 3] * r) / 5.6 + 0.5;
      uv[i * 2 + 1] = (this.p[i * 3 + 1] * r) / 5.6 + 0.5;
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (plastic)
      for (const [k, s] of [
        ['gA', 3],
        ['gB', 2],
        ['gE', 3],
      ])
        g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s).fill(k === 'gE' ? 1 : 0), s));
    g.computeVertexNormals();
    return new THREE.Mesh(g, mat);
  }
}

// the moving part of a one-piece blade, where you can see it: springs behind the plates, rollers in the gaps, the wall waiting inside the rim, the rings it rises on, the seam it splits along
function gears(kind, { S, P, dir, face, n }) {
  if (!kind) return;
  const { core, top, pitch, at } = P,
    M = new THREE.Matrix4(),
    up = new THREE.Vector3(0, 0, 1),
    set = (x, y, z, a) => M.makeRotationAxis(up, a).setPosition(x, y, z),
    band = (soup, r0, r1, h, a0 = 0, a1 = TAU, m = 72) => {
      for (let j = 0; j < m; j++) {
        const [a, b] = [a0 + ((a1 - a0) * j) / m, a0 + ((a1 - a0) * (j + 1)) / m],
          z = (r, t) => face(r, (((((dir * t) / pitch) % 1) + 1) % 1) * 0.6 + 0.4) + h,
          q = (r, t, k = 0) => [r * Math.cos(t), r * Math.sin(t), z(r, t) - k];
        soup.quad(q(r0, a), q(r1, a), q(r1, b), q(r0, b));
        soup.quad(q(r1, a), q(r1, a, h + 0.08), q(r1, b, h + 0.08), q(r1, b));
        soup.quad(q(r0, b), q(r0, b, h + 0.08), q(r0, a, h + 0.08), q(r0, a));
      }
    };
  if (kind === 'coil')
    for (let i = 0; i < n; i++)
      for (const o of [-0.13, 0.13]) {
        const a = dir * (i + 0.42) * pitch + o,
          r0 = core + 0.12,
          r1 = Math.min(top, at(a)) - 0.3,
          pts = Array.from({ length: 61 }, (_, j) => {
            const t = j / 60;
            return new THREE.Vector3(r0 + (r1 - r0) * t, 0.13 * Math.cos(t * TAU * 4.5), 0.13 * Math.sin(t * TAU * 4.5));
          });
        S.acc.add(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.042, 5, false),
          set(0, 0, face((r0 + r1) / 2, 0.55) + 0.15, a),
        );
        S.dark.add(new THREE.BoxGeometry(0.1, 0.36, 0.34), set(r1 * Math.cos(a), r1 * Math.sin(a), face(r1, 0.55) + 0.1, a));
      }
  if (kind === 'roller')
    for (let i = 0; i < n; i++) {
      const a = dir * (i + 0.09) * pitch,
        r = at(a) - 0.2,
        z = face(r, 0.2),
        roll = (soup, w, h, d) => {
          const g = new THREE.CylinderGeometry(w, w, h, 20);
          g.rotateX(Math.PI / 2);
          soup.add(g, set(r * Math.cos(a), r * Math.sin(a), z + d, a));
        };
      roll(S.acc, 0.2, 0.42, 0.02);
      roll(S.dark, 0.215, 0.06, 0.02);
      roll(S.dark, 0.08, 0.1, 0.23);
    }
  if (kind === 'barrier')
    for (let i = 0; i < n; i++)
      band(
        S.acc,
        at(dir * (i + 0.12) * pitch) - 0.34,
        at(dir * (i + 0.12) * pitch) - 0.14,
        0.13,
        dir > 0 ? i * pitch + 0.05 : -(i + 0.5) * pitch,
        dir > 0 ? (i + 0.5) * pitch : -i * pitch - 0.05,
        26,
      );
  if (kind === 'stage') {
    band(S.acc, core + 0.06, core + 0.24, 0.3);
    band(S.dark, core + 0.22, core + 0.36, 0.16);
  }
  if (kind === 'split') {
    const r = core + (top - core) * 0.5;
    band(S.dark, r - 0.11, r + 0.11, 0.07);
    band(S.acc, r - 0.05, r + 0.05, 0.12);
  }
}

// c: { P what plan() gave, g, R, dir, zc height of the widest line, hh half the thickness at the root, tilt how far the rim rises or droops, metal, main, dark, acc materials }
export function drawPlates(c) {
  const { P, g, R, dir, zc, hh, tilt = 0 } = c,
    { core, top, pitch, on, at, seam, put, n } = P,
    out = new THREE.Group(),
    S = { metal: new Soup(), main: new Soup(), dark: new Soup(), acc: new Soup(), body: new Soup() },
    M = S.metal;
  const far = (r) => Math.max(0, Math.min(1, (r - core) / (top - core))),
    // each plate climbs from its hidden start to its nose, so the nose lies on top of the next one
    rise = 0.1 + 0.62 * hh,
    face = (r, u) => zc + tilt * far(r) ** 1.4 + hh * (1.05 - 0.55 * far(r) ** 2) + rise * (u - 0.5),
    lip = g.weight === 'rim' ? 0.07 : g.weight === 'hub' ? -0.05 : 0,
    r0 = core - 0.16;
  const steps = Math.max(26, Math.round(300 / n)),
    more = Math.max(10, Math.round((steps * on) / 1.6));
  // half: the plates past the middle are one smooth sweep
  const bald = (i) => g.half && i >= Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    let was = null;
    const nose = at(dir * ((i + 1) * pitch - 0.02));
    for (let j = 0; j <= steps + more; j++) {
      const v = j <= steps ? j / steps : 1 + ((j - steps) / more) * on,
        a = dir * (i + v) * pitch,
        u = Math.min(1, v),
        r = v <= 1 ? (v < 0.004 ? nose - 0.02 : at(a)) : Math.max(r0 + 0.02, seam((v - 1) / on, nose)),
        b = Math.min(0.24, (r - r0) * 0.45),
        ca = Math.cos(a),
        sa = Math.sin(a),
        q = (rr, z) => [rr * ca, rr * sa, z],
        zt = (rr) => face(rr, v > 1 ? 1 - (v - 1) * 0.15 : u),
        ze = zc + tilt * far(r) ** 1.4,
        L = [
          q(r0, zt(r0)),
          q(r - b, zt(r - b)),
          q(r - b * 0.55, zt(r - b * 0.55) + lip),
          q(r - 0.05, ze + hh * 0.34 + (v > 1 ? rise * 0.5 : 0)),
          q(r, ze + hh * 0.08),
          q(r, ze - hh * 0.12),
          q(r - 0.14, ze - hh * 0.5),
          q(r - b - 0.2, ze - hh * 0.8),
        ];
      // the first strip is the body of the plate and may be plastic; the bevel, the rim and what is under it are always metal
      if (was)
        for (let k = 1; k < L.length; k++) {
          const to = k === 1 && (g.made === 'shell' || (g.made === 'pair' && i % 2)) ? S.body : M;
          dir > 0 ? to.quad(was[k - 1], was[k], L[k], L[k - 1]) : to.quad(L[k - 1], L[k], was[k], was[k - 1]);
        }
      was = L;
    }
    const z = (x, y) => {
      const rr = Math.hypot(x, y);
      let v = ((dir * Math.atan2(y, x)) / pitch - i) % n;
      if (v < 0) v += n;
      return face(rr, Math.min(1, v));
    };
    // what is worked into it, drawn to fit the plate it is on
    const k = Math.min(1.6, (pitch * top) / 3.1),
      ky = Math.min(k * 1.05, (top - core - 0.12) / 0.78);
    // the shadow under this plate's front edge, on the one it lies over
    {
      const N0 = 14;
      for (let j = 0; j < N0; j++) {
        const pt = (u, o) => {
          const a = dir * ((i + 1) * pitch + u * on * pitch),
            r = Math.max(r0, seam(u, nose) + o);
          return [r * Math.cos(a), r * Math.sin(a), face(Math.min(r, top), (u * on) % 1) + 0.03];
        };
        const [A, B] = [j / N0, (j + 1) / N0],
          w = (u) => 0.16 * Math.sin(Math.PI * (0.1 + 0.8 * u)),
          Q = [pt(A, -0.04), pt(A, w(A)), pt(B, w(B)), pt(B, -0.04)];
        dir > 0 ? S.dark.quad(Q[3], Q[2], Q[1], Q[0]) : S.dark.quad(...Q);
      }
    }
    const long = pitch * top,
      wide = top - core,
      mo = (bald(i) ? [] : MOTIF[g.motif] || []).filter((m) => Math.max(...m.p.map((q) => q[0])) * k <= long * 0.96),
      tail = Math.max(0.6, ...mo.map((m) => Math.max(...m.p.map((q) => q[0])) * k)) + 0.28,
      free = long * 0.98 - tail;
    const put2 = (soup, Q, h, ink) => {
      const q = Q.map(([x, y]) => put(x, y, i));
      if (ink) S.dark.stud(grown(q, 0.05), z, h * 0.5, dir > 0);
      soup.stud(q, z, h, dir > 0);
    };
    // behind the creature the plate says what line it is: a Unique one is inlaid with color, a Custom one is bolted together, a Basic one is plain metal with one line cut in it
    if (free > 0.42) {
      const J = Math.max(7, Math.ceil(free / 0.35)),
        strip = (x0, x1, y0, y1, thin = 0) => [
          ...Array.from({ length: J }, (_, j) => [x0 + ((x1 - x0) * j) / (J - 1), y0 + thin * Math.abs(j / (J - 1) - 0.5)]),
          ...Array.from({ length: J }, (_, j) => [x1 - ((x1 - x0) * j) / (J - 1), y1 - thin * Math.abs(j / (J - 1) - 0.5)]),
        ],
        x1 = tail + free * 0.94;
      if (g.line === 'unique') put2(S.main, strip(tail, x1, wide * 0.4, wide * 0.78, wide * 0.26), 0.05, 1);
      else if (g.line === 'custom') {
        put2(S.dark, strip(tail, x1, wide * 0.42, wide * 0.72), 0.03);
        const m = Math.max(1, Math.min(4, Math.round(free / 0.8)));
        for (let j = 0; j < m; j++) {
          const x = tail + (free * 0.94 * (j + 0.5)) / m;
          put2(
            S.metal,
            Array.from({ length: 6 }, (_, e) => [x + 0.13 * Math.cos((e / 6) * TAU), wide * 0.57 + 0.13 * Math.sin((e / 6) * TAU)]),
            0.08,
          );
        }
      } else put2(S.dark, strip(tail, x1, wide * 0.52, wide * 0.6), 0.02);
      // and where its weight is: slugs along the rim, or holes there to leave the weight in the middle; a keel line if it hangs low; a crest if it sits high
      const m = Math.max(1, Math.min(6, Math.round(free / 0.5)));
      for (let j = 0; j < m; j++) {
        const x = tail + (free * 0.94 * (j + 0.5)) / m;
        if (g.weight === 'rim')
          put2(
            S.acc,
            [
              [x - 0.12, 0.1],
              [x + 0.12, 0.1],
              [x + 0.12, 0.27],
              [x - 0.12, 0.27],
            ],
            0.07,
            1,
          );
        if (g.weight === 'hub')
          put2(
            S.dark,
            [
              [x - 0.15, 0.14],
              [x + 0.15, 0.14],
              [x + 0.11, 0.29],
              [x - 0.11, 0.29],
            ],
            0.02,
          );
        if (g.weight === 'high')
          put2(
            S.acc,
            [
              [x - 0.14, 0.32],
              [x, 0.1],
              [x + 0.14, 0.32],
            ],
            0.12,
            1,
          );
      }
      if (g.weight === 'low') put2(S.dark, strip(tail, x1, 0.16, 0.24), 0.02);
      if (g.weight === 'side' && !i) put2(S.acc, strip(tail, tail + Math.min(1.3, free * 0.8), 0.1, 0.34), 0.13, 1);
    }
    for (const m of mo) {
      const Q = m.p.map(([x, y]) => put(x * k + 0.1, y * ky + 0.07, i)),
        h = m.h * Math.max(0.7, Math.min(1.5, k));
      // each piece sits on a dark one a little bigger, so it keeps an inked edge at any size
      if (m.m !== 'dark') S.dark.stud(grown(Q, 0.055), z, h * 0.55, dir > 0);
      S[m.m].stud(Q, z, h, dir > 0);
    }
  }
  gears(g.gear, { S, P, dir, face, n });
  // the three hooks the launcher holds it by, round the middle: metal on a Basic blade, plastic on a Unique one, and on a Custom one the bolts of its chip
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.35,
      v = ((((dir * a) / pitch) % n) + n) % n,
      z = (x, y) => face(Math.hypot(x, y), Math.max(v % 1, 0.55)),
      ro = core + 0.2,
      w = g.line === 'custom' ? 0.09 : 0.2,
      Q = [
        [ro, a - w],
        [ro + 0.24, a - w * 0.8],
        [ro + 0.24, a + w * 0.45],
        [ro, a + w],
      ].map(([r, t]) => [r * Math.cos(t), r * Math.sin(t)]);
    S.dark.stud(grown(Q, 0.05), z, 0.07);
    (g.line === 'basic' ? M : g.line === 'unique' ? S.acc : S.main).stud(Q, z, 0.2);
  }
  const metal = M.mesh(c.metal);
  for (const m of [metal, S.body.mesh(c.dark, 1), S.acc.mesh(c.acc, 1), S.dark.mesh(c.dark, 1), S.main.mesh(c.main, 1)]) if (m) out.add(m);
  // dents: the outline as it was hit, felt more the nearer a point is to the edge
  const q = metal.geometry.attributes.position,
    P0 = q.array.slice(),
    N = R.length;
  out.userData.reshape = (R2) => {
    const V = q.array;
    for (let i = 0; i < V.length; i += 3) {
      const x = P0[i],
        y = P0[i + 1],
        r = Math.hypot(x, y),
        j = ((Math.round((Math.atan2(y, x) / TAU) * N) % N) + N) % N,
        k = 1 + ((R2[j] - R[j]) * 100 * far(r)) / r;
      V[i] = x * k;
      V[i + 1] = y * k;
    }
    q.needsUpdate = true;
    metal.geometry.computeVertexNormals();
  };
  return out;
}
