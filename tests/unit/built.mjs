// Some blades have a gimmick built in. It has to work like the fitted kind, take no slot, never count twice, and be told on the card.
import { BLADES, BUILT, GIMMICKS, STARTERS } from '../../rogue/data.js';
import { info } from '../../rogue/icons.js';
import { assemble, fighter, gmOf, Run } from '../../rogue/run.js';
import { TRICK_OF } from '../../rogue/xparts.js';
import { finish, ok } from '../lib.mjs';

const run = Run.start(STARTERS[0].id, 3);
const b = { ...run.d.build, gm: [], slots: 1, flip: 'upper' };
const ids = Object.keys(BUILT);
ok('they are all real blades and real gimmicks', ids.every((k) => BLADES[k] && GIMMICKS[BUILT[k].id]) && ids.length > 10, ids);
ok(
  'and every gimmick says which part it sits on',
  Object.values(GIMMICKS).every((g) => ['blade', 'ratchet', 'bit'].includes(g.on)),
);
ok(
  'none has an old trait as well',
  !ids.some((k) => TRICK_OF[k]),
  ids.filter((k) => TRICK_OF[k]),
);
const bad = ids.filter((k) => {
  const s = assemble({ ...b, blade: k });
  return !s.ok || !s.gm.includes(BUILT[k].id) || !fighter({ ...b, blade: k }, s).gm.includes(BUILT[k].id);
});
ok('the top and its fighter both have it', !bad.length, bad);
ok('a fitted one of the same kind counts once', gmOf({ blade: 'talon', gm: ['flip', 'coil'] }).join() === 'flip,coil');
const up = assemble({ ...b, blade: 'talon', flip: 'smash' }).blade.bevel,
  down = assemble({ ...b, blade: 'siege' }).blade.bevel;
ok('Upper and Smash go by the blade, whatever was picked', up > 0 && down < 0, [up, down]);
ok('the card says so', info({ k: 'blade', id: 'talon' }).a.includes('Built in: Flip Blade'), info({ k: 'blade', id: 'talon' }).a);
run.d.build = { ...b, blade: 'talon' };
run.d.bag = [{ k: 'gimmick', id: 'flip' }];
ok('you cannot fit what is already there', !run.can(0).ok && run.can(0).twice && run.fit(0) === false);
finish();
