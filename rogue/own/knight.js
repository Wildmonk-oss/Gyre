// How Palisade carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A tall man in heavy plate with a door of a shield strapped along his left forearm and a longsword in his right fist. Everything he does is done from behind
// the shield: it goes across in front of him whenever he is in danger, he leans on it when he is dazed, and he rushes with his shoulder in the back of it. The
// plate makes him slow to rock and slow to fall: a blow turns his shield arm aside rather than throwing him, and knocked out he goes over backwards like a felled tower.
// (The shield lies along the forearm and stands as upright as the forearm is level, so the shield hand is drawn about as high as its elbow, near 7, and across
// in front of him: then the board faces forward. It hangs nearly five below the arm, so that hand is never drawn under 4.8: lower and the shield is in the floor.
// The sword turns in his fist: point up at ease and on guard, thrown forward into the line of the arm during a blow.)
export default {
  // knees bent, the shield brought across in front on a level forearm, helm tucked down behind its rim, the sword drawn back at the hip with its point up
  guard: P(0.14, -0.45, 0.1, 7.3, [0.6, -3.6, 6.0], [2.5, -0.5, 6.9], 0.14),
  // rocked back on his heels, the shield knocked wide open and the sword arm thrown low for balance
  hurt: P(-0.3, 0.3, -1.0, 7.75, [0.2, -4.3, 5.6], [1.5, 4.5, 6.9], -0.35),
  // the shield stood on the floor in front of him and his weight hung on it, the sword trailing behind, the helm sunk
  stun: P(0.34, -0.12, 0.3, 6.9, [-0.6, -3.4, 5.0], [2.6, 0.2, 4.9], 0.5),
  // shield first, shoulder in the back of it, the sword trailing behind
  dashF: P(0.4, -0.4, 1.4, 7.1, [-0.8, -3.6, 5.4], [3.0, -0.6, 7.0], -0.18),
  // gives ground upright with the shield kept between and the sword up beside it
  dashB: P(-0.1, -0.2, -1.2, 7.7, [2.0, -3.2, 7.0], [2.4, -0.3, 6.9], 0.08),
  // knocked out: lifted off his heels with both arms flung open, he goes over backwards all of a piece and lands on his back with a short, heavy bounce,
  // the sword arm out flat on one side of him with the blade along the floor, the shield turned over on his other arm so that it lies face up on it, and the
  // plume laid out along the floor past his helm
  fall: {
    lift: 1.7,
    high: 1.5,
    time: 0.5,
    bounce: 0.35,
    flung: P(-0.25, 0.15, -0.5, 7.9, [0.8, -4.5, 7.4], [1.8, 4.2, 8.0], -0.5),
    wrist: [null, [3.14, 0, 0]],
    hang: { plume: 0.6, plume2: 1.0, plume3: 1.5 },
  },
  ko: P(0.0, 0.05, 0, 7.88, [-0.8, -5.2, 7.6], [-0.5, 5.0, 7.3], -0.25),
  // his special, in place of the common pose of the same name: the lower rim of the shield is driven into the ground in front of him and he leans his weight onto it
  special: { slam: P(0.62, -0.15, 1.6, 6.5, [2.4, -2.8, 4.4], [3.6, -0.9, 4.9], 0.2) },
  attacks: {
    // the sword over the top and down, the shield kept in front of him the while
    l1: [P(-0.1, -0.55, -0.2, 7.9, [-0.6, -2.9, 11.8], [2.6, 0.2, 7.0]), P(0.3, 0.6, 0.9, 7.6, [6.15, -0.6, 6.0], [1.4, 1.8, 6.6])],
    // the rim of the shield swung across at head height
    l2: [P(0.08, 0.6, 0.2, 7.7, [-0.9, -3.6, 9.0], [-0.2, 3.5, 7.6]), P(0.24, -0.7, 1.2, 7.6, [-1.4, -3.6, 8.8], [5.7, -0.7, 7.9])],
    // and the shield's face pushed out after it, to make room
    l3: [P(0.08, 0.8, 0.1, 7.6, [-0.9, -3.6, 9.0], [-0.6, 3.4, 7.8]), P(0.22, -0.8, 1.5, 7.7, [-1.6, -3.6, 8.8], [6.0, -1.4, 8.2])],
    // the great cut: he turns right away from it with the sword carried back high over his shoulder, then steps in and brings it down across him from high on
    // the right to low on the left, all of his weight behind it, the shield drawn back to his side out of its way
    h: [
      P(-0.15, -0.7, -0.8, 7.6, [-1.4, -3.4, 11.6], [2.4, 0.6, 6.9], -0.1),
      P(0.5, 0.75, 2.4, 7.0, [6.4, 0.6, 4.6], [0.6, 3.2, 6.6], 0.2),
    ],
  },
};
