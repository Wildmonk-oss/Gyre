// How Galewing carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A hawk on two taloned legs whose arms are its wings: light, upright, and everything it does with its hands it does with a whole wing. It shuts both
// wings in front of itself to guard, throws them wide to keep its balance when hit, lets them trail when dazed and sweeps them back to dart in. Knocked out
// it is thrown over backwards and lies on its back with its wings open on the floor.
export default {
  guard: P(-0.04, 0.12, -0.3, 6.3, [2.7, -0.5, 7.5], [2.9, 0.9, 6.5], 0.18),
  hurt: P(-0.42, -0.2, -1.0, 6.4, [-0.2, -4.7, 8.0], [0.3, 4.6, 8.7], -0.45),
  stun: P(0.3, 0.05, 0.2, 5.9, [0.9, -3.5, 3.7], [1.2, 3.4, 3.9], 0.5),
  dashF: P(0.62, 0.1, 1.4, 5.8, [-2.4, -3.4, 6.6], [-2.1, 3.4, 6.9], -0.4),
  dashB: P(-0.3, 0.15, -1.3, 6.5, [3.0, -3.5, 7.0], [3.2, 3.4, 7.5], 0.15),
  fall: {
    lift: 0.28,
    high: 3.6,
    turn: 0.9,
    // the hips go most of the way over with the chest and the feet are not drawn in, so the legs slide out and lie along the floor
    over: 0.6,
    tuck: 0,
    flung: P(-0.2, -0.15, -0.6, 6.4, [-0.6, -4.9, 7.4], [-0.2, 4.9, 7.9], -0.5),
  },
  // lying on its back the tail fan cannot point down through the floor: it folds up to lie between the legs
  hang: { ko: { tail: [0, -0.9, 0] } },
  ko: P(-0.16, 0, 0, 6.4, [0.0, -4.4, 11.5], [0.0, 4.4, 11.5], 0.3),
};
