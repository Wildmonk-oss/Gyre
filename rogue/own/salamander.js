// How Cinderling carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A small fire salamander that stands on all four feet, belly near the floor. It never rears up to do what the upright ones do standing: it guards from
// behind one lifted forefoot, flinches back onto its haunches when hit, sags onto its belly when dazed, and scuttles. Knocked out it is
// thrown off its feet as it stands, comes down flat on its belly with its legs out to the sides, and stays there.
export default {
  guard: P(0.6, 0.1, 1.5, 4.5, [4.5, -0.9, 4.7], [3.4, 3.0, 2.11], 0.15),
  hurt: P(0.28, -0.15, 0.6, 5.0, [3.0, -2.9, 3.7], [2.6, 2.9, 4.0], -0.5),
  stun: P(0.8, 0, 1.9, 4.0, [3.9, -3.6, 2.11], [3.4, 3.6, 2.11], 0.45),
  dashF: P(0.8, 0.1, 3.0, 4.2, [5.3, -2.6, 2.5], [4.5, 2.7, 2.2], -0.3),
  dashB: P(0.5, 0.1, 0.7, 4.9, [3.5, -3.0, 2.7], [3.1, 3.0, 2.9], 0.1),
  fall: { turn: 0, lift: 0, high: 2.6, time: 0.5, bounce: 0.5, flung: P(0.3, -0.15, 0.6, 5.0, [3.0, -2.9, 3.9], [2.6, 2.9, 4.2], -0.5) },
  ko: P(0.7, 0.1, 1.9, 2.78, [6.3, -2.6, 2.11], [1.2, 5.8, 2.11], 0.6),
  // and its fire sinks: half of every flame is held by the head or the tail and half by its own joint, so turning that joint far over draws the flame down to a third
  hang: { ko: { fireT: [0, -2.5, 0], fireL: [0, -2.5, 0], fireR: [0, -2.5, 0], fireB: [0, -2.5, 0], torch: [0, -2.5, 0] } },
};
