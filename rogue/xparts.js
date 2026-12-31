// The parts of an X-style top, all of them: 52 bits, 35 ratchets, 18 assist blades, and the tricks some blades carry.
// The five numbers on each bit (attack, defence, stamina, dash, lock) and the three on each ratchet and assist blade are the makers' own ratings; weights are measured ones.
// Shapes, looks, blade names and what a part does in a freeze are this game's. Loaded by the worker too, so nothing here may touch the page.
import { TIPS, CORES } from '../parts.js';

// ---- what a rule can say. `f` below is a set of these, and a top's bit, assist blade and blade trick are folded into one ----
// times: dmg, knock (how far it launches), cost (of a swing), heavy (cost of a heavy), held (how far it is launched), wall (damage to its guard), miss (cost of a whiffed heavy), drain
// plus:  early / late (more damage above 60% spin / below half), first (first hit of a freeze), chain (each hit after that), soak (first hit it takes), sip (spin won back every freeze), guard (spin per block), burn
// most:  rail, mix, wait, riposte
const PLUS = ['early', 'late', 'first', 'chain', 'soak', 'sip', 'guard', 'burn'],
  MOST = ['rail', 'mix', 'wait', 'riposte'];
export function fold(...L) {
  const o = {};
  for (const f of L)
    for (const [k, v] of Object.entries(f || {}))
      o[k] =
        typeof v !== 'number'
          ? (o[k] ?? v)
          : PLUS.includes(k)
            ? (o[k] || 0) + v
            : MOST.includes(k)
              ? Math.max(o[k] || 0, v)
              : (o[k] ?? 1) * v;
  return o;
}

// ---- bits ----
// The floor contact: rings of [radius, roundness, height] in mm. Wide and flat drives; a point or a ball stands still.
const SHAPE = {
  flat: [[2.4, 0.35, 0]],
  thin: [[1.7, 0.35, 0]],
  rush: [[2.05, 0.35, 0]],
  wide: [[3.2, 0.35, 0]],
  tube: [[3.35, 0.45, 0]],
  level: [
    [1.3, 0.5, 0],
    [2.4, 0.4, 0.2],
    [3.6, 0.4, 0.55],
  ],
  point: [
    [0, 1, 0],
    [2.6, 0.4, 0.28],
  ],
  kick: [
    [1.25, 0.4, 0],
    [3.0, 0.4, 0.5],
  ],
  unite: [
    [0, 1.3, 0],
    [2.4, 0.4, 0.32],
    [3.4, 0.4, 0.8],
  ],
  zap: [
    [0, 0.8, 0],
    [2.2, 0.35, 0.18],
  ],
  hexa: [
    [0, 1.05, 0],
    [1.9, 0.6, 0.45],
    [3.5, 0.7, 1.1],
  ],
  taper: [
    [0.7, 0.5, 0],
    [2.8, 0.5, 0.4],
  ],
  needle: [
    [0, 0.7, 0],
    [2.4, 0.5, 0.75],
  ],
  spike: [
    [0, 0.6, 0],
    [2.0, 0.5, 0.95],
  ],
  dot: [
    [0, 1, 0],
    [1.5, 0.4, 0.14],
  ],
  wedge: [
    [0, 1.3, 0],
    [3.0, 0.6, 0.6],
  ],
  walled: [
    [0, 1.2, 0],
    [4.0, 0.5, 0.85],
  ],
  ball: [[0, 2.3, 0]],
  orb: [
    [0.3, 2.8, 0],
    [3.4, 0.8, 0.9],
  ],
  fine: [
    [0, 1.15, 0],
    [2.2, 0.5, 0.85],
  ],
  big: [[0, 3, 0]],
  glide: [
    [0, 2.8, 0],
    [4.0, 0.5, 0.75],
  ],
  cup: [
    [0, 1.9, 0],
    [4.0, 0.5, 0.75],
  ],
  fineflat: [
    [1.0, 0.4, 0],
    [2.6, 0.5, 0.45],
  ],
};
// kin: which of the first eight it takes after, for abilities that favour a kind of bit. x: what the physics does with it
const b = (id, name, type, nums, m, teeth, shape, kin, rarity, plan, f = {}, x = {}) => ({
  id,
  name,
  type,
  nums,
  m,
  teeth,
  shape,
  kin,
  rarity,
  plan,
  f,
  x,
});
const NEW = [
  b('rush', 'Rush', 'attack', [40, 10, 20, 30, 80], 2.1, 10, 'rush', 'dash', 1, 'Dash again', { rail: 1 }),
  b('lowrush', 'Low Rush', 'attack', [45, 5, 15, 35, 80], 2.1, 10, 'rush', 'dash', 2, 'Under cut', { rail: 1, knock: 1.12 }, { lift: -1 }),
  b(
    'gearrush',
    'Gear Rush',
    'attack',
    [45, 10, 10, 35, 80],
    2.1,
    16,
    'rush',
    'dash',
    2,
    'Hook and go',
    { rail: 1, chain: 0.04 },
    { gear: 6.2 },
  ),
  b(
    'gearflat',
    'Gear Flat',
    'attack',
    [50, 5, 5, 40, 80],
    2.3,
    16,
    'flat',
    'flat',
    2,
    'Full throttle',
    { early: 0.15, miss: 2 },
    { gear: 6.3 },
  ),
  b('lowflat', 'Low Flat', 'attack', [45, 5, 10, 40, 80], 2.1, 16, 'flat', 'flat', 1, 'Low rush', { heavy: 0.65 }, { lift: -1 }),
  b(
    'underflat',
    'Under Flat',
    'attack',
    [55, 5, 5, 35, 80],
    2.1,
    16,
    'flat',
    'flat',
    3,
    'Floor sweep',
    { knock: 1.12, first: 0.15 },
    { lift: -2 },
  ),
  b(
    'freeflat',
    'Free Flat',
    'attack',
    [40, 15, 15, 30, 80],
    2.2,
    12,
    'rush',
    'flat',
    2,
    'Coasting rush',
    { cost: 0.8 },
    { free: true, gear: 5.4 },
  ),
  b('cyclone', 'Cyclone', 'attack', [40, 5, 10, 45, 80], 2.2, 16, 'flat', 'dash', 2, 'Right-hand whirl', { rail: 1 }, { hand: 1, gear: 6 }),
  b('vortex', 'Vortex', 'attack', [45, 10, 5, 40, 80], 2.1, 16, 'wide', 'flat', 2, 'Drill', { early: 0.18 }, { hand: 1, gear: 6.2 }),
  b(
    'elevate',
    'Elevate',
    'attack',
    [30, 15, 20, 35, 30],
    3.2,
    16,
    'wide',
    'dash',
    2,
    'Rise and drop',
    { rail: 1, first: 0.2 },
    { rise: 0.3, gear: 6 },
  ),
  b('gearpoint', 'Gear Point', 'attack', [30, 25, 15, 30, 80], 2.3, 16, 'point', 'taper', 2, 'Sharp turns', { chain: 0.06 }, { gear: 6.2 }),
  b(
    'ignition',
    'Ignition',
    'attack',
    [50, 15, 5, 30, 80],
    2.4,
    12,
    'tube',
    'rubber',
    3,
    'Burnout',
    { early: 0.34, burn: 0.0025 },
    { mu: 0.2 },
  ),
  b('jolt', 'Jolt', 'attack', [35, 10, 15, 40, 80], 2.6, 16, 'thin', 'flat', 2, 'One big hit', { first: 0.5 }, { gear: 6 }),
  b('level', 'Level', 'attack', [40, 5, 15, 40, 80], 2.6, 16, 'level', 'dash', 3, 'Three speeds', { early: 0.12, late: 0.2 }, { gear: 6 }),
  b(
    'merge',
    'Merge',
    'attack',
    [50, 20, 10, 20, 80],
    2.1,
    12,
    'thin',
    'rubber',
    2,
    'Grip and shove',
    { held: 0.85, knock: 1.08 },
    { mu: 0.24, E: 9e6 },
  ),
  b('quake', 'Quake', 'attack', [55, 15, 5, 25, 80], 2.2, 12, 'flat', 'rubber', 2, 'Stomp', { heavy: 0.7 }, { hop: 1 }),
  b('zap', 'Zap', 'attack', [30, 20, 15, 35, 80], 2.1, 16, 'zap', 'taper', 1, 'Quick strings', { chain: 0.06 }, { gear: 6.4 }),
  b('spike', 'Spike', 'defense', [10, 45, 35, 10, 30], 2, 12, 'spike', 'needle', 1, 'Hold and answer', { riposte: 1.7 }),
  b('dot', 'Dot', 'defense', [10, 55, 25, 10, 30], 2, 12, 'dot', 'needle', 1, 'Dig in', { held: 0.85 }, { mu: 0.2 }),
  b(
    'highneedle',
    'High Needle',
    'defense',
    [15, 55, 20, 10, 30],
    2.2,
    12,
    'needle',
    'needle',
    1,
    'Lean and counter',
    { riposte: 2.1 },
    { lift: 1 },
  ),
  b(
    'underneedle',
    'Under Needle',
    'defense',
    [10, 60, 20, 10, 30],
    2.1,
    12,
    'needle',
    'needle',
    2,
    'Counter from below',
    { riposte: 1.6, knock: 1.35 },
    { lift: -2 },
  ),
  b(
    'gearneedle',
    'Gear Needle',
    'defense',
    [20, 40, 10, 30, 30],
    2,
    16,
    'needle',
    'needle',
    2,
    'Guard, then dash',
    { riposte: 1.5, rail: 1 },
    { gear: 6 },
  ),
  b(
    'metalneedle',
    'Metal Needle',
    'defense',
    [8, 57, 30, 5, 30],
    2.8,
    12,
    'needle',
    'needle',
    3,
    'Nailed down',
    { held: 0.85, wall: 0.7 },
    { mu: 0.09 },
  ),
  b(
    'diskspike',
    'Disk Spike',
    'defense',
    [5, 55, 40, 10, 20],
    3.1,
    12,
    'spike',
    'needle',
    2,
    'Right itself',
    { sip: 0.015, wall: 0.85 },
    { flywheel: 1.02 },
  ),
  b('boundspike', 'Bound Spike', 'defense', [5, 60, 30, 5, 30], 2.1, 12, 'spike', 'needle', 3, 'Shock absorber', { soak: 0.5 }),
  b('wedge', 'Wedge', 'defense', [5, 55, 30, 10, 30], 2.1, 10, 'wedge', 'orb', 2, 'Will not tip', { wall: 0.6, guard: 0.003 }),
  b('wallwedge', 'Wall Wedge', 'defense', [5, 60, 25, 10, 30], 2.4, 10, 'walled', 'orb', 3, 'Behind the wall', { wall: 0.45, soak: 0.2 }),
  b(
    'operate',
    'Operate',
    'defense',
    [20, 50, 50, 10, 30],
    7,
    12,
    'dot',
    'orb',
    3,
    'Two modes',
    { guard: 0.005, late: 0.15 },
    { flywheel: 1.02 },
  ),
  b(
    'gearball',
    'Gear Ball',
    'stamina',
    [10, 15, 45, 30, 30],
    2.1,
    16,
    'ball',
    'ball',
    1,
    'Patient dash',
    { wait: 0.2, rail: 1 },
    { gear: 6 },
  ),
  b(
    'diskball',
    'Disk Ball',
    'stamina',
    [15, 20, 55, 10, 30],
    3.2,
    12,
    'ball',
    'ball',
    2,
    'Flywheel',
    { wait: 0.22, sip: 0.008 },
    { flywheel: 1.04 },
  ),
  b('loworb', 'Low Orb', 'stamina', [5, 25, 55, 15, 30], 2.1, 12, 'orb', 'orb', 2, 'Stay low', { guard: 0.005, held: 0.9 }, { lift: -1 }),
  b('glide', 'Glide', 'stamina', [20, 10, 55, 15, 30], 2.6, 16, 'glide', 'ball', 2, 'Smooth and cheap', { cost: 0.88 }, { mu: 0.09 }),
  b('narrow', 'Narrow', 'stamina', [15, 20, 60, 5, 30], 2.2, 10, 'fine', 'bearing', 3, 'Outlast', { sip: 0.02 }, { mu: 0.1 }),
  b('yield', 'Yield', 'stamina', [10, 15, 65, 10, 30], 2.8, 12, 'big', 'bearing', 3, 'Four weights', { wait: 0.34 }, { flywheel: 1.05 }),
  b('wallball', 'Wall Ball', 'stamina', [15, 30, 45, 10, 30], 2.3, 12, 'cup', 'ball', 1, 'Fenced in', { wait: 0.14, wall: 0.6 }),
  b('point', 'Point', 'balance', [25, 25, 25, 25, 80], 2.2, 12, 'point', 'taper', 1, 'Start fast, end calm', { early: 0.1, late: 0.1 }),
  b('hightaper', 'High Taper', 'balance', [30, 25, 20, 25, 80], 2.2, 12, 'taper', 'taper', 1, 'Mix from above', { mix: 1.2 }, { lift: 1 }),
  b('hexa', 'Hexa', 'balance', [30, 35, 20, 15, 80], 2.6, 16, 'hexa', 'orb', 2, 'Six sides', { soak: 0.3, guard: 0.003 }, { gear: 5.6 }),
  b('kick', 'Kick', 'balance', [35, 25, 15, 25, 80], 2.2, 12, 'kick', 'taper', 2, 'Kick on', { chain: 0.07 }),
  b('unite', 'Unite', 'balance', [25, 25, 30, 20, 80], 2.1, 12, 'unite', 'taper', 2, 'Three roads', {
    early: 0.08,
    late: 0.08,
    guard: 0.004,
  }),
  b(
    'gearunite',
    'Gear Unite',
    'balance',
    [30, 20, 20, 30, 80],
    2.3,
    16,
    'unite',
    'taper',
    3,
    'Anything goes',
    { mix: 1.18, rail: 1 },
    { gear: 6.2 },
  ),
  b(
    'transpoint',
    'Trans Point',
    'balance',
    [35, 25, 25, 15, 80],
    2.2,
    12,
    'point',
    'taper',
    2,
    'Change height',
    { mix: 1.15, first: 0.12 },
    { rise: 0.24 },
  ),
  b(
    'transkick',
    'Trans Kick',
    'balance',
    [35, 30, 20, 15, 80],
    2.1,
    12,
    'kick',
    'taper',
    3,
    'Up, then down',
    { first: 0.25, late: 0.15 },
    { rise: 0.24 },
  ),
  b('turbo', 'Turbo', 'balance', [30, 30, 60, 10, 30], 7, 12, 'fineflat', 'bearing', 3, 'Second wind', { late: 0.22 }, { surge: 0.12 }),
];
// the first eight, which keep the plans they always had
const OLD = {
  flat: ['Flat', [40, 15, 10, 35, 80], 12],
  dash: ['Accel', [40, 10, 10, 40, 80], 16],
  rubber: ['Rubber Accel', [60, 17, 3, 20, 80], 16],
  needle: ['Needle', [10, 50, 30, 10, 30], 12],
  orb: ['Orb', [10, 30, 50, 10, 30], 12],
  ball: ['Ball', [15, 25, 50, 10, 30], 12],
  bearing: ['Free Ball', [10, 25, 60, 5, 30], 12],
  taper: ['Taper', [35, 20, 20, 25, 80], 12],
};
// what each one shows on its underside. Looks only
const DECO = {
  rush: { lugs: 5, foot: 0.2 },
  lowrush: { lugs: 5, foot: 0.2, wings: 5 },
  gearrush: { gear: 1 },
  gearflat: { gear: 1, foot: 0.24 },
  lowflat: { cap: 1 },
  underflat: { cap: 1, wings: 4 },
  freeflat: { collar: 2 },
  cyclone: { spiral: 6 },
  vortex: { spiral: 9, foot: 0.32, gear: 1 },
  elevate: { wings: 8, foot: 0.3 },
  gearpoint: { gear: 1 },
  ignition: { lugs: 8, foot: 0.33 },
  jolt: { wings: 6 },
  level: { disk: 0, wings: 3, collar: 1 },
  merge: { soft: 1, foot: 0.2 },
  quake: { slant: 1, foot: 0.24, cap: 2 },
  zap: { wings: 4, lugs: 4, foot: 0.22 },
  spike: { wings: 3 },
  dot: { dots: 8, foot: 0.17 },
  highneedle: { collar: 2 },
  underneedle: { wings: 6 },
  gearneedle: { gear: 1 },
  metalneedle: { steel: 1, foot: 0.3 },
  diskspike: { disk: 1 },
  boundspike: { collar: 1, soft: 1, foot: 0.3 },
  wedge: { sides: 10, foot: 0.3 },
  wallwedge: { wall: 1 },
  operate: { weights: 4, collar: 1 },
  gearball: { gear: 1 },
  diskball: { disk: 1 },
  loworb: { cap: 1 },
  glide: { dots: 3, foot: 0.4, cap: 2 },
  narrow: { sides: 10, foot: 0.16 },
  yield: { weights: 4 },
  wallball: { wall: 1 },
  point: { collar: 1, wings: 3 },
  hightaper: { wings: 5 },
  hexa: { sides: 6, foot: 0.3 },
  kick: { sides: 6, foot: 0.4, collar: 1 },
  unite: { dots: 3, foot: 0.3 },
  gearunite: { gear: 1, dots: 3, foot: 0.3 },
  transpoint: { collar: 1, lugs: 3, foot: 0.27 },
  transkick: { sides: 6, foot: 0.34, wings: 6 },
  turbo: { weights: 3, spiral: 3 },
  bearing: { collar: 1, cap: 2 },
  dash: { wings: 8, foot: 0.32 },
};
const lockOf = (L) => 1 + ((L - 30) / 50) * 0.09,
  r3 = (v) => Math.round(v * 1000) / 1000;
for (const [k, [name, nums, teeth]] of Object.entries(OLD))
  Object.assign(TIPS[k], {
    name,
    nums,
    teeth,
    kin: k,
    rarity: { orb: 2, dash: 2, rubber: 2, bearing: 3 }[k] || 1,
    lock: lockOf(nums[4]),
    deco: DECO[k],
  });
// what a bit's ratings are worth in a freeze, before its own plan is added
const worth = (type, [A, D, S]) => {
  const o = {
    dmg: r3(Math.min(1.3, 0.84 + A * 0.0075) * { attack: 1.04, defense: 1.03, stamina: 1.02, balance: 0.97 }[type]),
    knock: r3(0.72 + A * 0.0135),
    cost: r3(
      Math.max(
        0.74,
        { attack: 0.92, defense: 0.95, stamina: 0.95, balance: 0.97 }[type] -
          (S - { attack: 10, defense: 30, stamina: 45, balance: 20 }[type]) * 0.008,
      ),
    ),
  };
  if (D >= 25) o.held = r3(1.02 - (D - 20) * 0.008);
  return o;
};
export const XBITS = {};
for (const q of NEW) {
  const { lift = 0, mu = 0.12, E = 2e9, gear = { 10: 4.8, 12: 5.0, 16: 5.8 }[q.teeth], ...x } = q.x;
  TIPS[q.id] = {
    name: q.name,
    note: q.plan,
    mu,
    E,
    m: q.m,
    gear,
    rings: SHAPE[q.shape],
    nums: q.nums,
    teeth: q.teeth,
    kin: q.kin,
    rarity: q.rarity,
    lift,
    lock: lockOf(q.nums[4]),
    deco: DECO[q.id],
    ...x,
  };
  XBITS[q.id] = { type: q.type, plan: q.plan, ...fold(worth(q.type, q.nums), q.f) };
}
// attack, defence, stamina or balance: the bit decides which kind of top it is
export const BIT_TYPE = {
  flat: 'attack',
  rubber: 'attack',
  dash: 'attack',
  needle: 'defense',
  orb: 'defense',
  ball: 'stamina',
  bearing: 'stamina',
  taper: 'balance',
  ...Object.fromEntries(Object.entries(XBITS).map(([k, v]) => [k, v.type])),
};
export const kin = (t) => TIPS[t]?.kin || t;
// how hard a bit throws itself off the rail, and how soon it can again: more teeth bite harder, ten let go sooner, and some barely catch at all
export const railOf = (t) => {
  const q = TIPS[t],
    d = q?.nums?.[3] ?? 25;
  return { v: 0.8 + d * 0.0072, gap: (q?.teeth === 10 ? 0.62 : q?.teeth === 16 ? 0.95 : 1) * (d <= 5 ? 2.2 : 1) };
};

// ---- ratchets ---- how many teeth stick out, and how high it lifts the blade, in tenths of a millimetre. [attack, defence, stamina], weight, how well it holds
const WORD = ['Zero', 'Solo', 'Duo', 'Tri', 'Quad', 'Penta', 'Hexa', 'Hepta', 'Octa', 'Nona'],
  HOLD = { best: 0.0675, good: 0.0645, fair: 0.061, weak: 0.0565, poor: 0.0525 };
const RAT = [
  [0, 60, [3, 14, 13], 6.8, 'fair', 2],
  [0, 70, [3, 13, 14], 7, 'weak', 2],
  [0, 80, [3, 12, 15], 7.6, 'poor', 2],
  [1, 50, [18, 9, 3], 5.6, 'weak', 3],
  [1, 60, [17, 9, 4], 6, 'weak', 2],
  [1, 70, [17, 6, 7], 6.1, 'poor', 2],
  [1, 80, [17, 7, 6], 6.7, 'poor', 1],
  [2, 60, [16, 8, 6], 6.2, 'poor', 1],
  [2, 70, [10, 12, 8], 6.3, 'poor', 1],
  [2, 80, [10, 11, 9], 6.9, 'poor', 1],
  [3, 60, [15, 9, 6], 6.3, 'fair', 1, 'tri'],
  [3, 70, [15, 8, 7], 6.4, 'weak', 1],
  [3, 80, [15, 7, 8], 6.9, 'poor', 1],
  [3, 85, [5, 15, 10], 4.8, 'poor', 2, 'high'],
  [4, 50, [12, 13, 5], 5.8, 'weak', 1, 'low'],
  [4, 55, [7, 11, 12], 4.8, 'poor', 1],
  [4, 60, [11, 13, 6], 6.3, 'poor', 1],
  [4, 70, [11, 12, 7], 6.4, 'poor', 1, 'quad'],
  [4, 80, [11, 11, 8], 6.9, 'poor', 1],
  [5, 60, [12, 9, 9], 6.6, 'fair', 2, 'penta'],
  [5, 70, [12, 8, 10], 6.7, 'weak', 1],
  [5, 80, [12, 8, 10], 7.2, 'poor', 1],
  [6, 60, [14, 8, 8], 6.2, 'good', 3],
  [6, 70, [14, 7, 9], 6.4, 'fair', 2],
  [6, 80, [14, 6, 10], 6.9, 'weak', 1],
  [7, 55, [6, 14, 10], 5.3, 'fair', 2],
  [7, 60, [8, 14, 8], 7.1, 'fair', 2],
  [7, 70, [8, 12, 10], 7.2, 'weak', 2],
  [7, 80, [7, 14, 9], 7.8, 'poor', 1],
  [8, 70, [8, 10, 12], 7.7, 'weak', 2],
  [9, 60, [13, 10, 7], 6.2, 'best', 3, 'nona'],
  [9, 65, [13, 10, 7], 4.5, 'weak', 1],
  [9, 70, [13, 10, 7], 6.3, 'good', 3],
  [9, 80, [13, 10, 7], 6.9, 'fair', 2],
  ['M', 85, [8, 19, 13], 10.7, 'poor', 3],
];
export const RATCHETS = {};
for (const [n, h, nums, m, hold, rarity, id = `r${n}_${h}`] of RAT) {
  const metal = n === 'M';
  CORES[id] = {
    ...CORES[id],
    name: `${metal ? 'Metal' : WORD[n]}-${h}`,
    sides: metal ? 12 : n || 24,
    h: h / 10,
    m,
    lock: HOLD[hold],
    nums,
    hold,
    teeth: metal ? 12 : n,
    metal,
    rarity,
  };
  RATCHETS[id] = rarity;
}

// ---- assist blades ---- a second, lower blade under the main one. d: how it is drawn: [teeth, how far they reach, shape, height]
const a = (name, type, nums, m, rarity, d, f, note, x = {}) => ({ name, type, nums, m, rarity, d, f, note, ...x });
export const ASSISTS = {
  slash: a('Slash', 'attack', [20, 10, 10], 4.7, 1, [3, 0.34, 'claw', 0.3], { knock: 1.12 }, 'Three low edges that get under a rival.'),
  round: a('Round', 'stamina', [10, 10, 20], 4.7, 1, [10, 0.07, 'wave', 0.3], { sip: 0.006 }, 'A hollow ring with its weight at the rim.', {
    spin: 1.03,
  }),
  bumper: a('Bumper', 'defense', [10, 20, 10], 5.3, 1, [8, 0.1, 'bump', 0.4], { held: 0.88 }, 'A soft edge that swallows a knock.'),
  turn: a('Turn', 'balance', [15, 10, 15], 5.8, 1, [6, 0.17, 'saw', 0.34], { mix: 1.12 }, 'Two faces: one strikes, one slides off.'),
  charge: a('Charge', 'defense', [15, 20, 5], 5, 1, [3, 0.14, 'box', 0.36], { wall: 0.85 }, 'Small teeth and a heart of weight. Steady.', {
    lock: 1.08,
  }),
  jaggy: a('Jaggy', 'attack', [20, 15, 5], 4.9, 2, [9, 0.24, 'saw', 0.34], { chain: 0.05 }, 'Nine hooks that reach down for the rival.'),
  assault: a(
    'Assault',
    'attack',
    [25, 10, 5],
    5,
    2,
    [3, 0.3, 'box', 0.4],
    { heavy: 0.9, first: 0.1 },
    'Three thick slabs. Hits like a door.',
  ),
  wheel: a(
    'Wheel',
    'stamina',
    [5, 15, 20],
    7.2,
    2,
    [0, 0, 'plain', 0.62],
    { wall: 0.8, held: 0.95 },
    'A tall drum. Blows slide off it at any height.',
    { spin: 1.04 },
  ),
  massive: a(
    'Massive',
    'balance',
    [15, 15, 10],
    5.4,
    1,
    [5, 0.22, 'box', 0.4],
    { knock: 1.08, held: 0.95 },
    'Five broad teeth that upset a rival’s footing.',
  ),
  dual: a(
    'Dual',
    'balance',
    [17, 13, 10],
    5.9,
    2,
    [6, 0.22, 'claw', 0.32],
    { early: 0.08, late: 0.08 },
    'Turns over: lifts early on, smashes later.',
  ),
  free: a(
    'Free',
    'stamina',
    [5, 20, 25],
    5.8,
    3,
    [16, 0.05, 'bump', 0.34],
    { soak: 0.2, held: 0.9 },
    'The outer ring turns on its own, so a hit spins it and not you.',
    { spin: 1.03 },
  ),
  heavy: a(
    'Heavy',
    'balance',
    [17, 17, 11],
    7.9,
    3,
    [6, 0.16, 'box', 0.22],
    { knock: 1.08, held: 0.92 },
    'Metal slugs, slung low. The one winners use.',
    { spin: 1.04, metal: 1 },
  ),
  gravity: a(
    'Gravity',
    'attack',
    [37, 9, 4],
    11.5,
    3,
    [2, 0.34, 'box', 0.4],
    { cost: 1.06, heavy: 1.2, first: 0.15 },
    'Two great metal fists.',
    { metal: 1 },
  ),
  zillion: a(
    'Zillion',
    'defense',
    [22, 15, 3],
    6.7,
    2,
    [12, 0.13, 'bump', 0.5],
    { chain: 0.03, held: 0.92 },
    'Twelve round knuckles that never leave a gap.',
  ),
  vertical: a(
    'Vertical',
    'defense',
    [10, 25, 5],
    5.3,
    2,
    [12, 0.12, 'fin', 0.6],
    { wall: 0.75 },
    'Twelve upright fins that shield the ratchet.',
    { lock: 1.22 },
  ),
  knuckle: a('Knuckle', 'attack', [30, 5, 5], 4.9, 2, [5, 0.3, 'one', 0.34], { first: 0.3 }, 'Five teeth, and one of them means it.'),
  erase: a(
    'Erase',
    'stamina',
    [10, 5, 25],
    6,
    2,
    [7, 0.1, 'saw', 0.28],
    { cost: 0.9 },
    'Smooth, quick little edges that barely slow you.',
    { spin: 1.03 },
  ),
  odd: a(
    'Odd',
    'balance',
    [17, 10, 13],
    4.5,
    2,
    [9, 0.24, 'half', 0.34],
    { chain: 0.03, soak: 0.12 },
    'One half all teeth, the other a clean shield.',
  ),
};

for (const q of Object.values(ASSISTS)) q.rarity = Math.max(2, q.rarity); // none of them is common: an assist blade is a find

// ---- blade tricks ---- things real blades do, given to blades here whose shape suits them
export const TRICKS = {
  spring: { name: 'Spring wings', note: 'The wings swing out while it is fast.', f: { early: 0.14 } },
  single: { name: 'One true edge', note: 'All its weight is behind one point.', f: { first: 0.3 } },
  barrage: { name: 'Barrage', note: 'Many small edges, one after another.', f: { chain: 0.05 } },
  flywheel: { name: 'Flywheel rim', note: 'Nearly all the metal is at the edge.', f: { sip: 0.006 }, spin: 1.05 },
  drink: { name: 'Spin thief', note: 'Its rim takes some of what a blow was worth.', f: { guard: 0.008 } },
  wall: { name: 'Round wall', note: 'Little to catch on.', f: { wall: 0.78, held: 0.94 } },
  last: { name: 'Last stand', note: 'Hits harder as it dies.', f: { late: 0.2 } },
};
const WHO = {
  spring: 'swallow tempest nightwing raptor',
  single: 'warhead executioner monolith',
  barrage: 'ripsaw gearwheel chainfang grinder hailstorm moonsaw',
  flywheel: 'twinhorn halo millwheel ironclad kaleido',
  drink: 'undertow bloodmoon',
  wall: 'rampart bulwark',
  last: 'thorn briar stag voltedge',
};
export const TRICK_OF = {};
for (const [k, L] of Object.entries(WHO)) for (const id of L.split(' ')) TRICK_OF[id] = k;
// a blade's own three numbers, read off its shape the way the real ones run: deep cuts attack, round rims last, broad and blunt ones hold (ward: how much of a blade’s staying power is for taking hits)
export const bladeNums = (s) => {
  const A = Math.round(Math.min(78, 10 + 17 * s.depth + 8 * Math.max(0, s.rake || 0) + (s.rim === 'rubber' ? 8 : 0))),
    S = Math.round(Math.max(10, 66 - 18 * s.depth + ((s.R || 24.5) - 24) * 7 + ((s.spread || 1) - 0.95) * 90 - (s.ward || 0)));
  return [A, Math.max(8, 105 - A - S), S];
};

// the blades that take an assist blade (data.js fills this in). On any other, one does nothing
export const CUSTOM = new Set();
export const assistOf = (o) => (CUSTOM.has(o.blade) ? o.assist : null);

// ---- what the top's own numbers make of its fighter ----
// Attack: every blow does more, but swings cost more spin, and some of that is gone even when they land. Stamina: dashes come round sooner and swings are cheaper.
// Defence: takes less from every hit, and the guard holds longer, gives less away and grows back faster, at a little speed. A top that is short of one is that much worse at it.
// Balance: nothing by itself, but the nearer the three are to each other the more it gets for changing what it does.
const TYPICAL = [
    [82, 35],
    [62, 32],
    [66, 33],
    [20, 20],
  ],
  r2 = (v) => Math.round(v * 100) / 100;
export function makeOf(total) {
  const [a, d, s, k] = TYPICAL.map(([mid, wide], i) => Math.max(-1, Math.min(1, ((total?.[i] ?? mid) - mid) / wide)));
  return {
    pow: r2(1 + (a > 0 ? 0.24 : 0.14) * a), // damage
    swing: r2(Math.min(1.5, (1 + (a > 0 ? 0.35 : 0.15) * a) * (1 - 0.2 * s))), // what a swing costs
    tax: r2(0.2 * Math.max(0, a)), // the share of it that landing does not win back
    again: r2(Math.max(0.5, 1 - 0.42 * s - 0.08 * k)), // how long until the next dash
    far: r2(1 + 0.1 * k + 0.06 * s), // how far one goes
    tough: r2(1 + 0.2 * d), // what a hit has to get through
    guard: r2(1 + 0.4 * d), // how well a block holds, and how fast it grows back
    chip: r2(Math.max(0.03, 0.12 * (1 - 0.6 * d))), // what gets through one
    spd: r2(1 - 0.05 * d + 0.03 * k),
    flow: r2(Math.max(0, Math.min(1, (1.25 - (Math.max(a, d, s) - Math.min(a, d, s))) / 0.75))), // how even the three are, 0 to 1: Balance (FLOW in fight.js)
  };
}

// ---- everything a build adds up to ---- handed on inside the spec, so the physics, the fight and the words all read the same thing
export function kit(o, blade) {
  const A = ASSISTS[assistOf(o)],
    T = TRICKS[TRICK_OF[o.blade]],
    t = TIPS[o.tip],
    c = CORES[o.core],
    S = (c?.nums?.[2] ?? 7) - 7;
  const h = c?.h ?? 7;
  return {
    rule: fold(A?.f, T?.f, h === 7 ? null : { held: r3(1 + (h - 7) * (h < 7 ? 0.09 : 0.06)) }),
    spin: (A?.spin || 1) * (T?.spin || 1) * (t?.flywheel || 1) * (1 + S * 0.006),
    lock: (A?.lock || 1) * (t?.lock || 1),
    mass: A?.m || 0,
    total: [0, 1, 2]
      .map((i) => (blade?.[i] || 0) + (A?.nums[i] || 0) + (c?.nums?.[i] || 0) + (t?.nums?.[i] || 0))
      .concat(t?.nums?.[3] || 0, t?.nums?.[4] || 0),
  };
}
