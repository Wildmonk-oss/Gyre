// Abilities you fire by hand while the tops spin. Each works on the real top in the physics.
// cd: seconds of spinning before it can be fired again; the clock stops while time does. Every tip makes one of them better (syn), so tip choice is part of the build.
import { kin } from './xparts.js';
const A = (name, rarity, cd, note, syn) => ({ name, rarity, cd, note, syn });
export const ABILITIES = {
  jump: A('Spring jump', 1, 5, 'Jump at the rival. Landing on them takes about 12% spin and stuns.', {
    rubber: 'takes about 19% spin and shoves almost twice as hard',
  }),
  tilt: A('Rim tilt', 1, 4.5, 'Charge the rival. A hit within 1.2 seconds takes about 13% spin and stuns.', {
    flat: 'charges 46% faster',
    dash: 'ready again 40% sooner',
  }),
  slime: A('Slime drop', 1, 7, 'Leaves a puddle for 6 seconds. The rival slows down in it and loses 5% spin a second.', {
    orb: 'a 40% wider puddle that lasts 9 seconds',
  }),
  anchor: A('Anchor', 1, 7, 'For 2.5 seconds you stop wobbling and get launched 70% less.', { ball: 'also gives back 7% spin' }),
  antigrav: A('Anti-gravity', 2, 8, 'Float upright for 3 seconds without losing spin.', {
    needle: 'lasts 4 seconds and gives 6% more spin',
  }),
  magnet: A('Magnet pulse', 2, 6, 'Pulls the two tops together for 1.8 seconds.', { taper: 'also takes about 6% of their spin' }),
  ghost: A('Phase out', 2, 9, 'For 1.6 seconds the other top passes straight through you. Walls and exits still count.', {
    dash: 'lasts 2.4 seconds',
    rubber: 'lasts 2.4 seconds',
  }),
  boost: A('Nitro winder', 3, 10, 'Gives you back 12% spin.', { bearing: 'gives back 20% instead' }),
};
export const synergy = (id, tip) => ABILITIES[id]?.syn[kin(tip)] || null;
export const coolOf = (id, tip) => ABILITIES[id].cd * (id === 'tilt' && kin(tip) === 'dash' ? 0.6 : 1);
