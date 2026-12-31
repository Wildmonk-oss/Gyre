// Every fighter moves as the creature it is. rogue/own/<look>.js holds what one of them does differently from the common poses in avatar.js:
//   hurt, stun, guard, ko, dashF, dashB, walkF, walkB    a pose each (P below), used in place of the common one
//   fall: { lift, flung, time, high, bounce, turn }     a knockout that throws it: it leaves the ground holding the pose `flung`, turns over backwards
//                                                        (turn quarter-turns, 1 if not given: flat on its back, as it stood) and lands `lift` higher than
//                                                        it stood, so that its back is what rests on the floor. time in the air (0.52 s), how high (3.4)
//                                                        and the bounce on landing (0.7) may be given; over is how far the legs go with the turn (0.34: they stay as they stood; more and they fold up over it)
//   attacks: { l1, l2, l3, h }                           its blows, each [wind-up pose, strike pose, { what the body does }] as in anim.js, in place of
//                                                        the ones there
//   fall.wrist: [right, left]                            a turn [x, y, z] of that wrist once it has landed (or null), so that what it holds lies down
//   hang: { guard: { name: turn }, hurt: {...}, ... }     in that state, a hanging part (by its name in the rig) held turned: a number about z, or [x, y, z]
//   fall.tuck: 0..1                                      lying knocked out, how far the feet draw in toward the hips (a beetle on its back)
//   fall.hang: { name: turn }                            a hanging part (by its name in the rig) turned about y by that much once it lies down
//   special: { slam, raise, ... }                        a pose of its special move, by the common pose's name, in place of that one
// The other attacks are in anim.js, and what a fighter looks like in tools/blender/fighters.
export { P } from './own/pose.js';
import bull from './own/bull.js';
import raptor from './own/raptor.js';
import knight from './own/knight.js';
import serpent from './own/serpent.js';
import scorpion from './own/scorpion.js';
import wyrm from './own/wyrm.js';
import moth from './own/moth.js';
import dragon from './own/dragon.js';
import hellbender from './own/hellbender.js';
import salamander from './own/salamander.js';
import mantis from './own/mantis.js';
import beetle from './own/beetle.js';
import warlord from './own/warlord.js';
import king from './own/king.js';
export const OWN = { bull, raptor, knight, serpent, scorpion, wyrm, moth, dragon, hellbender, salamander, mantis, beetle, warlord, king };
// which look each avatar wears
export const LOOK = {
  cinderhorn: 'bull',
  galewing: 'raptor',
  palisade: 'knight',
  tidecoil: 'serpent',
  stingshade: 'scorpion',
  zephyrax: 'wyrm',
  duskmoth: 'moth',
  longwei: 'dragon',
  riverjaw: 'hellbender',
  emberskink: 'salamander',
  orchid: 'mantis',
  kabuto: 'beetle',
  vorhelm: 'warlord',
  hollowking: 'king',
};
