// How Tidecoil carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A hooded cobra reared out of its own coil, with no arms: the neck is all it has to move, and the hood is its shield. The coil never leaves the floor, so
// everything is told by how far the neck stands, which way it bends and where the head hangs. The hands are not there; they stay where they rest.
const R = [2.6, -2.1, 5.4],
  L = [3.3, 1.8, 6.0];
export default {
  // pulled back and down over the middle of its own coil, chin tucked hard: the crown, the horns and the spread hood are all the other one has to hit
  guard: P(-0.55, 0.0, -1.7, 5.7, R, L, 1.0),
  hang: { guard: { hoodL: 0.35, hoodR: -0.35, hood2L: 0.25, hood2R: -0.25 }, hurt: { hoodL: -0.3, hoodR: 0.3 } }, // the hood spreads wide on guard and folds when she is hit
  // the neck is knocked back and round to one side, the head trailing after it
  hurt: P(-0.5, -0.5, -1.4, 6.0, R, L, -0.3),
  // swaying half down, the head hanging off to the side
  stun: P(0.42, 0.55, 0.3, 5.4, R, L, 0.6),
  // thrown forward low and long, eyes still level
  dashF: P(0.72, 0.05, 1.8, 5.5, R, L, -0.55),
  // snatched back into an S over the middle of the coil
  dashB: P(-0.38, 0.15, -1.7, 6.1, R, L, 0.4),
  // it glides: the coil carries it and the neck only tilts the way it is going
  walkF: P(0.2, 0.1, 0.6, 6.2, R, L, -0.15),
  walkB: P(-0.1, 0.14, -0.5, 6.4, R, L, 0.1),
  // knocked out: the blow rears it right back with its jaws open, then the neck gives way and it drops forward and sideways across its own coil
  fall: { turn: 0, lift: 0, high: 0.5, bounce: 0.2, time: 0.42, flung: P(-0.6, -0.3, -1.6, 6.5, R, L, -0.5) },
  ko: P(-1.4, 0.3, -0.7, 4.3, R, L, -2.3),
};
