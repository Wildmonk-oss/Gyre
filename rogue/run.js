// The run itself: no screen, no sound, so it can be tested from the command line.
import './rarity.js';
import {
  AVATARS,
  GIMMICKS,
  BLADES,
  LOOKS,
  COVERS,
  METAL,
  BUILT,
  isCustom,
  TIPR,
  CORER,
  CHARMS,
  TECHS,
  STARTERS,
  ACTS,
  BOSSES,
  LEGEND,
  RIVALS,
  EVENTS,
  MINIS,
  CORES,
  TIPS,
  ASSISTS,
  OWN,
} from './data.js';
import { COATS } from './coats.js';
import { kit, bladeNums, BIT_TYPE, assistOf, coreOf, makeOf, OWN_RATCHET } from './xparts.js';
export { BIT_TYPE };
import { build, clone } from '../parts.js';
import { playable, statsOf } from '../random.js';
import { rng, ARENA_PRESETS as ARENAS_ } from '../physics.js';
import { MOVE_LIST, DEFAULT_MOVES } from './moves.js';
import { STYLES } from './kits.js';
import { ABILITIES } from './abilities.js';
import { LAUNCHERS, PATH } from './launch.js';
import { RINGS, WAS, FINGERS } from './rings.js';
import { rarity, saw, dojo, stock, boon, betWon, BOONS, CURSES, STAKE, BETS } from './trade.js';
import { THEMES, RAIL_ARENAS, BOSS_ARENAS, REGION_ARENAS, SEAM } from './stadiums.js';
export const ROWS = 7,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---- every part shows on the fighter: this list is what gear.js models ----
export function upgrades(o) {
  const L = [...(o.gm || []).map((k) => 'g:' + k)],
    m = BLADES[o.blade]?.rarity || 1,
    t = TIPR[o.tip]?.rarity || 1,
    c = CORER[coreOf(o)] || 1;
  if (m > 1) L.push('r:blade' + m);
  if (t > 1) L.push('r:tip' + t);
  if (c > 1) L.push('r:core' + c);
  for (const k of new Set(o.charms || [])) L.push('c:' + k);
  for (const k of o.techs || []) L.push('t:' + k);
  for (const k of o.items || []) L.push('i:' + k);
  for (const [s, k] of Object.entries(o.moves || {})) if (k && MOVE_LIST[k]?.rarity) L.push(`m:${k}:${s}:${MOVE_LIST[k].rarity}`);
  if (LAUNCHERS[o.launcher]) L.push(`l:${o.launcher}:${LAUNCHERS[o.launcher].style}:${LAUNCHERS[o.launcher].rarity}`);
  return L;
}
// Two-Stage Shaft: the height picked for this round. Left alone, an attack bit rides low and the rest ride high
export const stageOf = (o) => o.stage || (BIT_TYPE[o.tip] === 'attack' ? 'low' : 'high');
// every gimmick a top has: the one built into its blade, then the ones fitted
export const gmOf = (o) => [...new Set([BUILT[o.blade]?.id, ...(o.gm || [])].filter(Boolean))];
const flipSide = (o) => BUILT[o.blade]?.side || o.flip || 'upper';
// ---- a build (part ids) becomes a top the engine understands ----
export function assemble(o) {
  const B = BLADES[o.blade],
    s = clone(B.s),
    left = s.left;
  delete s.left;
  delete s.only;
  delete s.nums;
  delete s.g;
  const gm = gmOf(o);
  const blade = { ...s, metal: METAL, thick: 6, rho: 6600 };
  if (gm.includes('flip')) blade.bevel = flipSide(o) === 'smash' ? -14 : 14;
  const t = o.trim || ['wings', 3, 3.6],
    mods = {};
  for (const c of o.charms || []) {
    if (c === 'rimweight') mods.inertia = 1.08;
    if (c === 'threadlock') mods.lock = 1.3;
    if (c === 'graphite') mods.slick = 0.85;
  }
  const X = kit(o, bladeNums(B.s));
  mods.inertia = (mods.inertia || 1) * X.spin;
  mods.lock = (mods.lock || 1) * X.lock;
  if (X.mass) mods.ring = X.mass;
  if (isOwn(o)) mods.inertia *= OWN_GAIN.spin;
  if (gm.includes('fused')) mods.lock *= 1.5;
  if (gm.includes('stage')) mods.lift = stageOf(o) === 'low' ? -1.6 : 1.6;
  if (o.tune) mods.inertia *= 1 + 0.03 * o.tune;
  const spec = {
    name: o.name,
    kind: '',
    blade,
    core: coreOf(o),
    tip: o.tip,
    spin: left ? -1 : 1,
    colors: o.colors,
    trim: { style: t[0], n: t[1], h: t[2], reach: 0.86, sweep: 0.4, width: 0.86, layers: 2, finish: t[3] || 'satin' },
    emblem: o.emblem ?? 0,
    serial: o.serial || 1,
    gm: [...gm],
    mods,
    rule: X.rule,
    total: X.total,
    assist: ASSISTS[assistOf(o)] ? { ...ASSISTS[assistOf(o)], id: o.assist } : null,
    look: { ...LOOKS[o.blade], cover: COVERS[o.avatar] || 'wing', coat: COATS[o.paint] || null, up: upgrades(o) },
  };
  // nudge the thickness until it can stand up
  // and as heavy as the blade it follows, to the gram: if it has to be thinner or thicker to stand, the metal makes up for it
  const want = B.s.g / 1000;
  let to = 6;
  for (let i = 0; i < 4; i++) {
    blade.thick = clamp(to, 2.4, 11);
    to = blade.thick * (want / build(spec).pieces[0].m);
  }
  to = clamp(to, 2.4, 11);
  let best = null;
  for (const k of [1, 0.92, 1.08, 0.84, 1.16, 0.76, 1.26, 0.68]) {
    blade.thick = +clamp(to * k, 2.4, 11).toFixed(2);
    blade.rho = 6600;
    blade.rho = Math.round((6600 * want) / build(spec).pieces[0].m);
    if (playable(spec, 2)) {
      best = blade.thick;
      break;
    }
  }
  blade.thick = best ?? +to.toFixed(2);
  spec.ok = best != null;
  return spec;
}
// ---- what the top is worth in a clash ----
export function fighter(o, spec, extra = {}) {
  const A = AVATARS[o.avatar],
    q = statsOf(spec),
    T = new Set(o.techs || []),
    C = new Set(o.charms || []),
    G = new Set(gmOf(o));
  let pow = A.st.pow * (0.84 + 0.28 * q.bite + 0.16 * q.weight),
    spd = A.st.spd * (1.08 - 0.2 * q.weight + 0.12 * q.grip),
    hp = A.st.hp + 26 * q.weight + 16 * q.stamina - 14,
    grd = A.st.grd * (0.8 + 0.45 * q.burst);
  // the Attack, Defence and Stamina of the whole top, blade to bit (makeOf in xparts.js)
  const make = makeOf(spec.total);
  pow *= make.pow;
  spd *= make.spd;
  hp *= make.tough;
  grd *= make.guard;
  if (isOwn(o)) {
    pow *= OWN_GAIN.pow;
    hp += OWN_GAIN.hp;
  }
  if (o.edge) pow *= 1 + 0.06 * o.edge;
  if (extra.curse === 'slow') spd *= 0.9;
  if (extra.curse === 'thin') hp -= 20;
  if (T.has('wind')) hp += 20;
  if (T.has('bulwark')) grd *= 1.4;
  hp += o.hpMod || 0;
  return {
    avatar: o.avatar,
    name: A.name,
    pow: pow * (extra.pow || 1),
    spd,
    max: Math.round(hp * (extra.hp || 1)),
    grd,
    make,
    tech: [...T],
    charm: [...C],
    gm: [...G],
    flip: flipSide(o),
    stage: stageOf(o),
    moves: { ...DEFAULT_MOVES, ...o.moves },
    drill: extra.drill || null,
    hands: extra.hands || 0,
  };
}
// ---- map ----
// how far into a run you are, counted in battles: 0 for the first, 11 for the last boss
export const STEPS = 12,
  stepOf = (act, y) => Math.min(STEPS - 1, act * 4 + Math.floor(Math.min(y, ROWS - 1) / 2));
export function makeMap(act, r) {
  const rows = [];
  for (let y = 0; y < ROWS; y++) {
    const n = y === 0 ? 3 : y === ROWS - 1 ? 1 : 3 + (r() < 0.4 ? 1 : 0),
      row = [];
    for (let x = 0; x < n; x++)
      row.push({ y, x, u: (x + 0.5) / n + (n > 1 ? (r() - 0.5) * 0.1 : 0), type: 'fight', next: [], done: false });
    rows.push(row);
  }
  // the rows take turns: a battle, then an encounter, then a battle, all the way up to the boss. The last stop before the boss is where you patch yourself up
  const battle = (y) => (ROWS - 1 - y) % 2 === 0,
    stops = ['event', 'event', 'event', 'shop', 'rest', 'dojo', 'altar'];
  rows.forEach((row, y) =>
    row.forEach((n) => {
      n.type =
        y === ROWS - 1
          ? 'boss'
          : y === 0
            ? 'fight'
            : battle(y)
              ? r() < 0.28
                ? 'elite'
                : 'fight'
              : y === ROWS - 2
                ? 'rest'
                : stops[Math.floor(r() * stops.length)];
    }),
  );
  {
    const one = (y, t, k = 0) => {
      const L = rows[y].filter((n) => n.type !== 'shop' && n.type !== 'elite');
      if (L.length && rows[y].filter((n) => n.type === t).length <= k) L[Math.floor(r() * L.length)].type = t;
    };
    one(1, 'event');
    one(3, 'shop');
    one(4, 'elite');
    one(ROWS - 2, 'shop');
    // Kaito and Doctor Sable each keep one door open on every map, on a row where that leaves something else to choose
    for (const t of ['dojo', 'altar'])
      if (![1, 3, 5].some((y) => rows[y].some((n) => n.type === t))) {
        const L = [1, 3, 5].flatMap((y) =>
            rows[y].filter((n) =>
              n.type === 'event'
                ? rows[y].filter((q) => q.type === 'event').length > (y === 1 ? 1 : 0)
                : n.type === 'rest' && rows[y].filter((q) => q.type === 'rest').length > 1,
            ),
          ),
          M = L.length ? L : rows[3].filter((n) => n.type !== 'shop' && n.type !== 'dojo' && n.type !== 'altar');
        if (M.length) M[Math.floor(r() * M.length)].type = t;
      }
  }
  for (let y = 0; y < ROWS - 1; y++) {
    const A = rows[y],
      Z = rows[y + 1];
    let lo = 0;
    A.forEach((n, i) => {
      const c = Math.min(Z.length - 1, Math.max(lo, Math.round((i / Math.max(1, A.length - 1)) * (Z.length - 1))));
      n.next.push(c);
      if (r() < 0.55 && c + 1 < Z.length) n.next.push(c + 1);
      lo = Math.max(...n.next);
      if (r() < 0.5) lo = Math.max(c, lo - 0);
    });
    Z.forEach((_, j) => {
      if (!A.some((n) => n.next.includes(j))) A.reduce((p, n) => (Math.abs(n.u - Z[j].u) < Math.abs(p.u - Z[j].u) ? n : p)).next.push(j);
    });
  }
  // two mini bosses in the second battle row, so there is always a way round them
  {
    const free = (y) => rows[y].filter((n) => n.type !== 'elite'),
      L = free(2).length > 1 ? free(2) : [...free(2), ...free(4)],
      ids = Object.keys(MINIS);
    if (L.length < 2) L.push(...[...rows[2], ...rows[4]].filter((n) => n.type === 'elite').slice(1, 3));
    for (let k = 0; k < 2 && L.length; k++) {
      const n = L.splice(Math.floor(r() * L.length), 1)[0];
      n.type = 'mini';
      n.mini = ids.splice(Math.floor(r() * ids.length), 1)[0];
    }
  }
  for (const row of rows)
    for (const n of row)
      if (['fight', 'elite', 'mini'].includes(n.type)) {
        const L = REGION_ARENAS[act][n.y < SEAM ? 0 : 1];
        n.arena = L[Math.floor(r() * L.length)];
      }
  rows[ROWS - 1][0].arena = BOSS_ARENAS[act];
  return rows;
}
// each style's common launcher, handed out two to a starter so every run can try all three
const FIRST = {
  redline: 'crank',
  tailwind: 'clicker',
  ironrow: 'ripcord',
  backwash: 'clicker',
  nightshift: 'ripcord',
  lamplight: 'crank',
  jadecrown: 'ripcord',
  deepwater: 'clicker',
  wildfire: 'crank',
  blossom: 'clicker',
  hornbreaker: 'ripcord',
};
const pick = (r, l) => l[Math.floor(r() * l.length) % l.length];
// Every fighter starts with a plain top of the kind that suits the way it fights (FIRST_TOP): common metal, no gimmick, no abilities, one bit.
export const BASIC = {
  attack: { name: 'Attack', line: 'Fast and rough. Hits hard, tires early.', blade: 'talon', tip: 'flat', core: 'tri' },
  defense: { name: 'Defence', line: 'Hard to move. Waits for you to miss.', blade: 'rampart', tip: 'needle', core: 'quad' },
  stamina: { name: 'Stamina', line: 'Outlasts everyone. Rewards patience.', blade: 'moonsaw', tip: 'ball', core: 'penta' },
  balance: { name: 'Balance', line: 'No weakness, no specialty. Mix your attacks.', blade: 'lotus', tip: 'taper', core: 'quad' },
};
// The one skill each avatar already knows: a way to move the rival, or to get round them
export const KNOWS = {
  cinderhorn: 'line',
  galewing: 'bolt',
  palisade: 'slab',
  tidecoil: 'hook',
  stingshade: 'line',
  duskmoth: 'bolt',
  longwei: 'hook',
  riverjaw: 'hook',
  emberskink: 'line',
  orchid: 'slab',
  kabuto: 'slab',
};
// The blade each fighter was made for. Nobody starts with theirs: everyone turns up with one of the four plain tops above, and finds it on the way.
// With that fighter riding it, it is worth more than it is to anyone else.
export const OWN_GAIN = { pow: 1.12, hp: 12, spin: 1.05 },
  isOwn = (b) => !!b && !b.rival && OWN[b.avatar] === b.blade,
  ownerOf = (blade) => Object.keys(OWN).find((a) => OWN[a] === blade) || null;
// some bosses' tops are simply better than others'. This evens them out, measured with test/stasis.mjs
const LEVEL = { marrow: 0.72, vorhelm: 0.76, zephyrax: 0.9, hollow: 0.96, vesper: 0.98 };
const AVATAR_RARITY = 2;
export const DRAFT = ['avatar', 'path', 'item', 'sealed'];
// ---- the team: three avatars, each with a top of its own. d.build and d.worn are always the one in your hand; the others wait in d.team ----
export const TEAM = 3,
  CALLED = 5,
  CAPSULES = 3,
  KEEP = 2;
// what each brings to a first match, before you have changed anything
export const FIRST_TOP = {
  cinderhorn: 'attack',
  galewing: 'attack',
  palisade: 'defense',
  tidecoil: 'stamina',
  stingshade: 'attack',
  duskmoth: 'balance',
  longwei: 'balance',
  riverjaw: 'stamina',
  emberskink: 'attack',
  orchid: 'balance',
  kabuto: 'defense',
};
// who is still to play in a 3-on-3: after everyone has had a turn, everyone may play again
export const freshOf = (used, n) => {
  const L = [...Array(n).keys()].filter((i) => !used.includes(i));
  return L.length ? L : [...Array(n).keys()];
};
const BEAT = { attack: 'stamina', stamina: 'defense', defense: 'attack' };
// A save can be from an older build, or half written. Whatever no longer exists is swapped for something plain or left out; if the heart of it is gone, there is no run to go back to (null).
export function mendSave(d) {
  try {
    if (!d || typeof d !== 'object' || !d.build || !AVATARS[d.build.avatar] || !Array.isArray(d.map) || !(d.act >= 0) || !(d.seed > 0))
      return null;
    const HAS = {
        blade: BLADES,
        core: CORES,
        tip: TIPS,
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
      },
      ok = (k, id) => !!HAS[k]?.[id],
      real = (q) => q && ok(q.k, q.id),
      only = (k, L) => (Array.isArray(L) ? L : []).filter((id) => ok(k, id));
    const spare = [];
    const fix = (b) => {
      const P = BASIC[FIRST_TOP[b.avatar]] || BASIC.attack;
      for (const [k, v] of [
        ['blade', P.blade],
        ['core', P.core],
        ['tip', P.tip],
      ])
        if (!ok(k, b[k])) b[k] = v;
      if (b.assist && !ok('assist', b.assist)) b.assist = null;
      // only Custom blades take an assist blade now. One on anything else goes back in the bag
      if (b.assist && !isCustom(b.blade)) {
        spare.push({ k: 'assist', id: b.assist });
        b.assist = null;
      }
      b.gm = only('gimmick', b.gm);
      if (b.paint && !COATS[b.paint]) delete b.paint;
      b.charms = only('charm', b.charms);
      b.techs = only('tech', b.techs);
      b.items = only('item', b.items);
      b.moves = { ...DEFAULT_MOVES, ...(b.moves || {}) };
      for (const k in b.moves) if (b.moves[k] && !ok('move', b.moves[k])) b.moves[k] = DEFAULT_MOVES[k] ?? null;
      b.slots ||= 1;
      const S = STARTERS.find((q) => q.avatar === b.avatar);
      b.colors ||= S?.colors || STARTERS[0].colors;
      b.name ||= S?.name || AVATARS[b.avatar].name;
      if (!assemble(b).ok) Object.assign(b, { blade: P.blade, core: P.core, tip: P.tip, assist: null, gm: [] });
    };
    // the opening used to ask for a kind of top as well. A run saved in the middle of it goes on from the same question, or the one after that
    if (d.draft) {
      const k = d.draft.offer?.[0]?.k;
      if (k === 'top' || k === 'path') {
        d.draft.i = 1;
        d.draft.offer = Object.keys(PATH).map((id) => ({ k: 'path', id }));
      } else if (k === 'item' && d.draft.offer.every((o) => o.k === 'item')) {
        d.draft.i = 2;
        d.draft.offer = d.draft.offer.slice(0, CAPSULES);
      } else {
        d.draft.i = k === 'avatar' ? 0 : 3;
        if (d.draft.i === 3) d.draft.offer = d.draft.offer.filter((o) => o.k !== 'gimmick' && o.k !== 'tip');
      }
      if (d.draft.i === 3 && !d.draft.offer.length) delete d.draft;
    }
    // some charms are rings now, on your hand and not on one top
    {
      const mine = new Set((d.rings || []).filter((id) => RINGS[id]));
      for (const b of [d.build, ...(Array.isArray(d.team) ? d.team.map((t) => t?.build) : [])])
        for (const c of b?.charms || []) if (WAS[c]) mine.add(WAS[c]);
      d.rings = [...mine];
      d.hand = (d.hand || d.rings.slice(0, FINGERS)).filter((id, i, A) => mine.has(id) && A.indexOf(id) === i).slice(0, FINGERS);
    }
    if (d.curse && (!CURSES[d.curse.id] || !(d.curse.left > 0))) delete d.curse;
    if (d.bet && !BETS[d.bet.id]) delete d.bet;
    for (const k of ['built'])
      if (d[k]) {
        d[k] = Array.isArray(d[k]) ? d[k].filter(real) : null;
        if (!d[k]?.length) delete d[k];
      }
    // Doctor Sable and Kaito used to be encounters and have places of their own now
    if (d.pend?.k === 'event' && !EVENTS.some((e) => e.id === d.pend.id))
      d.pend = d.pend.id === 'market' ? { k: 'altar' } : d.pend.id === 'master' ? { k: 'dojo' } : null;
    if (d.pend?.k === 'dojo' && !Array.isArray(d.dojo?.L)) d.dojo = null;
    if (d.dojo) d.dojo.L = d.dojo.L.filter(real);
    fix(d.build);
    if (d.team) {
      d.team = Array.isArray(d.team) ? d.team.filter((t) => t?.build && AVATARS[t.build.avatar]) : [];
      if (d.team.length !== TEAM || !d.team[d.me]) {
        delete d.team;
        delete d.me;
      } else
        d.team.forEach((t, i) => {
          const n = spare.length;
          fix(t.build);
          if (i === d.me) spare.length = n; // the one in your hand has been done
        });
    }
    // blades used to come in many metals. Spare ones are paid out as scrap
    if (Array.isArray(d.bag)) d.scrap = (d.scrap || 0) + 10 * d.bag.filter((q) => q?.k === 'metal').length;
    d.bag = [...(d.bag || []).filter(real), ...spare];
    if (d.items) d.items = only('item', d.items);
    if (d.moves) d.moves = only('move', d.moves);
    if (d.launchers) {
      d.launchers = only('launcher', d.launchers);
      if (!d.launchers.length) delete d.launchers;
    }
    if (d.launcher && !ok('launcher', d.launcher)) delete d.launcher;
    if (d.avatars) d.avatars = only('avatar', d.avatars);
    if (d.bosses) d.bosses = d.bosses.map((id) => (BOSSES.some((b) => b.id === id) ? id : null));
    if (d.map.length !== ROWS || !d.map.every((r) => Array.isArray(r) && r.length && r.every((n) => n && Array.isArray(n.next)))) {
      d.map = makeMap(Math.min(2, d.act), rng(d.seed + d.act * 997));
      d.at = null;
      d.pend = null;
    }
    const known = new Set([...REGION_ARENAS.flat(2), ...BOSS_ARENAS, ...RAIL_ARENAS]),
      odd = (a) => a && !ARENAS_[a] && !known.has(a);
    for (const r of d.map)
      for (const n of r) {
        if (odd(n.arena)) n.arena = n.type === 'boss' ? BOSS_ARENAS[d.act] : REGION_ARENAS[d.act][n.y < SEAM ? 0 : 1][0];
        if (n.mini && !MINIS[n.mini]) {
          n.mini = null;
          n.type = 'fight';
        }
      }
    if (d.at && !d.map[d.at[0]]?.[d.at[1]]) d.at = null;
    for (const k of ['stock', 'offer'])
      if (d[k]) d[k] = Array.isArray(d[k]) ? d[k].filter((q) => q && (real(q) || q.k === 'pack' || q.k === 'life')) : null;
    if (d.foe) {
      const L = [d.foe, ...(d.foe.team || [])];
      if (
        !L.every(
          (q) => q?.build && AVATARS[q.build.avatar] && ok('blade', q.build.blade) && ok('tip', q.build.tip) && ok('core', q.build.core),
        ) ||
        odd(d.foe.arena)
      ) {
        d.foe = null;
        if (['prep', 'reward'].includes(d.pend?.k)) d.pend = null;
      }
    } else if (['prep', 'reward'].includes(d.pend?.k)) d.pend = null;
    if (d.pend?.k === 'reward' && !d.offer?.length) d.pend = null;
    if (d.pend?.k === 'shop' && !d.stock) d.pend = null;
    if (['learn', 'booster', 'gift'].includes(d.pend?.k) && !d.offer?.length) d.pend = null;
    for (const [k, v] of [
      ['lives', 3],
      ['scrap', 0],
      ['wins', 0],
      ['losses', 0],
      ['clashes', 0],
      ['best', 0],
      ['time', 0],
    ])
      if (!Number.isFinite(d[k])) d[k] = v;
    return d;
  } catch (e) {
    return null;
  }
}
export class Run {
  static start(id, seed) {
    const S = STARTERS.find((s) => s.id === id),
      r = rng(seed);
    return new Run({
      v: 1,
      seed,
      n: 1,
      act: 0,
      at: null,
      lives: 3,
      scrap: 30,
      worn: null,
      wins: 0,
      losses: 0,
      clashes: 0,
      best: 0,
      time: 0,
      build: {
        name: S.name,
        avatar: S.avatar,
        blade: S.blade,
        core: S.core,
        tip: S.tip,
        gm: [],
        slots: 1,
        charms: [],
        techs: [],
        colors: S.colors,
        trim: S.trim,
        emblem: STARTERS.indexOf(S),
        serial: (seed % 99991) + 1,
        flip: 'upper',
        hpMod: 0,
        moves: { ...DEFAULT_MOVES },
        items: ['jump', 'tilt'],
      },
      items: ['jump', 'tilt'],
      moves: [],
      launchers: [...new Set([FIRST[S.id], 'ripcord', 'crank', 'clicker'])],
      launcher: FIRST[S.id],
      bag: [],
      map: makeMap(0, r),
      bosses: [],
      stage: 'map',
    });
  }
  // a stripped-down top for this fighter, and the opening picks
  static begin(id, seed, top = 'attack') {
    const run = Run.start(id, seed),
      d = run.d,
      B = BASIC[top];
    Object.assign(d.build, {
      blade: B.blade,
      core: B.core,
      tip: B.tip,
      gm: [],
      items: [],
      charms: [],
      techs: [],
      trim: ['shell', 3, 2.4, 'matte'],
    });
    d.items = ['tilt', 'antigrav'];
    d.build.items = [...d.items];
    d.bag = [];
    d.launchers = [d.launcher];
    d.basic = top;
    return run;
  }
  draftRoll() {
    const d = this.d,
      b = d.build,
      q = d.draft,
      r = this.rnd(),
      T = { item: ABILITIES, move: MOVE_LIST, charm: CHARMS, tech: TECHS },
      out = [];
    if (DRAFT[q.i] === 'avatar') {
      const L = STARTERS.map((s) => s.avatar)
        .filter((a) => !(q.skip || []).includes(a))
        .sort(() => r() - 0.5)
        .slice(0, CALLED);
      q.offer = L.map((id) => ({ k: 'avatar', id }));
      return;
    }
    if (DRAFT[q.i] === 'item') {
      const L = Object.keys(ABILITIES)
        .map((id) => [r() ** (1 / [0, 1, 0.75, 0.5][ABILITIES[id].rarity]), id])
        .sort((a, z) => z[0] - a[0])
        .slice(0, CAPSULES);
      q.offer = L.map(([, id]) => ({ k: 'item', id, rarity: ABILITIES[id].rarity }));
      q.got = null;
      return;
    }
    if (DRAFT[q.i] === 'path') {
      q.offer = Object.keys(PATH).map((id) => ({ k: 'path', id }));
      return;
    }
    const kinds = Object.keys(T).sort(() => r() - 0.5),
      owned = (k, id) =>
        k === 'move' ? MOVE_LIST[id].rarity === 0 || MOVE_LIST[id].sp === b.avatar : k === 'item' ? d.items.includes(id) : false;
    for (const k of kinds.slice(0, 3)) {
      const x = r() * 100,
        want = x < 10 ? 3 : x < 40 ? 2 : 1,
        all = Object.keys(T[k]).filter((i) => !owned(k, i));
      let L = all.filter((i) => T[k][i].rarity === want);
      if (!L.length) L = all;
      const id = pick(r, L);
      out.push({ k, id, rarity: T[k][id].rarity });
    }
    q.offer = out;
  }
  // three answer: each gets a plain top of the kind it is best at
  bind(ids) {
    const d = this.d;
    if (ids.length !== TEAM) return false;
    const base = d.build;
    d.avatars = [...ids];
    d.team = ids.map((id) => {
      const S = STARTERS.find((s) => s.avatar === id),
        k = FIRST_TOP[id] || 'attack',
        B = BASIC[k];
      return {
        basic: k,
        worn: null,
        build: {
          ...clone(base),
          name: S.name,
          avatar: id,
          colors: S.colors,
          emblem: STARTERS.indexOf(S),
          serial: (d.seed % 99991) + 1 + STARTERS.indexOf(S),
          blade: B.blade,
          core: B.core,
          tip: B.tip,
          assist: null,
          trim: [...S.trim],
          moves: { ...DEFAULT_MOVES, skill: KNOWS[id] || null },
        },
      };
    });
    d.moves = [...new Set([...d.moves, ...ids.map((id) => KNOWS[id]).filter(Boolean)])];
    d.me = 0;
    d.build = d.team[0].build;
    d.worn = null;
    return true;
  }
  sync() {
    const d = this.d,
      t = d.team[d.me];
    t.build = d.build;
    t.worn = d.worn;
  }
  // take another of your three in hand
  lead(i) {
    const d = this.d;
    if (!d.team[i] || i === d.me) return false;
    this.sync();
    d.me = i;
    d.build = d.team[i].build;
    d.worn = d.team[i].worn;
    return true;
  }
  heal() {
    this.d.worn = null;
    for (const t of this.d.team) t.worn = null;
  }
  // the rival's choice for this round. Whoever lost the last one sees the other's top first
  foePick(foe, sees) {
    const m = foe.match,
      L = freshOf(m.used[1], foe.team.length),
      r = this.rnd();
    let j = pick(r, L);
    if (sees && r() < 0.35 + 0.6 * foe.ai) {
      const mine = BIT_TYPE[this.d.build.tip],
        good = L.find((i) => BEAT[BIT_TYPE[foe.team[i].build.tip]] === mine);
      if (good != null) j = good;
    }
    return j;
  }
  // put number j of the rival's team in the ring
  static send(foe, j) {
    const t = foe.team[j];
    foe.on = j;
    foe.build = t.build;
    foe.twist = t.twist || null;
    foe.trick = t.trick || null;
    foe.hp = foe.hp0 * (j ? 0.94 : 1);
    return foe;
  }
  // take number j
  draftPick(j) {
    const d = this.d,
      b = d.build,
      q = d.draft;
    if (DRAFT[q.i] === 'avatar') {
      if (!this.bind(j)) return true;
      q.i++;
      this.draftRoll();
      return true;
    }
    if (DRAFT[q.i] === 'item' && Array.isArray(j)) {
      const L = j
        .map((i) => q.offer[i]?.id)
        .filter(Boolean)
        .slice(0, KEEP);
      if (L.length < KEEP) return true;
      d.items = [...L];
      this.sync();
      for (const t of d.team) t.build.items = [...L];
      q.i++;
      this.draftRoll();
      return true;
    }
    const c = q.offer[j];
    if (!c) return true;
    if (c.k === 'path') {
      d.path = c.id;
      d.launcher = PATH[c.id][2][0];
      d.launchers = [d.launcher];
    } else {
      this.take(c);
      if (c.k === 'move') b.moves[MOVE_LIST[c.id].slot] = c.id;
    }
    if (++q.i >= DRAFT.length) {
      delete d.draft;
      return false;
    }
    this.draftRoll();
    return true;
  }
  // saves from before launchers and moves existed get the basics
  constructor(d) {
    this.d = d;
    d.moves ||= [];
    d.rings ||= [];
    d.hand ||= [];
    d.launchers ||= ['ripcord', 'crank', 'clicker'];
    d.launcher ||= d.launchers[0];
    d.build.moves ||= { ...DEFAULT_MOVES };
    d.items ||= ['jump', 'tilt'];
    if (!d.items.length) {
      d.items = ['tilt', 'antigrav'];
      d.build.items = [...d.items];
    }
    d.avatars ||= [d.build.avatar];
    d.build.items ||= d.items.slice(0, 2);
    d.bosses ||= ['marrow', 'vesper', 'hollow'].slice(0, d.act + 1);
    // a save from before there were teams gets two friends with plain tops; and whatever is in hand is the one that counts
    if (!d.team) {
      d.team = [{ build: d.build, worn: d.worn, basic: d.basic || 'attack' }];
      d.me = 0;
      const L = [...d.avatars, ...STARTERS.map((s) => s.avatar)].filter((a, i, A) => a !== d.build.avatar && A.indexOf(a) === i);
      for (const id of L.slice(0, TEAM - 1)) {
        const S = STARTERS.find((s) => s.avatar === id),
          k = FIRST_TOP[id] || 'attack',
          B = BASIC[k];
        d.team.push({
          basic: k,
          worn: null,
          build: {
            ...clone(d.build),
            name: S.name,
            avatar: id,
            colors: S.colors,
            emblem: STARTERS.indexOf(S),
            serial: d.build.serial + 1 + STARTERS.indexOf(S),
            blade: B.blade,
            core: B.core,
            tip: B.tip,
            gm: [],
            charms: [],
            techs: [],
            assist: null,
            hpMod: 0,
            trim: ['shell', 3, 2.4, 'matte'],
            moves: { ...DEFAULT_MOVES },
          },
        });
        if (!d.avatars.includes(id)) d.avatars.push(id);
      }
    } else {
      d.team[d.me].build = d.build;
      d.team[d.me].worn = d.worn;
    }
    this.throne();
    this.lair();
  }
  // who waits at the end of this act: anyone you have not had yet, and not the dragon once it has been beaten. Saves from before this keep the boss they were heading for.
  throne() {
    const d = this.d;
    if (d.act >= ACTS.length || d.bosses[d.act]) return;
    d.bosses[d.act] = pick(
      rng((d.seed * 6151 + d.act * 15485863 + 77) >>> 0),
      BOSSES.filter((b) => !d.bosses.includes(b.id) && !(d.slain && b.id === 'zephyrax')),
    ).id;
  }
  get boss() {
    return BOSSES.find((b) => b.id === this.d.bosses[this.d.act]);
  }
  // the dragon takes one node on each map, somewhere past the middle, until it has been beaten. Older saves get it too, if there is road left.
  lair() {
    const d = this.d;
    if (d.slain || d.lair === d.act || !d.map || this.boss?.id === 'zephyrax') return;
    const from = Math.max(3, d.at ? d.at[0] + 1 : 0),
      r = rng((d.seed * 7919 + d.act * 104729) >>> 0),
      n = d.map.slice(from, ROWS - 2).flat(),
      L = n.filter((q) => q.type === 'fight' || q.type === 'event');
    d.lair = d.act;
    const q = L.length ? pick(r, L) : null;
    if (q) {
      q.type = 'legend';
      q.arena = 'xring';
    }
  }
  // every draw advances a saved counter, so reloading the page cannot reroll anything
  rnd() {
    return rng((this.d.seed * 31337 + this.d.n++ * 7919) >>> 0);
  }
  get spec() {
    return assemble({ ...this.d.build, launcher: this.d.launcher });
  }
  has(c) {
    return this.d.build.charms.includes(c);
  }
  ring(id) {
    return !!this.d.hand?.includes(id);
  }
  cursed(id) {
    return this.d.curse?.id === id;
  }
  // the top and fighter in your hand, with whatever hangs over the whole run on top
  me(spec = this.spec) {
    const d = this.d;
    return fighter(d.build, spec, { curse: d.curse?.id, drill: d.drill, hands: d.hands });
  }
  // where you can go next. A train ticket opens the whole of the next row
  paths() {
    const { map, at } = this.d;
    return at ? map[at[0]][at[1]].next.map((x) => [at[0] + 1, x]) : map[0].map((_, x) => [0, x]);
  }
  get ticket() {
    const d = this.d;
    return !!d.at && d.at[0] < ROWS - 2 && (d.free ? 'free' : this.ring('ticket') && d.rode !== d.act ? 'ring' : '');
  }
  open() {
    const { map, at } = this.d;
    return this.ticket ? map[at[0] + 1].map((_, x) => [at[0] + 1, x]) : this.paths();
  }
  enter(y, x) {
    const d = this.d,
      off = d.at && !this.paths().some((q) => q[0] === y && q[1] === x);
    if (off) {
      if (!d.free) d.rode = d.act;
    }
    delete d.free;
    d.at = [y, x];
    const n = d.map[y][x];
    if (this.ring('road') && ['event', 'shop', 'rest', 'dojo', 'altar'].includes(n.type) && !n.paid) {
      n.paid = 1;
      d.scrap += 12;
    }
    return n;
  }
  // who waits at a battle you can reach. Looking settles it, so what you saw is who you get
  scout(y, x) {
    const n = this.d.map[y]?.[x];
    if (!n || !['fight', 'elite'].includes(n.type)) return null;
    return (n.foe ||= this.foe(n));
  }
  meet(n) {
    const f = n.foe || this.foe(n);
    delete n.foe;
    return f;
  }
  // a rival and the three tops they brought. The first is the one with their name on it
  foe(node, type = node.type) {
    const F = this.foe1(node, type);
    F.hp0 = F.hp;
    if (node.mini === 'mimic') {
      this.sync();
      F.team = [
        F,
        ...this.d.team
          .filter((_, i) => i !== this.d.me)
          .map((t) => ({
            build: {
              ...clone(t.build),
              name: 'Second ' + t.build.name.split(' ').pop(),
              colors: [t.build.colors[1], t.build.colors[0], t.build.colors[2]],
            },
          })),
      ].map((q) => ({ build: q.build, twist: q.twist, trick: q.trick }));
    } else {
      const has = [F.build.avatar],
        L = [{ build: F.build, twist: F.twist, trick: F.trick }],
        tips = [BIT_TYPE[F.build.tip]];
      for (let k = 0; k < 24 && L.length < TEAM; k++) {
        const q = this.foe1({ ...node, type: 'fight', mini: null }, 'fight').build;
        if (has.includes(q.avatar) || (k < 12 && tips.includes(BIT_TYPE[q.tip]))) continue;
        has.push(q.avatar);
        tips.push(BIT_TYPE[q.tip]);
        L.push({ build: q });
      }
      F.team = L;
    }
    F.on = 0;
    return F;
  }
  foe1(node, type = node.type) {
    // rivals bring something you have not just seen: blades, cores and tips from the last few battles sit out
    const met = (this.d.met ||= { blade: [], core: [], tip: [] }),
      fresh = (k, l) => {
        const f = l.filter((i) => !met[k].includes(i));
        return f.length ? f : l;
      };
    const r = this.rnd(),
      act = this.d.act,
      A = ACTS[act],
      step = stepOf(act, node.y),
      D = step / (STEPS - 1),
      boss = type === 'boss',
      wyrm = type === 'legend',
      M0 = type === 'mini' ? MINIS[node.mini] : null,
      el = type === 'elite' || wyrm || !!M0;
    let o;
    if (boss) {
      const { id, acts, ...L } = clone(this.boss);
      o = { ...L, ...acts[act], charms: [] };
    } else if (wyrm) {
      const { acts, ...L } = clone(LEGEND);
      o = { ...L, ...acts[act], charms: [] };
    } else if (M0) {
      const { hp: _h, pow: _p, drop, trick, ...L } = clone(M0),
        b = this.d.build;
      o =
        node.mini === 'mimic'
          ? {
              ...L,
              avatar: b.avatar,
              blade: b.blade,
              core: b.core,
              tip: b.tip,
              gm: [...b.gm],
              colors: [b.colors[1], b.colors[0], b.colors[2]],
              trim: b.trim,
              charms: [],
              techs: [...b.techs],
            }
          : { ...L, charms: [], techs: [] };
    } else
      for (let k = 0; k < 60; k++) {
        // the first rivals of a run carry the same four plain tops you do; then common parts; and only from the second map on, the good ones, gimmicks and assist blades
        const green = !step && !el,
          cap = !act && step < 2 ? 1 : act + 1 + (el ? 1 : 0),
          lvl = (T, f) => Object.keys(T).filter((i) => f(T[i]) <= cap && !T[i].s?.only),
          S = pick(r, STARTERS),
          G = lvl(GIMMICKS, (v) => v.rarity);
        o = {
          avatar: pick(
            r,
            Object.keys(AVATARS).filter((a) => !AVATARS[a].boss && a !== this.d.build.avatar),
          ),
          blade: pick(
            r,
            fresh(
              'blade',
              lvl(BLADES, (v) => v.rarity),
            ),
          ),
          core: pick(
            r,
            fresh(
              'core',
              lvl(CORER, (v) => v),
            ),
          ),
          tip: pick(
            r,
            fresh(
              'tip',
              lvl(TIPR, (v) => v.rarity),
            ),
          ),
          gm: act ? [pick(r, G)] : [],
          assist:
            act && (el || r() < 0.35)
              ? pick(
                  r,
                  Object.keys(ASSISTS).filter((k) => ASSISTS[k].rarity <= act + 2),
                )
              : null,
          charms: [],
          techs: el ? [pick(r, Object.keys(TECHS))] : [],
          colors: S.colors,
          trim: [
            pick(r, ['wings', 'crown', 'scales', 'flames', 'shell', 'gear', 'blossom', 'claws']),
            2 + Math.floor(r() * 5),
            2.6 + r() * 2,
            pick(r, ['satin', 'satin', 'glossy', 'matte']),
          ],
        };
        const P = [
          ['#7a3ff2', '#15111f', '#6ff0d0'],
          ['#f4b400', '#1c1c20', '#e6392f'],
          ['#1f9d55', '#f7f7ef', '#ffd23f'],
          ['#e84393', '#2b1230', '#ffe3f1'],
          ['#ff7f50', '#23395b', '#fff1d6'],
          ['#0d3b66', '#faf0ca', '#f95738'],
          ['#8ac926', '#1c2321', '#fdfcdc'],
          ['#00b4d8', '#03121f', '#caf0f8'],
          ['#b5651d', '#f8edd8', '#1d4e4a'],
        ];
        o.colors = AVATARS[o.avatar].colors || pick(r, P);
        if (!isCustom(o.blade)) o.assist = null;
        if (green) {
          const B = BASIC[pick(r, Object.keys(BASIC))];
          Object.assign(o, { blade: B.blade, core: B.core, tip: B.tip });
        }
        o.name =
          pick(
            r,
            'Cinder Salt Hollow Crooked Static Velvet Midnight Copper Bitter Sunken Lucky Rusted Feral Polar Wicked Tidal Dusty Molten'.split(
              ' ',
            ),
          ) +
          ' ' +
          pick(
            r,
            'Anvil Jackal Comet Lantern Thistle Magpie Kiln Piston Gimlet Tusk Badger Cyclone Mantis Hornet Rook Heron Vandal'.split(' '),
          );
        o.rival = pick(r, RIVALS);
        if (assemble(o).ok) break;
      }
    for (const [k, n] of [
      ['blade', 7],
      ['core', 2],
      ['tip', 2],
    ])
      met[k] = [...met[k], o[k]].slice(-n);
    if ((boss || M0 || wyrm) && act + (boss ? 1 : 0) > 0)
      if (isCustom(o.blade))
        o.assist ||= pick(
          r,
          Object.keys(ASSISTS).filter((k) => ASSISTS[k].rarity <= act + 2),
        );
    o.serial = 1 + Math.floor(r() * 9e4);
    o.style = M0
      ? { magnet: 'wall', glass: 'rusher', mimic: 'runner', sleeper: 'brute' }[node.mini]
      : type === 'fight'
        ? ['brute', 'wall', 'rusher', 'runner'][o.serial % 4]
        : null;
    /* tough rivals and bosses carry a twist from kits.js instead */ o.flip = r() < 0.5 ? 'upper' : 'smash';
    o.emblem = Math.floor(r() * 8);
    // one steady climb through the whole run: how well they play, how much they take and how hard they hit. Tough rivals and bosses stand a step or two above the road they are on
    const ai = clamp(0.04 + 0.74 * D + (el ? 0.1 : 0) + (wyrm ? 0.06 : 0) + (boss ? 0.08 : 0), 0, 1),
      hp = 0.5 + 0.56 * D + (el ? 0.1 : 0) + (wyrm ? 0.05 : 0) + (boss ? 0.03 + 0.02 * act : 0),
      pow = 0.5 + 0.52 * D + (el ? 0.07 : 0) + (boss ? 0.015 * act : 0);
    {
      const cap = act + 1 + (el || boss ? 1 : 0),
        M = (slot) => Object.keys(MOVE_LIST).filter((k) => MOVE_LIST[k].slot === slot && MOVE_LIST[k].rarity <= cap);
      o.moves = { ...DEFAULT_MOVES };
      if (r() < 0.2 + 0.3 * act) o.moves.light = pick(r, M('light'));
      if (r() < 0.25 + 0.3 * act) o.moves.heavy = pick(r, M('heavy'));
      if (boss || el || act > 0) o.moves.skill = pick(r, M('skill'));
      if (boss && act === 2) o.moves = { light: 'drum', heavy: 'cleave', skill: 'blink', special: null };
      if (M0 && node.mini === 'mimic') o.moves = { ...this.d.build.moves };
    }
    {
      const cap = act + 1 + (el || boss ? 1 : 0),
        L = Object.keys(ABILITIES).filter((k) => ABILITIES[k].rarity <= cap);
      o.items = [];
      const n = boss ? 2 - (act ? 0 : 1) : el || act ? 1 + (r() < 0.4 ? 1 : 0) : step && r() < 0.35 + 0.12 * step ? 1 : 0;
      while (o.items.length < n) {
        const k = pick(r, L);
        if (!o.items.includes(k)) o.items.push(k);
      }
    }
    const lv = boss || wyrm ? LEVEL[boss ? this.boss.id : 'zephyrax'] || 1 : 1;
    return {
      build: o,
      step,
      ai,
      hp: hp * (M0?.hp || 1) * lv,
      pow: pow * (M0?.pow || 1) * lv,
      ...(M0 ? { trick: M0.trick, drop: M0.drop } : {}),
      rpm: (0.82 + 0.16 * D + (el ? 0.015 : 0) + (wyrm ? 0.03 : 0)) * (1 - 0.4 * (1 - lv)),
      type,
      arena: node.arena || pick(r, RAIL_ARENAS[act]),
      theme: THEMES[o.avatar] ? o.avatar : 'cinderhorn',
      rival: o.rival,
      title: o.title,
      twist: M0 ? node.mini : o.twist || (type === 'elite' ? pick(r, STYLES) : null),
    };
  }
  battle(foe, pull) {
    const d = this.d,
      r = this.rnd(),
      mine = this.spec,
      his = assemble(foe.build),
      S = {
        attack: ['slide', 'snipe', 'bank', 'flash'],
        defense: ['flat', 'flat', 'bank'],
        stamina: ['flat', 'bank'],
        balance: ['bank', 'slide', 'flat', 'snipe'],
      }[BIT_TYPE[foe.build.tip]];
    return {
      specs: [mine, his],
      arena: foe.arena,
      seed: 1 + Math.floor(r() * 1e6),
      launch: { rpm: 9400 },
      env: { film: 'clean', flaws: 1 },
      abilities: [d.build.items, foe.build.items || []],
      ai: foe.ai,
      grace: foe.versus ? 0 : clamp(1 - (foe.step ?? 9) / 4, 0, 1),
      worn: [d.worn, null],
      limit: 80,
      twist: foe.twist,
      maxClashes: foe.type === 'boss' ? 7 : foe.type === 'legend' ? 6 : 5,
      pulls: [
        { ...pull, power: pull.power * (this.has('tape') ? 1.05 : 1) * (this.cursed('weak') ? 0.92 : 1) },
        { stance: S[Math.floor(r() * S.length)], power: foe.rpm * (0.98 + r() * 0.04), shaky: 0.8 - 0.6 * foe.ai },
      ].map((q, i) => (i && foe.twist === 'sleeper' ? { stance: 'flat', power: q.power * 0.76 } : q)),
    };
  }
  // the same launch with nobody else in the ring, for the line on the floor. It draws no chances, so looking changes nothing
  alone(foe, pull) {
    const mine = this.spec;
    return {
      specs: [mine, mine],
      arena: foe.arena,
      seed: 1,
      launch: { rpm: 9400 },
      env: { film: 'clean', flaws: 1 },
      abilities: [[], []],
      ai: 0,
      worn: [this.d.worn, null],
      limit: 80,
      live: true,
      solo: true,
      pulls: [{ ...pull, shaky: 0 }, { stance: 'flat' }],
    };
  }
  settle(foe, win, worn, stats) {
    const d = this.d,
      node = d.at && d.map[d.at[0]][d.at[1]],
      out = { win, scrap: 0, notes: [] },
      say = (id, n) => {
        d.scrap += n;
        if (n) out.notes.push([id, n]);
      };
    d.clashes += stats.clashes || 0;
    d.best = Math.max(d.best, stats.best || 0);
    d.time += stats.time || 0;
    if (worn) d.worn = this.mend(worn, this.ring('mender') ? 0.5 : 0);
    else if (stats.shattered) d.worn = null;
    // a friendly with Kaito costs nothing and pays nothing but the lesson
    if (foe.spar) {
      if (d.dojo) {
        d.dojo.spar = win ? 'won' : 'lost';
        if (win) d.dojo.free = 1;
      }
      return out;
    }
    if (win) {
      d.wins++;
      if (foe.build.avatar === 'zephyrax') d.slain = true;
      const base = { fight: 22, elite: 45, legend: 65, boss: 70, mini: 55 }[foe.type] || 22;
      out.scrap = this.cursed('dry') ? 0 : Math.round(base * (1 + 0.15 * d.act) * (this.ring('coin') ? 1.3 : 1) * (foe.bet ? 2 : 1));
      d.scrap += out.scrap;
      if (this.ring('cap')) say('cap', 6);
      if (node) node.done = true;
    } else {
      if (foe.wager) {
        if (d.bag.length) d.bag.splice(Math.floor(this.rnd() * d.bag.length), 1);
        else d.scrap = Math.max(0, d.scrap - 30);
      }
      d.losses++;
      if (this.ring('widow') && d.mourned !== d.act) {
        d.mourned = d.act;
        out.spared = true;
      } else d.lives--;
      if (foe.type !== 'boss' && node) node.done = true;
    }
    if (d.bet) {
      const B = BETS[d.bet.id],
        ok = betWon(d.bet.id, { win, theirs: stats.theirs, bursts: stats.bursts });
      out.bet = { id: d.bet.id, ok, pay: ok ? STAKE * B.x : 0 };
      d.scrap += out.bet.pay;
      delete d.bet;
    }
    if (this.ring('penny')) say('penny', Math.min(10, Math.floor(d.scrap / 10)));
    if (d.curse && --d.curse.left <= 0) {
      out.lifted = d.curse.id;
      delete d.curse;
    }
    delete d.again;
    out.dead = d.lives <= 0;
    return out;
  }
  mend(w, k) {
    if (!w || k <= 0) return w;
    const q = clone(w);
    q.dR = q.dR.map((v) => Math.round(v * (1 - k)));
    q.max *= 1 - k;
    if (k >= 1) return null;
    return q;
  }
  // ---- avatars ---- you start with one, collect more, and any you have can stand on your top. It brings its colours; the top stays as it is
  call(id) {
    const S = STARTERS.find((s) => s.avatar === id);
    if (!S) return;
    this.d.avatars = [
      id,
      ...this.d.team
        .filter((_, i) => i !== this.d.me)
        .map((t) => t.build.avatar)
        .filter((a) => a !== id),
    ];
    this.wear(id);
    this.d.build.name = S.name;
  } // the first one of a run, which also names the top
  // the build as it would be with this piece on it, for a look before you decide
  tryOn(q) {
    const b = this.d.build,
      t = { ...b, gm: [...b.gm], moves: { ...b.moves }, items: [...b.items], charms: [...b.charms], techs: [...b.techs] };
    if (q.k === 'avatar') {
      const S = STARTERS.find((s) => s.avatar === q.id);
      Object.assign(t, { avatar: q.id, colors: S.colors, emblem: STARTERS.indexOf(S) });
    } else if (q.k === 'gimmick') {
      if (t.gm.length < t.slots) t.gm.push(q.id);
      else t.gm[t.gm.length - 1] = q.id;
    } else if (q.k === 'charm') t.charms.push(q.id);
    else if (q.k === 'tech') t.techs.push(q.id);
    else if (q.k === 'move') t.moves[MOVE_LIST[q.id].slot] = q.id;
    else if (q.k === 'item') t.items = [q.id, ...t.items].slice(0, 2);
    else if (!['launcher', 'path', 'ring', 'boon'].includes(q.k)) t[q.k] = q.id;
    return { build: t, spec: assemble({ ...t, launcher: q.k === 'launcher' ? q.id : this.d.launcher }) };
  }
  wear(id) {
    const d = this.d,
      b = d.build,
      S = STARTERS.find((s) => s.avatar === id);
    if (!S || !d.avatars.includes(id)) return false;
    /* one already on another of your tops trades places */ const o = d.team?.find((t, i) => i !== d.me && t.build.avatar === id),
      Z = o && STARTERS.find((s) => s.avatar === b.avatar);
    if (Z) {
      Object.assign(o.build, { name: Z.name, avatar: b.avatar, colors: Z.colors, emblem: STARTERS.indexOf(Z) });
      if (MOVE_LIST[o.build.moves.special]?.sp === b.avatar) o.build.moves.special = null;
    }
    Object.assign(b, { name: S.name, avatar: id, colors: S.colors, emblem: STARTERS.indexOf(S) });
    if (MOVE_LIST[b.moves.special]?.sp === id) b.moves.special = null;
    return true;
  }
  // ---- rewards ----
  // src: where it comes from (trade.js has the odds). want: exactly this rarity, if there is one
  draw(kinds, r, src = 'win', want = 0) {
    const d = this.d,
      b = d.build,
      own = (k, id) =>
        k === 'item'
          ? d.items.includes(id)
          : k === 'move'
            ? d.moves.includes(id) || MOVE_LIST[id].rarity === 0 || MOVE_LIST[id].sp === b.avatar
            : k === 'launcher'
              ? d.launchers.includes(id)
              : k === 'avatar'
                ? d.avatars.includes(id)
                : k === 'ring'
                  ? d.rings.includes(id) || !!RINGS[id].from
                  : (k === 'gimmick'
                      ? gmOf(b).includes(id)
                      : k === 'charm'
                        ? b.charms.includes(id)
                        : k === 'tech'
                          ? b.techs.includes(id)
                          : b[k] === id) || d.bag.some((q) => q.k === k && q.id === id);
    const R = want || rarity(this, r, src || 'win');
    const T = {
      blade: BLADES,
      gimmick: GIMMICKS,
      charm: CHARMS,
      tech: TECHS,
      tip: TIPR,
      item: ABILITIES,
      move: MOVE_LIST,
      launcher: LAUNCHERS,
      ring: RINGS,
      avatar: Object.fromEntries(STARTERS.map((s) => [s.avatar, { rarity: AVATAR_RARITY }])),
      assist: ASSISTS,
      core: Object.fromEntries(Object.entries(CORER).map(([k, v]) => [k, { rarity: v }])),
    };
    let k = pick(r, kinds);
    // an assist blade is no use to somebody with no Custom blade to put it under
    if (
      k === 'assist' &&
      src !== 'any' &&
      ![b, ...(d.team || []).map((t) => t.build)].some((q) => isCustom(q.blade)) &&
      !d.bag.some((q) => q.k === 'blade' && isCustom(q.id))
    )
      k = 'blade';
    let L = Object.keys(T[k]).filter(
        (i) =>
          !own(k, i) &&
          !T[k][i].s?.only &&
          !(k === 'launcher' && d.path && (LAUNCHERS[i].style !== d.path || LAUNCHERS[i].rarity !== LAUNCHERS[d.launcher].rarity + 1)),
      ),
      P = [];
    for (const q of [R, R - 1, R + 1, R - 2, R + 2]) if (!P.length) P = L.filter((i) => T[k][i].rarity === q);
    if (!P.length) return null;
    {
      const old = new Set(d.seen2 || []),
        F = P.filter((i) => !old.has(`${k}:${i}`));
      if (F.length && r() < 0.8) P = F;
    }
    /* something you have not been shown yet, when there is anything */ if (k === 'blade') {
      const mine = (d.team || []).map((t) => OWN[t.build.avatar]).filter((i) => L.includes(i));
      if (mine.length && r() < 0.3) P = mine;
    }
    const id = pick(r, P);
    return { k, id, rarity: T[k][id].rarity };
  }
  // stay: what is already on the table and does not change (a second look)
  offers(foe, stay = null) {
    const r = this.rnd(),
      d = this.d,
      out = [...(stay || [])],
      tough = ['elite', 'legend', 'mini'].includes(foe.type) || foe.bet,
      src = foe.wager ? 'prize' : foe.type === 'boss' ? 'boss' : tough ? 'tough' : 'win',
      n = this.cursed('short') ? 1 : this.ring('opal') ? 2 : 3 + (this.ring('clover') ? 1 : 0),
      K = [
        ['blade'],
        ['gimmick', 'move', 'item', 'gimmick'],
        ['tip', 'tip', 'core', 'core'],
        ['tech', 'charm', 'launcher', 'item', 'move'],
      ];
    if (!stay && foe.build.avatar === 'zephyrax' && foe.type !== 'fight')
      out.push({ k: 'blade', id: LEGEND.blade, rarity: BLADES[LEGEND.blade].rarity, extra: true });
    // a mini boss leaves its own thing behind, and the kid pays up when her two wins are in
    if (!stay && foe.drop && !(foe.drop.k === 'item' ? d.items : d.moves).includes(foe.drop.id))
      out.push({ ...foe.drop, extra: true, rarity: (foe.drop.k === 'item' ? ABILITIES : MOVE_LIST)[foe.drop.id].rarity });
    // beat a tough rival and its avatar may follow you. A boss sends you one of the others
    if (!stay && n > 1 && ['elite', 'boss', 'mini'].includes(foe.type)) {
      const A = foe.build.avatar,
        q =
          foe.type !== 'boss' && STARTERS.some((s) => s.avatar === A) && !d.avatars.includes(A)
            ? { k: 'avatar', id: A, rarity: AVATAR_RARITY }
            : this.draw(['avatar'], r);
      if (q) out.push(q);
    }
    if (!stay && d.kid && d.wins >= d.kid.at) {
      const q = this.draw(['blade', 'gimmick', 'move'], r, 'prize');
      if (q && !out.some((o) => o.id === q.id)) {
        out.push({ ...q, extra: true, kid: true });
        delete d.kid;
      }
    }
    // an assist blade is a prize: only somebody tough carries one, and not always
    if (!stay && src !== 'win' && n > 2 && r() < (foe.type === 'boss' ? 0.7 : 0.42)) {
      const q = this.draw(['assist'], r, src);
      if (q) out.push(q);
    }
    const need = n + out.filter((q) => q.extra).length;
    for (let i = 0; i < 80 && out.length < need; i++) {
      const q = this.draw(K[(out.length + (n < 3 ? Math.floor(r() * 4) : 0)) % K.length], r, src);
      if (q && !out.some((o) => o.k === q.k && o.id === q.id)) out.push(q);
    }
    return saw(this, out);
  }
  // send the ordinary ones back. What somebody left for you in person stays
  again(foe) {
    const d = this.d;
    d.offer = this.offers(
      foe,
      d.offer.filter((q) => q.extra || q.k === 'avatar' || q.k === 'assist'),
    );
    d.again = 1;
    return d.offer;
  }
  // tough rivals wear rings. A boss always hands one over
  loot(foe) {
    const r = this.rnd(),
      src = foe.type === 'boss' ? 'boss' : 'tough';
    if (!(foe.type === 'boss' || (['elite', 'mini', 'legend'].includes(foe.type) && r() < 0.6))) return null;
    const q = this.draw(['ring'], r, src);
    if (q) this.take(q);
    return q;
  }
  stock() {
    return stock(this);
  }
  dojo() {
    return dojo(this);
  }
  pickSome(kinds, src, n = 3) {
    const r = this.rnd(),
      out = [];
    for (let i = 0; i < 60 && out.length < n; i++) {
      const q = this.draw(kinds, r, src);
      if (q && !out.some((o) => o.k === q.k && o.id === q.id)) out.push(q);
    }
    return saw(this, out);
  }
  techs3() {
    return this.pickSome(['tech'], 'lesson');
  }
  // no repeats until every encounter has turned up once
  event() {
    const d = this.d;
    let L = EVENTS.filter((e) => !(d.seen ||= []).includes(e.id));
    if (!L.length) {
      d.seen = [];
      L = EVENTS;
    }
    const id = pick(this.rnd(), L).id;
    d.seen.push(id);
    return id;
  }
  prizes() {
    return this.pickSome(['blade', 'gimmick', 'move'], 'prize');
  }
  can2(need) {
    const d = this.d;
    return need === 'life'
      ? d.lives > 1
      : need === 'bag'
        ? d.bag.length > 0
        : need === 'two'
          ? d.bag.length > 1
          : need === 'stake'
            ? d.bag.length > 0 || d.scrap >= 30
            : need === 'temper'
              ? !!d.worn
              : true;
  }
  take(q) {
    const d = this.d,
      b = d.build;
    if (q.k === 'avatar') {
      d.avatars.push(q.id);
      this.wear(q.id);
      return 'avatar';
    }
    if (q.k === 'ring') {
      if (!d.rings.includes(q.id)) d.rings.push(q.id);
      if (d.hand.length < FINGERS && !d.hand.includes(q.id)) d.hand.push(q.id);
      return 'ring';
    }
    if (q.k === 'boon') {
      boon(this, q.id);
      return 'on';
    }
    if (q.k === 'charm') b.charms.push(q.id);
    else if (q.k === 'tech') b.techs.push(q.id);
    else if (q.k === 'launcher') {
      if (d.path) {
        d.launchers = [q.id];
        d.launcher = q.id;
      } else d.launchers.push(q.id);
    } else if (q.k === 'item') {
      d.items.push(q.id);
      if (b.items.length < 2) b.items.push(q.id);
      else return 'move';
    } else if (q.k === 'move') {
      d.moves.push(q.id);
      const s = MOVE_LIST[q.id].slot;
      if (s === 'skill' && !b.moves.skill) b.moves.skill = q.id;
      else return 'move';
    } else if (q.k === 'gimmick' && b.gm.length < b.slots) b.gm.push(q.id);
    else if (q.k === 'assist' && !b.assist && isCustom(b.blade)) b.assist = q.id;
    else {
      d.bag.push({ k: q.k, id: q.id });
      return 'bag';
    }
    return 'on';
  }
  // swap a part from the bag onto the top; whatever it replaces goes back in the bag
  fit(i, slot = 0) {
    const d = this.d,
      b = d.build,
      q = d.bag[i];
    if (!q) return false;
    const t = { ...b, gm: [...b.gm] };
    let old;
    if (q.k === 'gimmick') {
      old = t.gm.length < t.slots ? null : t.gm[slot];
      if (old) t.gm[slot] = q.id;
      else t.gm.push(q.id);
    } else {
      old = t[q.k];
      t[q.k] = q.id;
    }
    if (
      !assemble(t).ok ||
      (q.k === 'gimmick' && BUILT[t.blade]?.id === q.id) ||
      (q.k === 'assist' && !isCustom(t.blade)) ||
      (q.k === 'core' && coreOf(t) !== q.id)
    )
      return false;
    // the assist blade comes off with the last Custom blade
    const loose = t.assist && !isCustom(t.blade) ? [{ k: 'assist', id: t.assist }] : [];
    if (loose.length) t.assist = null;
    d.bag.splice(i, 1, ...(old ? [{ k: q.k, id: old }] : []), ...loose);
    d.build = t;
    if (q.k === 'blade') d.worn = null;
    return true;
  }
  can(i, slot = 0) {
    const b = this.d.build,
      q = this.d.bag[i],
      t = { ...b, gm: [...b.gm] };
    if (q.k === 'gimmick') t.gm[slot] = q.id;
    else t[q.k] = q.id;
    const s = assemble({ ...t, launcher: this.d.launcher });
    const twice = q.k === 'gimmick' && BUILT[t.blade]?.id === q.id;
    const wrong = q.k === 'assist' && !isCustom(t.blade);
    const locked = q.k === 'core' && coreOf(t) !== q.id;
    return { ok: s.ok && !twice && !wrong && !locked, twice, wrong, locked, spec: s, build: t };
  }
  // take the assist blade off and carry it in the bag
  bare() {
    const b = this.d.build;
    if (!b.assist || !assemble({ ...b, assist: null }).ok) return false;
    this.d.bag.push({ k: 'assist', id: b.assist });
    b.assist = null;
    return true;
  }
  nextAct() {
    const d = this.d;
    d.act++;
    if (d.act >= ACTS.length) return false;
    d.at = null;
    d.map = makeMap(d.act, this.rnd());
    delete d.free;
    this.throne();
    this.lair();
    this.sync();
    for (const t of d.team) t.build.slots = Math.min(4, t.build.slots + 1);
    d.lives = Math.min(4, d.lives + 1);
    return true;
  }
  wearPct() {
    const w = this.d.worn;
    if (!w) return 0;
    let s = 0;
    for (const v of w.dR) s += Math.abs(v);
    return clamp(s / w.dR.length / 1.2, 0, 100);
  }
}
