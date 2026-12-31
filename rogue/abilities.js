// Abilities you fire by hand while the tops spin. Each works on the real top in the physics.
// cd: seconds of spinning before it can be fired again; the clock stops while time does. Every tip makes one of them better (syn), so tip choice is part of the build.
import { kin } from './xparts.js';
const A = (name, rarity, cd, note, syn) => ({ name, rarity, cd, note, syn });
export const ABILITIES = {
  jump: A('Spring jump', 1, 5, 'Jump at the rival. Landing on them takes about 7% spin and stuns. Hits cost you nothing on the way.', {
    rubber: 'takes about 14% spin and shoves almost twice as hard',
  }),
  tilt: A('Rim tilt', 1, 4.5, 'Charge the rival. A hit within 1.2 seconds takes about 9% spin, stuns, and costs you nothing.', {
    flat: 'charges 46% faster',
    dash: 'ready again 40% sooner',
  }),
  slime: A(
    'Slime drop',
    1,
    7,
    'Throws a puddle under the rival for 6 seconds. It slows them and takes 8% spin a second while they are in it.',
    {
      orb: 'a 40% wider puddle that lasts 9 seconds',
    },
  ),
  anchor: A('Anchor', 1, 7, 'Dig in for 2.5 seconds: launched 70% less, and the first to run into you bounces off and loses 7% spin.', {
    ball: 'also gives back 7% spin',
  }),
  antigrav: A('Anti-gravity', 2, 8, 'Float upright for 3 seconds without losing spin.', {
    needle: 'lasts 4 seconds and gives 6% more spin',
  }),
  magnet: A('Magnet pulse', 2, 6, 'Drags the rival into you for 1.8 seconds. The hit takes 9% of their spin and none of yours.', {
    taper: 'also takes about 6% of their spin',
  }),
  ghost: A(
    'Phase out',
    2,
    9,
    'For 1.6 seconds they pass straight through you. Your first hit after that takes 10% spin. Walls and exits still count.',
    {
      dash: 'lasts 2.4 seconds',
      rubber: 'lasts 2.4 seconds',
    },
  ),
  boost: A('Nitro winder', 3, 10, 'Gives you back 12% spin.', { bearing: 'gives back 20% instead' }),
};
export const synergy = (id, tip) => ABILITIES[id]?.syn[kin(tip)] || null;
// what firing one costs, as a share of a full spin. It is gone whether or not the ability lands. The winder is the one that gives spin instead
export const PRICE = { jump: 0.06, tilt: 0.06, slime: 0.08, anchor: 0.06, antigrav: 0.08, magnet: 0.08, ghost: 0.08, boost: 0 };
// too slow to pay for it and still stand
export const broke = (id, k) => !!PRICE[id] && k < PRICE[id] + 0.04;
export const coolOf = (id, tip) => ABILITIES[id].cd * (id === 'tilt' && kin(tip) === 'dash' ? 0.6 : 1);
