// Abilities you fire by hand while the tops spin. Each works on the real top in the physics.
// uses: charges per battle. Every tip makes one of them better (syn), so tip choice is part of the build.
const A = (name, rarity, uses, note, syn) => ({ name, rarity, uses, note, syn });
export const ABILITIES = {
  jump: A('Spring jump', 1, 2, 'Hop at your rival and slam down on them.', { rubber: 'the slam hits much harder' }),
  tilt: A('Rim tilt', 1, 2, 'Lean in and charge. Your next hit in a second lands heavy.', { flat: 'charges half again as fast', dash: 'gives the charge back once' }),
  slime: A('Slime drop', 1, 2, 'Leave a puddle that drags the rival and drinks its spin.', { orb: 'a bigger puddle that lasts longer' }),
  anchor: A('Anchor', 1, 2, 'Plant yourself. Shrug off knocks and stop wobbling.', { ball: 'you win back some spin' }),
  antigrav: A('Anti-gravity', 2, 1, 'Float for three seconds, upright and losing nothing.', { needle: 'float longer and come down spinning faster' }),
  magnet: A('Magnet pulse', 2, 2, 'Drag the two tops together.', { taper: 'the rival also loses spin while held' }),
  boost: A('Nitro winder', 3, 1, 'Wind 12% more spin back into your top.', { bearing: 'winds 20% instead' }),
};
export const synergy = (id, tip) => ABILITIES[id]?.syn[tip] || null;
