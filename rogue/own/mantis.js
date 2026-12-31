// How Orchid carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A duellist with two scythes for forearms, very tall on two thin legs: upright and light, she gives ground rather than soaking a blow, and guards with the
// blades folded up in front of her the way a mantis holds them. (Every height here is stood 1.05 higher by the rig.)
export default {
  guard: P(-0.05, 0.1, -0.3, 6.6, [1.7, -1.1, 8.7], [1.9, 1.1, 7.9], 0.1),
  hurt: P(-0.3, -0.25, -0.9, 6.6, [1.0, -3.4, 7.0], [0.4, 3.2, 8.2], -0.4),
  stun: P(0.22, 0.1, 0.2, 6.2, [2.0, -2.6, 3.6], [2.2, 2.4, 3.8], 0.5),
  dashF: P(0.5, 0.1, 1.4, 5.9, [0.4, -3.0, 5.4], [0.8, 2.8, 6.0], -0.35),
  dashB: P(-0.25, 0.2, -1.4, 6.5, [2.4, -1.6, 7.4], [2.6, 1.4, 8.4], 0.15),
  ko: P(1.0, 0.45, 0.5, 4.0, [3.4, -3.8, 3.0], [3.3, 3.6, 2.6], 0.9),
  fall: { turn: 0, lift: 0, high: 2.4, time: 0.45, bounce: 0.4, flung: P(-0.3, -0.2, -0.8, 6.8, [2.4, -3.6, 8.4], [2.6, 3.2, 9.0], -0.5) },
};
