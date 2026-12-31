// How Zephyrax carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A sky dragon: the chest hangs behind and the neck comes up out of it, over in an arch and down to the head, with two small arms under the arch. The arch
// is what moves. It tightens to guard, is thrown open by a blow, lies out flat to fly forward, and comes down across the front of its own ribbon when it is beaten.
const K = -0.6; // how far each joint of the mane turns down when it is knocked out
export default {
  // the arch pulled back tight, chin down so the antlers face the other, both small arms crossed under the throat
  guard: P(-0.15, 0.1, -2.6, 6.6, [1.0, -0.7, 6.5], [1.0, 0.8, 6.1], 0.4),
  // the arch thrown open and back, the arms flung out
  hurt: P(-0.5, -0.3, -3.0, 6.6, [0.0, -2.7, 7.2], [-0.2, 2.6, 7.0], -0.5),
  // the neck sags and the head hangs out in front of the ribbon, arms limp
  stun: P(0.3, 0.35, -1.5, 6.2, [0.7, -1.9, 4.8], [0.6, 1.8, 4.6], 0.45),
  // laid out level as it flies, arms swept back along the body
  dashF: P(0.7, 0.05, -0.2, 5.8, [-0.6, -2.2, 5.6], [-0.7, 2.1, 5.4], -0.45),
  // reared back over its own tail, arms up in front
  dashB: P(-0.35, 0.15, -3.4, 6.9, [1.2, -1.9, 6.5], [1.1, 1.7, 6.3], 0.25),
  // it drifts, the arch leaning the way it goes
  walkF: P(0.15, 0.1, -1.3, 6.6, [0.6, -2.0, 5.8], [0.5, 1.7, 5.5], -0.06),
  walkB: P(-0.08, 0.12, -2.4, 6.8, [0.5, -2.0, 6.1], [0.4, 1.7, 5.9], 0.08),
  // knocked out: the arch is thrown open and upright, then it comes down forward and the head is laid across the front of its own ribbon
  fall: {
    turn: 0,
    lift: 0,
    high: 0.6,
    bounce: 0.2,
    time: 0.42,
    flung: P(-0.55, -0.25, -3.1, 6.9, [0.0, -2.8, 7.4], [-0.2, 2.7, 7.2], -0.55),
  },
  ko: P(0.85, 0.45, -2.6, 5.2, [-0.6, -2.3, 4.2], [-0.7, 2.1, 4.0], 0.35),
  // and the mane goes with it: every lock lies down along the neck instead of standing up off it
  hang: {
    ko: {
      nmAL: [0, K, 0],
      nmAR: [0, K, 0],
      nmA2L: [0, K, 0],
      nmA2R: [0, K, 0],
      nmBL: [0, K, 0],
      nmBR: [0, K, 0],
      nmB2L: [0, K, 0],
      nmB2R: [0, K, 0],
      nmCL: [0, K, 0],
      nmCR: [0, K, 0],
      mane: [0, K, 0],
      mane2: [0, K, 0],
      mane3: [0, K, 0],
    },
  },
  // its second light blow is a bite: the arch is drawn back with the chin down, then thrown out level so that the open jaws arrive first and the claws only follow
  attacks: {
    l2: [
      P(-0.25, 0.3, -0.8, 7.3, [1.4, -1.8, 6.8], [0.6, 2.2, 6.4], 0.35),
      P(0.5, -0.3, 1.0, 6.9, [0.6, -2.4, 5.8], [3.4, 0.9, 6.0], -0.35),
      { bite: 1 },
    ],
  },
};
