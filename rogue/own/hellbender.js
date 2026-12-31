// How Riverjaw carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A wide, heavy frog in a wrestler's rope belt. He is hard to move, so a blow only rocks him back with his arms out, and he guards by sinking and bracing
// his forearms in front of him. Dazed he sits down under his own weight; he goes in like a wrestler's charge and gets out with a hop. Knocked out he goes
// over onto his back, belly up, and the belly bounces; his arms are thrown wide as he goes and drop to the floor either side of him, one up by his head.
export default {
  guard: P(0.14, 0.08, -0.2, 5.3, [3.1, -1.3, 6.3], [3.2, 1.5, 5.6], 0.15),
  hurt: P(-0.3, -0.15, -0.7, 5.7, [1.6, -4.9, 6.3], [1.2, 4.8, 6.8], -0.4),
  stun: P(0.3, 0, 0.1, 4.9, [2.3, -4.0, 2.7], [2.2, 4.0, 2.7], 0.5),
  dashF: P(0.55, 0.05, 1.6, 5.0, [3.7, -3.1, 4.7], [3.8, 3.0, 4.9], -0.35),
  dashB: P(-0.16, 0.1, -1.2, 5.9, [2.9, -3.9, 5.0], [2.8, 3.9, 5.2], 0.1),
  fall: { lift: 2.6, high: 1.8, time: 0.5, bounce: 1.0, flung: P(-0.15, 0, -0.5, 5.6, [-0.2, -6.4, 6.9], [-0.4, 6.4, 6.3], -0.4) },
  ko: P(0, 0, 0, 5.6, [-1.5, -6.4, 6.6], [-1.6, 6.3, 3.9], -0.3),
  // open-handed thrusts from a square stance, one hand then the other, the way a wrestler drives somebody back; the rest of his blows are in anim.js
  attacks: {
    l1: [P(0.1, -0.3, -0.3, 5.6, [0.2, -4.0, 6.2], [3.0, 2.2, 5.4]), P(0.3, 0.35, 0.9, 5.5, [5.8, 0.2, 6.4], [0.8, 3.4, 4.6])],
    l2: [P(0.1, 0.3, -0.3, 5.6, [3.0, -2.2, 5.4], [0.2, 4.0, 6.2]), P(0.3, -0.35, 0.9, 5.5, [0.8, -3.4, 4.6], [5.8, -0.2, 6.4])],
  },
};
