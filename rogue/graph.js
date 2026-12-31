// What a top is worth, drawn: a five-pointed shape for the whole of it, and under that a bar for each number, cut up by the part it comes from.
import { TIPS, CORES } from '../parts.js';
import { BLADES, ASSISTS } from './data.js';
import { bladeNums, coreOf } from './xparts.js';
const NAME = ['Attack', 'Defence', 'Stamina', 'Dash', 'Lock'],
  TOP = [150, 130, 130, 50, 80],
  TAU = Math.PI * 2;
export const FROM = [
  ['blade', 'Blade', '#4da3ff'],
  ['core', 'Ratchet', '#ffc21a'],
  ['tip', 'Bit', '#2fd39a'],
  ['assist', 'Assist', '#c07bff'],
];
// the five numbers each part brings
export const brings = (b) => ({
  blade: [...bladeNums(BLADES[b.blade].s), 0, 0],
  core: [...(CORES[coreOf(b)]?.nums || [0, 0, 0]), 0, 0],
  tip: [...(TIPS[b.tip]?.nums || [0, 0, 0, 0, 0])],
  assist: b.assist ? [...ASSISTS[b.assist].nums, 0, 0] : [0, 0, 0, 0, 0],
});
export const sums = (b) => {
  const P = Object.values(brings(b));
  return NAME.map((_, i) => P.reduce((a, p) => a + p[i], 0));
};
const at = (i, k, r = 74) => {
    const a = -Math.PI / 2 + (i / 5) * TAU;
    return [100 + Math.cos(a) * r * k, 92 + Math.sin(a) * r * k].map((v) => v.toFixed(1)).join();
  },
  shape = (T) => T.map((v, i) => at(i, Math.max(0.06, Math.min(1, v / TOP[i])))).join(' ');
const diff = (d) => (d ? `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</em>` : '');
// b: the top as it is. to: the same top with a part changed, or null
export function star(b, to) {
  const A = sums(b),
    Z = to ? sums(to) : A;
  return `<svg class="star" viewBox="-34 0 268 184" role="img" aria-label="${NAME.map((n, i) => `${n} ${Z[i]}`).join(', ')}">${[1, 0.66, 0.33].map((k) => `<polygon class="web" points="${NAME.map((_, i) => at(i, k)).join(' ')}"/>`).join('')}${NAME.map((_, i) => `<path class="web" d="M100 92L${at(i, 1)}"/>`).join('')}${to ? `<polygon class="was" points="${shape(A)}"/>` : ''}<polygon class="now" points="${shape(Z)}"/>${Z.map((v, i) => `<circle cx="${at(i, Math.max(0.06, Math.min(1, v / TOP[i]))).split(',')[0]}" cy="${at(i, Math.max(0.06, Math.min(1, v / TOP[i]))).split(',')[1]}" r="3.4"/>`).join('')}${NAME.map(
    (n, i) => {
      const [x, y] = at(i, 1.17).split(',').map(Number);
      return `<text x="${x}" y="${y + 4}" text-anchor="${Math.abs(x - 100) < 4 ? 'middle' : x < 100 ? 'end' : 'start'}">${n}</text>`;
    },
  ).join('')}</svg>`;
}
export function stack(b, to) {
  const P = brings(to || b),
    A = sums(b),
    Z = sums(to || b),
    has = FROM.filter(([k]) => P[k].some(Boolean));
  return `<div class="stack">${[0, 1, 2, 3, 4].map((i) => `<div><span>${NAME[i]}</span><i>${has.map(([k, n, c]) => (P[k][i] ? `<u style="width:${(P[k][i] / TOP[i]) * 100}%;background:${c}" title="${n} ${P[k][i]}">${P[k][i] / TOP[i] > 0.11 ? P[k][i] : ''}</u>` : '')).join('')}</i><b>${Z[i]}${to ? diff(Z[i] - A[i]) : ''}</b></div>`).join('')}<p>${has.map(([, n, c]) => `<span><u style="background:${c}"></u>${n}</span>`).join('')}</p></div>`;
}
export const graph = (b, to) => `<div class="graph">${star(b, to)}${stack(b, to)}</div>`;
// a card's own share: three short bars, enough to tell one ratchet from the next at a glance
export const tiny = (k, id, b) => {
  const f = FROM.find((q) => q[0] === k);
  if (!f) return '';
  const N = brings({
      blade: 'talon',
      core: 'tri',
      tip: 'flat',
      assist: null,
      ...b,
      ...(k === 'core' ? { blade: 'talon' } : null),
      [k]: id,
    })[k],
    M = { blade: 80, core: 20, tip: 60, assist: 40 }[k];
  return `<span class="tiny">${[0, 1, 2].map((i) => `<i><small>${NAME[i]}</small><u><s style="width:${Math.min(100, (N[i] / M) * 100)}%"></s></u><b>${N[i]}</b></i>`).join('')}</span>`;
};
