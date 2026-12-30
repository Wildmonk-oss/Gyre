// Everything a run does with scrap, chance and other people: how rare a thing turns out, what each person has for you, what they want for it. No screen, so it can be tested from the command line.
import { BLADES, MATS, TIPR, CORER, ASSISTS, GIMMICKS, CHARMS, TECHS } from './data.js';
import { ABILITIES } from './abilities.js';
import { MOVE_LIST } from './moves.js';
import { LAUNCHERS } from './launch.js';
import { RINGS, FINGERS } from './rings.js';
const K = (o) => Object.keys(o),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// ---------- how rare ----------
// [common, rare, prize] for each act. Every place has odds of its own, so where you go matters as much as what you win
export const ODDS = {
  win: [
    [80, 18, 2],
    [64, 30, 6],
    [48, 38, 14],
  ],
  tough: [
    [42, 46, 12],
    [28, 50, 22],
    [14, 50, 36],
  ],
  boss: [
    [0, 66, 34],
    [0, 48, 52],
    [0, 28, 72],
  ],
  shop: [
    [64, 30, 6],
    [48, 38, 14],
    [32, 42, 26],
  ],
  build: [
    [76, 21, 3],
    [62, 31, 7],
    [46, 40, 14],
  ],
  bench: [
    [58, 34, 8],
    [42, 42, 16],
    [28, 46, 26],
  ],
  lesson: [
    [66, 28, 6],
    [48, 38, 14],
    [32, 42, 26],
  ],
  machine: [
    [70, 26, 4],
    [56, 34, 10],
    [42, 40, 18],
  ],
  found: [
    [70, 26, 4],
    [52, 38, 10],
    [36, 44, 20],
  ],
  prize: [
    [0, 0, 100],
    [0, 0, 100],
    [0, 0, 100],
  ],
};
// what the odds are right now. Every reward card that was not a prize makes the next prize a little likelier, until one comes
export function odds(run, src = 'win') {
  let [c, r, p] = (ODDS[src] || ODDS.win)[clamp(run.d.act, 0, 2)];
  if (src === 'prize') return [0, 0, 100];
  const dry = Math.min(24, (run.d.dry || 0) * 0.45),
    lucky = run.ring('loaded') ? 0.3 : 0;
  {
    const k = Math.min(c + r, dry);
    const a = Math.min(c, k);
    c -= a;
    r -= k - a;
    p += k;
  }
  if (lucky) {
    const a = c * lucky;
    c -= a;
    r += a * 0.6;
    p += a * 0.4;
  }
  if (run.ring('opal') && ['win', 'tough', 'boss'].includes(src)) {
    p += r;
    r = c;
    c = 0;
  }
  return [c, r, p];
}
export const rarity = (run, r, src) => {
  const [c, q] = odds(run, src),
    x = r() * 100;
  return x < c ? 1 : x < c + q ? 2 : 3;
};
// told after a set of rewards has been shown, so the count is of what you saw
export const saw = (run, L) => {
  const d = run.d;
  d.seen2 ||= [];
  for (const q of L) {
    if (q.extra || q.k === 'avatar') continue;
    d.dry = q.rarity === 3 ? 0 : (d.dry || 0) + 1;
  }
  for (const q of L) d.seen2.push(`${q.k}:${q.id}`);
  d.seen2 = d.seen2.slice(-70);
  return L;
};
// ---------- prices ----------
const PRICE = { part: [0, 30, 52, 88], small: [0, 24, 42, 72], lesson: [0, 28, 46, 74], ring: [0, 40, 62, 98] };
export const less = (run, n) => Math.round(n * (run.ring('haggle') ? 0.8 : 1));
const priced = (run, r, q, t) => ({ ...q, cost: less(run, PRICE[t][q.rarity] * (0.92 + r() * 0.16)) });
const fill = (run, out, L) => {
  for (const [kinds, src, r, t] of L)
    for (let i = 0; i < 12; i++) {
      const q = run.draw(kinds, r, src);
      if (q && !out.some((o) => o.k === q.k && o.id === q.id)) {
        out.push(t ? priced(run, r, q, t) : q);
        break;
      }
    }
  return out;
};
// ---------- Odile: parts for tops, and nothing else ----------
export function stock(run) {
  const r = run.rnd(),
    out = fill(
      run,
      [],
      [
        [['blade'], 'shop', r, 'part'],
        [['metal'], 'shop', r, 'part'],
        [['tip'], 'shop', r, 'small'],
        [['core'], 'shop', r, 'small'],
        [['gimmick'], 'shop', r, 'part'],
        [r() < 0.55 ? ['assist'] : ['gimmick', 'blade'], 'shop', r, 'part'],
        ...(r() < 0.4 ? [[['launcher'], 'shop', r, 'part']] : []),
      ],
    );
  if (out.length) {
    const q = out[Math.floor(r() * out.length)];
    q.was = q.cost;
    q.cost = Math.round(q.cost * 0.55);
    q.sale = true;
  }
  saw(run, out);
  return out;
}
export const restockCost = (run) => less(run, 12 + 8 * (run.d.turns || 0)),
  lifeCost = (run) => less(run, 80 + 30 * (run.d.bought || 0));
export function restock(run) {
  const d = run.d,
    c = restockCost(run);
  if (d.scrap < c) return false;
  d.scrap -= c;
  d.turns = (d.turns || 0) + 1;
  const n = d.turns;
  d.stock = stock(run);
  d.turns = n;
  return true;
}
// ---------- Kaito: moves, techniques and abilities. Pay him, or beat him ----------
export const DRILL = { cost: [25, 40, 60], gain: 0.1, max: 3 };
export function dojo(run) {
  const r = run.rnd(),
    half = run.ring('student') ? 0.5 : 1,
    L = fill(
      run,
      [],
      [
        [['move'], 'lesson', r, 'lesson'],
        [['tech'], 'lesson', r, 'lesson'],
        [r() < 0.5 ? ['item'] : ['move'], 'lesson', r, 'lesson'],
      ],
    );
  for (const q of L) q.cost = Math.round(q.cost * half);
  saw(run, L);
  return { L, spar: '', free: 0, drill: 0 };
}
export const drillCost = (run, id) => {
  const n = run.d.drill?.[id] || 0;
  return n >= DRILL.max ? null : Math.round(DRILL.cost[n] * (run.ring('student') ? 0.5 : 1));
};
export function drill(run, id) {
  const d = run.d,
    c = drillCost(run, id);
  if (c == null || d.scrap < c || d.dojo?.drill) return false;
  d.scrap -= c;
  d.drill = { ...d.drill, [id]: (d.drill?.[id] || 0) + 1 };
  if (d.dojo) d.dojo.drill = 1;
  return true;
}
// everything your three can already do, for the drill
export const known = (run) => {
  const L = [],
    add = (id) => {
      if (id && !L.includes(id) && MOVE_LIST[id]) L.push(id);
    };
  for (const t of [run.d, ...run.d.team]) {
    const m = t.build.moves;
    add(m.light);
    add(m.heavy);
    add(m.skill);
  }
  return L;
};
// ---------- scrap: break a spare down, or build something out of the pile ----------
const YIELD = [0, 6, 12, 24],
  RATE = {
    blade: BLADES,
    metal: MATS,
    tip: TIPR,
    assist: ASSISTS,
    gimmick: GIMMICKS,
    charm: CHARMS,
    tech: TECHS,
    item: ABILITIES,
    move: MOVE_LIST,
    launcher: LAUNCHERS,
    ring: RINGS,
  };
export const rarOf = (q) => (q.k === 'core' ? CORER[q.id] : RATE[q.k]?.[q.id]?.rarity) || 1;
export const worth = (run, q) => Math.round(YIELD[rarOf(q)] * (run.ring('magpie') ? 1.5 : 1));
export function smash(run, i) {
  const d = run.d,
    q = d.bag[i];
  if (!q) return 0;
  const n = worth(run, q);
  d.bag.splice(i, 1);
  d.scrap += n;
  return n;
}
export const BUILDS = ['any', 'blade', 'metal', 'tip', 'core', 'assist', 'gimmick'];
export const buildCost = (run, k) => (k === 'any' ? 24 : 36) + 6 * run.d.act;
// bench: at Brandt's the odds are better
export function build(run, kind, bench = false) {
  const d = run.d,
    c = buildCost(run, kind);
  if (d.scrap < c || d.built || !BUILDS.includes(kind)) return null;
  const r = run.rnd(),
    out = [],
    n = run.ring('tinker') ? 2 : 1;
  for (let i = 0; i < 30 && out.length < n; i++) {
    const q = run.draw(kind === 'any' ? BUILDS.slice(1) : [kind], r, bench ? 'bench' : 'build');
    if (q && !out.some((o) => o.k === q.k && o.id === q.id)) out.push(q);
  }
  if (!out.length) return null;
  d.scrap -= c;
  if (n > 1 && out.length > 1) {
    d.built = out;
    return out;
  }
  d.bag.push({ k: out[0].k, id: out[0].id });
  return out;
}
export function keepBuilt(run, i) {
  const d = run.d,
    q = d.built?.[i];
  if (!q) return null;
  d.bag.push({ k: q.k, id: q.id });
  delete d.built;
  return q;
}
// two of one rarity go in, one of the next comes out. Which of the two kinds it is, is up to the fire
export const canWeld = (run, a, b) => {
  const A = run.d.bag[a],
    B = run.d.bag[b];
  return !!A && !!B && a !== b && rarOf(A) === rarOf(B) && rarOf(A) < 3;
};
export function weld(run, a, b) {
  if (!canWeld(run, a, b)) return null;
  const d = run.d,
    r = run.rnd(),
    A = d.bag[a],
    B = d.bag[b],
    want = rarOf(A) + 1,
    up = (q) => (q && q.rarity >= want ? q : null),
    [x, y] = r() < 0.5 ? [A.k, B.k] : [B.k, A.k],
    q = up(run.draw([x], r, null, want)) || up(run.draw([y], r, null, want)) || up(run.draw(BUILDS.slice(1), r, null, want));
  if (!q) return null;
  for (const i of [a, b].sort((x, y) => y - x)) d.bag.splice(i, 1);
  d.bag.push({ k: q.k, id: q.id });
  return q;
}
// ---------- Doctor Sable: give something up. How much decides how likely she is to be kind ----------
export const CURSES = {
    thin: { name: 'Thin blood', note: '20 less Toughness.' },
    slow: { name: 'Lead boots', note: 'You move 10% slower.' },
    weak: { name: 'Cold hand', note: 'You launch 8% softer, so you start with less spin.' },
    dry: { name: 'Dry well', note: 'Wins pay no scrap.' },
    short: { name: 'Short straw', note: 'Only one reward to choose from.' },
  },
  CURSED = 3;
export const BOONS = {
  grit: { name: 'Thick skin', rarity: 2, note: '+16 Toughness for the top in your hand, for the whole run.' },
  room: { name: 'One more slot', rarity: 3, note: 'The top in your hand has room for one more gimmick.' },
  breath: { name: 'A borrowed life', rarity: 3, note: 'One extra life.' },
  hands: { name: 'Quick hands', rarity: 2, note: 'Every move your three know does 5% more damage.' },
  purse: { name: 'A dead man’s purse', rarity: 2, note: '90 scrap.' },
};
// what you could put in the bowl, and what it counts for
export function gifts(run) {
  const d = run.d,
    L = [],
    g = run.ring('garnet') ? 1 : 0,
    add = (id, name, note, v, k, i) => L.push({ id, name, note, v: v + g, k, i });
  if (d.lives > 1) add('life', 'A life', `You have ${d.lives}.`, 4, 'life');
  if (d.build.hpMod > -30) add('blood', '10 Toughness', `Taken from ${d.build.name.split(' ').pop()}, for good.`, 2, 'blood');
  if (d.scrap >= 45) add('scrap', '45 scrap', `You have ${d.scrap}.`, 1, 'scrap');
  d.rings?.forEach((id, i) => add('ring' + i, RINGS[id].name, 'A ring off your hand.', RINGS[id].rarity + 1, 'ring', id));
  d.build.techs.forEach((id, i) => add('tech' + i, TECHS[id].name, 'You forget it.', TECHS[id].rarity + 1, 'tech', id));
  d.build.charms.forEach((id, i) => add('charm' + i, CHARMS[id].name, 'A charm.', CHARMS[id].rarity, 'charm', id));
  d.bag.forEach((q, i) => add('bag' + i, null, 'A spare.', rarOf(q), 'bag', i));
  return L;
}
export const kindness = (v) => (v <= 0 ? 0 : clamp(0.34 + 0.085 * v, 0.4, 0.92));
// how good her good side is: the more you gave, the surer the prize
const wellOdds = (v) => (v >= 7 ? [0, 25, 75] : v >= 4 ? [0, 55, 45] : v >= 2 ? [10, 68, 22] : [40, 52, 8]);
export function give(run, ids) {
  const d = run.d,
    b = d.build,
    G = gifts(run).filter((q) => ids.includes(q.id));
  if (!G.length) return null;
  const v = G.reduce((a, q) => a + q.v, 0),
    r = run.rnd(),
    kind = r() < kindness(v);
  for (const q of G) {
    if (q.k === 'life') d.lives--;
    else if (q.k === 'blood') b.hpMod = (b.hpMod || 0) - 10;
    else if (q.k === 'scrap') d.scrap -= 45;
    else if (q.k === 'ring') {
      d.rings.splice(d.rings.indexOf(q.i), 1);
      if (!d.rings.includes(q.i)) d.hand = d.hand.filter((x) => x !== q.i);
    } else if (q.k === 'tech') b.techs = b.techs.filter((x) => x !== q.i);
    else if (q.k === 'charm') b.charms = b.charms.filter((x) => x !== q.i);
  }
  for (const q of G.filter((q) => q.k === 'bag').sort((x, y) => y.i - x.i)) d.bag.splice(q.i, 1);
  return kind ? { good: true, L: blessings(run, r, wellOdds(v)) } : { good: false, id: curse(run, r) };
}
export function curse(run, r = run.rnd()) {
  const L = K(CURSES).filter((k) => k !== run.d.curse?.id),
    id = L[Math.floor(r() * L.length)];
  run.d.curse = { id, left: CURSED };
  return id;
}
export function blessings(run, r, o) {
  const out = [],
    d = run.d,
    roll = () => {
      const x = r() * 100;
      return x < o[0] ? 1 : x < o[0] + o[1] ? 2 : 3;
    },
    mine = K(RINGS).filter((k) => RINGS[k].from === 'sable' && !d.rings.includes(k));
  for (let i = 0; i < 60 && out.length < 3; i++) {
    const R = roll(),
      x = r();
    let q = null;
    if (out.length === 0 && x < 0.45 && mine.length) {
      const id = mine[Math.floor(r() * mine.length)];
      q = { k: 'ring', id, rarity: RINGS[id].rarity };
    } else if (out.length === 1 || x < 0.3) {
      const L = K(BOONS).filter((k) => BOONS[k].rarity === Math.max(2, R) && (k !== 'room' || d.build.slots < 4)),
        id = L[Math.floor(r() * L.length)];
      q = { k: 'boon', id, rarity: BOONS[id].rarity };
    } else q = run.draw(['blade', 'metal', 'gimmick', 'move', 'tech'], r, null, R);
    if (q && !out.some((z) => z.k === q.k && z.id === q.id)) out.push(q);
  }
  return out;
}
export function boon(run, id) {
  const d = run.d,
    b = d.build;
  if (id === 'grit') b.hpMod = (b.hpMod || 0) + 16;
  else if (id === 'room') b.slots = Math.min(4, b.slots + 1);
  else if (id === 'breath') d.lives++;
  else if (id === 'purse') d.scrap += 90;
  else if (id === 'hands') d.hands = (d.hands || 0) + 1;
}
// ---------- Juno: carries people, and takes bets ----------
export const BETS = {
    win: { name: 'You win it', note: 'Your next battle, any way you like.', x: 2 },
    clean: { name: 'You win it going away', note: 'They take one point at most.', x: 3 },
    burst: { name: 'Somebody comes apart', note: 'Win the match and burst their top at least once.', x: 4 },
  },
  STAKE = 20;
export const betWon = (id, r) =>
  r.win && (id === 'win' || (id === 'clean' && (r.theirs ?? 0) <= 1) || (id === 'burst' && (r.bursts || 0) > 0));
// ---------- rings ----------
export const wearRing = (run, id) => {
  const d = run.d,
    L = d.hand,
    i = L.indexOf(id);
  if (i >= 0) {
    L.splice(i, 1);
    return true;
  }
  if (!d.rings.includes(id)) return false;
  if (L.length >= FINGERS) L.shift();
  L.push(id);
  return true;
};
export const ringDraw = (run, r, src) => run.draw(['ring'], r, src);
// the scrap heap: every armful is worth more than the last, and likelier to come down on you
export const heapRisk = (n) => Math.min(0.85, 0.08 + 0.15 * n),
  heapGain = (n) => 12 + 6 * n;
