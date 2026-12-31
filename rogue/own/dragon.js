// How Longwei carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A long dragon standing up out of its own loops in a silk coat, the pearl always in its left hand. It is upright and unhurried: the right sleeve does the
// guarding, the pearl is kept close whenever it is in danger and is never let go of, and the long neck is what shows a blow.
export default {
  // the right forearm and its sleeve come across in front, the pearl is drawn in to the chest behind it
  guard: P(-0.08, 0.35, -0.4, 6.1, [2.7, -0.5, 7.3], [1.5, 1.6, 5.9], 0.14),
  // head and neck whipped back, the pearl clutched in, the free claw flung wide
  hurt: P(-0.45, -0.3, -1.1, 6.0, [0.2, -3.5, 6.4], [1.4, 1.5, 6.2], -0.45),
  // sagging over the pearl, which has sunk to its lap, the head lolling
  stun: P(0.3, 0.1, 0.1, 5.4, [1.7, -2.6, 3.4], [2.4, 1.8, 4.3], 0.5),
  // the whole length surges forward behind the right claw, the pearl held back out of reach
  dashF: P(0.55, 0.2, 1.6, 5.5, [4.4, -1.7, 5.8], [0.6, 2.5, 5.3], -0.4),
  // drawn back upright, the pearl lifted between it and the other
  dashB: P(-0.3, 0.25, -1.5, 6.0, [0.9, -2.8, 4.4], [2.8, 1.7, 7.3], 0.2),
  // it glides on its loops and stays as it stood, leaning a little the way it goes
  walkF: P(0.12, 0.2, 0.5, 6.1, [0.8, -2.8, 3.9], [3.7, 2.0, 6.7], -0.05),
  walkB: P(-0.1, 0.24, -0.4, 6.2, [0.4, -2.8, 3.8], [3.2, 2.1, 6.9], 0.06),
  // knocked out: thrown up and back with both arms loose, then it goes over backwards and to one side across its own loops: both arms drop, the left hand falls open
  // on the floor and the pearl rolls out of it (the hand is sent below the floor, which it cannot reach, so the pearl that rides over it comes to rest on the ground), and the head lies over on its cheek
  fall: { turn: 0, lift: 0, high: 0.6, bounce: 0.2, time: 0.42, flung: P(-0.5, -0.2, -1.2, 6.4, [0.0, -3.6, 7.0], [1.2, 2.6, 7.6], -0.5) },
  ko: P(-1.1, 1.25, -2.0, 4.3, [-5.5, -5.0, 2.8], [-2.6, 5.5, -1.2], -0.6),
};
