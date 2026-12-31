// Rail stadiums: a toothed line round the floor that a fast top can ride and dash off, pockets at the front, a clear cover.
// Each fighter brings its own home ground: colours here, pictures in art.js.
import { ARENA_PRESETS, makeArena } from '../physics.js';
// railOpen: the rail stops short of the corner pockets as well as the main mouth, so a top that is knocked at one can get there
// kicks: where the rail bends in toward the middle (physics.js). A top riding the line runs into the hollow and is thrown across the ring. [angle, half the nose, a flank, depth]
const KICK = [[62, 7, 24, 0.24]],
  // exits by the real ones: a corner pocket is about two tops wide or more, the Xtreme door about three to four, and either is deep enough to hold a whole top
  base = { ...ARENA_PRESETS.tourney, tray: 64, back: 28, railOpen: true, kicks: KICK, smooth: [[182, 46]] },
  over = ARENA_PRESETS.overdrive;
ARENA_PRESETS.xline = {
  ...base,
  name: 'Rail Square',
  note: 'The rail kicks in at one corner and throws you across. The bare stretch on the left is for resting on.',
};
ARENA_PRESETS.xtight = { ...base, name: 'Short Rail', note: 'Same square, narrower exits. Long fights.', mouth: 0.78 };
ARENA_PRESETS.xring = {
  ...over,
  floor: 'bowlwide',
  mouth: 0.9,
  kicks: [[90, 8, 26, 0.24]],
  smooth: [
    [200, 44],
    [-20, 44],
  ],
  name: 'Dash Ring',
  note: 'Round railed bowl with one pocket, a kick at the top and a smooth stretch either side.',
};
// Each of these borrows a gimmick from a real X stadium, at our tops' size.
ARENA_PRESETS.xinf = {
  ...over,
  shape: 'oval',
  floor: 'bowlwide',
  name: 'Infinity Loop',
  note: 'Two exits, two rails. A dash comes back round twice as soon.',
  pockets: 2,
  mouth: 0.92,
  railGaps: [
    [-90, 46],
    [90, 46],
  ],
  dashGap: 1.5,
  kicks: [
    [0, 7, 22, 0.22],
    [180, 7, 22, 0.22],
  ],
  smooth: [
    [48, 26],
    [-132, 26],
  ],
};
ARENA_PRESETS.xdrop = {
  ...base,
  name: 'Drop Tower',
  note: 'The kick in the rail throws you into the air. Where you come down is anybody’s guess.',
  mouth: 0.85,
  hop: 0.55,
};
ARENA_PRESETS.xdouble = {
  ...base,
  name: 'Double Line',
  note: 'Every few seconds the centre drops: both tops are drawn in to a second rail.',
  mouth: 0.85,
  pit: { R: 0.058, every: 9, open: 4, first: 4 },
};
ARENA_PRESETS.xgates = {
  ...base,
  name: 'Three Gates',
  note: 'Three knockout corners and a wide mouth. Short, violent fights.',
  pockets: 7,
  mouth: 1.05,
  kicks: [[98, 7, 24, 0.24]],
  smooth: [[178, 34]],
};
// A round table with nothing beyond it. The wall is twelve panels, and every knock wears one thinner until it is gone.
ARENA_PRESETS.xsumo = {
  name: 'Fading Sumo',
  note: 'Every hit on the wall fades that panel. Once it is gone, so is whoever goes through it.',
  shape: 'round',
  floor: 'bowl',
  rail: false,
  pockets: 0,
  wall: 34,
  fade: 12,
  depth: 0.75,
  rpm: 0,
};
// The same stadiums with something built into them (arenafx.js). The plain ones stay in the draw beside them.
const P = ARENA_PRESETS;
Object.assign(P, {
  xcharge: {
    ...P.xline,
    name: 'Live Rail',
    note: 'The rail charges as you play. Touch it once it is glowing and you are fired clean across the ring.',
    gim: 'charge',
  },
  xpress: {
    ...P.xring,
    name: 'The Press',
    note: 'Every few seconds a ring of plates closes in, then lets go. Nothing gets out while it holds.',
    gim: 'press',
  },
  xturn: {
    ...P.xring,
    name: 'Turntable',
    note: 'The floor turns, and keeps changing its mind. The arrows blink before it does.',
    gim: 'turn',
  },
  xportal: {
    ...P.xinf,
    name: 'Two Doors',
    note: 'Go in one door and come out of the other, faster, and headed for the middle.',
    gim: 'portal',
  },
  xpiston: {
    ...P.xline,
    name: 'Piston Yard',
    note: 'Five pads in the floor. A lit one is about to throw whoever is on it over the middle.',
    mouth: 0.85,
    gim: 'piston',
  },
  xpop: {
    ...P.xline,
    name: 'Trap Line',
    note: 'There is no rail until somebody runs over the button. Then it springs up for seven seconds, and everything gets faster.',
    mouth: 0.88,
    dashGap: 1.5,
    gim: 'pop',
  },
  xorder: {
    ...P.xgates,
    name: 'Gate Run',
    note: 'The Xtreme door keeps a rhythm: quick, quick, long. Learn it and you can aim for it.',
    gim: 'order',
    seq: [1, 0, 1, 0, 1, 1, 1, 0, 0],
  },
});
// every one of ours with pockets has the shallow kind
for (const k in P) if (k[0] === 'x' && P[k].pockets) P[k].tub = {};
export const RAIL_ARENAS = [
  ['xtight', 'xline', 'xring', 'xsumo', 'xcharge', 'xpiston', 'xorder', 'xpop'],
  ['xinf', 'xdrop', 'xdouble', 'xsumo', 'xgates', 'xpress', 'xturn', 'xportal', 'xcharge', 'xpop'],
  ['xdrop', 'xdouble', 'xsumo', 'xline', 'xportal', 'xpress', 'xturn', 'xpiston', 'xorder'],
];
// Two regions to an act, and each keeps its own kinds of ring (worldmap.js paints them, places.js builds them)
export const REGION_ARENAS = [
    [
      ['xtight', 'xline', 'xring', 'xgates'],
      ['xpop', 'xturn', 'xinf', 'xsumo'],
    ],
    [
      ['xcharge', 'xline', 'xdrop', 'xdouble'],
      ['xpiston', 'xpress', 'xgates', 'xpop'],
    ],
    [
      ['xorder', 'xsumo', 'xring', 'xdouble'],
      ['xportal', 'xcharge', 'xpress', 'xdrop', 'xinf'],
    ],
  ],
  SEAM = 4;
// The four finishes of the X format, and what each is worth. First to four takes the match, seven for a boss.
// The Over pockets are always open: shallow trays a top can climb back out of (tub in physics.js). Only the Xtreme zone has a door, on a clock that stands still while time does: shut at the start, then open and shut in turn.
// seq: a rhythm of its own, in half beats, 1 for open.
export const LIPS = { first: 5, swap: 2.6, move: 0.35 };
export const lipAt = (k, t, seq) => {
  const u = t - LIPS.first,
    W = seq ? LIPS.swap / 2 : LIPS.swap,
    n = Math.floor(u / W),
    up = (i) => (i < 0 || (seq ? !seq[i % seq.length] : i % 2 === 1) ? 1 : 0);
  if (k > 0) return 0;
  if (n < 0) return 1;
  const f = Math.min(1, (u - n * W) / LIPS.move);
  return up(n - 1) + (up(n) - up(n - 1)) * f * f * (3 - 2 * f);
};
export const FINISH = { spin: ['Spin finish', 1], burst: ['Burst finish', 2], over: ['Over finish', 2], xtreme: ['Xtreme finish', 3] };
// Which way did it go out? The wide mouth is the Xtreme zone; every other exit, and any other way of leaving, is Over.
export function finishOf(over, ar) {
  if (!over || over.winner < 0) return null;
  const h = over.how;
  if (h === 'Burst' || h === 'Shattered') return 'burst';
  if (h !== 'Ring out' && h !== 'Fly out') return 'spin';
  if (h === 'Ring out' && ar.gap && over.p) {
    const a = Math.atan2(over.p[1], over.p[0]),
      T = Math.PI * 2;
    let best = 0,
      d = 9;
    ar.gap.forEach((g, i) => {
      let q = a - (g[0] + g[1] / 2);
      q -= Math.round(q / T) * T;
      q = Math.max(0, Math.abs(q) - g[1] / 2);
      if (q < d) {
        d = q;
        best = i;
      }
    });
    return best === 0 ? 'xtreme' : 'over';
  }
  return 'over';
}
export const BOSS_ARENAS = ['xcharge', 'xdouble', 'xportal'];
// is the Double Line's centre down at this moment of the battle?
export const pitOpen = (p, t) => t >= p.first && (t - p.first) % p.every < p.open;
const T = (name, floor, body, line, rail, mat, sky, ink) => ({ name, ink, pal: { floor, body, line, rail, mat, sky, glass: '#eef4ff' } });
export const THEMES = {
  cinderhorn: T('The Foundry', '#4a3a36', '#1d1412', '#ff6a1f', '#ff3b1f', '#5a1408', '#3a0d06', '#ffb347'),
  galewing: T('Sky Roost', '#dcecf2', '#12424f', '#12a5b8', '#20c4d8', '#2a7fa8', '#0f5f8a', '#0c6f86'),
  palisade: T('The Bastion', '#c9ccd4', '#1b2c4d', '#2f6fd0', '#ffd12e', '#23406e', '#152a54', '#24508f'),
  tidecoil: T('Drowned Court', '#1f5a62', '#0c2029', '#57e0c8', '#57e0c8', '#0a3340', '#07303f', '#8ff5e0'),
  stingshade: T('Sting Dunes', '#c9a06a', '#2a1420', '#b4123c', '#e0204c', '#7a3a1c', '#5c1430', '#8f1030'),
  duskmoth: T('Moth Conservatory', '#4b3560', '#221430', '#f2b8d0', '#ff8fc0', '#2e1a48', '#27124a', '#ffd9ea'),
  longwei: T('Dragon Gate', '#7a1c1c', '#1b120c', '#ffcf2e', '#ffcf2e', '#14503a', '#4a0a12', '#ffd75e'),
  riverjaw: T('Stone River', '#2c5f78', '#0b2233', '#6ff2ff', '#3fd8ff', '#0b3f66', '#062a4a', '#aef8ff'),
  emberskink: T('Ember Hollow', '#2e1c20', '#140a0c', '#ff5a1f', '#ffd23a', '#6a1a08', '#4a1204', '#ff8a2a'),
  orchid: T('Orchid Garden', '#f4dce6', '#3d5c2c', '#ff4f97', '#8be04a', '#8f2a5c', '#a0305f', '#e8377f'),
  kabuto: T('Elder Stump', '#8a6a3e', '#20160e', '#3b4bd8', '#ffb02e', '#1c2766', '#1b2348', '#ffcf6a'),
  zephyrax: T('The Upper Air', '#12463f', '#071a20', '#ffc93c', '#ffc93c', '#0b3a4a', '#062a33', '#6ff0b0'),
  vorhelm: T('The Black Bridge', '#3a4150', '#0b0c10', '#ff2a36', '#ff2a36', '#20242e', '#1a2030', '#c9d2e4'),
  hollowking: T('Hollow Throne', '#2b2730', '#0d0b10', '#d8b24a', '#d8b24a', '#3a0a26', '#22061c', '#f0cc66'),
};

// the ring seen from straight above, 100 across: its wall, and the ways out of it
const DRAWN = {};
export function arenaShape(id) {
  if (DRAWN[id]) return DRAWN[id];
  const A = makeArena(id),
    o = [0, 0, 0, 0],
    at = (a, k = 1) => {
      A.rho(Math.cos(a), Math.sin(a), o);
      const r = (50 / o[0]) * k;
      return `${(Math.cos(a) * r).toFixed(1)} ${(-Math.sin(a) * r).toFixed(1)}`;
    },
    arc = (a, w, n) => Array.from({ length: n + 1 }, (_, i) => at(a + (w * i) / n)).join('L');
  // the rail inside it: toothed stretches solid, bare ones thin, nothing where it stops
  const L = A.rail,
    T = Math.PI * 2,
    inn = (G, a) =>
      (G || []).some(([s, w]) => {
        let q = a - s;
        q -= Math.floor(q / T) * T;
        return q < w;
      });
  let rail = '';
  if (L) {
    const N = 180,
      kind = (i) => {
        const a = ((i + 0.5) / N) * T;
        return inn(L.gap, a) ? 0 : inn(L.smooth, a) ? 1 : 2;
      },
      pt = (i) => {
        const a = (i / N) * T;
        return at(a, (L.R / A.R) * (L.bend ? L.bend(a) : 1));
      };
    for (let i = 0; i < N;) {
      const k = kind(i);
      let j = i,
        d = 'M' + pt(i);
      while (j < N && kind(j) === k) d += 'L' + pt(++j);
      if (k) rail += `<path d="${d}" fill="none" stroke="var(--rl,#ffc21a)" stroke-width="${k > 1 ? 4.5 : 1.8}" stroke-linejoin="round"/>`;
      i = j;
    }
  }
  return (DRAWN[id] = {
    rail,
    out: `M${arc(0, Math.PI * 2, 96)}z`,
    gaps: (A.gap || []).map(([a, w]) => `<path d="M${arc(a, w, 10)}" fill="none" stroke="#ff3b5c" stroke-width="9"/>`).join(''),
  });
}
