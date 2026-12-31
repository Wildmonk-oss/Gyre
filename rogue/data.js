// Everything the run hands out: avatars, moving parts, blades, charms, techniques, rivals and arenas.
import { METALS, CORES, TIPS } from '../parts.js';
import { RATCHETS, ASSISTS, CUSTOM } from './xparts.js';

// ---- avatars: the spirit that stands up out of a top when two of them meet hard ----
// size: how big the body is drawn, and nothing else. Set so that everyone you can bind comes out about as big as the rest; bosses are bigger
export const AVATARS = {
  cinderhorn: {
    name: 'Cinderhorn',
    role: 'Bruiser',
    look: 'bull',
    note: 'Takes 30% less knockback.',
    special: 'Stampede',
    sp: 'Charges across the ring. Takes about 13% spin, then burns. Light hits cannot stop it.',
    st: { pow: 1.08, spd: 0.88, hp: 108, grd: 1 },
    size: 1.06,
  },
  galewing: {
    name: 'Galewing',
    role: 'Striker',
    look: 'raptor',
    note: 'Fastest fighter. Weak guard.',
    special: 'Feather volley',
    sp: 'Fires five feathers from any range. Each takes up to 3% spin.',
    st: { pow: 0.97, spd: 1.18, hp: 94, grd: 0.85 },
    size: 1.08,
  },
  palisade: {
    name: 'Palisade',
    role: 'Guardian',
    look: 'knight',
    note: 'Strongest guard: takes 40% more to break.',
    special: 'Gatefall',
    sp: 'Shield slam. Takes about 11% spin, goes through guards and refills your own guard.',
    st: { pow: 0.96, spd: 0.92, hp: 102, grd: 1.4 },
    size: 1,
  },
  tidecoil: {
    name: 'Tidecoil',
    role: 'Thief',
    look: 'serpent',
    note: 'Hits steal a little spin, whichever way the top turns.',
    special: 'Riptide',
    sp: 'Drags the rival in and hits up to 4 times. Each hit takes about 2.5% spin and gives you 2.6%.',
    st: { pow: 1, spd: 1.04, hp: 100, grd: 1 },
    size: 1.02,
  },
  stingshade: {
    name: 'Stingshade',
    role: 'Assassin',
    look: 'scorpion',
    note: 'Quick, with a long reach. Lowest toughness.',
    special: 'Tail lance',
    sp: 'Long, very fast stab. Takes about 9% spin, then 6% more from poison.',
    st: { pow: 1.04, spd: 1.08, hp: 90, grd: 0.9 },
    size: 1,
  },
  zephyrax: {
    name: 'Zephyrax',
    role: 'Sky tyrant',
    look: 'wyrm',
    boss: 1,
    note: 'A storm with a spine. It comes down when it feels like it.',
    special: 'Heavenfall',
    sp: 'Climbs out of reach, drops on the rival, then calls lightning down after itself.',
    st: { pow: 1.07, spd: 1.1, hp: 106, grd: 1.05 },
    size: 1.24,
    sky: '#2b2a86',
  },
  duskmoth: {
    name: 'Duskmoth',
    role: 'Hexer',
    look: 'moth',
    note: 'Quick, and slows rivals down.',
    special: 'Eclipse dust',
    sp: 'A dust cloud that halves the rival’s speed for 3 seconds and takes about 2% spin every 0.4 seconds.',
    st: { pow: 0.97, spd: 1.1, hp: 102, grd: 1 },
    size: 1.06,
  },
  longwei: {
    name: 'Longwei',
    role: 'Sovereign',
    look: 'dragon',
    note: 'A little above average in everything but speed.',
    special: 'Dragon pearls',
    sp: 'Fires three pearls across the ring. Each takes about 4% spin.',
    st: { pow: 1.05, spd: 0.98, hp: 102, grd: 1.1 },
    size: 1.08,
    colors: ['#d81f2a', '#1f6b4a', '#ffcf2e'],
  },
  riverjaw: {
    name: 'Riverjaw',
    role: 'Tidecaller',
    look: 'hellbender',
    note: 'Highest toughness. Good guard, slow.',
    special: 'Undertow wave',
    sp: 'A floor wave. Takes about 10% spin and halves the rival’s speed for 2.5 seconds. Can be dashed through.',
    st: { pow: 0.96, spd: 0.93, hp: 114, grd: 1.15 },
    size: 1.44,
    colors: ['#1877c9', '#0d3550', '#6ff2ff'],
  },
  emberskink: {
    name: 'Cinderling',
    role: 'Firebrand',
    look: 'salamander',
    note: 'Quick, hits hard up close. Low toughness.',
    special: 'Flame breath',
    sp: 'Close-range flames. Up to 6 hits of about 2% spin, then burn.',
    st: { pow: 1.04, spd: 1.1, hp: 93, grd: 0.9 },
    size: 1.44,
    colors: ['#ff5a1f', '#231418', '#ffd23a'],
  },
  orchid: {
    name: 'Orchid',
    role: 'Duelist',
    look: 'mantis',
    note: 'Very fast. Low toughness.',
    special: 'Petal storm',
    sp: 'Darts in and cuts 4 times, each taking up to 3% spin. Nothing can hit you while you do.',
    st: { pow: 0.98, spd: 1.16, hp: 92, grd: 0.9 },
    size: 1.04,
    colors: ['#ff77b0', '#fff0f6', '#8be04a'],
  },
  kabuto: {
    name: 'Kabuto',
    role: 'Juggernaut',
    look: 'beetle',
    note: 'Slowest fighter. Strong guard.',
    special: 'Horn toss',
    sp: 'Charges and flips the rival. Takes about 10% spin and goes through guards.',
    st: { pow: 1.04, spd: 0.87, hp: 106, grd: 1.2 },
    size: 0.94,
    colors: ['#3b4bd8', '#171a2c', '#ffb02e'],
  },
  vorhelm: {
    name: 'Vorhelm',
    role: 'Dark lord',
    look: 'warlord',
    boss: true,
    note: 'You hear the chain first.',
    special: 'Iron grip',
    sp: 'Throws his chain round the rival, hauls them off the floor and hurls them. Dash as the hand comes up.',
    st: { pow: 1.1, spd: 0.94, hp: 110, grd: 1.2 },
    size: 1.14,
    sky: '#4a5a78',
  },
  hollowking: {
    name: 'Hollow King',
    role: 'Champion',
    look: 'king',
    note: 'Four arms, and patience.',
    special: 'Coronation',
    sp: 'Blades fall across the whole ring, one after another.',
    st: { pow: 1.12, spd: 1.0, hp: 125, grd: 1.2 },
    size: 1.2,
    boss: true,
  },
};

// ---- gimmicks: moving parts. `sim` is what it does to the spinning top, `clash` what it gives the avatar ----
// on: the part it sits on, which is where it is drawn and what its card says
export const GIMMICKS = {
  barrier: {
    on: 'blade',
    name: 'Centrifuge Wall',
    rarity: 2,
    sim: 'Above 55% spin, guards fill the gaps in your blade so hits glance off. They pull back in below 38%.',
    clash: 'The first hit you take each round does nothing.',
  },
  split: {
    on: 'blade',
    name: 'Breakaway Core',
    rarity: 3,
    sim: 'The first hard hit after 3 seconds splits you into two spinning tops, and so does a burst. Both attack. Only the core can lose you the round.',
    clash: 'Once a round, when your last slot breaks you stay up with 25% spin.',
  },
  coil: {
    on: 'ratchet',
    name: 'Coil Spring',
    rarity: 2,
    sim: 'Charges while your top moves, fastest on the rail. Once charged, the next hit kicks the rival away.',
    clash: 'Your first heavy to connect each round does 50% more damage.',
  },
  twist: {
    on: 'bit',
    name: 'Sting Twist',
    rarity: 2,
    sim: 'After three solid hits, your tip changes to a high-grip attack tip.',
    clash: 'You do 20% more damage once your spin is below full.',
  },
  flip: {
    on: 'blade',
    name: 'Flip Blade',
    rarity: 1,
    sim: 'Pick Upper or Smash before each launch. Upper lifts rivals on contact, Smash drives them down.',
    clash: 'Upper: heavies launch 50% harder. Smash: heavies do 50% more guard damage.',
  },
  jaw: {
    on: 'blade',
    name: 'Floating Jaw',
    rarity: 1,
    sim: 'You get back half the spin each blade hit costs you.',
    clash: 'Blocking costs no spin. Normally 12% of the damage gets through.',
  },
  canopy: {
    on: 'blade',
    name: 'Canopy',
    rarity: 1,
    sim: 'Cuts the wobble you take from each hit, so you are harder to topple.',
    clash: 'Skills and specials do half damage to you.',
  },
  roller: {
    on: 'blade',
    name: 'Slip Rollers',
    rarity: 2,
    sim: 'Free-turning rollers round the rim. Hits slide off to the side, so you take about half the push and half the spin loss.',
    clash: 'You get launched 25% less.',
  },
  stage: {
    on: 'bit',
    name: 'Two-Stage Shaft',
    rarity: 2,
    sim: 'Pick Low or High before each launch. Low rides 1.6 mm down and scoops under rivals. High rides 1.6 mm up and keeps its spin longer.',
    clash: 'Low: your heavies launch 20% harder. High: your swings cost 20% less spin.',
  },
  ratch: {
    on: 'ratchet',
    name: 'Click Ring',
    rarity: 2,
    sim: 'A lower ring that turns against stiff clicks. Each hit costs you 25% less spin and winds it once. After five, the next hit kicks the rival away.',
    clash: 'Every third hit you take in a freeze does half damage.',
  },
  fused: {
    on: 'ratchet',
    name: 'One-Piece Frame',
    rarity: 3,
    sim: 'Blade and ratchet are a single piece. Your lock holds 50% harder, and a launch never shakes a pin loose.',
    clash: 'Losing a slot of spin slips a pin only every other time.',
  },
  mail: {
    on: 'blade',
    name: 'Rolling Mail',
    rarity: 2,
    sim: 'Halves how far hard blade hits throw you, and takes the strain off your lock.',
    clash: 'Light hits do not interrupt your heavies, except the last hit of a string.',
  },
};
// Some blades have one of these built in. It takes no gimmick slot, works exactly like the fitted kind, and does not add up with one. Upper and Smash are then set by how the blade is cut
export const BUILT = {};
for (const [id, side, L] of [
  ['flip', 'upper', 'talon scythe crescent leviathan'],
  ['flip', 'smash', 'anvilhead siege pagoda ziggurat'],
  ['split', '', 'shatterglass brokencrown faultline'],
  ['jaw', '', 'razorwind comet stiletto'],
  ['mail', '', 'mammoth hexbolt'],
])
  for (const k of L.split(' ')) BUILT[k] = { id, side };

// ---- blades: ten basic shapes, each made a few times over with the weight moved about ----
// Every one is broad plates wrapped round the edge, one after another, with blunt noses (parts.js, 'sweep'). off: the whole outline sits this many mm to one side. poise: how much of that is evened out again.
export const SHAPES = {
  nose: { name: 'One nose', note: 'One big point, and the rest is round.', lobes: 1, R: 24.55, depth: 2.8, span: 0.45, poise: 0.8 },
  oval: { name: 'Oval', ward: 10, note: 'Two wide ends, no corners.', lobes: 2, R: 24.55, depth: 2.4, rake: 0, span: 0, style: 'swell' },
  twin: { name: 'Twin sweep', note: 'Two huge plates.', lobes: 2, R: 24.55, depth: 2.9, span: 0.14 },
  tri: { name: 'Tri sweep', note: 'Three plates.', lobes: 3, R: 24.35, depth: 2.4, span: 0.14 },
  cant: {
    name: 'Off-center sweep',
    note: 'Three plates, set to one side, so one of them hits harder.',
    lobes: 3,
    R: 24.05,
    depth: 2.1,
    off: 0.6,
    poise: 0.7,
  },
  six: { name: 'Spiral', note: 'Many plates that hit a little all the way round.', lobes: 6, R: 24.15, depth: 1.5, span: 0.16 },
  duo: { name: 'Big and small', note: 'Tall and short plates in turn.', lobes: 6, R: 24.35, depth: 2, vary: 0.6 },
  cam: {
    name: 'Cam',
    ward: 20,
    note: 'Nearly round, but off-center, so one side comes round like a push.',
    lobes: 3,
    R: 23.45,
    depth: 0.4,
    span: 0.6,
    off: 0.8,
    poise: 0.92,
  },
  shield: { name: 'Shield', ward: 24, note: 'Round, with a few small gaps.', lobes: 4, R: 23.85, depth: 1, span: 0.7 },
  ring: { name: 'Ring', note: 'As round as they come.', lobes: 9, R: 24.15, depth: 0.4, span: 0.4 },
};
// where the metal is. spread: how far out (1 is as the outline has it). sink: how many mm lower or higher. load: how heavy
export const WEIGHTS = {
  even: { name: 'even', note: 'Its weight is spread evenly.', spread: 0.95 },
  rim: { name: 'at the rim', note: 'Its weight is at the rim: spins longer, turns slower.', spread: 1.03 },
  hub: {
    name: 'in the middle',
    note: 'Its weight is in the middle: heavy and hard to shove, but it runs down sooner.',
    spread: 0.87,
    load: 1.05,
  },
  low: { name: 'low', note: 'Its weight hangs low: hard to tip over.', spread: 0.95, sink: -1.4 },
  high: { name: 'high', note: 'Its weight sits high: it leans into its hits, and topples sooner.', spread: 1, sink: 1.2 },
  side: { name: 'to one side', note: 'Its weight is a touch to one side: it wanders, and no two hits are alike.', spread: 0.97, off: 0.2 },
};
// the three lines, built the way the real ones are. band: the color each goes by.
// Basic: one piece with metal hooks, so its weight sits nearer the middle. Unique: plastic hooks, so the metal goes to the rim, and there is room for a gimmick.
// Custom: a chip, a main blade and an assist blade under it, so it stands taller and carries its weight a little high; the others cannot take an assist blade
export const LINES = {
  basic: {
    name: 'Basic',
    band: '#4b9bff',
    note: 'One solid piece with metal hooks. Its weight is near the middle, so it runs steady.',
    spread: 0.98,
    load: 1.01,
    sink: 0,
  },
  unique: {
    name: 'Unique',
    band: '#ff9a2e',
    note: 'Plastic hooks, so more of its metal is at the rim: harder hits and a longer spin.',
    spread: 1.06,
    load: 1,
    sink: 0,
  },
  custom: {
    name: 'Custom',
    band: '#f04fd0',
    note: 'It comes apart, so it takes an assist blade under it. Taller, and a little top-heavy.',
    spread: 1,
    load: 0.95,
    sink: 0.7,
  },
};
const B = (name, rarity, shape, line, weight, s = {}) => {
  const { name: _, note: __, ...S } = SHAPES[shape],
    W = WEIGHTS[weight],
    L = LINES[line],
    q = { rake: 0.5, edge: 1.1, inner: 14, bevel: 0, span: 0.2, heavy: 0, rim: 'bare', crisp: 0.3, style: 'sweep', ...S, ...s };
  if (W.off) Object.assign(q, { off: +((q.off || 0) + W.off).toFixed(2), poise: q.poise ?? 0.6 });
  return {
    name,
    rarity,
    shape,
    line,
    weight,
    s: {
      ...q,
      spread: +(W.spread * L.spread).toFixed(3),
      sink: +((W.sink || 0) + L.sink).toFixed(2),
      load: +((W.load || 1) * L.load).toFixed(3),
    },
  };
};
export const BLADES = {
  // tri
  talon: B('Talon', 1, 'tri', 'unique', 'rim', { bevel: 8 }),
  raptor: B('Raptor', 3, 'tri', 'custom', 'hub', { R: 24.55, depth: 2.6, bevel: 8 }),
  shiv: B('Shiv', 1, 'tri', 'basic', 'low', { depth: 2.1, span: 0.26, bevel: 5 }),
  bloodmoon: B('Bloodmoon', 3, 'tri', 'basic', 'rim', { left: 1, R: 24.75, depth: 2.6, bevel: 7 }),
  // only: never drawn at random. You take it off the dragon.
  skyrend: B('Skyrend', 3, 'tri', 'unique', 'side', { only: 1, R: 24.75, depth: 2.5, bevel: 7 }),
  pagoda: B('Pagoda', 3, 'tri', 'unique', 'high', { span: 0.4, depth: 2, bevel: 7 }),
  vector: B('Vector', 3, 'tri', 'custom', 'rim', { rake: 0.7, span: 0.1, bevel: 5 }),
  // cant
  voltedge: B('Voltedge', 2, 'cant', 'basic', 'even', { bevel: 6 }),
  scythe: B('Scythe', 2, 'cant', 'unique', 'rim', { rake: 0.7, off: 0.7, bevel: 4 }),
  comet: B('Comet', 2, 'cant', 'unique', 'low', { depth: 1.9, bevel: 5 }),
  swallow: B('Swallow', 1, 'cant', 'custom', 'hub', { off: 0.45, depth: 1.8 }),
  tempest: B('Tempest', 2, 'cant', 'custom', 'rim', { off: 0.8, R: 24.25, bevel: 10 }),
  // nose
  warhead: B('Warhead', 3, 'nose', 'basic', 'side', { bevel: -6 }),
  executioner: B('Executioner', 3, 'nose', 'basic', 'low', { depth: 3.1, R: 24.75, bevel: 9 }),
  monolith: B('Monolith', 2, 'nose', 'basic', 'hub', { span: 0.6, depth: 2.4, bevel: -6 }),
  // twin
  twinhorn: B('Twinhorn', 2, 'twin', 'basic', 'rim', { depth: 3.1, bevel: 12 }),
  crescent: B('Crescent', 3, 'twin', 'unique', 'low', { depth: 2.6, span: 0.24, bevel: -8 }),
  nightwing: B('Nightwing', 2, 'twin', 'custom', 'rim', { rake: 0.65, bevel: 5 }),
  stag: B('Stagbreaker', 2, 'twin', 'custom', 'side', { depth: 2.9, bevel: 6 }),
  // six
  chainfang: B('Chainfang', 2, 'six', 'basic', 'even', { lobes: 7, depth: 1.4, bevel: 4 }),
  grinder: B('Bonegrinder', 2, 'six', 'basic', 'low', { lobes: 5, depth: 1.7, bevel: 7 }),
  hailstorm: B('Hailstorm', 3, 'six', 'basic', 'rim', { depth: 1.7, R: 24.35, bevel: 5 }),
  ripsaw: B('Ripsaw', 1, 'six', 'basic', 'hub', { lobes: 8, depth: 1.3, bevel: 5 }),
  stiletto: B('Stiletto', 2, 'six', 'unique', 'hub', { lobes: 5, depth: 1.6 }),
  razorwind: B('Razorwind', 1, 'six', 'unique', 'rim', { lobes: 7, rake: 0.7, bevel: 4 }),
  // oval
  leviathan: B('Leviathan', 2, 'oval', 'unique', 'low', { bevel: 6 }),
  ironbloom: B('Ironbloom', 1, 'oval', 'basic', 'even', { depth: 2.1, bevel: 4 }),
  lotus: B('Lotus', 1, 'oval', 'custom', 'rim', { depth: 1.7, bevel: 3 }),
  starfall: B('Starfall', 1, 'oval', 'custom', 'high', { depth: 2.6, bevel: 5 }),
  // duo
  scrapjaw: B('Scrapjaw', 1, 'duo', 'basic', 'hub', { bevel: 4 }),
  brokencrown: B('Broken Crown', 1, 'duo', 'unique', 'low', { lobes: 4, depth: 2.2, bevel: -4 }),
  shatterglass: B('Shardline', 3, 'duo', 'unique', 'rim', { depth: 1.8 }),
  faultline: B('Faultline', 3, 'duo', 'unique', 'side', { lobes: 4, vary: 0.5, R: 24.55, bevel: 4 }),
  briar: B('Briar', 1, 'duo', 'basic', 'rim', { vary: 0.75, bevel: 3 }),
  kaleido: B('Kaleido', 3, 'duo', 'custom', 'rim', { lobes: 8, depth: 1.8, bevel: 5 }),
  thorn: B('Thorn', 2, 'duo', 'custom', 'even', { lobes: 4, vary: 0.7 }),
  // cam
  undertow: B('Undertow', 1, 'cam', 'basic', 'rim', { left: 1, rim: 'rubber' }),
  bulwark: B('Bulwark', 1, 'cam', 'basic', 'hub', { off: 0.7 }),
  hexbolt: B('Hexbolt', 1, 'cam', 'unique', 'low', { off: 0.9, lobes: 6, bevel: -3 }),
  ironclad: B('Ironclad', 2, 'cam', 'custom', 'rim', { off: 0.6 }),
  // shield
  rampart: B('Rampart', 1, 'shield', 'basic', 'even', { bevel: -4 }),
  anvilhead: B('Anvilhead', 1, 'shield', 'unique', 'low', { depth: 1.2 }),
  siege: B('Siege Engine', 3, 'shield', 'unique', 'rim', { lobes: 5, depth: 1.4, span: 0.6, bevel: 8 }),
  ziggurat: B('Ziggurat', 1, 'shield', 'unique', 'high', { span: 0.62, bevel: -5 }),
  mammoth: B('Mammoth', 2, 'shield', 'unique', 'hub', { lobes: 3, depth: 1.3, bevel: 6 }),
  // ring
  halo: B('Halo', 1, 'ring', 'basic', 'rim'),
  millwheel: B('Millwheel', 1, 'ring', 'custom', 'rim', { lobes: 12, bevel: 3 }),
  gearwheel: B('Gearwheel', 2, 'ring', 'custom', 'low', { lobes: 7, depth: 0.6 }),
  moonsaw: B('Moonsaw', 2, 'ring', 'custom', 'hub', { left: 1, lobes: 8, depth: 0.7, bevel: 4 }),
};
// what each is made of, to look at. The rim is metal on all of them. solid: metal through and through. shell: a plastic body set in a metal rim. pair: every other plate is plastic
export const madeOf = (id) =>
  BLADES[id].line === 'basic'
    ? 'solid'
    : BLADES[id].line === 'custom' && BLADES[id].s.lobes % 2 === 0 && BLADES[id].s.lobes > 1
      ? 'pair'
      : 'shell';
export const MADE = {
  solid: 'All metal.',
  shell: 'A plastic body in a metal rim.',
  pair: 'Metal and plastic plates in turn, with a metal rim.',
};
export const isCustom = (id) => BLADES[id]?.line === 'custom';
for (const id in BLADES) if (isCustom(id)) CUSTOM.add(id);

// ---- the creature worked into each blade's plates (plates.js, MOTIF): the fighters', and from shrimp on, some who are still to come ----
const CARVED = {};
for (const [m, L] of [
  ['claw', 'talon grinder'],
  ['falcon', 'raptor tempest'],
  ['hornet', 'shiv voltedge hailstorm'],
  ['moth', 'bloodmoon crescent moonsaw'],
  ['dragon', 'skyrend pagoda comet'],
  ['feather', 'vector swallow nightwing razorwind'],
  ['flame', 'scythe ripsaw'],
  ['boar', 'warhead executioner'],
  ['jackal', 'monolith'],
  ['bull', 'twinhorn stag'],
  ['sting', 'chainfang stiletto'],
  ['snake', 'leviathan undertow'],
  ['petal', 'ironbloom lotus thorn'],
  ['crown', 'starfall brokencrown'],
  ['badger', 'scrapjaw faultline'],
  ['glyph', 'shatterglass ziggurat'],
  ['thorn', 'briar'],
  ['fox', 'kaleido halo'],
  ['knight', 'bulwark ironclad rampart'],
  ['beetle', 'hexbolt mammoth'],
  ['gill', 'anvilhead gearwheel'],
  ['shrimp', 'siege millwheel'],
])
  for (const k of L.split(' ')) CARVED[k] = m;

// ---- what each blade is drawn like. Looks only: the simulator keeps the real shape, so none of this changes a battle.
// body: a cross-section from body.js. How high it stands is its build, below.
const L = (cls, body) => ({ cls, body });
export const LOOKS = {
  // tanks: thick, armoured, drawn in toward the tip
  rampart: L('heavy', 'bastion'),
  bulwark: L('heavy', 'hull'),
  anvilhead: L('heavy', 'anvil'),
  gearwheel: L('heavy', 'tread'),
  ironclad: L('heavy', 'dread'),
  twinhorn: L('heavy', 'boulder'),
  mammoth: L('heavy', 'boulder'),
  warhead: L('heavy', 'dread'),
  siege: L('heavy', 'bastion'),
  // quick ones: a knife edge, everything swept back
  halo: L('sleek', 'razor'),
  scythe: L('sleek', 'whip'),
  tempest: L('sleek', 'jet'),
  ripsaw: L('sleek', 'whip'),
  razorwind: L('sleek', 'shuriken'),
  swallow: L('sleek', 'jet'),
  stiletto: L('sleek', 'shuriken'),
  comet: L('sleek', 'delta'),
  vector: L('sleek', 'delta'),
  // rough, all three weights
  scrapjaw: L('heavy', 'wreck'),
  brokencrown: L('heavy', 'crag'),
  grinder: L('heavy', 'mauler'),
  executioner: L('heavy', 'wreck'),
  shiv: L('sleek', 'splinter'),
  chainfang: L('sleek', 'splinter'),
  voltedge: L('sleek', 'volt'),
  hailstorm: L('sleek', 'volt'),
  briar: L('mid', 'spine'),
  stag: L('mid', 'husk'),
  raptor: L('mid', 'husk'),
  faultline: L('mid', 'spine'),
  // plain geometry
  hexbolt: L('heavy', 'tier'),
  millwheel: L('heavy', 'vent'),
  ziggurat: L('heavy', 'tier'),
  monolith: L('heavy', 'vent'),
  starfall: L('sleek', 'saucer'),
  nightwing: L('sleek', 'saucer'),
  moonsaw: L('sleek', 'razor'),
  bloodmoon: L('sleek', 'whip'),
  ironbloom: L('mid', 'rope'),
  leviathan: L('mid', 'shingle'),
  kaleido: L('mid', 'crystal'),
  pagoda: L('mid', 'tier'),
  // the dragon's
  skyrend: L('drake', 'wyrm'),
  // in between
  talon: L('mid', 'claw'),
  lotus: L('mid', 'bell'),
  undertow: L('mid', 'turbine'),
  crescent: L('mid', 'claw'),
  thorn: L('mid', 'gem'),
  shatterglass: L('mid', 'gem'),
};

// How each one stands, seen from the side. h: millimetres of metal on top of half the real thickness. m: how much of that hangs below the jagged edge. step: how much of the slope is
// terraces, 0-1. tall: how thick the plastic is. tilt: how far the tips rise (+) or droop (-), cm. thick: how heavy the jagged blades are.
const BUILDS = {
  disc: { h: 3.4, m: 0.64, step: 0.3, tall: 0.7, tilt: 0, thick: 1, all: 'halo swallow vector stiletto razorwind moonsaw shiv scythe' }, // a thin plate
  dish: {
    h: 5,
    m: 0.68,
    step: 0.3,
    tall: 0.8,
    tilt: 0.3,
    thick: 0.95,
    all: 'tempest comet voltedge hailstorm nightwing starfall ripsaw kaleido',
  }, // tips swept up, like a crown
  skirt: { h: 7, m: 0.42, step: 0.35, tall: 1.6, tilt: -0.26, thick: 1.15, all: 'undertow lotus ironclad crescent bloodmoon leviathan' }, // tips drooping round a high dome
  dome: { h: 8.5, m: 0.4, step: 0.3, tall: 2, tilt: 0.04, thick: 1.2, all: 'thorn ironbloom briar millwheel brokencrown' }, // round shoulders above the edge
  keel: { h: 9, m: 0.76, step: 0.45, tall: 1.1, tilt: 0.1, thick: 1.25, all: 'talon warhead raptor chainfang stag twinhorn executioner' }, // deep below the edge, shallow above
  terrace: {
    h: 10,
    m: 0.46,
    step: 0.72,
    tall: 1.6,
    tilt: 0,
    thick: 1.35,
    all: 'rampart gearwheel ziggurat pagoda hexbolt scrapjaw shatterglass faultline',
  }, // steps, up and down
  tower: { h: 12.5, m: 0.5, step: 0.5, tall: 2.2, tilt: 0.14, thick: 1.6, all: 'siege monolith bulwark grinder anvilhead mammoth skyrend' }, // the tall ones
};
for (const { all, tall, h, ...build } of Object.values(BUILDS))
  all.split(' ').forEach((k, i) => Object.assign(LOOKS[k], { h: +(h * (1 + ((i % 3) - 1) * 0.1)).toFixed(1), tall, build })); // and no two in a row quite the same height

// How much of the blade the plastic covers. On most it runs to the edge of the core; these keep a ring of bare metal outside it as well.
const OPEN = {
  halo: 1,
  gearwheel: 1,
  anvilhead: 1,
  ironclad: 1,
  tempest: 1,
  vector: 1,
  stiletto: 1,
  grinder: 1,
  bulwark: 1,
  hexbolt: 1,
  millwheel: 1,
  moonsaw: 1,
};
for (const k of Object.keys(LOOKS)) {
  if (BLADES[k].line === 'custom') LOOKS[k].h = +(LOOKS[k].h + 1.4).toFixed(1); // one layer more
  LOOKS[k].reach = OPEN[k] ? 0.93 : 0.985;
  LOOKS[k].wings = { n: BLADES[k].s.lobes, weight: BLADES[k].weight, line: BLADES[k].line, made: madeOf(k), motif: CARVED[k] };
}
// The design of that plastic goes with the character, whatever blade it is on (cover.js)
export const COVERS = {
  cinderhorn: 'horn',
  galewing: 'wing',
  palisade: 'shield',
  tidecoil: 'coil',
  stingshade: 'sting',
  duskmoth: 'moth',
  longwei: 'drake',
  riverjaw: 'tide',
  emberskink: 'flame',
  orchid: 'petal',
  kabuto: 'shell',
  hollowking: 'crown',
  vorhelm: 'slab',
  zephyrax: 'drake',
};

// ---- what blades are made of: one metal for every top, so a blade is only ever its shape. The engine knows many more ----
export const METAL = 'zinc';
const T = (rarity, note) => ({ rarity, note });
export const TIPR = Object.fromEntries(Object.entries(TIPS).map(([k, v]) => [k, T(v.rarity || 1)]));
export const CORER = RATCHETS;
export { ASSISTS };

// ---- charms: kept for the whole run ----
export const CHARMS = {
  tape: { name: 'Grip tape', rarity: 1, note: '5% more launch power, so you start with more spin.' },
  threadlock: { name: 'Thread lock', rarity: 1, note: 'Your top takes 30% more force to knock apart.' },
  graphite: { name: 'Dry graphite', rarity: 1, note: '15% less tip friction: less Grip, longer spin.' },
  rimweight: { name: 'Rim weights', rarity: 2, note: '8% more spin energy, so your top spins longer.' },
  bell: { name: 'Overtime bell', rarity: 2, note: 'Every freeze lasts 1 second longer.' },
  fuse: { name: 'Short fuse', rarity: 2, note: 'Start every round with your special half charged.' },
  leech: { name: 'Leech ring', rarity: 2, note: 'Your hits steal spin, like a left-spinning top’s. On one of those, twice as much.' },
  quartz: { name: 'Blood quartz', rarity: 2, note: 'Get 5% spin back after any freeze where your hits take more spin than theirs.' },
  mirror: { name: 'Pocket mirror', rarity: 2, note: 'Twice as long to parry: 0.27 s instead of 0.13 s.' },
};
export const TECHS = {
  flurry: { name: 'Flurry', rarity: 1, note: 'Light attacks do 30% more damage.' },
  sledge: { name: 'Sledge', rarity: 1, note: 'Heavy attacks do 25% more damage.' },
  quickstep: { name: 'Quickstep', rarity: 1, note: 'Dashes go 35% further.' },
  wind: { name: 'Second wind', rarity: 1, note: '+20 Toughness.' },
  channel: { name: 'Channel', rarity: 2, note: 'Your special charges 40% faster.' },
  overdrive: { name: 'Overdrive', rarity: 2, note: 'Skills and specials do 35% more damage.' },
  counter: { name: 'Counterstroke', rarity: 2, note: '60% more damage to a rival left open by a parry, a perfect dodge or a slam.' },
  bulwark: { name: 'Stone stance', rarity: 2, note: 'Your guard takes 40% more to break.' },
  opener: { name: 'Opening blow', rarity: 2, note: 'Your first hit each round does double damage.' },
  finisher: { name: 'Last word', rarity: 3, note: '35% more damage to a rival below 30% spin.' },
};

export const STARTERS = [
  {
    id: 'redline',
    avatar: 'cinderhorn',
    name: 'Redline',
    gimmick: 'coil',
    blade: 'talon',
    core: 'tri',
    tip: 'flat',
    colors: ['#e8402a', '#1b1d22', '#ffc247'],
    trim: ['flames', 3, 3.8],
    line: 'Rides the wall, winds the spring, hits like a door.',
  },
  {
    id: 'tailwind',
    avatar: 'galewing',
    name: 'Tailwind',
    gimmick: 'flip',
    blade: 'ripsaw',
    core: 'quad',
    tip: 'taper',
    colors: ['#12a5b8', '#10242b', '#f6f1e1'],
    trim: ['wings', 4, 4.2],
    line: 'Choose your angle before every launch.',
  },
  {
    id: 'ironrow',
    avatar: 'palisade',
    name: 'Iron Row',
    gimmick: 'barrier',
    blade: 'rampart',
    core: 'quad',
    tip: 'ball',
    colors: ['#2f6fd0', '#e9edf2', '#ffd12e'],
    trim: ['shell', 6, 2.8],
    line: 'Let them come to you.',
  },
  {
    id: 'backwash',
    avatar: 'tidecoil',
    name: 'Backwash',
    gimmick: 'jaw',
    blade: 'undertow',
    core: 'penta',
    tip: 'orb',
    colors: ['#5b2fae', '#17131f', '#57e0c8'],
    trim: ['scales', 4, 3.4],
    line: 'Spins the wrong way on purpose.',
  },
  {
    id: 'nightshift',
    avatar: 'stingshade',
    name: 'Night Shift',
    gimmick: 'twist',
    blade: 'starfall',
    core: 'penta',
    tip: 'ball',
    colors: ['#2a2230', '#b4123c', '#ff8d3a'],
    trim: ['claws', 5, 3.4],
    line: 'Patient until it is hurt.',
  },
  {
    id: 'lamplight',
    avatar: 'duskmoth',
    name: 'Lamplight',
    gimmick: 'canopy',
    blade: 'halo',
    core: 'penta',
    tip: 'needle',
    colors: ['#e9b8c9', '#3b2340', '#fff3d2'],
    trim: ['blossom', 5, 3],
    line: 'Stays up long after everyone else has fallen over.',
  },
  {
    id: 'jadecrown',
    avatar: 'longwei',
    name: 'Jade Crown',
    gimmick: 'coil',
    blade: 'thorn',
    core: 'penta',
    tip: 'flat',
    colors: ['#d81f2a', '#1f6b4a', '#ffcf2e'],
    trim: ['crown', 5, 3.8],
    line: 'Circles high, then comes down like weather.',
  },
  {
    id: 'deepwater',
    avatar: 'riverjaw',
    name: 'Deepwater',
    gimmick: 'canopy',
    blade: 'millwheel',
    core: 'quad',
    tip: 'orb',
    colors: ['#1877c9', '#0d3550', '#6ff2ff'],
    trim: ['scales', 5, 3.2],
    line: 'Sits in the middle and lets the river come to you.',
  },
  {
    id: 'wildfire',
    avatar: 'emberskink',
    name: 'Wildfire',
    gimmick: 'twist',
    blade: 'razorwind',
    core: 'tri',
    tip: 'flat',
    colors: ['#ff5a1f', '#231418', '#ffd23a'],
    trim: ['flames', 4, 3.8],
    line: 'Fast, hot and not built to last.',
  },
  {
    id: 'blossom',
    avatar: 'orchid',
    name: 'Petal Edge',
    gimmick: 'flip',
    blade: 'lotus',
    core: 'penta',
    tip: 'taper',
    colors: ['#ff77b0', '#fff0f6', '#8be04a'],
    trim: ['blossom', 5, 3.4],
    line: 'Six petals, all of them sharp.',
  },
  {
    id: 'hornbreaker',
    avatar: 'kabuto',
    name: 'Horn Breaker',
    gimmick: 'mail',
    blade: 'ziggurat',
    core: 'quad',
    tip: 'ball',
    colors: ['#3b4bd8', '#171a2c', '#ffb02e'],
    trim: ['claws', 3, 4],
    line: 'Heavy, stubborn, and it always gets under you.',
  },
];

// the blade each fighter was made for
export const OWN = {
  cinderhorn: 'twinhorn',
  galewing: 'tempest',
  stingshade: 'chainfang',
  emberskink: 'scythe',
  palisade: 'ironclad',
  kabuto: 'mammoth',
  tidecoil: 'leviathan',
  riverjaw: 'gearwheel',
  duskmoth: 'moonsaw',
  longwei: 'comet',
  orchid: 'thorn',
};

export const ACTS = [
  {
    name: 'The Back Lot',
    pal: { floor: '#5a5096', body: '#0d0a1c', line: '#3ff5ff', glass: '#e8f1ff', rail: '#ff3fb4', mat: '#2a1670', sky: '#180b40' },
    arenas: ['basin', 'ring', 'court'],
    boss: 'basin',
    ai: 0.16,
    rpm: 0.93,
  },
  {
    name: 'Rail Yard',
    pal: { floor: '#4a2c58', body: '#12091a', line: '#ff3fb4', glass: '#ffe8f4', rail: '#ffc857', mat: '#5a1450', sky: '#2c0a38' },
    arenas: ['overdrive', 'velodrome', 'delta', 'classic'],
    boss: 'overdrive',
    ai: 0.42,
    rpm: 0.97,
  },
  {
    name: 'The Crown',
    pal: { floor: '#1f5a68', body: '#08181c', line: '#ffc857', glass: '#e8fdff', rail: '#3ff5ff', mat: '#3a1268', sky: '#10124a' },
    arenas: ['hex', 'crater', 'turntable', 'court'],
    boss: 'hex',
    ai: 0.66,
    rpm: 1.0,
  },
];
// Waits on one node of a map until you beat it once, unless it is the boss there. It grows with the act it finds you in.
export const LEGEND = {
  rival: 'Zephyrax',
  title: 'lord of the high sky',
  name: 'Stormcrown',
  avatar: 'zephyrax',
  blade: 'skyrend',
  colors: ['#0a7450', '#0b2430', '#ffc93c'],
  trim: ['flames', 3, 3.2, 'glossy'],
  acts: [
    { core: 'penta', tip: 'ball', gm: ['mail'], techs: [] },
    { core: 'penta', tip: 'orb', gm: ['mail', 'coil'], techs: ['overdrive'] },
    { core: 'nona', tip: 'bearing', gm: ['mail', 'coil', 'canopy'], techs: ['overdrive', 'channel'] },
  ],
};
// One of these waits at the end of each act, drawn at random, never the same one twice in a run. `acts` is what it brings to the first, second and third.
export const BOSSES = [
  {
    id: 'marrow',
    twist: 'graves',
    rival: 'Marrow',
    title: 'keeper of the lot',
    name: 'Gravedigger',
    avatar: 'cinderhorn',
    blade: 'twinhorn',
    colors: ['#3c4a3a', '#e8dfc8', '#ff5a1f'],
    trim: ['crown', 2, 4.5],
    acts: [
      { core: 'quad', tip: 'flat', gm: ['mail'], techs: [] },
      { core: 'penta', tip: 'flat', gm: ['mail', 'twist'], techs: ['overdrive'] },
      { core: 'nona', tip: 'dash', gm: ['mail', 'twist', 'split'], techs: ['overdrive', 'sledge'] },
    ],
  },
  {
    id: 'vesper',
    twist: 'express',
    rival: 'Vesper Kline',
    title: 'never loses a rail',
    name: 'Night Express',
    avatar: 'stingshade',
    blade: 'tempest',
    colors: ['#f2b92f', '#191a1f', '#ffffff'],
    trim: ['wings', 3, 4.6],
    acts: [
      { core: 'quad', tip: 'flat', gm: ['coil'], techs: [] },
      { core: 'penta', tip: 'dash', gm: ['coil', 'split'], techs: ['overdrive'] },
      { core: 'nona', tip: 'dash', gm: ['coil', 'split', 'twist'], techs: ['overdrive', 'flurry'] },
    ],
  },
  {
    id: 'hollow',
    rival: 'The Hollow King',
    title: 'undefeated',
    name: 'Last Orbit',
    avatar: 'hollowking',
    blade: 'crescent',
    colors: ['#141019', '#d8b24a', '#c81e5a'],
    trim: ['crown', 4, 5.5],
    acts: [
      { core: 'quad', tip: 'ball', gm: ['mail'], techs: [] },
      { core: 'penta', tip: 'orb', gm: ['barrier', 'mail'], techs: ['overdrive'] },
      { core: 'nona', tip: 'orb', gm: ['barrier', 'mail', 'split'], techs: ['overdrive'] },
    ],
  },
  {
    id: 'vorhelm',
    rival: 'Lord Vorhelm',
    title: 'the old iron',
    name: 'Total Eclipse',
    avatar: 'vorhelm',
    blade: 'executioner',
    colors: ['#22242c', '#3a3e4b', '#ff1f2e'],
    trim: ['wings', 3, 4.8, 'glossy'],
    acts: [
      { core: 'quad', tip: 'ball', gm: ['jaw'], techs: [] },
      { core: 'penta', tip: 'orb', gm: ['jaw', 'barrier'], techs: ['overdrive'] },
      { core: 'nona', tip: 'orb', gm: ['jaw', 'barrier', 'coil'], techs: ['overdrive', 'channel'] },
    ],
  },
  { id: 'zephyrax', ...LEGEND },
];
export const RIVALS =
  'Bo Tanner,Ines Vale,Dex,Old Pim,Juno Marsh,Kit Abara,Sable,Rook Ellery,Tamsin,Milo Dray,Wren Castell,Hob,Zuri Falk,Pike,Odette Lunt,Cass,Nils Harrow,Fig,Greta Moss,Tuck'.split(
    ',',
  );
// Mini bosses. Two different ones wait side by side in the middle of each map; each has one trick and leaves something behind.
export const MINIS = {
  magnet: {
    rival: 'Dr. Lodestar',
    title: 'the Magnet Man',
    name: 'True North',
    avatar: 'palisade',
    blade: 'bulwark',
    core: 'quad',
    tip: 'ball',
    gm: [],
    colors: ['#c81e3a', '#dfe6ee', '#2a58d8'],
    trim: ['gear', 4, 3.6],
    hp: 0.85,
    pow: 0.92,
    drop: { k: 'item', id: 'magnet' },
    trick: 'His top drags yours in. Every second is contact.',
  },
  glass: {
    rival: 'Sister Vitrine',
    title: 'the Glass Duelist',
    name: 'Last Pane',
    avatar: 'orchid',
    blade: 'razorwind',
    core: 'penta',
    tip: 'flat',
    gm: [],
    colors: ['#bfefff', '#ffffff', '#5ac8fa'],
    trim: ['blossom', 5, 3.4, 'glossy'],
    hp: 0.78,
    pow: 1.55,
    drop: { k: 'move', id: 'cleave' },
    trick: 'Hits half again as hard, but cannot take much back.',
  },
  mimic: {
    rival: 'Echo',
    title: 'the Mimic',
    name: 'Second You',
    gm: [],
    hp: 1.05,
    pow: 1,
    drop: { k: 'move', id: 'blink' },
    trick: 'Wears your parts and fights with your moves.',
  },
  sleeper: {
    rival: 'Old Marrow Jr',
    title: 'the Sleeper',
    name: 'Do Not Wake',
    avatar: 'riverjaw',
    blade: 'siege',
    core: 'penta',
    tip: 'ball',
    gm: [],
    colors: ['#31405c', '#a9b6d0', '#ffd23c'],
    trim: ['shell', 4, 4],
    hp: 0.82,
    pow: 0.85,
    drop: { k: 'item', id: 'anchor' },
    trick: 'Sits still until the first clash. Then it wakes up.',
  },
};
// Encounters. Everyone in them does one thing. Kaito, Odile, Brandt and Doctor Sable have places of their own on the map (stalls.js)
export const EVENTS = [
  {
    id: 'capsule',
    title: 'A capsule machine, still plugged in',
    text: 'Rings and charms, a turn at a time. Each turn costs more than the last. Someone has taped a note over the slot: “NO REFUNDS”.',
    opts: [
      { t: 'Turn the handle', note: 'One ring or charm, whatever comes out.', cost: 'turn', go: 'turn' },
      {
        t: 'Shake it',
        note: 'Half the time something falls out. Half the time it bites, and that is the end of it.',
        go: 'shake',
        need: 'shake',
      },
      { t: 'Walk on', go: 'none' },
    ],
  },
  {
    id: 'bet',
    title: 'Juno has a notebook',
    text: 'She carries people down the line, and she takes bets on what happens to them after.',
    opts: [
      { t: 'Back yourself', note: 'Stake 20 on how your next battle goes.', cost: 20, go: 'bets' },
      { t: 'Ask who needs a ride', note: 'One of two avatars joins you.', cost: 45, go: 'ride' },
      { t: 'Take the fight she has', note: 'A tougher rival, right now. Double scrap and a better reward.', go: 'elite' },
      { t: 'Keep walking', go: 'none' },
    ],
  },
  {
    id: 'paint',
    title: 'A garage with the lights on',
    text: 'Chrome on every hook, eleven coats on the car, and a man with an airbrush who has already seen what is wrong with your top. It changes nothing but how it looks.',
    opts: [],
  },
  {
    id: 'heap',
    title: 'The scrap heap',
    text: 'Half a car, a church bell and something that sets off your compass. The deeper you dig, the better it gets, and the less of it is holding up the rest.',
    opts: [
      { t: 'Dig', go: 'dig' },
      { t: 'Take what you have and go', go: 'none' },
    ],
  },
  {
    id: 'kid',
    title: 'A kid with a top made of bottle caps',
    text: 'She wants to build a real one and swears she will pay you back. She has already made you a ring.',
    opts: [
      { t: 'Give her 25 scrap', note: 'You get her ring now, and a prize part two wins from now.', cost: 25, go: 'kid' },
      { t: 'Give her a spare from your bag', note: 'Same promise.', go: 'kidbag', need: 'bag' },
      { t: 'Wish her luck', go: 'none' },
    ],
  },
  {
    id: 'wager',
    title: 'The wager ring',
    text: 'Both tops go on the table before anyone launches.',
    opts: [
      {
        t: 'Stake a spare',
        note: 'A tough rival. Win a prize part, or lose a spare from your bag (30 scrap if the bag is empty).',
        go: 'wager',
        need: 'stake',
      },
      { t: 'Just watch', note: 'Gain 10 scrap on side bets.', go: 'scrap10' },
    ],
  },
  {
    id: 'broken',
    title: 'The old line',
    text: 'Hale still has the keys to the train. It goes one stop, and it goes to any of them.',
    opts: [
      { t: 'Ride one stop', note: 'Your next stop can be anywhere in the next row.', cost: 10, go: 'train' },
      { t: 'Sleep through a stop', note: 'Ride straight past the next battle. No fight, no reward.', cost: 30, go: 'sleep', need: 'sleep' },
      { t: 'Play in the wrecked stadium', note: 'A strange arena. Double scrap and a better reward.', go: 'broken' },
      { t: 'Strip the wiring', note: 'Gain 20 scrap.', go: 'scrap20' },
    ],
  },
  {
    id: 'forge',
    title: 'A forge behind the tyre shop',
    text: 'Mira works in metal and nothing else. She says anything can be better if something else goes in the fire.',
    opts: [
      { t: 'Burn two spares', note: 'Choose one of three prize parts.', go: 'fuse', need: 'two' },
      { t: 'Recast your blade', note: 'Every dent on the top in your hand is gone.', cost: 20, go: 'temper', need: 'temper' },
      {
        t: 'Harden the edge',
        note: 'The top in your hand does 6% more damage for the whole run. Twice at most.',
        cost: 45,
        go: 'edge',
        need: 'edge',
      },
      { t: 'Leave her to it', go: 'none' },
    ],
  },
];
export const RAR = ['', 'Common', 'Rare', 'Prize'];
export { CORES, TIPS, METALS };
