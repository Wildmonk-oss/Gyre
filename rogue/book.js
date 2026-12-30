// The collection: every part, fighter, person and place in the game on pages you can flip through. It reads the same lists and draws with the same models the game
// uses, so whatever is added or changed turns up here by itself.
import { AVATARS, BLADES, GIMMICKS, MATS, CHARMS, TECHS, TIPR, CORER, ASSISTS, STARTERS, BOSSES, OWN } from './data.js';
import { ABILITIES } from './abilities.js';
import { INSTINCT } from './instinct.js';
import { BIT_TYPE } from './xparts.js';
import { MOVE_LIST } from './moves.js';
import { wins } from './rarity.js';
import { RINGS as BANDS } from './rings.js';
import { LAUNCHERS } from './launch.js';
import { icon, info, says } from './icons.js';
import { PEOPLE, LINES, npc } from './people.js';
import { arenaShape } from './stadiums.js';
import { ARENA_PRESETS } from '../physics.js';
import { PLACES } from './places.js';
import { LEGENDS, SAYS } from './lore.js';
const byRar = (f) => (a, z) => f(a) - f(z),
  K = (o) => Object.keys(o),
  url = (p) => new URL(p, import.meta.url).href;
// whole tops: each fighter's with the blade that was made for it, then what the bosses bring to the last map
const TOPS = Object.fromEntries([
  ...STARTERS.map((s) => [s.avatar, { ...s, blade: OWN[s.avatar], gm: [], metal: 'steel', who: AVATARS[s.avatar].name }]),
  ...BOSSES.map((b) => [b.id, { ...b, ...b.acts[2], gm: [], who: b.rival }]),
]);
const PART = {
  top: ['Whole tops', () => K(TOPS)],
  blade: ['Blades', () => K(BLADES).sort(byRar((i) => BLADES[i].rarity))],
  metal: ['Metals', () => K(MATS).sort(byRar((i) => MATS[i].rarity))],
  assist: ['Assist blades', () => K(ASSISTS)],
  core: ['Ratchets', () => K(CORER)],
  tip: ['Bits', () => K(TIPR)],
  gimmick: ['Gimmicks', () => K(GIMMICKS)],
  launcher: ['Launchers', () => K(LAUNCHERS)],
  item: ['Abilities', () => K(ABILITIES)],
  move: ['Moves', () => K(MOVE_LIST).filter((k) => !MOVE_LIST[k].sp)],
  charm: ['Charms', () => K(CHARMS)],
  ring: ['Rings', () => K(BANDS)],
  tech: ['Techniques', () => K(TECHS)],
};
export const MODEL = ['top', 'blade', 'metal', 'assist', 'core', 'tip', 'gimmick']; // the ones that are real models; the others are drawn as icons
export const WHO = [...STARTERS.map((s) => s.avatar), ...BOSSES.map((b) => b.id)];
export const POSES = [
  ['', 'At ease'],
  ['l1', 'Jab'],
  ['l2', 'Cross'],
  ['l3', 'Finisher'],
  ['h', 'Heavy'],
  ['charge', 'Charge'],
  ['spread', 'Spread'],
  ['guard', 'Guard'],
  ['hurt', 'Hit'],
  ['ko', 'Down'],
];
const HOME = [...STARTERS.map((s) => s.avatar), 'hollowking', 'vorhelm', 'zephyrax'],
  RINGS = K(ARENA_PRESETS).filter((k) => k[0] === 'x'),
  LAND = K(PLACES).filter((k) => !HOME.includes(k));
// the parts a single one is shown on
export const BASE = {
  name: '',
  avatar: 'cinderhorn',
  blade: 'talon',
  metal: 'steel',
  core: 'tri',
  tip: 'flat',
  colors: ['#e8402a', '#1b1d22', '#ffc247'],
  trim: ['shell', 3, 2.4, 'matte'],
  gm: [],
};
export const topOf = (id) => {
  const t = TOPS[id];
  return t && { ...BASE, ...t, avatar: t.avatar, gm: [] };
};
const at = { tab: 'parts', kind: 'top', id: { top: 'cinderhorn' }, who: 'cinderhorn', pose: '', npc: 'odile', line: 0, place: 'park' };
export const now = at;
const plan = (a) => {
  const q = arenaShape(a);
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="${q.out}" fill="#0b0714" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${q.gaps}${q.rail}</svg>`;
};
const list = () =>
  at.tab === 'parts' ? PART[at.kind][1]() : at.tab === 'who' ? WHO : at.tab === 'npc' ? K(PEOPLE) : [...LAND, ...HOME, ...RINGS];
const cur = () => (at.tab === 'parts' ? (at.id[at.kind] ?? list()[0]) : at.tab === 'who' ? at.who : at.tab === 'npc' ? at.npc : at.place);
const put = (id) => {
  if (at.tab === 'parts') at.id[at.kind] = id;
  else if (at.tab === 'who') {
    at.who = id;
  } else if (at.tab === 'npc') {
    at.npc = id;
    at.line = 0;
  } else at.place = id;
};
export const go = (what, v) => {
  if (what === 'tab') at.tab = v;
  else if (what === 'kind') at.kind = v;
  else if (what === 'id') put(v);
  else if (what === 'pose') at.pose = v;
  else if (what === 'line') at.line = +v;
  else if (what === 'step') {
    const L = list(),
      i = L.indexOf(cur());
    put(L[(i + +v + L.length) % L.length]);
  }
};
const person = (id) => BOSSES.find((b) => b.id === id),
  nameOf = (id) => person(id)?.rival || AVATARS[id]?.name || id;
// board: draws the pictures of parts. style: what a fighter's way of fighting is called and how it goes. home(id): the name of its ground
// shut(id): a keeper you have not faced yet
export function page(board, { style, home, shut }) {
  const id = cur(),
    L = list(),
    i = L.indexOf(id),
    b = (what, v, on, inner, more = '') => `<button data-a="book:${what}:${v}" aria-pressed="${on}" ${more}>${inner}</button>`;
  const tabs = [
    ['parts', 'Top parts'],
    ['who', 'Avatars'],
    ['npc', 'People'],
    ['place', 'Arenas'],
  ]
    .map(([k, n]) => b('tab', k, at.tab === k, n))
    .join('');
  let grid = '',
    show = '',
    text = '',
    name = '',
    sub = '',
    foot = '',
    kinds = '';
  if (at.tab === 'parts') {
    kinds = `<div class="kinds">${K(PART)
      .map((k) => b('kind', k, k === at.kind, `${PART[k][0]} <i>${PART[k][1]().length}</i>`))
      .join('')}</div>`;
    const pic = (k) => (at.kind === 'top' ? board.tag('all', k, topOf(k), icon('blade', TOPS[k].blade, 1)) : icon(at.kind, k)),
      nm = (k) => (at.kind === 'top' ? TOPS[k].name : info({ k: at.kind, id: k }).name);
    grid = L.map((k) => b('id', k, k === id, `${pic(k)}<small>${nm(k)}</small>`)).join('');
    if (at.kind === 'top') {
      const t = TOPS[id],
        Q = INSTINCT[BIT_TYPE[t.tip]];
      name = t.name;
      sub = `${t.who}’s top`;
      text = `<p><strong>${Q.name}.</strong> ${Q.note}</p><div class="made">${[
        ['blade', t.blade],
        ['metal', t.metal],
        ['core', t.core],
        ['tip', t.tip],
      ]
        .map(([k, v]) => `<button data-a="book:part:${k}.${v}">${icon(k, v)}<small>${info({ k, id: v }).name}</small></button>`)
        .join('')}</div>`;
    } else {
      const q = info({ k: at.kind, id });
      name = q.name;
      sub = `${q.rar} ${q.kind.toLowerCase()}`;
      text = `<p>${says(q)}</p>`;
      const w = wins(at.kind, id);
      if (w)
        text += `<div class="winm" data-r="${q.rarity}"><span>Wins <b>${Math.round(w)}%</b> of rounds against an ordinary ${q.kind.toLowerCase()}</span><i style="--w:${Math.max(4, Math.min(100, (w - 25) * 2)).toFixed(0)}%"></i></div>`;
      const o = at.kind === 'blade' && K(OWN).find((a) => OWN[a] === id);
      if (o)
        text += `<button class="link" data-a="book:part:who.${o}">${icon('avatar', o)}<span>Made for ${AVATARS[o].name}</span></button>`;
    }
    show = MODEL.includes(at.kind) ? '<div class="one" id="one"></div>' : `<div class="one flat">${icon(at.kind, id)}</div>`;
  } else if (at.tab === 'who') {
    const B = person(id),
      a = B ? B.avatar : id,
      A = AVATARS[a],
      t = TOPS[id],
      X = shut(id);
    name = X ? 'A keeper' : nameOf(id);
    sub = X ? 'One of the Five' : B ? `${B.title[0].toUpperCase() + B.title.slice(1)}. One of the Five` : `${A.role}, ${home(a)}`;
    const S = style(a);
    const cell = (k) => {
        const q = person(k)?.avatar || k;
        if (shut(k)) return b('id', k, k === id, '<i class="dot" style="--c:#1a1230;--d:#2a1f47">?</i><small>Unknown</small>');
        return b('id', k, k === id, `${icon('avatar', q)}<small>${nameOf(k)}</small>`);
      },
      five = WHO.length - BOSSES.length;
    grid = `<h4>Bound spirits</h4>${WHO.slice(0, five).map(cell).join('')}<h4>The Five</h4>${WHO.slice(five).map(cell).join('')}`;
    show = '<div class="one stand" id="who"></div>';
    if (!X)
      foot = `<div class="poses">${POSES.map(([k, n]) => b('pose', k, k === at.pose, n)).join('')}</div><div class="poses suit" hidden>${[
        ['', 'Plain clothes'],
        ['head', 'Head'],
        ['shoulders', 'Shoulders'],
        ['arms', 'Arms'],
        ['legs', 'Legs'],
      ]
        .map(([k, n]) => b('suit', k, false, n))
        .join('')}</div>`;
    text = X
      ? '<p>Face this one at the end of an act and the page fills in.</p>'
      : `${LEGENDS[id]
          .slice(1)
          .map((t) => `<p>${t}</p>`)
          .join(
            '',
          )}${B ? `<p class="quote">“${SAYS[id]}”</p>` : ''}<p><strong>${S.name}.</strong> ${S.plan} ${A.note}</p><p><strong>${A.special}.</strong> ${A.sp}</p><div class="sw">${(t.colors || []).map((c) => `<i style="background:${c}"></i>`).join('')}</div><button class="link" data-a="book:part:top.${id}">${icon('blade', t.blade)}<span>${t.name}, with the ${BLADES[t.blade].name} blade</span></button>`;
    text += '<button class="link plain" data-a="prologue">Watch the prologue</button>';
  } else if (at.tab === 'npc') {
    const P = PEOPLE[id];
    name = P.name;
    sub = P.job;
    grid = L.map((k) =>
      b('id', k, k === id, `<img class="bust" alt="" src="${url(`./people/${k}_a.webp`)}"><small>${PEOPLE[k].name}</small>`),
    ).join('');
    show = `<div class="one pers">${npc(id, at.line, true)}</div>`;
    foot = `<div class="poses">${['a', 'b', 'c'].map((p, n) => `<a href="${url(`./people/${id}_${p}.webp`)}" target="_blank" rel="noopener"><img alt="${P.name}, pose ${n + 1}" src="${url(`./people/${id}_${p}.webp`)}"></a>`).join('')}</div>`;
    text = `<div class="lines">${LINES[id].map((l, n) => b('line', n, n === at.line, `“${l}”`)).join('')}</div>`;
  } else {
    const ring = RINGS.includes(id),
      nm = (k) => (RINGS.includes(k) ? ARENA_PRESETS[k].name : PLACES[k].name);
    name = nm(id);
    sub = ring ? 'Stadium' : HOME.includes(id) ? `Home of ${AVATARS[id].name}` : 'Place';
    grid = `<h4>Places</h4>${L.filter((k) => !RINGS.includes(k))
      .map((k) =>
        b('id', k, k === id, `<img class="wide" loading="lazy" alt="" src="${url(`./arenas/${k}.webp`)}"><small>${nm(k)}</small>`),
      )
      .join('')}<h4>Stadiums</h4>${RINGS.map((k) => b('id', k, k === id, `${plan(k)}<small>${nm(k)}</small>`)).join('')}`;
    show = ring
      ? `<div class="one flat ring">${plan(id)}</div>`
      : `<div class="one paint" style="background-image:url('${url(`./arenas/${id}.webp`)}')"></div>`;
    text = ring ? `<p>${ARENA_PRESETS[id].note}</p>` : '';
  }
  return `<div class="book" data-t="${at.tab}"><header><h2>Collection</h2><nav>${tabs}</nav><button data-a="title">Back</button></header><div class="index">${kinds}<div class="cells">${grid}</div></div><section>${show}<div class="step"><button data-a="book:step:-1" aria-label="Previous">‹</button><span>${i + 1} of ${L.length}</span><button data-a="book:step:1" aria-label="Next">›</button></div>${foot}</section><aside><h3>${name}</h3><p class="sub">${sub}</p>${text}</aside></div>`;
}
