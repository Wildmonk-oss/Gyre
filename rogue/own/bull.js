// How Cinderhorn carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A bull on its knuckles, chest out over its hands. It guards behind its forearms with the horns still pointed at you, takes a blow on one planted fist,
// and charges low. What lays an upright fighter out only sits it down, so a knockout lifts it off its hooves and throws it
// over backwards all of a piece: it lands on its back, bounces once and lies with its arms dropped to the floor either side and its hooves in the air.
export default {
  // both fists off the floor and the forearms stood up side by side in front of its face, chin down behind them
  guard: P(0.25, 0.05, -0.7, 6.8, [2.6, -0.9, 7.7], [2.8, 0.9, 7.1], 0.35),
  // shoved back over its hooves with the head thrown up: one fist is torn off the floor, the other stays down to hold it
  hurt: P(0.05, -0.28, -1.3, 7.0, [0.8, -4.5, 4.4], [2.5, 4.0, 3.2], -0.45),
  // sunk between its fists with the head hung, horns nearly on the floor
  stun: P(0.78, 0, 0.0, 5.9, [2.2, -3.7, 2.6], [2.4, 3.7, 2.7], 0.5),
  // the charge: head down, horns first, the fists thrown back along its sides
  dashF: P(0.85, 0, 1.6, 5.9, [0.1, -3.9, 3.5], [0.3, 3.8, 3.7], 0.15),
  // shoves itself back off its knuckles, both fists coming up in front as it goes
  dashB: P(0.2, 0.15, -1.6, 7.1, [3.3, -3.4, 3.9], [3.5, 3.3, 4.1], 0.1),
  fall: { lift: 3, flung: P(0.2, 0.1, -0.6, 6.9, [3.6, -3.4, 6.4], [3.9, 3.2, 6.8], -0.6) },
  // and once it is down nothing holds its arms up: one is flung out wide above its shoulder, the other lies along its side, both fists on the floor, and the head has gone over
  ko: P(0.15, 0.08, -0.6, 6.9, [-2.0, -6.9, 9.7], [-2.0, 6.5, 4.7], 1.4),
};
