// How Stingshade carries itself when it is not attacking: its own poses, drawn for its own body, in place of the common ones in avatar.js.
// See rogue/own.js for what may go in here.
import { P } from './pose.js';
// A hooded rider's trunk on a scorpion's body: eight legs keep it level and low, so the trunk never goes far over either way. The claws are its shield as well as
// its weapons, shut and stacked in front of the hood on guard, and the tail stays cocked over all of it. Eight legs do not get knocked off the
// floor: beaten, the legs give way and let the body down onto its belly, the trunk goes over backwards onto its own back with the head lolling, both claws
// drop open-armed to the floor and the rags of the cape fall down behind it. (Every height here is stood 0.35 higher by the rig.)
export default {
  guard: P(-0.04, 0.1, -0.3, 5.7, [2.7, -0.8, 6.7], [2.9, 0.9, 5.7], 0.15),
  hurt: P(-0.3, -0.25, -0.9, 5.7, [1.7, -3.7, 5.4], [0.9, 3.5, 6.3], -0.4),
  stun: P(0.3, 0.05, 0.2, 5.0, [2.9, -3.4, 2.4], [3.1, 3.3, 2.2], 0.5),
  dashF: P(0.38, 0.1, 1.3, 5.2, [3.5, -2.7, 3.5], [3.8, 2.4, 4.0], -0.3),
  dashB: P(-0.18, 0.15, -1.3, 5.7, [3.0, -1.7, 5.5], [3.3, 1.5, 6.0], 0.15),
  // not thrown. `fall` is here only for `over`, which keeps the scorpion's body flat while the trunk bends back at the waist: it never leaves the floor or turns
  // (time is never reached, so the pose it lies in is `flung`, and there is no landing bump to drive its hind feet into the floor)
  fall: {
    turn: 0,
    lift: 0,
    high: 0,
    bounce: 0,
    time: 99,
    over: 0.03,
    flung: P(-0.8, 0.25, -0.5, 3.95, [0.6, -4.4, 1.3], [-0.2, 4.3, 1.2], -0.6),
  },
  // the cape, which streams out behind a standing trunk, hangs down from one that lies back
  hang: { ko: { cape: [0, -1.0, 0], cape2: [0, -0.5, 0], capeB: [0, -1.0, 0], capeB2: [0, -0.5, 0] } },
};
