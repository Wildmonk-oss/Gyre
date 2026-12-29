// The arrow in the ring is a tug of war: landing a blow pushes theirs up and takes the same off yours, and never past nothing.
import { Brawl } from '../../rogue/brawl.js';
import { Fight } from '../../rogue/fight.js';
import { STARTERS } from '../../rogue/data.js';
import { Run, fighter } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const run = Run.start(STARTERS[0].id, 3);
const F = fighter(run.d.build, run.spec);
const f = new Fight(F, structuredClone(F), { live: 1 });
const w = new Brawl(f, ['flat', 'flat']);
w.open();
f.P = [
  [0, 0],
  [8, 0],
];
const pull = (i) => Math.hypot(...w.force[i]);
w.store(1, 1, 0);
const theirs = pull(1);
w.store(0, 0.4, 0);
ok('they hit back: their own arrow shrinks, yours appears', pull(1) < theirs && pull(1) > 0 && pull(0) > 0, [theirs, pull(1), pull(0)]);
for (let k = 0; k < 6; k++) w.store(0, 1, 0);
ok('enough of it and theirs is gone, not turned round', pull(1) === 0 && w.launch(1) === 0, pull(1));
finish();
