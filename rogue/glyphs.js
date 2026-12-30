// The picture on every thing you can find. One family: a thick-inked badge whose shape and colour say what kind of thing it is, and a drawing on it that is nobody else's.
//   gimmick: an orange cog.  ability: a teal button.  charm: a violet tag.  technique: a red diamond.  move: a leaning card in its slot's colour.  launcher: a navy plate.
import { RINGS } from './rings.js';
const INK = '#17120f', W = '#fff4d8', Y = '#ffd12e', R = '#f0442c', B = '#3f9bff', G = '#7be04a', K = '#2a211c', M = '#b9c2cf';
const p = (d, f = W, w = 2.4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const l = (d, c = W, w = 4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const o = (x, y, r, f = W, w = 2.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`, t = (a, s, x = '') => `<g transform="${a}">${s}</g>${x}`, ring = (n, f, a0 = 0) => Array.from({ length: n }, (_, i) => f(a0 + i * 360 / n)).join('');
const TOP = (c = R) => p('M-4-12H4V-6H-4z', Y) + p('M-14-6H14L6 2 0 13-6 2z', c) + p('M-14-6H14L11-2H-11z', W, 2);      // a little spinning top
const cog = () => { let d = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = i % 6 < 3 ? 30 : 26; d += (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1); } return d + 'z'; };
const FRAME = {
  boon: ['M0-31L27-12 17 27H-17L-27-12z', '#d0348a', '#6a0f4a'],
  gimmick: [cog(), '#ff8a1f', '#b84607'], item: ['M-19-29H19L29-19V19L19 29H-19L-29 19V-19z', '#17b8a6', '#07695f'], charm: ['M-24-17L-9-29H9L24-17V22Q24 29 17 29H-17Q-24 29-24 22z', '#a45cff', '#5a1fae'], tech: ['M0-31L31 0 0 31-31 0z', '#f0442c', '#8f120c'],
  light: ['M-22-28H29L22 28H-29z', '#3f8cff', '#16459e'], heavy: ['M-22-28H29L22 28H-29z', '#f0442c', '#8f120c'], skill: ['M-22-28H29L22 28H-29z', '#17b8a6', '#07695f'], special: ['M-22-28H29L22 28H-29z', '#ffb81f', '#a65f00'], launcher: ['M-29-23Q-29-28-24-28H24Q29-28 29-23V23Q29 28 24 28H-24Q-29 28-29 23z', '#33507f', '#14233f'],
};
let n = 0; const frame = (k, s, k2 = 1) => { const [d, a, b] = FRAME[k], id = 'gf' + n++; return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${b}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="M-40-40H40V6Q0 18-40 2z" fill="${a}"/><path d="M-40-40H40V-20Q0-14-40-24z" fill="#fff" opacity=".28"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><g transform="scale(${k2})">${s}</g>`; };

const GIM = {
  barrier: ring(6, a => t(`rotate(${a})`, p('M-8-20Q0-24 8-20L6-14Q0-17-6-14z', B))) + p('M0-10L9-6V1Q9 8 0 12-9 8-9 1V-6z', W) + p('M0-6V8Q-5 5-5 1V-4z', M, 0),
  split: t('translate(0 -8) rotate(-12)', p('M-18 0Q-14-13 0-13T18 0L9-2 4 3-3-3-9 2z', M)) + t('translate(0 9) rotate(8)', p('M-15-2L-8-6-2 0 5-5 9 0 15-2 5 6 0 14-5 6z', R)) + l('M-20 4l-3 4M20 3l4 3', Y, 2.4),
  coil: l('M-13 15H13M-13 15L13 9-13 3 13-3', M, 3.6) + p('M0-23L12-10H5V-3H-5V-10H-12z', Y),
  twist: l('M14 13A17 17 0 1 1 10-13 11 11 0 1 0 6 6 5 5 0 1 1 2-3', W, 3.6) + p('M14 2L21 17 5 17z', G),
  flip: t('translate(-8 0)', p('M0-19L10-6H4V15H-4V-6H-10z', Y)) + t('translate(9 0) rotate(180)', p('M0-19L10-6H4V15H-4V-6H-10z', B)),
  jaw: p('M-20-14Q0-24 20-14V-6L14 3 9-5 4 4 0-5-4 4-9-5-14 3-20-6z', M) + p('M-20 15Q0 24 20 15V9L14 1 9 9 4 1 0 9-4 1-9 9-14 1-20 9z', M),
  canopy: p('M-22 0Q-20-20 0-21 20-20 22 0 15-5 11 0 6-5 0 0-6-5-11 0-15-5-22 0z', G) + p('M-6-3Q-8-14 0-21 8-14 6-3 3-4 0 0-3-4-6-3z', W, 2) + l('M0 1V15Q0 20 5 19T8 14', Y, 3),
  roller: ring(5, a => t(`rotate(${a})`, o(0, -15, 7, M) + o(0, -15, 2.6, K, 1.4))) + l('M-23 10Q-14 20-3 23M-9 17L-3 23-11 25', Y, 2.8) + o(0, 0, 6, B),
  stage: p('M-5-12H5V12H-5z', M) + p('M-16-20H16V-12H-16z', B) + p('M-16 12H16V20H-16z', R) + l('M-21-4V-14M-25-10L-21-15-17-10M21 4V14M17 10L21 15 25 10', Y, 2.6),
  ratch: ring(8, a => t(`rotate(${a})`, p('M-4-22L5-17 3-12H-5z', M))) + o(0, 0, 12, R) + p('M-3-9H3V0H9L0 10-9 0H-3z', W, 2),
  fused: p('M0-22L19-11V11L0 22-19 11V-11z', M) + p('M0-14L12-7V7L0 14-12 7V-7z', R) + l('M-19-11L-12-7M19-11L12-7M-19 11L-12 7M19 11L12 7M0-22V-14M0 22V14', K, 2.2),
  mail: ring(6, a => t(`rotate(${a})`, o(0, -15, 6.4, M) + `<circle cx="-1.6" cy="-17" r="1.8" fill="#fff"/>`)) + p('M0-7L6-3.5V3.5L0 7-6 3.5V-3.5z', Y),
};
const ABL = {
  jump: t('translate(0 -5)', TOP()) + l('M-13 20Q0 11 13 20M-7 22Q0 18 7 22', Y, 2.6) + l('M-20-4V-14M-24-10L-20-14-16-10M20-4V-14M16-10L20-14 24-10', W, 2.4),
  tilt: t('translate(5 1) rotate(38) scale(1.12)', TOP()) + l('M-24-8H-13M-25 1H-15M-22 10H-13', Y, 2.8),
  slime: p('M-23 14Q-27 5-17 3-19-8-8-8-6-21 4-17 15-16 13-5 24-5 21 5 28 13 18 17-4 22-23 14z', G) + o(-6, 1, 3.4, W, 2) + o(6, 1, 3.4, W, 2) + `<circle cx="-5" cy="2" r="1.4"/><circle cx="7" cy="2" r="1.4"/>` + p('M-8 9Q0 14 9 9', 'none', 2.4),
  anchor: o(0, -17, 5, Y) + l('M0-11V17M-9-6H9', W, 4.4) + l('M-18 5Q-16 18 0 19T18 5', W, 4.4) + p('M-24 6L-18-2-11 7z') + p('M24 6L18-2 11 7z'),
  antigrav: t('translate(0 -8)', TOP(B)) + l('M-18 12Q0 20 18 12', Y, 2.8) + l('M-10 21Q0 25 10 21', Y, 2.4) + l('M-21-2V-9M21-2V-9', W, 2.4),
  magnet: t('rotate(180) translate(0 -3)', p('M-18-15V3A18 18 0 0 0 18 3V-15H8V3A8 8 0 0 1-8 3V-15z', R) + p('M-18-15V-7H-8V-15z') + p('M18-15V-7H8V-15z')) + l('M-13 22v2M13 22v2M0 15v6', Y, 2.8),
  ghost: `<g opacity=".45">${t('translate(-10 -2)', TOP(B))}</g><g opacity=".7">${t('translate(-2 -2)', TOP(B))}</g>` + t('translate(8 -2)', TOP()) + l('M-22 20H-12M-8 20H4M8 20H20', Y, 2.6),
  boost: p('M-9-9Q-9-14 0-14T9-9V15Q9 20 0 20T-9 15z', B) + p('M-5-20H5V-14H-5z', M) + p('M3-8L-6 5H-1L-3 16 7 2H1z', Y, 2) + l('M-19 14V4M-16 20V12M19 14V4M16 20V12', R, 2.6),
};
const CHA = {
  tape: o(-2, -1, 17, K) + o(-2, -1, 8, W) + `<circle cx="-2" cy="-1" r="12.5" fill="none" stroke="#6b5a4c" stroke-width="2"/>` + p('M-2 16H21V9H12', K),
  threadlock: l('M-9-2V-10A9 9 0 0 1 9-10V-2', M, 4.4) + p('M-15-3H15V19H-15z', Y) + o(0, 6, 3.6, K, 1.6) + p('M-1.6 7H1.6V14H-1.6z', K, 0),
  graphite: t('rotate(45)', p('M-6-22H6V10L0 22-6 10z', Y) + p('M-6-22H6V-15H-6z', R) + p('M-6 10L0 22 6 10z', W) + p('M-2.4 17L0 22 2.4 17z', K, 1)),
  rimweight: `<circle r="16" fill="none" stroke="${INK}" stroke-width="8"/><circle r="16" fill="none" stroke="${M}" stroke-width="4"/>` + ring(3, a => t(`rotate(${a})`, p('M-8-23H8V-10H-8z', K) + `<path d="M-5-20H5" stroke="${Y}" stroke-width="2.4"/>`)) + o(0, 0, 4, Y),
  bell: p('M0-20Q13-18 13-3 13 8 19 13H-19Q-13 8-13-3-13-18 0-20z', Y) + o(0, 17, 4.6, R) + o(0, -20, 3.2, Y) + l('M-23-6Q-24-14-19-19M23-6Q24-14 19-19', W, 2.4),
  fuse: o(-3, 5, 15, K) + p('M2-13L10-8 6-2-2-7z', M) + l('M7-10Q12-19 18-14', W, 2.6) + p('M20-24L22-17 29-16 23-12 24-5 19-10 12-8 16-14 12-20 18-19z', Y, 2) + `<path d="M-12 0Q-11-5-6-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  leech: p('M0-22Q17-4 17 6 17 21 0 21T-17 6Q-17-4 0-22z', R) + p('M-11 5H11L8 14 5 7 2 13-1 7-4 13-7 7-9 13z', W, 2) + `<path d="M-9-2Q-8-7-4-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  quartz: p('M-4-21L6-15V14L-4 20-13 13V-13z', R) + p('M-4-21L6-15 0-10-13-13z', '#ff9a8a', 2) + p('M9-6L17-1V15L9 19 6 14V-1z', '#ff7a66') + p('M-13 4L-20 8V16L-13 19z', '#c42816'),
  mirror: t('rotate(28)', p('M-4 9H4V24H-4z', '#c9803a') + `<ellipse cy="-7" rx="14" ry="16" fill="${Y}" stroke="${INK}" stroke-width="2.4"/><ellipse cy="-7" rx="9.6" ry="11.6" fill="#bfe8ff" stroke="${INK}" stroke-width="2"/><path d="M-5-3L4-14M-1 0L6-9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`),
};
const TEC = {
  flurry: [-10, 0, 10].map((x, i) => p(`M${x + 6}-17Q${x + 3} 2 ${x - 8} 17 ${x - 4} 0 ${x + 6}-17z`, i === 1 ? Y : W)).join(''),
  sledge: t('rotate(38)', p('M-3-6H3V20H-3z', '#c9803a') + p('M-14-17H14V-4H-14z', M) + p('M-14-17H-9V-4H-14z', W, 2)),
  quickstep: p('M-7-15H4V-2L16 4Q20 7 19 12H-9z', W) + p('M-10 12H20V16H-10z', Y) + l('M-20-8H-13M-22 0H-14M-19 8H-14', Y, 2.6),
  wind: l('M-19-6H6Q15-6 14-13T5-17', W, 3.4) + l('M-20 2H13Q21 3 19 10T10 13', Y, 3.4) + l('M-14 10H0Q6 11 4 17', W, 3.4),
  channel: p('M-9-15H9V17H-9z', K) + p('M-4-19H4V-15H-4z', M) + p('M-6 5H6V14H-6z', Y, 1.6) + p('M-6-3H6V3H-6z', Y, 1.6) + p('M-6-11H6V-5H-6z', Y, 1.6) + l('M-17-6L-14 1H-18L-15 8M17-6L14 1H18L15 8', W, 2),
  overdrive: p('M-19 9A19 19 0 1 1 19 9z', W) + `<path d="M8-6A14 14 0 0 1 14 5" stroke="${R}" stroke-width="5" fill="none"/><path d="M-14 5A14 14 0 0 1 4-8" stroke="#8d97a6" stroke-width="3" fill="none" stroke-dasharray="2 3"/>` + l('M0 6L12-6', R, 2.6) + o(0, 7, 4, Y),
  counter: l('M15-12A17 17 0 1 0 17 4', W, 4) + p('M20-19V-3L6-10z', W) + p('M0-9L3-3 9-2 4 2 6 9 0 5-6 9-4 2-9-2-3-3z', Y, 2),
  bulwark: p('M0-20L16-14V2Q15 14 0 20-15 14-16 2V-14z', M) + p('M0-13L10-9V2Q9 9 0 13-9 9-10 2V-9z', B, 2) + l('M0-10V9M-7-1H7', Y, 2.4),
  opener: p('M0-22L4-12 13-18 11-8 22-7 13 0 22 7 11 8 13 18 4 12 0 22-4 12-13 18-11 8-22 7-13 0-22-7-11-8-13-18-4-12z', Y) + p('M-5-6L2-10V10H-3V-3H-5z', R, 2),
  finisher: p('M0-18Q16-18 16-2 16 6 9 8V16H-9V8Q-16 6-16-2-16-18 0-18z', W) + o(-6, -2, 4.4, K, 1) + o(6, -2, 4.4, K, 1) + p('M0 3L3 8H-3z', K, 0) + `<path d="M-3 11v5M3 11v5" stroke="${INK}" stroke-width="2"/>`,
};
const FIST = p('M-14-6Q-14-11-9-11H9Q14-11 14-6V6Q14 13 6 13H-8Q-14 12-14 5z', W) + `<path d="M-7-10V-1M0-10V-1M7-10V-1" stroke="${INK}" stroke-width="2.2"/>` + p('M-14 1H2Q6 1 6 5T1 8H-9', W, 2.2);
const MOV = {
  jab: t('translate(4 0)', FIST) + l('M-23-8H-16M-25 1H-17M-22 10H-16', Y, 2.6), rapid: t('scale(1.05)', p(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283, r = i % 3 === 0 ? 21 : i % 3 === 1 ? 14 : 15; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join('') + 'z', M)) + o(0, 0, 5, Y),
  spear: t('rotate(45)', p('M-2.4-6H2.4V24H-2.4z', '#c9803a') + p('M0-26L8-9 0-4-8-9z', W) + p('M-7-3H7V1H-7z', R, 2)), drum: p('M-16-6V10Q0 20 16 10V-6z', R) + `<ellipse cy="-6" rx="16" ry="6.5" fill="${W}" stroke="${INK}" stroke-width="2.4"/><path d="M-13 1L-6 13 0 3 6 13 13 1" fill="none" stroke="${Y}" stroke-width="2.4"/>` + l('M-19-20L-5-8M19-20L5-8', Y, 2.6),
  smash: t('translate(0 -6) rotate(90) scale(.92)', FIST) + l('M-19 19L-11 13M0 21V15M19 19L11 13', Y, 3), flick: l('M-16 14Q-14-10 8-11', W, 4.4) + p('M4-20L19-11 5-2z') + p('M-14 8L-8 13-10 21-18 19-21 12z', Y),
  lunge: p('M-22-5H4V-14L22 0 4 14V5H-22z') + l('M-20 19H18M-14 16v6M-4 16v6M6 16v6', Y, 2), breaker: p('M0-19L16-13V2Q15 14 0 20-15 14-16 2V-13z', B) + p('M4-22L-5-4 3-2-4 24 10-6 1-8 9-20z', Y, 2),
  upper: l('M-15 16Q10 18 9-4', W, 5) + p('M9-23L21-4H-3z'), cleave: t('rotate(-20)', p('M-15-16H15V4L-15 16z', M) + p('M-15 11L15-1V4L-15 16z', W, 2) + p('M-17-21H17V-15H-17z', '#c9803a')),
  slab: p('M-20 20V-6L-12-12V20z', M) + p('M-9 20V-18L3-22V20z', M) + p('M6 20V-10L16-15 20-10V20z', M) + l('M-23 22H23', Y, 3), hook: l('M-22 14L-4 0', W, 3.6) + o(-16, 9, 3.2, M, 1.6) + o(-9, 4, 3.2, M, 1.6) + p('M-3-1L4-9Q20-14 20 2 20 15 6 15L9 9Q14 8 13 1 12-5 4-1z', Y), line: `<circle cx="4" cy="0" r="6" fill="${R}" stroke="${INK}" stroke-width="2"/>` + l('M-20 14Q-22-18 4-18 24-16 20 6', W, 3) + p('M13 4H27L20 15z', Y, 2) + l('M-20 0H-6', Y, 3), pound: p('M-9-22H9V-6H17L0 9-17-6H-9z', R) + l('M-22 12Q0 24 22 12M-14 8Q0 15 14 8', Y, 3), swap: p('M-22-8H4V-15L20-4 4 6V0H-22z', Y) + t('rotate(180) translate(0 -2)', p('M-22-8H4V-15L20-4 4 6V0H-22z', B)),
  bolt: p('M20 0Q20 10 10 10-2 9-23 0-2-9 10-10 20-10 20 0z', Y) + o(10, 0, 5.6, W), shock: l('M-20 13Q0 2 20 13M-13 5Q0-3 13 5', W, 3.4) + p('M0-23L7-10H-7z', Y) + p('M-9 19H9L5 23H-5z', Y, 2), grab: p('M-15 4V-9Q-15-13-11.500-13T-8-9V-15Q-8-19-4.500-19T-1-15V-16Q-1-20 2.500-20T6-16V-11Q6-15 9.500-15T13-11V6Q13 19-1 19-12 18-19 7-20 2-15 4z', W) + `<path d="M-8-9V0M-1-15V0M6-11V0" stroke="${INK}" stroke-width="2.2"/>`,
  rush: [-13, -1, 11].map((x, i) => p(`M${x - 8}-15H${x}L${x + 10} 0 ${x} 15H${x - 8}L${x + 2} 0z`, [M, W, Y][i])).join(''), blink: `<g opacity=".55">${t('translate(-9 5) scale(.9)', TOP(M))}</g>` + t('translate(8 -3) scale(.9)', TOP()) + l('M-16-14Q-6-23 3-17', Y, 2.6), mend: l('M14-10A17 17 0 1 0 17 3', W, 3.6) + p('M19-18V-4L6-9z', W, 2) + p('M-3.500-9H3.500V-3H9V4H3.500V10H-3.500V4H-9V-3H-3.500z', G, 2.2),
  sp_cinderhorn: p('M-8-4Q-22-4-21-20-13-11-6-12H6Q13-11 21-20 22-4 8-4 11 8 5 17H-5Q-11 8-8-4z') + o(-3.500, 13, 1.300, K, 0) + o(3.500, 13, 1.300, K, 0) + l('M-14 12L-19 19M14 12L19 19', R, 2.6), sp_galewing: [-24, 0, 24].map(a => t(`translate(0 10) rotate(${a})`, p('M0-31Q8-17 3-2L0 6-3-2Q-8-17 0-31z') + `<path d="M0-24V2" stroke="${INK}" stroke-width="1.8"/>`)).join(''),
  sp_palisade: p('M-18-18H18V9L0 21-18 9z', B) + `<path d="M-9-18V14M0-18V20M9-18V14M-18-6H18M-18 5H18" stroke="${INK}" stroke-width="3"/>`, sp_tidecoil: l('M17-11Q8-22-5-17-19-9-14 5-6 18 7 13 17 7 12-2 4-9-3-3-7 3 0 6', W, 4) + p('M17-20L22-7 10-9z', R, 2),
  sp_stingshade: l('M-15 18Q-21-2-7-12 5-18 11-9', W, 6) + p('M5-11L17-14Q21-2 13 10 12-1 5-3z', G), sp_duskmoth: o(0, 0, 13, K) + ring(8, a => t(`rotate(${a})`, p('M-3-17L0-24 3-17z', W, 1.800))) + `<path d="M-12-5A13 13 0 0 1 5-12" stroke="${Y}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`,
  sp_longwei: o(-11, 9, 8, W) + o(11, 9, 8, W) + o(0, -9, 9, R) + p('M-4-19Q0-27 2-20 8-24 6-16', R, 2) + [[-13, 6], [9, 6], [-3, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join(''), sp_riverjaw: p('M-22 16Q-21-14 3-17 18-17 19-5 12-12 5-7 0 0 8 6 14 11 23 10V16z', B) + `<path d="M-15 11Q-13-5-1-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  sp_emberskink: p('M1-23Q17-9 15 5 13 20 0 20T-15 5Q-15-4-7-11-7-4-2-3 3-11 1-23z', R) + p('M0 0Q8 7 6 13 4 18 0 18T-6 13Q-6 7 0 0z', Y, 2), sp_orchid: ring(5, a => t(`rotate(${a})`, p('M0-3Q-10-12 0-22 10-12 0-3z', W))) + o(0, 0, 4.600, R), sp_kabuto: p('M-15 18Q-17 2-4-1L-3-13-13-20-9-23 0-17 9-23 13-20 3-13 4-1Q17 2 15 18z', K) + `<path d="M0 2V18M-10 8Q-9 4-6 3" stroke="${Y}" stroke-width="2.400" fill="none" stroke-linecap="round"/>`,
};
const gun = c => p('M-22-9H9V-16H20V8H9V1H-22z', c) + p('M-3 1H6L9 19H0z', K) + p('M-22-9H-17V1H-22z', Y, 2), LAU = {
  ripcord: gun(W) + l('M12-22H-10M-15-22a3 3 0 1 0 .1 0', R, 2.4), sniper: gun(B) + o(-3, -17, 6, W) + `<path d="M-3-21v8M-7-17h8" stroke="${R}" stroke-width="1.800"/>`, railgun: gun(Y) + l('M-24-16H4M-24-21H4', R, 2.2) + l('M-26-4H-24', R, 3),
  crank: gun(W) + l('M14-14V-21H-1', R, 3) + o(-2, -21, 3.600, Y), turbo: gun(B) + l('M14-14V-21H-1', R, 3) + o(-2, -21, 3.600, Y) + l('M-23 9H-10M-20 15H-10', W, 2.2), dynamo: gun(Y) + p('M-9-26L-17-13H-11L-14-3 -2-17H-8L-5-26z', R, 2) + l('M14-14V-21H6', R, 3),
  clicker: gun(W) + ring(8, a => t(`translate(-4 -14) rotate(${a})`, p('M-1.500-9H1.500V-6H-1.500z', Y, 1.200))) + o(-4, -14, 5.600, R), tempo: gun(B) + o(-9, -13, 3.800, W, 2) + l('M-5.500-14V-24L4-26V-17', W, 2.2) + o(.5, -16, 3.800, W, 2), maestro: gun(Y) + l('M-20 17L-2-24', W, 2.600) + o(-20, 17, 3.600, R),
};
// what each ring does, drawn small in the middle of it
const RNG = {
  penny: o(0, 0, 15, '#e8a06a') + p('M-2.500-9H2.500V9H-2.500z', '#8a4a20', 1.600) + l('M9-15L15-21M15-21H9M15-21V-15', Y, 2), coin: o(0, 0, 19, Y) + `<circle r="14" fill="none" stroke="#a86b00" stroke-width="2.4"/>` + p('M0-11L3.2-3.6 11-3.2 5 1.8 7 9.6 0 5.2-7 9.6-5 1.8-11-3.2-3.2-3.6z', W, 2), road: p('M-13 20L-4-18H4L13 20z', '#6d7686') + l('M0 14V8M0 1V-4M0-10V-13', Y, 2), magpie: p('M-19-12L-3-16-7-4 2-2-5 8 6 12-14 16z', M) + p('M4-17L19-12 16 14 9 12 14 1 5-1 10-8z', '#8d97a6'), mender: t('rotate(-18)', p('M-20 3H20V16H-20z', '#8d97a6') + p('M-20 3L-15-3H25L20 3z', '#c5cdd8')) + t('translate(3 -9) rotate(-30)', p('M-17 0L12-5 17 0 12 4z', W)) + l('M-17-15l-4-4M-9-19v-4M-19-7h-5', Y, 2.4),
  steady: p('M-8-20H8L16 19H-16z', '#c9803a') + p('M-9 7H9L11 14H-11z', K, 2) + l('M0 10L11-19', W, 2.6) + p('M4-12L12-9 10-3 2-6z', Y, 2), scout: p('M-22 0Q0-20 22 0 0 20-22 0z', W) + o(0, 0, 8, B) + o(0, 0, 3.200, K, 0), cap: p(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283, r = i % 2 ? 17 : 21; return (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }).join('') + 'z', R) + o(0, 0, 11, W, 2) + t('scale(.62)', TOP()),
  haggle: l('M12-16L-12 16', Y, 4) + o(-9, -9, 6, W) + o(9, 9, 6, W), again: l('M15-8A17 17 0 1 0 16 7', W, 4) + p('M20-19V-2L5-8z', Y, 2), loaded: t('rotate(-12)', p('M-15-15H15V15H-15z', W) + [[-7, -7], [7, 7], [0, 0], [7, -7], [-7, 7]].map(([x, y]) => o(x, y, 2.600, R, 0)).join('')), student: FIST, clover: l('M2 3Q5 15 14 21', G, 3) + ring(4, a => t(`rotate(${a})`, p('M0 0Q-15-6-10-16-5-21 0-14 5-21 10-16 15-6 0 0z', G)), 45),
  ticket: t('rotate(-16)', p('M-21-12H21V-5Q15 0 21 5V12H-21V5Q-15 0-21-5z', Y) + `<path d="M8-10V10" stroke="${INK}" stroke-width="2" stroke-dasharray="3 3"/>` + p('M-13-4H1V0H-13zM-13 3H-4V6H-13z', K, 0)), tinker: t('translate(-7 5) scale(.5)', p(cog(), M, 4) + o(0, 0, 11, K)) + t('translate(9 -8) scale(.4)', p(cog(), Y, 5) + o(0, 0, 11, K)), widow: p('M0 19Q-22 3-20-9-17-20-7-18-1-17 0-9 1-17 7-18 17-20 20-9 22 3 0 19z', R) + l('M-1-9L-6-1 3 3-2 12', K, 1.600),
  signet: p('M-19 12L-21-11-10-2 0-18 10-2 21-11 19 12z', Y) + p('M-19 14H19V20H-19z', R), garnet: p('M0-22Q17-3 17 7 16 21 0 21T-17 7Q-17-3 0-22z', R) + `<path d="M-9 0Q-8-6-4-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`, opal: p('M0-21L6-7 21-6 9 4 13 19 0 10-13 19-9 4-21-6-6-7z', '#e8fbff') + l('M-4-6L2 1-3 9', '#8b5bff', 1.600),
};
const HEART_ = p('M0 19Q-22 3-20-9-17-20-7-18-1-17 0-9 1-17 7-18 17-20 20-9 22 3 0 19z', R);
const BOO = {
  life: HEART_, breath: HEART_ + p('M-3-8H3V-2H9V4H3V10H-3V4H-9V-2H-3z', W, 2), blood: p('M0-22Q17-3 17 7 16 21 0 21T-17 7Q-17-3 0-22z', '#e0203a'), scrap: p('M4-22L-14 4H-2L-6 22 14-6H2z', Y), purse: p('M-9-12Q-22 2-17 14-14 20 0 20T17 14Q22 2 9-12z', '#8a5a2a') + p('M-10-20L10-20 7-11H-7z', Y) + t('translate(0 5) scale(.5)', p('M4-22L-14 4H-2L-6 22 14-6H2z', Y, 4)),
  grit: p('M0-21L17-14V2Q16 15 0 21-16 15-17 2V-14z', M) + l('M-7 0L-1 7 9-8', G, 3), room: p('M-17-17H17V17H-17z', K) + `<path d="M-12-12H12V12H-12z" fill="none" stroke="${Y}" stroke-width="2.400" stroke-dasharray="5 4"/>` + p('M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3z', W, 2), hands: t('translate(4 0)', FIST) + l('M-23-8H-16M-25 1H-17M-22 10H-16', Y, 2.600),
};
export const glyph = {
  ring: id => { const q = RINGS[id]; if (!q) return ''; const G_ = { round: `<circle cy="-23" r="7" fill="${q.gem}" stroke="${INK}" stroke-width="2.600"/>`, coin: `<ellipse cy="-23" rx="9" ry="6" fill="${q.gem}" stroke="${INK}" stroke-width="2.600"/>`, square: p('M-7-30H7V-16H-7z', q.gem, 2.6), drop: p('M0-32Q9-22 7-17 0-12-7-17-9-22 0-32z', q.gem, 2.6), eye: p('M-11-23Q0-33 11-23 0-13-11-23z', q.gem, 2.6) + o(0, -23, 2.6, K, 0) }[q.cut]; return `<circle cy="6" r="21" fill="#18213a"/><circle cy="6" r="21" fill="none" stroke="${INK}" stroke-width="10"/><circle cy="6" r="21" fill="none" stroke="${q.band}" stroke-width="5.400"/><path d="M-19-2A20 20 0 0 1-9-11" fill="none" stroke="#fff" stroke-width="2" opacity=".7" stroke-linecap="round"/>${t('translate(0 7) scale(.62)', RNG[id] || '')}${G_}<circle cx="-2" cy="-25" r="1.600" fill="#fff"/>`; },
  boon: id => frame('boon', BOO[id] || '', .84),
  gimmick: id => frame('gimmick', GIM[id] || '', .84), item: id => frame('item', ABL[id] || '', .92), charm: id => frame('charm', t('translate(0 2)', CHA[id] || ''), .84), tech: id => frame('tech', TEC[id] || '', .72), move: (id, slot) => frame(slot, MOV[id] || '', .86), launcher: id => frame('launcher', LAU[id] || '', .96),
  // something you have not looked at yet
  sealed: () => `<path d="M-19-22H19V24H-19z" fill="#5b3fd6" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-19-22L-16-29-12.500-22-9-29-5.500-22-2-29 1.500-22 5-29 8.500-22 12-29 15.500-22 19-29V-20H-19z" fill="#8f78ff" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M-19 10L19-12V2L-19 24z" fill="#ffd12e"/><path d="M-19-22H19V24H-19z" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-14-16V18" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/><text y="13" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="800" font-size="30" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">?</text>`,
};
export const missing = { gimmick: GIM, item: ABL, charm: CHA, tech: TEC, move: MOV, launcher: LAU, ring: RNG, boon: BOO };
