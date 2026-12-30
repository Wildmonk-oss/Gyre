// Small pictures for parts. Blades are drawn from the very outline the physics collides.
import { tiny } from './graph.js';
import { bitText, assistText, bladeText, change, coreText, NUMS, numsOf, launcherText, metalText, moveText } from './plain.js';
import { contour, N } from '../parts.js';
import { plan } from '../wings.js';
import { AVATARS, BLADES, LOOKS, GIMMICKS, MATS, CHARMS, TECHS, METALS, TIPS, CORES, TIPR, CORER, TRAITS, RAR, ASSISTS } from './data.js';
import './rarity.js';
import { MOVE_LIST } from './moves.js';
import { RINGS } from './rings.js';
import { BOONS } from './trade.js';
import { ABILITIES } from './abilities.js';
import { LAUNCHERS } from './launch.js';
import { BITS } from './brawl.js';
import { glyph } from './glyphs.js';
import { styleOf } from './styles.js';
const hex = (n) => '#' + n.toString(16).padStart(6, '0'),
  wrap = (s, v = '-32 -32 64 64') => `<svg viewBox="${v}" aria-hidden="true">${s}</svg>`,
  ink = 'stroke="#17181c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
// parts that exist as models are drawn from them (blueprint.js): art is that, once the game has set it up
let art = null;
export const setArt = (f) => (art = f);
export const face = (id) => new URL(`./faces/${id}.webp`, import.meta.url).href;
export const icon = (k, id, flat) =>
  k === 'avatar'
    ? `<img class="p3 face" alt="" src="${face(id)}">`
    : !flat && art && ['blade', 'metal', 'core', 'tip', 'gimmick', 'assist'].includes(k)
      ? art(k, id, draw(k, id))
      : draw(k, id);
function draw(k, id) {
  if (k === 'sealed') return wrap(glyph.sealed());
  if (k === 'move') return wrap(glyph.move(id, MOVE_LIST[id].slot));
  if (glyph[k]) return wrap(glyph[k](id));
  if (k === 'blade') {
    const b = { ...BLADES[id].s, thick: 6 },
      dir = b.left ? -1 : 1,
      R = contour(b, dir),
      P = plan(LOOKS[id].wings, R, dir),
      f = 29 / P.top,
      d = (L) => `M${L.map(([x, y]) => (x * f).toFixed(1) + ' ' + (-y * f).toFixed(1)).join('L')}z`,
      c = b.rim === 'rubber' ? '#3a3d46' : '#b8bfca',
      core = [];
    for (let i = 0; i < N; i += 4) {
      const a = (i / N) * 6.2832,
        r = P.base[i] * 100;
      core.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    const W = Array.from({ length: LOOKS[id].wings.n }, (_, i) => d(P.line(P.W.p).map((q) => P.put(...q, i)))).join('');
    return wrap(
      `<path d="${W}" fill="${c}" ${ink}/><path d="${d(core)}" fill="${c}" ${ink}/><circle r="13" fill="#e8402a" ${ink}/><circle r="5" fill="#ffd12e" ${ink}/>`,
    );
  }
  if (k === 'metal') {
    const m = METALS[id],
      c = hex(m.color);
    return wrap(
      `<path d="M-26 8L-16-14H16L26 8 20 18H-20z" fill="${c}" ${ink}/><path d="M-16-14L-11 6H11L16-14M-11 6L-20 18M11 6L20 18" fill="none" stroke="#17181c" stroke-width="1.6"/><path d="M-12-10h13l-3 8h-8z" fill="#fff" opacity=".55"/>`,
    );
  }
  if (k === 'tip') {
    const r = TIPS[id].rings,
      w = Math.max(2, r[0][0] * 5 + r[0][1] * 1.4),
      y = 22;
    return wrap(
      `<path d="M-20-22H20L16-6H-16z" fill="#ffd12e" ${ink}/><path d="M-14-6H14L${w} ${y - 4}Q${w} ${y} ${w - 2} ${y}H${-w + 2}Q${-w} ${y} ${-w} ${y - 4}z" fill="${id === 'rubber' ? '#3a3d46' : { attack: '#f0442c', defense: '#3f8cff', stamina: '#3fbf4f', balance: '#ff9d1e' }[BITS[id].type]}" ${ink}/>`,
    );
  }
  if (k === 'assist') return wrap(`<circle r="24" fill="#e8402a" ${ink}/><circle r="12" fill="#fbf7ec" ${ink}/>`);
  if (k === 'core') {
    const n = CORES[id].sides;
    return wrap(
      `<path d="M${Array.from({ length: n }, (_, i) => [Math.sin((i / n) * 6.283) * 25, -Math.cos((i / n) * 6.283) * 25].map((v) => v.toFixed(1)).join(' ')).join('L')}z" fill="#2f6fd0" ${ink}/><circle r="10" fill="#fbf7ec" ${ink}/>`,
    );
  }
  return wrap(glyph.sealed());
}
const KIND = {
  avatar: 'Avatar',
  item: 'Ability',
  move: 'Move',
  launcher: 'Launcher',
  blade: 'Blade',
  metal: 'Metal',
  gimmick: 'Gimmick',
  charm: 'Charm',
  ring: 'Ring',
  boon: 'Blessing',
  tech: 'Technique',
  tip: 'Bit',
  core: 'Ratchet',
  assist: 'Assist blade',
};
// build: what you are running now. With it, a part says how it would change your stats (d); a is what it does, b what it does for the fighter
export function info(q, build = null) {
  const { k, id } = q,
    R = {
      blade: BLADES,
      metal: MATS,
      gimmick: GIMMICKS,
      charm: CHARMS,
      tech: TECHS,
      item: ABILITIES,
      move: MOVE_LIST,
      launcher: LAUNCHERS,
      avatar: AVATARS,
      assist: ASSISTS,
      ring: RINGS,
      boon: BOONS,
    }[k]?.[id],
    rarity = k === 'avatar' ? 2 : k === 'move' && R.rarity === 0 ? 1 : (R?.rarity ?? (k === 'tip' ? TIPR[id].rarity : CORER[id]));
  const name = k === 'tip' ? TIPS[id].name + ' bit' : k === 'core' ? CORES[id].name : R.name;
  let a = R?.note || '',
    b = '';
  if (k === 'avatar') {
    const S = styleOf(id);
    a = `<strong>${S.name}.</strong> ${S.plan} ${R.note}`;
  }
  if (k === 'item')
    a = `${R.note} Ready again after ${R.cd} s. ${Object.entries(R.syn)
      .map(([t, v]) => `With ${TIPS[t].name.toLowerCase()} type bits: ${v}.`)
      .join(' ')}`;
  if (k === 'tip')
    a = `${bitText(id)} ${Object.values(ABILITIES)
      .filter((q) => q.syn[TIPS[id].kin])
      .map((q) => `${q.name}: ${q.syn[TIPS[id].kin]}.`)
      .join(' ')}`.trim();
  if (k === 'move') a = `${{ light: 'Light attack', heavy: 'Heavy attack', skill: 'Skill', special: 'Special' }[R.slot]}. ${moveText(id)}`;
  if (k === 'launcher') a = launcherText(R);
  if (k === 'gimmick') {
    a = R.sim;
    b = R.clash;
  }
  if (k === 'blade') a = bladeText(id);
  if (k === 'core') a = coreText(id);
  if (k === 'assist') a = assistText(id);
  if (k === 'metal') {
    a = metalText(id);
    b = TRAITS[R.t];
    if (!a && !b) a = 'No special effect.';
  }
  return {
    name,
    kind: KIND[k],
    rar: RAR[rarity],
    rarity,
    a,
    b,
    d: change(k, id, build),
    n:
      tiny(k, id) +
        (k === 'tip'
          ? (numsOf(k, id) || [])
              .slice(3)
              .map((v, i) => `<i>${NUMS[3 + i]} <b>${v}</b></i>`)
              .join('')
          : '') || (numsOf(k, id) || []).map((v, i) => `<i>${NUMS[i]} <b>${v}</b></i>`).join(''),
  };
}
// the same words wherever a part is described
export const says = (i) =>
  `${i.n ? `<u class="nums">${i.n}</u>` : ''}${i.d ? `<u class="ds">${i.d}</u>` : ''}${i.a}${i.b ? `${i.a ? '<br>' : ''}<strong>Your fighter:</strong> ${i.b}` : ''}`;
export const card = (q, attr = '', foot = '', build = null) => {
  const i = info(q, build);
  return `<button class="item" data-r="${i.rarity}" ${attr}>${icon(q.k, q.id)}<b>${i.name}</b><em>${i.rar} ${i.kind.toLowerCase()}</em><span>${says(i)}</span>${foot}</button>`;
};
