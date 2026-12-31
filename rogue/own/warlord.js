// How Vorhelm carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// An old war boar, all hump and head, with a cleaver in his right fist and the end of its chain in his left. He never straightens: every pose keeps the slouch,
// the weight over his front and the head low. He guards with the flat of the cleaver and the iron on his brow, chops from the shoulder, and when he rushes he
// goes tusks first like the animal he is. He is too heavy in front to be laid out flat: knocked out he is thrown back off his hooves and sits down hard, and stays sat.
export default {
  // hump up, brow down, the cleaver stood up in front of his snout and leant across his face, the chain hand drawn in under it
  // (his fist is below his snout: the blade rises from it. With the fist at brow height the blade lay back over his crown)
  guard: P(0.46, 0.2, -0.4, 6.0, [4.7, -1.1, 4.7], [1.7, 2.6, 3.5], 0.3),
  // the head is snapped up and round and the cleaver arm thrown wide, but the hump stays over his hooves
  hurt: P(0.08, -0.3, -1.1, 6.35, [1.0, -4.2, 4.6], [0.6, 3.7, 4.2], -0.5),
  // sunk onto his knuckles with the cleaver's head on the floor and his snout hanging
  stun: P(0.7, 0.05, 0.2, 5.6, [3.0, -3.0, 3.6], [2.4, 2.8, 1.9], 0.4),
  // a boar's rush: head down and tusks first, both arms trailing
  dashF: P(0.7, 0, 1.5, 5.7, [-0.5, -3.4, 5.0], [0.1, 3.1, 3.4], 0.1),
  // backs off still slouched, the cleaver held out between
  dashB: P(0.25, 0.3, -1.4, 6.3, [3.5, -1.8, 5.3], [1.3, 3.0, 3.6], 0.1),
  // knocked out: thrown up and back with his arms flung out, he comes down sitting on his rump with his hooves stuck out in front, slumped over his belly,
  // the chain fist on the floor beside him, the cleaver let down with its edge on the floor on the other side, and his snout on his chest
  fall: {
    turn: 0.6,
    lift: 0.4,
    high: 1.8,
    time: 0.48,
    bounce: 0.4,
    flung: P(0.0, -0.2, -0.9, 6.5, [1.6, -4.4, 6.0], [1.4, 4.0, 6.4], -0.6),
    // sat down, his tail and the two ends of chain are turned back along the floor and not left hanging through it
    hang: { whip: 0.9, whip2: 0.5, link0: 1.4, stub0: 1.4 },
  },
  ko: P(0.95, 0.1, -0.3, 6.0, [0.2, -3.9, 3.05], [-0.6, 3.9, 2.8], 0.65),
  attacks: {
    // a chop off the shoulder, the hump behind it
    l1: [P(0.25, -0.5, -0.4, 6.4, [-0.4, -3.2, 8.8], [2.2, 2.6, 3.4], -0.1), P(0.55, 0.6, 0.8, 5.9, [5.5, 0.4, 4.8], [0.4, 3.0, 3.2], 0.1)],
    // and back the other way with the back of the blade
    l2: [P(0.4, 0.8, 0.1, 6.2, [1.6, 1.8, 5.2], [0.2, 3.2, 3.4]), P(0.5, -0.5, 0.9, 6.1, [6.0, -2.6, 6.6], [0.0, 3.0, 3.6])],
    // drops his head and drives up and in, tusks and cleaver together
    l3: [
      P(0.78, -0.7, -0.6, 5.6, [-1.6, -2.8, 4.2], [2.6, 1.8, 3.4], 0.3),
      P(0.42, 0.4, 1.9, 6.2, [6.65, -0.5, 6.8], [-0.8, 3.0, 3.8], -0.5),
    ],
    // reared up as far as he ever stands, the cleaver in both fists, and brought down with all of him
    h: [
      P(0.12, -0.3, -0.7, 6.8, [-0.4, -0.8, 11.2], [-0.1, 0.8, 10.4], -0.2),
      P(0.75, 0.2, 1.1, 5.5, [6.35, -0.2, 3.0], [4.9, 0.8, 3.5], 0.05),
    ],
  },
};
