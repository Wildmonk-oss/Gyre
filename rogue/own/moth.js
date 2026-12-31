// How Duskmoth carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A moth that hangs in the air on four wings, with four thin arms held high and wide and a pendant in one of them. It weighs nothing: a blow carries it
// back and up, it sinks when dazed, and it drifts where others step. It guards by folding its arms in over its face. Knocked out it comes down out of the
// air onto its back, wings flat on the floor.
export default {
  guard: P(-0.06, 0.08, -0.4, 6.7, [2.3, -0.9, 8.6], [2.5, 1.0, 7.9], 0.2),
  hurt: P(-0.5, -0.2, -1.4, 7.1, [2.2, -3.4, 9.0], [2.5, 3.2, 9.5], -0.45),
  stun: P(0.3, 0, 0.1, 5.9, [1.1, -3.0, 4.6], [1.3, 2.9, 4.8], 0.5),
  dashF: P(0.6, 0.1, 1.5, 6.3, [-0.4, -3.2, 6.6], [-0.1, 3.1, 6.9], -0.4),
  dashB: P(-0.35, 0.12, -1.5, 7.0, [2.8, -3.6, 8.4], [3.0, 3.4, 8.8], 0.15),
  walkF: P(0.22, 0.12, 0.5, 6.6, [1.9, -3.6, 7.6], [2.3, 3.3, 8.1], -0.06),
  walkB: P(-0.14, 0.12, -0.4, 6.8, [1.8, -3.8, 8.1], [2.2, 3.5, 8.6], 0.06),
  fall: { lift: 1.5, high: 1.6, time: 0.7, bounce: 0.25, flung: P(-0.3, -0.1, -0.8, 6.7, [2.0, -4.2, 8.6], [2.3, 4.0, 9.0], -0.5) },
  // on its back the hands are behind the chest, which is down: the arms lie out on the floor each side and are not held up over it
  ko: P(0, 0, 0, 6.7, [-1.2, -4.6, 7.0], [-1.0, 4.5, 6.8], -0.3),
};
