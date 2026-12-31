// How Kabuto carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A rhinoceros beetle in a samurai's armour: squat, heavy, a dome of shell on his back and the horn out in front. He fights like a wrestler who knows his
// armour: braces behind the dome and the horn, gives little ground, leads with the shoulder plate and lifts with the horn. Knocked out he goes over onto the dome,
// the one way a beetle cannot get up from, and his arms curl in over his chest as a beetle's do. (Every height here is stood 0.5 higher by the rig.)
export default {
  guard: P(0.5, 0.05, -0.2, 5.2, [3.0, -2.2, 4.4], [3.2, 2.2, 4.6], 0.35),
  hurt: P(-0.15, -0.2, -0.9, 5.6, [1.6, -4.4, 4.6], [1.2, 4.4, 5.2], -0.4),
  stun: P(0.55, 0, 0.1, 4.8, [2.4, -3.6, 1.9], [2.6, 3.6, 1.9], 0.5),
  dashF: P(0.48, 0, 1.5, 5.3, [0.6, -3.8, 3.6], [0.8, 3.8, 3.8], 0.0),
  dashB: P(0.05, 0.15, -1.3, 5.4, [2.6, -3.4, 4.4], [2.8, 3.4, 4.6], 0.1),
  ko: P(0.0, 0.1, -0.2, 5.5, [2.9, -2.2, 4.0], [2.5, 2.6, 3.5], -0.3),
  fall: { tuck: 0.45, lift: 4.2, flung: P(-0.2, 0.1, -0.6, 5.6, [2.6, -4.2, 5.6], [2.8, 4.0, 6.0], -0.5) },
  attacks: {
    // down onto his claws with the horn along the floor, and all of him comes up under it. Not so far down that his face is in the floor
    h: [
      P(0.95, 0, 0.2, 4.5, [1.8, -3.4, 1.6], [1.8, 3.4, 1.6], 0.4),
      P(-0.3, 0, 1.9, 7.2, [2.6, -3.6, 8.4], [2.6, 3.6, 8.4], -0.9),
      { hop: 1.8 },
    ],
  },
};
