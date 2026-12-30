// The badge round the picture on every thing you can find. Its outline and its colour say what kind of thing it is; the picture (pics.js) is nobody else's.
//   gimmick: an orange cog.  ability: a green button.  charm: a violet tag.  technique: a red hexagon.  move: a leaning card in its slot's colour.  launcher: a navy plate.  ring: a coin.
import { painted, pic } from './pics.js';
const INK = '#17120f',
  cog = () => {
    let d = '';
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2,
        r = i % 6 < 3 ? 31 : 28;
      d += (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1);
    }
    return d + 'z';
  };
const CARD = 'M-23-29H30L23 29H-30z',
  FRAME = {
    boon: ['M0-31L30-11 20 29H-20L-30-11z', '#ff6ec0'],
    gimmick: [cog(), '#ffb45a'],
    item: ['M-19-30H19L30-19V19L19 30H-19L-30 19V-19z', '#8cf06a'],
    charm: ['M-26-18L-11-30H11L26-18V23Q26 30 19 30H-19Q-26 30-26 23z', '#c79bff'],
    tech: ['M0-31L28-16V16L0 31-28 16V-16z', '#ff7a5c'],
    light: [CARD, '#7db4ff'],
    heavy: [CARD, '#ff7a5c'],
    skill: [CARD, '#5fe6d2'],
    special: [CARD, '#ffd25a'],
    launcher: ['M-30-24Q-30-30-24-30H24Q30-30 30-24V24Q30 30 24 30H-24Q-30 30-30 24z', '#6f93cf'],
    ring: ['M0-30A30 30 0 1 1-.1-30z', '#8f8bd0'],
  };
const badge = (k, key) => {
  const [d, c] = FRAME[k];
  return pic(
    key,
    d,
    66,
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
  );
};
const of = (k) => (id) => (painted(`${k}:${id}`) ? badge(k, `${k}:${id}`) : glyph.sealed());
export const glyph = {
  ring: of('ring'),
  boon: of('boon'),
  gimmick: of('gimmick'),
  item: of('item'),
  charm: of('charm'),
  tech: of('tech'),
  launcher: of('launcher'),
  move: (id, slot) => (painted('move:' + id) ? badge(slot, 'move:' + id) : glyph.sealed()),
  // something you have not looked at yet
  sealed: () =>
    `<path d="M-19-22H19V24H-19z" fill="#5b3fd6" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-19-22L-16-29-12.500-22-9-29-5.500-22-2-29 1.500-22 5-29 8.500-22 12-29 15.500-22 19-29V-20H-19z" fill="#8f78ff" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/><path d="M-19 10L19-12V2L-19 24z" fill="#ffd12e"/><path d="M-19-22H19V24H-19z" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-14-16V18" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/><text y="13" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="800" font-size="30" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke">?</text>`,
};
