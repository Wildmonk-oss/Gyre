// The way to the Crown, painted. Six regions, two to an act, side by side like two panels of the same page. You cross the first and come out in the second.
// Each picture is an SVG drawn by the rules below, rasterised once by the browser and laid under the route.
import { ARENA_PRESETS } from '../physics.js';
import { SEAM } from './stadiums.js';
import { painted, pic as tile } from './pics.js';
import { faceUrl } from './tag.js';
import { MINIS, AVATARS } from './data.js';
import { BIT_TYPE } from './xparts.js';
export const REGIONS = {
  city: { name: 'The Back Streets', c: '#ffb45a' },
  beach: { name: 'Lantern Beach', c: '#4fe0e8' },
  line: { name: 'The Broken Line', c: '#ff6fae' },
  springs: { name: 'Boiling Park', c: '#ffcf4a' },
  temple: { name: 'The Thousand Steps', c: '#ff5a4a' },
  crown: { name: 'The Crown', c: '#c9a6ff' },
};
export const ACT_REGIONS = [
  ['city', 'beach'],
  ['line', 'springs'],
  ['temple', 'crown'],
];
export const regionOf = (act, y) => ACT_REGIONS[Math.min(2, act)][y < SEAM ? 0 : 1];
const W = 800,
  H = 640,
  rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647,
  f1 = (v) => v.toFixed(1);
const G = (id, ...st) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${st.map((c, i) => `<stop offset="${(i / (st.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`,
  R = (x, y, w, h, f, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${f}" ${o}/>`,
  P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`,
  C = (x, y, r, f, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}" ${o}/>`,
  S = (d, c, w, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
// a ragged range of hills: n peaks between y0 and y1
const hills = (r, y0, y1, n, f, jag = 0.5) => {
  let d = `M-10 ${H}`;
  for (let i = 0; i <= n * 4; i++) {
    const u = i / (n * 4),
      k = Math.abs(Math.sin(u * n * Math.PI + 1)),
      y = y0 + (y1 - y0) * (1 - k) + (r() - 0.5) * jag * (y1 - y0) * 0.5;
    d += `L${f1(u * (W + 20) - 10)} ${f1(y)}`;
  }
  return P(d + `L${W + 10} ${H}z`, f);
};
const strokes = (r, y0, y1, n, cols, wide = 90, thick = 5) =>
  Array.from({ length: n }, () => {
    const x = r() * W,
      y = y0 + (y1 - y0) * r(),
      l = wide * (0.4 + r());
    return S(
      `M${f1(x)} ${f1(y)}q${f1(l / 2)} ${f1((r() - 0.5) * 10)} ${f1(l)} ${f1((r() - 0.5) * 4)}`,
      cols[Math.floor(r() * cols.length)],
      f1(thick * (0.5 + r())),
      'opacity=".55"',
    );
  }).join('');
const palm = (x, y, s, c = '#1d3a2e', t = '#4a2f1e') =>
  S(`M${x} ${y}q${8 * s} ${-60 * s} ${26 * s} ${-120 * s}`, t, 9 * s) +
  [
    [-70, -8],
    [-52, -42],
    [-6, -58],
    [44, -44],
    [66, -6],
    [38, 26],
    [-40, 28],
  ]
    .map(([a, b]) =>
      P(
        `M${x + 26 * s} ${y - 120 * s}q${a * 0.5 * s} ${(b - 26) * s} ${a * s} ${b * s}q${-a * 0.35 * s} ${(-b * 0.3 - 6) * s} ${-a * s} ${-b * s}z`,
        c,
      ),
    )
    .join('') +
  C(x + 24 * s, y - 114 * s, 5 * s, '#7a4a1e') +
  C(x + 33 * s, y - 113 * s, 5 * s, '#5a3216');
const pine = (x, y, s, c, d) =>
  P(
    `M${x} ${y - 96 * s}L${x + 30 * s} ${y - 40 * s} ${x + 18 * s} ${y - 42 * s} ${x + 38 * s} ${y} ${x - 38 * s} ${y} ${x - 18 * s} ${y - 42 * s} ${x - 30 * s} ${y - 40 * s}z`,
    c,
  ) +
  P(`M${x} ${y - 96 * s}L${x + 30 * s} ${y - 40 * s} ${x + 18 * s} ${y - 42 * s} ${x + 38 * s} ${y} ${x + 6 * s} ${y}z`, d) +
  R(x - 4 * s, y, 8 * s, 12 * s, '#2a1a14');
const torii = (x, y, s, c = '#d8361f', d = '#7e1810') =>
  R(x - 58 * s, y - 120 * s, 13 * s, 120 * s, c) +
  R(x + 45 * s, y - 120 * s, 13 * s, 120 * s, d) +
  R(x - 66 * s, y - 96 * s, 132 * s, 11 * s, c) +
  P(
    `M${x - 92 * s} ${y - 146 * s}Q${x} ${y - 122 * s} ${x + 92 * s} ${y - 146 * s}L${x + 84 * s} ${y - 122 * s}Q${x} ${y - 106 * s} ${x - 84 * s} ${y - 122 * s}z`,
    '#1a0f14',
  ) +
  P(
    `M${x - 84 * s} ${y - 122 * s}Q${x} ${y - 106 * s} ${x + 84 * s} ${y - 122 * s}L${x + 80 * s} ${y - 113 * s}Q${x} ${y - 98 * s} ${x - 80 * s} ${y - 113 * s}z`,
    c,
  );
const SCENE = {
  city() {
    const r = rnd(41);
    let o =
      G('s', '#2a1658', '#a8407e', '#ff9a4e', '#ffcf7a') +
      R(0, 0, W, H, 'url(#s)') +
      C(560, 176, 74, '#ffe9b0') +
      C(560, 176, 118, '#ffe9b0', 'opacity=".22"') +
      strokes(r, 40, 220, 26, ['#ff7a6a', '#7a3a8e', '#ffb46a'], 150, 7);
    const block = (y, w, hh, col, lit) => {
      let x = -20,
        q = '';
      while (x < W) {
        const a = w * (0.6 + r() * 0.9),
          b = hh * (0.45 + r());
        q += R(x, y - b, a, b + 400, col);
        if (r() < 0.4) q += R(x + a * 0.3, y - b - 26, 5, 26, col) + R(x + a * 0.55, y - b - 14, a * 0.25, 14, col);
        if (lit)
          for (let i = 0; i < a / 15 - 1; i++)
            for (let j = 0; j < b / 19 - 1; j++)
              if (r() < 0.42) q += R(x + 8 + i * 15, y - b + 12 + j * 19, 7, 10, r() < 0.8 ? lit : '#7fe8ff', 'opacity=".9"');
        x += a + 3;
      }
      return q;
    };
    o += block(330, 60, 130, '#7a2f6e') + block(372, 78, 150, '#4a1e5a', '#ffb45a') + block(440, 104, 170, '#2a1140', '#ffd97a');
    for (const [x, y, w, c] of [
      [70, 300, 26, '#ff4fa0'],
      [330, 330, 24, '#3ff5ff'],
      [640, 312, 26, '#ffc21a'],
    ])
      o +=
        R(x, y, w, 92, '#150a24') +
        R(x + 3, y + 3, w - 6, 86, c, 'opacity=".9"') +
        [0, 1, 2].map((i) => R(x + 7, y + 12 + i * 27, w - 14, 16, '#150a24')).join('');
    return (
      o +
      P(`M0 470L${W} 430V${H}H0z`, '#3a2850') +
      P(`M0 560L${W} 500V${H}H0z`, '#241636') +
      strokes(r, 470, 630, 44, ['#5a3f78', '#ff9a4e', '#1a1028', '#b0508a'], 130, 6) +
      S('M-10 446L810 404M-10 456L810 414', '#120820', 6) +
      Array.from({ length: 11 }, (_, i) => R(10 + i * 78, 440 - i * 4, 8, 90, '#120820')).join('') +
      [
        [120, 560],
        [420, 540],
        [700, 520],
      ]
        .map(([x, y]) => R(x, y - 96, 5, 96, '#0e0618') + C(x + 2, y - 98, 26, '#ffd97a', 'opacity=".28"') + C(x + 2, y - 98, 9, '#fff0c0'))
        .join('')
    );
  },
  beach() {
    const r = rnd(97);
    let o =
      G('s', '#1e6fb0', '#58c8d8', '#ffd9a0', '#ff9a86') +
      G('w', '#2fb8c8', '#0f6a94') +
      G('q', '#ffdf9e', '#e0a45e') +
      R(0, 0, W, H, 'url(#s)') +
      C(250, 214, 60, '#fff4cc') +
      C(250, 214, 96, '#fff4cc', 'opacity=".25"') +
      strokes(r, 40, 230, 22, ['#fff', '#ffc0a0', '#8fe6f0'], 170, 8) +
      R(0, 286, W, 200, 'url(#w)') +
      strokes(r, 292, 440, 60, ['#aef4f0', '#fff', '#0a527a', '#5fd8dc'], 90, 4);
    o +=
      P('M520 286q40-40 96-34 70-44 200-10V286z', '#1d5a5e') +
      [300, 330, 362, 398].map((y, i) => S(`M${200 - i * 6} ${y}h${70 + i * 14}`, '#fff4cc', 6 - i, 'opacity=".7"')).join('');
    // the pier, and the wheel at the end of it
    o +=
      Array.from({ length: 9 }, (_, i) => R(452 + i * 42, 352 - i * 2, 8, 110, '#4a2f22')).join('') +
      P('M440 352L810 330V350L440 372z', '#7a4c30') +
      P('M440 372L810 350V356L440 379z', '#3a2218') +
      S('M700 330L660 232 738 232z', '#2a1a38', 7) +
      `<circle cx="699" cy="222" r="82" fill="none" stroke="#ff4f8a" stroke-width="8"/><circle cx="699" cy="222" r="60" fill="none" stroke="#ffd15a" stroke-width="3"/>` +
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * 6.283,
          x = 699 + Math.cos(a) * 82,
          y = 222 + Math.sin(a) * 82;
        return S(`M699 222L${f1(x)} ${f1(y)}`, '#ff4f8a', 3) + C(x, y + 6, 10, ['#ffd15a', '#3ff5ff', '#ff8a3a'][i % 3]);
      }).join('');
    o +=
      P(`M0 452Q180 410 380 452T${W} 436V${H}H0z`, 'url(#q)') +
      S('M0 452Q180 410 380 452T800 436', '#fff', 9, 'opacity=".85"') +
      strokes(r, 478, 630, 60, ['#fff0c4', '#c88a4a', '#f0b87a'], 110, 5) +
      [
        [300, 540, '#ff4f5a'],
        [560, 584, '#2f8fd8'],
        [92, 596, '#ffc21a'],
      ]
        .map(
          ([x, y, c]) =>
            S(`M${x} ${y}l12-84`, '#6a4a34', 5) +
            P(`M${x - 50} ${y - 70}Q${x + 14} ${y - 132} ${x + 74} ${y - 58}Q${x + 12} ${y - 86} ${x - 50} ${y - 70}z`, c) +
            P(`M${x - 8} ${y - 79}Q${x + 14} ${y - 120} ${x + 34} ${y - 74}Q${x + 12} ${y - 86} ${x - 8} ${y - 79}z`, '#fff'),
        )
        .join('');
    return (
      o +
      palm(34, 600, 1.75) +
      palm(120, 520, 1.0, '#2f6a4a') +
      palm(740, 630, 1.9, '#17402e') +
      Array.from(
        { length: 9 },
        (_, i) =>
          C(440 + i * 44, 324 - i * 2 + 10 * Math.sin(i * 1.4), 6, '#ffd97a') +
          C(440 + i * 44, 324 - i * 2 + 10 * Math.sin(i * 1.4), 13, '#ffd97a', 'opacity=".3"'),
      ).join('')
    );
  },
  line() {
    const r = rnd(13);
    let o =
      G('s', '#120a30', '#4a1e66', '#c83f7e', '#ff8a5a') +
      R(0, 0, W, H, 'url(#s)') +
      strokes(r, 20, 260, 40, ['#2a1450', '#7a2a7a', '#ff6fae'], 200, 11) +
      Array.from({ length: 50 }, () => C(r() * W, r() * 170, 0.8 + r() * 1.6, '#fff', 'opacity=".8"')).join('') +
      hills(r, 210, 330, 4, '#5a2468') +
      hills(r, 270, 372, 6, '#3a1650') +
      hills(r, 340, 400, 9, '#220c38');
    o += P(`M0 392H${W}V${H}H0z`, '#2e1c3c') + strokes(r, 400, 630, 80, ['#4a3058', '#1a0f26', '#7a4a5e', '#5a3a50'], 80, 5);
    // the rails lean, bend, and leave the ground
    const rail = (o_, w) =>
      `M${120 + o_} 650C${300 + o_} 560 ${520 + o_ * 0.6} 500 ${470 + o_ * 0.4} 430S${640 + o_ * 0.2} 380 ${760 + o_ * 0.1} 300S${700} 170 ${640} 90`;
    o +=
      S(rail(26), '#1a0f1e', 62, 'opacity=".9"') +
      S(rail(26), '#6a4630', 56, 'stroke-dasharray="7 15" style="stroke-linecap:butt"') +
      S(rail(0), '#c9d2e4', 6) +
      S(rail(52), '#8a94ac', 6) +
      S(rail(0), '#ff8a5a', 2) +
      S(rail(52), '#ff8a5a', 2);
    o += `<g transform="translate(56 356) rotate(-4)">${R(0, 0, 250, 74, '#7a1e34')}${R(0, 0, 250, 14, '#2a1424')}${R(0, 58, 250, 6, '#ffc857')}${Array.from({ length: 7 }, (_, i) => R(12 + i * 34, 22, 24, 24, '#ffe2a0')).join('')}${[30, 80, 170, 220].map((x) => C(x, 78, 13, '#120a1c') + C(x, 78, 5, '#8a94ac')).join('')}</g>`;
    return (
      o +
      [
        [352, 470, '#ff2b3a'],
        [560, 420, '#2fd39a'],
        [720, 560, '#ff2b3a'],
      ]
        .map(
          ([x, y, c]) =>
            R(x, y - 120, 7, 120, '#0e0716') +
            R(x - 9, y - 142, 25, 52, '#0e0716') +
            C(x + 4, y - 128, 8, c) +
            C(x + 4, y - 128, 22, c, 'opacity=".35"') +
            C(x + 4, y - 105, 8, '#2a1c34'),
        )
        .join('') +
      S('M0 300Q180 330 356 326T720 418', '#0e0716', 3) +
      S('M0 322Q180 348 356 342T720 430', '#0e0716', 3)
    );
  },
  springs() {
    const r = rnd(29);
    let o =
      G('s', '#3f8fd0', '#9fd8ea', '#ffe6b0') +
      R(0, 0, W, H, 'url(#s)') +
      strokes(r, 30, 200, 24, ['#fff', '#cfeef6'], 190, 12) +
      P('M330 286L470 92 520 150 566 112 716 286z', '#5a6f96') +
      P('M470 92L520 150 566 112 716 286H560L520 206z', '#3a4a70') +
      P('M470 92L430 150 456 140 470 164 492 142 520 150z', '#fff') +
      P('M566 112L540 134 560 146 578 138 602 154z', '#e8f0fa') +
      hills(r, 236, 318, 6, '#4a7a5a') +
      hills(r, 276, 340, 9, '#2f5f46');
    for (let i = 0; i < 26; i++) o += pine(i * 33 + r() * 16, 352 + r() * 26, 0.5 + r() * 0.4, '#2a5a40', '#173a2a');
    o += P(`M0 356Q300 326 ${W} 362V${H}H0z`, '#d8b878') + strokes(r, 372, 630, 90, ['#f0dca4', '#a8783e', '#e8913a', '#fff0cc'], 110, 6);
    // the great pool: every ring its own heat
    for (const [k, c] of [
      [1, '#b0521e'],
      [0.93, '#e8761e'],
      [0.84, '#ffb42a'],
      [0.75, '#f4e04a'],
      [0.66, '#7ad05a'],
      [0.57, '#22b8a0'],
      [0.46, '#1486c8'],
      [0.3, '#0c4a96'],
    ])
      o += `<ellipse cx="452" cy="504" rx="${f1(262 * k)}" ry="${f1(92 * k)}" fill="${c}"/>`;
    o +=
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * 6.283;
        return S(
          `M${f1(452 + Math.cos(a) * 250)} ${f1(504 + Math.sin(a) * 88)}q${f1(Math.cos(a) * 26)} ${f1(Math.sin(a) * 6)} ${f1(Math.cos(a) * 50 + 8)} ${f1(Math.sin(a) * 22)}`,
          '#c8641e',
          9,
          'opacity=".8"',
        );
      }).join('') + strokes(r, 486, 524, 12, ['#8fe0f4', '#fff'], 60, 3).replace(/M(\d+)/g, (m, x) => 'M' + f1(340 + x * 0.26));
    const geyser = (x, y, s) =>
      [
        [0, 1, '#fff', 0.95],
        [-16, 0.72, '#e4f6fc', 0.8],
        [18, 0.64, '#cfeaf4', 0.8],
      ]
        .map(([q, k, c, op]) =>
          P(
            `M${x - 9 * s + q * 0.3 * s} ${y}C${x - 12 * s + q * s} ${y - 90 * s * k} ${x - 38 * s + q * s} ${y - 170 * s * k} ${x - 30 * s + q * 1.6 * s} ${y - 226 * s * k}C${x + q * s} ${y - 262 * s * k} ${x + 44 * s + q * s} ${y - 226 * s * k} ${x + 34 * s + q * 1.6 * s} ${y - 170 * s * k}C${x + 20 * s + q * s} ${y - 90 * s * k} ${x + 14 * s} ${y - 40 * s} ${x + 9 * s} ${y}z`,
            c,
            `opacity="${op}"`,
          ),
        )
        .join('') +
      `<ellipse cx="${x}" cy="${y + 2}" rx="${46 * s}" ry="${13 * s}" fill="#8a6a42"/><ellipse cx="${x}" cy="${y - 2}" rx="${22 * s}" ry="${6 * s}" fill="#e8fbff"/>`;
    return (
      o +
      geyser(132, 452, 1.25) +
      geyser(690, 420, 0.8) +
      geyser(330, 398, 0.55) +
      pine(40, 624, 1.7, '#1f4a36', '#0f2c20') +
      pine(770, 636, 1.9, '#1f4a36', '#0f2c20') +
      pine(118, 640, 1.15, '#2a5a40', '#173a2a')
    );
  },
  temple() {
    const r = rnd(61);
    let o =
      G('s', '#ff7a4e', '#ffc07a', '#ffe6c4', '#f0b8b0') +
      R(0, 0, W, H, 'url(#s)') +
      C(420, 170, 92, '#ff3b2a') +
      strokes(r, 30, 260, 30, ['#fff0dc', '#ff9a6a', '#ffd0a4'], 210, 10) +
      hills(r, 170, 330, 3, '#c88a9a', 0.8) +
      hills(r, 230, 380, 5, '#8a5a7e', 0.8) +
      R(0, 300, W, 60, '#ffe6d0', 'opacity=".45"') +
      hills(r, 310, 430, 6, '#4a3460', 0.7);
    const roof = (x, y, w, c) =>
        P(
          `M${x - w} ${y}Q${x - w * 0.5} ${y - w * 0.12} ${x - w * 0.34} ${y - w * 0.42}H${x + w * 0.34}Q${x + w * 0.5} ${y - w * 0.12} ${x + w} ${y}L${x + w * 0.9} ${y + 9}H${x - w * 0.9}z`,
          c,
        ),
      pag = (x, y, s) =>
        [0, 1, 2, 3, 4]
          .map((i) => {
            const w = (74 - i * 10) * s,
              yy = y - i * 52 * s;
            return (
              R(x - w * 0.55, yy - 26 * s, w * 1.1, 30 * s, i % 2 ? '#8a2418' : '#a83020') +
              [-0.3, 0, 0.3].map((k) => R(x + k * w - 4 * s, yy - 20 * s, 8 * s, 16 * s, '#ffd97a')).join('') +
              roof(x, yy - 24 * s, w, '#1c1428')
            );
          })
          .join('') + R(x - 3 * s, y - 322 * s, 6 * s, 66 * s, '#d8a83a');
    o +=
      pag(196, 420, 1.0) +
      pag(668, 384, 0.66) +
      P(`M0 430Q240 396 460 424T${W} 408V${H}H0z`, '#3a4a3a') +
      strokes(r, 430, 630, 60, ['#5a7048', '#22301f', '#8a9a5a'], 90, 7);
    // the steps
    for (let i = 0; i < 17; i++) {
      const k = i / 16,
        y = 640 - 214 * k ** 0.82,
        w = 200 * (1 - k * 0.74),
        x = 372 + 80 * k;
      o += R(x - w, y, w * 2, 16 * (1 - k * 0.5), i % 2 ? '#c8b8a4' : '#a8968a');
    }
    o += torii(446, 442, 0.5) + torii(424, 486, 0.82) + torii(396, 566, 1.35);
    const bloom = (x, y, s) =>
      S(
        `M${x} ${y}q${-14 * s} ${-70 * s} ${10 * s} ${-130 * s}M${x - 2 * s} ${y - 70 * s}q${-40 * s} ${-20 * s} ${-60 * s} ${-64 * s}M${x + 2 * s} ${y - 90 * s}q${40 * s} ${-14 * s} ${62 * s} ${-50 * s}`,
        '#2a1418',
        12 * s,
      ) +
      Array.from({ length: 34 }, () => {
        const a = r() * 6.283,
          q = Math.sqrt(r());
        return C(
          x + Math.cos(a) * q * 104 * s,
          y - 158 * s + Math.sin(a) * q * 58 * s,
          (13 + r() * 17) * s,
          ['#ff9ab8', '#ffc4d4', '#e8648e', '#fff0f4'][Math.floor(r() * 4)],
        );
      }).join('');
    return (
      o +
      bloom(70, 610, 1.3) +
      bloom(742, 604, 1.45) +
      Array.from(
        { length: 40 },
        () =>
          `<ellipse cx="${f1(r() * W)}" cy="${f1(300 + r() * 330)}" rx="5" ry="3" fill="#ffc4d4" transform="rotate(${f1(r() * 90)} 400 460)"/>`,
      ).join('') +
      [
        [250, 520],
        [560, 500],
      ]
        .map(
          ([x, y]) =>
            R(x - 5, y - 40, 10, 40, '#5a5458') +
            P(`M${x - 24} ${y - 62}L${x} ${y - 82} ${x + 24} ${y - 62}z`, '#4a4448') +
            R(x - 13, y - 62, 26, 24, '#ffcf6a') +
            C(x, y - 50, 34, '#ffcf6a', 'opacity=".25"'),
        )
        .join('')
    );
  },
  crown() {
    const r = rnd(83);
    let o =
      G('s', '#04030e', '#160a3a', '#3a1a78', '#8a3aa8') +
      R(0, 0, W, H, 'url(#s)') +
      Array.from({ length: 130 }, () =>
        C(r() * W, r() * 460, 0.7 + r() * 1.9, ['#fff', '#c9a6ff', '#7fe8ff'][Math.floor(r() * 3)], `opacity="${f1(0.4 + r() * 0.6)}"`),
      ).join('') +
      strokes(r, 60, 420, 26, ['#2a1466', '#5a2aa8', '#1a0c40'], 240, 16);
    // the wheel in the sky that everything leans toward
    for (let i = 0; i < 7; i++)
      o += `<ellipse cx="470" cy="190" rx="${70 + i * 48}" ry="${20 + i * 15}" fill="none" stroke="${['#fff', '#ffe9b0', '#ffc857', '#ff8ad0', '#c9a6ff', '#7fe8ff', '#5a8aff'][i]}" stroke-width="${f1(9 - i)}" stroke-dasharray="${200 + i * 70} ${36 + i * 9}" opacity="${f1(0.95 - i * 0.1)}" transform="rotate(${-14 + i * 5} 470 190)"/>`;
    o += C(470, 190, 44, '#fff') + C(470, 190, 78, '#ffe9b0', 'opacity=".45"') + C(470, 190, 130, '#c9a6ff', 'opacity=".2"');
    const isle = (x, y, s) =>
      P(
        `M${x - 70 * s} ${y}Q${x} ${y - 18 * s} ${x + 72 * s} ${y}L${x + 38 * s} ${y + 46 * s} ${x + 10 * s} ${y + 100 * s} ${x - 22 * s} ${y + 58 * s}z`,
        '#2a1c4e',
      ) +
      P(
        `M${x} ${y - 9 * s}Q${x + 40 * s} ${y - 12 * s} ${x + 72 * s} ${y}L${x + 38 * s} ${y + 46 * s} ${x + 10 * s} ${y + 100 * s}z`,
        '#160e30',
      ) +
      P(`M${x - 70 * s} ${y}Q${x} ${y - 18 * s} ${x + 72 * s} ${y}Q${x} ${y + 14 * s} ${x - 70 * s} ${y}z`, '#5a48a0');
    o += isle(110, 300, 0.9) + isle(720, 330, 1.1) + isle(250, 160, 0.5) + isle(690, 120, 0.45) + hills(r, 400, 520, 5, '#1c1040', 0.9);
    // the keep, five points and a ring of gold
    o +=
      P('M250 560L286 330 330 420 372 250 420 392 470 190 520 392 568 250 610 420 654 330 690 560z', '#120a2a') +
      P('M470 190L520 392 568 250 610 420 654 330 690 560H470z', '#080416') +
      P('M262 520H678L690 566H250z', '#d8a83a') +
      P('M470 520H678L690 566H470z', '#8a5a1a') +
      [286, 372, 470, 568, 654]
        .map(
          (x, i) => C(x, [330, 250, 190, 250, 330][i], 12, '#ffe27a') + C(x, [330, 250, 190, 250, 330][i], 30, '#ffe27a', 'opacity=".28"'),
        )
        .join('') +
      [330, 400, 470, 540, 610].map((x, i) => C(x, 543, 11, ['#ff2b3a', '#3ff5ff', '#fff', '#3ff5ff', '#ff2b3a'][i])).join('') +
      Array.from({ length: 16 }, (_, i) => R(300 + i * 23, 440 + 26 * Math.sin(i * 2.1), 7, 14, '#ffcf6a')).join('');
    return (
      o +
      P(`M0 560H${W}V${H}H0z`, '#0c0722') +
      strokes(r, 566, 634, 44, ['#5a2aa8', '#d8a83a', '#1c1040', '#7fe8ff'], 120, 5) +
      [
        [90, 566, 1.2],
        [180, 590, 0.8],
        [744, 580, 1.3],
      ]
        .map(
          ([x, y, s]) =>
            P(
              `M${x} ${y - 90 * s}L${x + 16 * s} ${y - 20 * s} ${x + 8 * s} ${y} ${x - 10 * s} ${y} ${x - 15 * s} ${y - 24 * s}z`,
              '#8a6aff',
            ) + P(`M${x} ${y - 90 * s}L${x + 16 * s} ${y - 20 * s} ${x + 8 * s} ${y} ${x} ${y}z`, '#4a2ac0'),
        )
        .join('')
    );
  },
};
// brushwork: every edge is pushed about a little, and the whole sheet has a tooth to it
const URLS = {};
export const sceneUrl = (id) =>
  (URLS[id] ||=
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><filter id="p" color-interpolation-filters="sRGB" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".022 .05" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".7 .16" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .5 0 0 0 -.16" result="w"/><feComposite in="w" in2="d" operator="in" result="t"/><feBlend in="d" in2="t" mode="soft-light"/></filter></defs><g filter="url(#p)">${SCENE[id]()}</g></svg>`,
    ));
const TYPE = {
    fight: 'Battle',
    elite: 'Tough rival',
    shop: 'Parts shop',
    rest: 'Brandt’s bench',
    dojo: 'Trainer',
    altar: 'Doctor Sable',
    event: 'Encounter',
    legend: 'Zephyrax',
    boss: 'Boss',
    mini: 'Mini boss',
  },
  FILL = {
    mini: '#ff9a1f',
    fight: '#f2ecff',
    elite: '#ff5a48',
    shop: '#ff9a3a',
    rest: '#4da3ff',
    dojo: '#ffc21a',
    altar: '#8b5bff',
    event: '#ffe04a',
    legend: '#1fc07a',
    boss: '#ff2f9a',
  };
const PLATE = 'M-34-24L28-30 36 22-26 30z',
  BIG = 'M-52-40L44-48 54 36-42 48z';
export { TYPE };
// run: the run. Always climbed from the bottom up: the whole screen on a phone, a tall sheet beside your fighter on anything wider
export const sheet = () => {
  const h = innerHeight - 24,
    w = Math.min(innerWidth * 0.56, Math.max(440, h * 0.82));
  return { w: Math.round(w), h: Math.round(Math.max(h, 640)), roll: h < 640 };
};
export function worldMap(run, wide, boss, foot) {
  const d = run.d,
    N = d.map.length,
    S = sheet(),
    VH = wide ? 900 : Math.round((460 * innerHeight) / innerWidth),
    VW = wide ? Math.round((VH * S.w) / S.h) : 460,
    GAP = wide ? 98 : 88,
    IN = wide ? 78 : 44,
    TOP = wide ? 74 : 120,
    FT = wide ? 158 : 142,
    pt = (y, u) => [IN + u * (VW - IN * 2), VH - FT - (y * (VH - FT - TOP - GAP)) / (N - 1) - (y >= SEAM ? GAP : 0)],
    [A, Z] = ACT_REGIONS[Math.min(2, d.act)],
    open = run.open().map((q) => q.join());
  const cut = (pt(SEAM - 1, 0)[1] + pt(SEAM, 0)[1]) / 2,
    sl = 26,
    a = `0 ${cut + sl + 4},${VW} ${cut - sl + 4},${VW} ${VH},0 ${VH}`,
    b = `0 0,${VW} 0,${VW} ${cut - sl - 4},0 ${cut + sl - 4}`;
  const box = (i) => (i ? [0, 0, VW, cut + sl] : [0, cut - sl, VW, VH - cut + sl]),
    pic = (id, i) => {
      const [x, y, w, h] = box(i),
        k = Math.max(w / W, h / H) * 1.05,
        iw = W * k,
        ih = H * k;
      return `<g clip-path="url(#mc${i})"><image href="${sceneUrl(id)}" x="${x + (w - iw) / 2}" y="${y + (h - ih) / 2}" width="${iw}" height="${ih}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mv)"/></g>`;
    };
  let e = '',
    n = '';
  d.map.forEach((row, y) =>
    row.forEach((q, x) => {
      const [px, py] = pt(y, q.u),
        here = d.at && d.at[0] === y && d.at[1] === x,
        can = open.includes([y, x].join()),
        past = d.at && y <= d.at[0] && !here;
      for (const k of q.next) {
        const [qx, qy] = pt(y + 1, d.map[y + 1][k].u),
          D = `M${px} ${py}C${px} ${py - 46} ${qx} ${qy + 46} ${qx} ${qy}`,
          live = here || (!d.at && y === 0);
        e += `<path d="${D}" fill="none" stroke="#0b0614" stroke-width="${here ? 13 : 9}" stroke-linecap="round" opacity="${past ? 0.3 : 0.8}"/><path class="${here ? 'on' : ''}" d="${D}" fill="none" stroke="${here ? '#ffe04a' : '#fff'}" stroke-width="${here ? 7 : 4}" stroke-linecap="round" stroke-dasharray="${here ? '16 12' : '2 11'}" opacity="${past ? 0.35 : live ? 1 : 0.85}"/>`;
      }
      const big = ['boss', 'legend', 'mini'].includes(q.type),
        s = q.type === 'boss' ? 1 : big ? 0.74 : 0.92,
        shape = big ? BIG : PLATE,
        who =
          q.type === 'boss'
            ? run.boss.avatar
            : q.type === 'mini'
              ? MINIS[q.mini]?.avatar || d.build.avatar
              : q.type === 'legend'
                ? 'zephyrax'
                : null,
        id = `mn${y}_${x}`;
      const art = who
        ? `<clipPath id="${id}"><path d="${BIG}"/></clipPath><path d="${BIG}" fill="${FILL[q.type]}"/><g clip-path="url(#${id})"><image href="${faceUrl(who)}" x="-58" y="-60" width="116" height="124" preserveAspectRatio="xMidYMin slice"/></g>`
        : tile('map:' + (painted('map:' + q.type) ? q.type : 'fight'), PLATE, 78);
      const label = q.type === 'boss' ? boss : TYPE[q.type],
        sub =
          can && q.foe && run.ring('scout')
            ? `${AVATARS[q.foe.build.avatar].name}, ${{ attack: 'attack', defense: 'defence', stamina: 'stamina', balance: 'balance' }[BIT_TYPE[q.foe.build.tip]]}`
            : can && q.arena && ARENA_PRESETS[q.arena]
              ? ARENA_PRESETS[q.arena].name
              : '',
        ly = big ? 62 * s : 48;
      n += `<g class="n${can ? ' can' : ''}${here ? ' here' : ''}" ${can ? `data-a="go:${y}:${x}" tabindex="0" role="button" aria-label="${label}${sub ? `, ${sub}` : ''}"` : ''} transform="translate(${px.toFixed(0)} ${py.toFixed(0)})" opacity="${past ? 0.5 : 1}">${can ? '<circle r="50" fill="none" pointer-events="all"/>' : ''}<g class="pl"><g transform="scale(${s})"><path d="${shape}" fill="#0b0614" transform="translate(6 7)"/><path class="r" d="${shape}" fill="#0b0614" stroke="${can ? '#ffe04a' : here ? '#3ff5ff' : '#0b0614'}" stroke-width="${can || here ? 14 : 9}" stroke-linejoin="round"/>${art}</g></g>${past && q.done ? '<path d="M-20 0L-6 14 22-16" fill="none" stroke="#0b0614" stroke-width="15"/><path d="M-20 0L-6 14 22-16" fill="none" stroke="#35e07a" stroke-width="8"/>' : ''}${here ? '<path d="M0-66l-13-20h26z" fill="#3ff5ff" stroke="#0b0614" stroke-width="4"/>' : ''}${can || q.type === 'boss' ? `<text y="${ly}" text-anchor="middle">${label}</text>${sub ? `<text class="s" y="${ly + 17}" text-anchor="middle">${sub}</text>` : ''}` : ''}</g>`;
    }),
  );
  const nm = (id, i) => {
    const [x, y] = i ? [VW - 12, cut - sl - 14] : [12, cut + sl + (wide ? 22 : 32)];
    return `<text class="rg" x="${x}" y="${y}" text-anchor="${i ? 'end' : 'start'}" style="--c:${REGIONS[id].c}">${REGIONS[id].name}</text>`;
  };
  return `<div class="world${wide ? ' beside' : ''}"${wide ? ` style="width:${S.w}px"` : ''}><svg id="map" class="tall"${wide ? ` style="height:${S.h}px"` : ''} viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="mc0"><polygon points="${a}"/></clipPath><clipPath id="mc1"><polygon points="${b}"/></clipPath><radialGradient id="mv" cx=".5" cy=".5" r=".75"><stop offset=".35" stop-color="#0b0614" stop-opacity=".12"/><stop offset="1" stop-color="#0b0614" stop-opacity=".62"/></radialGradient></defs><rect width="${VW}" height="${VH}" fill="#0b0614"/>${pic(A, 0)}${pic(Z, 1)}${e}${nm(A, 0)}${nm(Z, 1)}${n}</svg>${foot}</div>`;
}
