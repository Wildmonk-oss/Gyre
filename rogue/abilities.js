// Abilities you fire by hand while the tops spin. Each works on the real top in the physics.
// uses: charges per battle. Every tip makes one of them better (syn), so tip choice is part of the build.
import { kin } from './xparts.js';
const A = (name, rarity, uses, note, syn) => ({ name, rarity, uses, note, syn });
export const ABILITIES = {
  jump: A('Spring jump', 1, 2, 'Jump at the rival. Landing on them takes about 12% spin and stuns.', { rubber: 'takes about 19% spin and shoves almost twice as hard' }),
  tilt: A('Rim tilt', 1, 2, 'Charge the rival. A hit within 1.2 seconds takes about 13% spin and stuns.', { flat: 'charges 46% faster', dash: 'one extra use' }),
  slime: A('Slime drop', 1, 2, 'Leaves a puddle for 6 seconds. The rival slows down in it and loses 5% spin a second.', { orb: 'a 40% wider puddle that lasts 9 seconds' }),
  anchor: A('Anchor', 1, 2, 'For 2.5 seconds you stop wobbling and get launched 70% less.', { ball: 'also gives back 7% spin' }),
  antigrav: A('Anti-gravity', 2, 1, 'Float upright for 3 seconds without losing spin.', { needle: 'lasts 4 seconds and gives 6% more spin' }),
  magnet: A('Magnet pulse', 2, 2, 'Pulls the two tops together for 1.8 seconds.', { taper: 'also takes about 6% of their spin' }),
  boost: A('Nitro winder', 3, 1, 'Gives you back 12% spin.', { bearing: 'gives back 20% instead' }),
};
export const synergy = (id, tip) => ABILITIES[id]?.syn[kin(tip)] || null;
