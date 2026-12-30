// Fighting moves. Every run starts with the basic string and smash; the rest are found, bought or won, then slotted in.
// Frames at 60 a second: s startup, a active, r recovery. `pose` borrows an existing animation and stretches it to fit.
import { KITS } from './kits.js';
const L = (s, a, r, reach, dmg, x = {}) => ({ s, a, r, reach, dmg, hs: 17, bs: 11, kb: 0.13, gd: 9, m: 9, ...x });
const H = (s, a, r, reach, dmg, x = {}) => ({
  s,
  a,
  r,
  reach,
  dmg,
  hs: 32,
  bs: 19,
  kb: 0.62,
  gd: 42,
  m: 18,
  big: 2,
  step: 0.16,
  pose: 'h',
  ...x,
});
export const MOVE_LIST = {
  jab: {
    slot: 'light',
    name: 'One-two-three',
    rarity: 0,
    f: [
      L(5, 3, 8, 7.8, 5, { pose: 'l1' }),
      L(5, 3, 9, 8, 5, { pose: 'l2' }),
      L(8, 4, 17, 8.6, 8, { pose: 'l3', hs: 26, bs: 14, kb: 0.5, gd: 14, m: 13, big: 1 }),
    ],
  },
  rapid: {
    slot: 'light',
    name: 'Buzzsaw string',
    rarity: 2,
    f: [
      L(4, 2, 6, 7.4, 3, { pose: 'l1', m: 8 }),
      L(4, 2, 6, 7.5, 3, { pose: 'l2', m: 8 }),
      L(4, 2, 6, 7.6, 3, { pose: 'l1', m: 8 }),
      L(4, 2, 6, 7.7, 3, { pose: 'l2', m: 8 }),
      L(7, 4, 17, 8.4, 7, { pose: 'l3', hs: 26, kb: 0.5, big: 1, m: 12 }),
    ],
  },
  spear: {
    slot: 'light',
    name: 'Long spokes',
    rarity: 1,
    f: [L(8, 3, 11, 10, 7, { pose: 'l1', bs: 13, m: 11 }), L(10, 4, 18, 10.4, 10, { pose: 'l3', hs: 28, kb: 0.55, gd: 16, big: 1, m: 14 })],
  },
  drum: {
    slot: 'light',
    name: 'War drum',
    rarity: 3,
    f: [
      L(7, 3, 9, 7.9, 6.5, { pose: 'l1', gd: 17 }),
      L(7, 3, 10, 8.1, 6.5, { pose: 'l2', gd: 17 }),
      L(10, 4, 19, 8.8, 12, { pose: 'l3', hs: 30, kb: 0.7, gd: 30, big: 1, m: 14 }),
    ],
  },
  smash: { slot: 'heavy', name: 'Smash', rarity: 0, f: H(19, 4, 20, 9.4, 14) },
  flick: { slot: 'heavy', name: 'Flick', rarity: 1, f: H(13, 4, 18, 8.8, 10, { gd: 30, kb: 0.45 }) },
  lunge: { slot: 'heavy', name: 'Rail lunge', rarity: 1, f: H(21, 7, 22, 9, 13, { step: 0.36 }) },
  breaker: { slot: 'heavy', name: 'Guard breaker', rarity: 2, f: H(24, 4, 22, 9.2, 12, { gd: 92 }) },
  upper: { slot: 'heavy', name: 'Updraft', rarity: 2, f: H(16, 4, 24, 8.4, 12, { hs: 48, kb: 0.3 }) },
  cleave: { slot: 'heavy', name: 'Guillotine', rarity: 3, f: H(27, 5, 30, 10.8, 23, { kb: 0.95, hs: 38 }) },
  // skills sit on their own button and need time to come back (cd, in frames)
  bolt: {
    slot: 'skill',
    name: 'Spin bolt',
    rarity: 1,
    note: 'Fires a shot across the ring.',
    cd: 150,
    f: { s: 14, a: 2, r: 18, dmg: 8, pose: 'h' },
  },
  shock: {
    slot: 'skill',
    name: 'Ground pulse',
    rarity: 1,
    note: 'Hits anyone close, on both sides of you.',
    cd: 200,
    f: { s: 17, a: 4, r: 22, dmg: 11, reach: 10.5, pose: 'h' },
  },
  rush: {
    slot: 'skill',
    name: 'Slipstream',
    rarity: 2,
    note: 'Dashes in and strikes. Nothing can hit you during the dash.',
    cd: 220,
    f: { s: 8, a: 14, r: 18, dmg: 10, reach: 7.6, pose: 'l3' },
  },
  blink: {
    slot: 'skill',
    name: 'Backspin',
    rarity: 3,
    note: 'Puts you behind the rival, then strikes.',
    cd: 260,
    f: { s: 16, a: 4, r: 18, dmg: 12, reach: 8, pose: 'l3' },
  },
  // ground and grip: these are for where the two of you stand, more than for the damage
  slab: {
    slot: 'skill',
    name: 'Raise wall',
    rarity: 1,
    note: 'A slab of stone comes up behind the rival and stays for 3 seconds. Nobody gets past it, and knocking them into it stuns.',
    cd: 260,
    f: { s: 12, a: 2, r: 12, dmg: 0, pose: 'h' },
  },
  hook: {
    slot: 'skill',
    name: 'Chain hook',
    rarity: 1,
    note: 'Long reach. Drags the rival right up to you, open for a moment. A guard stops it.',
    cd: 230,
    f: { s: 13, a: 16, r: 10, dmg: 5, reach: 25, pose: 'l3' },
  },
  line: {
    slot: 'skill',
    name: 'Line up',
    rarity: 1,
    note: 'Slips you round to the far side of the rival, so that your hit sends them at the nearest exit.',
    cd: 210,
    f: { s: 12, a: 4, r: 12, dmg: 9, reach: 8.4, pose: 'l3' },
  },
  pound: {
    slot: 'skill',
    name: 'Ground pound',
    rarity: 2,
    note: 'Leap at the rival and come down hard. Hits everything in a wide ring, and half gets through a guard.',
    cd: 260,
    f: { s: 24, a: 3, r: 22, dmg: 13, reach: 12.5, pose: 'h' },
  },
  swap: {
    slot: 'skill',
    name: 'Trade places',
    rarity: 2,
    note: 'You and the rival change places in a blink. They are left facing the wrong way.',
    cd: 240,
    f: { s: 8, a: 2, r: 6, dmg: 0, pose: 'l2' },
  },
  mend: {
    slot: 'skill',
    name: 'Recentre',
    rarity: 2,
    note: 'Gives you 9% spin. You can be hit while you do it.',
    cd: 420,
    f: { s: 40, a: 2, r: 8, dmg: 0, pose: 'h' },
  },
  // another avatar's special, worn in place of your own
  sp_cinderhorn: { slot: 'special', name: 'Stampede', rarity: 3, sp: 'cinderhorn' },
  sp_galewing: { slot: 'special', name: 'Feather volley', rarity: 3, sp: 'galewing' },
  sp_palisade: { slot: 'special', name: 'Gatefall', rarity: 3, sp: 'palisade' },
  sp_tidecoil: { slot: 'special', name: 'Riptide', rarity: 3, sp: 'tidecoil' },
  sp_stingshade: { slot: 'special', name: 'Tail lance', rarity: 3, sp: 'stingshade' },
  sp_duskmoth: { slot: 'special', name: 'Eclipse dust', rarity: 3, sp: 'duskmoth' },
  sp_longwei: { slot: 'special', name: 'Dragon pearls', rarity: 3, sp: 'longwei' },
  sp_riverjaw: { slot: 'special', name: 'Undertow wave', rarity: 3, sp: 'riverjaw' },
  sp_emberskink: { slot: 'special', name: 'Flame breath', rarity: 3, sp: 'emberskink' },
  sp_orchid: { slot: 'special', name: 'Petal storm', rarity: 3, sp: 'orchid' },
  sp_kabuto: { slot: 'special', name: 'Horn toss', rarity: 3, sp: 'kabuto' },
};
export const SLOTS = [
  ['light', 'Light (J)'],
  ['heavy', 'Heavy (K)'],
  ['skill', 'Skill (U)'],
  ['special', 'Special (I)'],
];
export const DEFAULT_MOVES = { light: 'jab', heavy: 'smash', skill: null, special: null };
// the frame table a fighter actually uses
// Every avatar has its own basic string and heavy (kits.js). 'jab' and 'smash' stand for those.
export const moveName = (id, av) =>
  id === 'jab' && KITS[av] ? KITS[av].light[0] : id === 'smash' && KITS[av] ? KITS[av].heavy[0] : MOVE_LIST[id].name;
export function moveTable(m = DEFAULT_MOVES, av) {
  const K = KITS[av],
    own = (s, d) => K && (m[s] || d) === d;
  // everyone can grab. gb is the reach, hold the lift, toss the throw; the hands borrow poses they already know
  const t = {
      gb: { s: 7, a: 5, r: 21, reach: 9, dmg: 13, pose: 'l3' },
      hold: { s: 70, a: 1, r: 1, pose: 'h' },
      toss: { s: 2, a: 5, r: 15, pose: 'h' },
    },
    l = own('light', 'jab') ? K.light[1] : MOVE_LIST[m.light || 'jab'].f;
  l.forEach((q, i) => (t['l' + (i + 1)] = { ...q, next: i < l.length - 1 ? 'l' + (i + 2) : undefined }));
  t.h = own('heavy', 'smash') ? K.heavy[1] : MOVE_LIST[m.heavy || 'smash'].f;
  if (m.skill) t.sk = { ...MOVE_LIST[m.skill].f, id: m.skill, cd: MOVE_LIST[m.skill].cd };
  return t;
}
