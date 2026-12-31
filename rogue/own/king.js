// How Hollow King carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A suit of royal plate, far too tall, with nobody in it, and a second thin pair of arms that follows the first a moment late. He stands at his full height
// with his hands folded and gives up neither for anything less than a blow: he guards with one raised palm, strikes without stooping and glides rather than runs.
// What holds the armour up is all that can be hurt, so a blow rattles him open, dazed he hangs like a coat on a peg, and knocked out the suit simply comes down.
export default {
  // one palm raised against it, the other hand still folded at his chest; he does not stoop
  guard: P(-0.04, 0.22, -0.2, 8.4, [3.5, -0.3, 9.3], [1.6, 0.8, 7.0], 0.08),
  // the breast is knocked back and the folded hands come apart, the crown thrown up
  hurt: P(-0.36, -0.2, -1.0, 8.3, [0.9, -2.7, 8.2], [0.5, 2.9, 8.9], -0.4),
  // whatever holds him up has let go: he sags at the waist, the crown bows and every arm hangs
  stun: P(0.26, 0.0, 0.1, 7.7, [1.2, -1.9, 4.6], [1.2, 1.9, 4.5], 0.6),
  // glides in upright, leaning only a little, the hands still folded
  dashF: P(0.2, 0.05, 1.2, 8.25, [2.1, -0.7, 7.0], [1.9, 0.8, 6.8], -0.1),
  // draws back to his full height with one hand lifted
  dashB: P(-0.14, 0.12, -1.2, 8.5, [2.9, -0.9, 8.4], [1.4, 0.8, 7.1], 0.1),
  // knocked out: the armour is jolted up and open, and then there is nothing in it: it comes straight down onto its knees and folds forward, crown bowed
  fall: {
    turn: 0,
    lift: 0,
    high: 0.6,
    time: 0.4,
    bounce: 0.15,
    flung: P(-0.35, -0.15, -0.8, 8.6, [0.4, -3.4, 9.4], [0.2, 3.4, 9.8], -0.5),
  },
  // down: on his knees with the breast and the crown on the floor in front of them. The hands are asked for further off than any arm reaches and below the floor,
  // so all four arms lie out straight along it (the second pair follows the first 1.6 lower: a hand put on the floor would put those under it)
  ko: P(1.7, 0.08, 3.3, 1.95, [11.6, -3.8, -0.5], [9.6, 6.6, -0.5], 1.3),
  // and the robe, which would stand up behind him like a tail, is let down to trail on the floor
  hang: {
    ko: {
      robe0L: [0, -0.62, 0],
      hem0L: [0, -0.1, 0],
      robe0R: [0, -0.62, 0],
      hem0R: [0, -0.1, 0],
      robe1L: [0, -0.66, 0],
      hem1L: [0, -0.1, 0],
      robe1R: [0, -0.66, 0],
      hem1R: [0, -0.1, 0],
      robe2L: [0, -0.7, 0],
      hem2L: [0, -0.1, 0],
      robe2R: [0, -0.7, 0],
      hem2R: [0, -0.1, 0],
      robe3L: [0, -0.72, 0],
      hem3L: [0, -0.1, 0],
      robe3R: [0, -0.72, 0],
      hem3R: [0, -0.1, 0],
      robe4L: [0, -0.72, 0],
      hem4L: [0, -0.1, 0],
      robe4R: [0, -0.72, 0],
      hem4R: [0, -0.1, 0],
    },
  },
  attacks: {
    // the back of the right hand, from across his body, at the height of his own shoulder
    l1: [P(0.0, 0.5, 0, 8.45, [2.4, 1.6, 9.6], [1.6, 0.9, 7.0]), P(0.12, -0.45, 0.7, 8.35, [6.2, -2.4, 9.4], [1.2, 1.2, 7.0])],
    // and the left the same
    l2: [P(0.0, -0.5, 0, 8.45, [1.6, -0.9, 7.0], [2.4, -1.6, 9.6]), P(0.12, 0.45, 0.7, 8.35, [1.2, -1.2, 7.0], [6.25, 2.4, 9.4])],
    // both arms opened wide and then both palms put out: be gone
    l3: [P(-0.08, 0, -0.3, 8.6, [0.0, -4.0, 9.6], [0.0, 4.0, 9.6]), P(0.2, 0, 1.3, 8.3, [6.2, -0.7, 9.8], [6.2, 0.7, 8.2])],
    // a sentence from above: the right hand raised to its full height and brought down, and here alone he bows
    h: [
      P(-0.22, -0.25, -0.5, 8.8, [0.2, -1.6, 14.2], [1.8, 1.0, 7.4], -0.15),
      P(0.48, 0.35, 1.6, 7.7, [7.0, 0, 5.2], [-0.2, 2.6, 8.0], 0.1),
    ],
  },
};
