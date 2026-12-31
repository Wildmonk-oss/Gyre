// The blades: every one is a basic shape with its weight moved, they weigh about the same, they are mostly round, and only the Custom ones take an assist blade.
import { build, N } from '../../parts.js';
import { rng } from '../../physics.js';
import { MOTIF } from '../../plates.js';
import { ASSISTS, BLADES, isCustom, LINES, LOOKS, SHAPES, STARTERS, WEIGHTS } from '../../rogue/data.js';
import { assemble, mendSave, Run } from '../../rogue/run.js';
import { coreOf, OWN_RATCHET } from '../../rogue/xparts.js';
import { finish, ok } from '../lib.mjs';

const ids = Object.keys(BLADES);
const base = { ...Run.start(STARTERS[0].id, 3).d.build, gm: [], assist: null, charms: [] };
ok(
  'each has a shape, a line, a weight and a creature on it',
  ids.every((k) => SHAPES[BLADES[k].shape] && LINES[BLADES[k].line] && WEIGHTS[BLADES[k].weight] && MOTIF[LOOKS[k].wings.motif]),
);
const tops = ids.map((k) => ({ k, s: assemble({ ...base, blade: k }) })).map((q) => ({ ...q, d: build(q.s) }));
ok(
  'all of them stand',
  tops.every((q) => q.s.ok),
  tops.filter((q) => !q.s.ok).map((q) => q.k),
);
// each follows one real blade: its weight to the gram, and numbers that add up the way the real ones do
const off = tops.filter((q) => Math.abs(q.d.pieces[0].m * 1000 - BLADES[q.k].s.g) > 0.3);
ok(
  'each weighs what the one it follows weighs',
  !off.length,
  off.map((q) => [q.k, q.d.pieces[0].m * 1000, BLADES[q.k].s.g]),
);
ok(
  'and has its three numbers',
  ids.every((k) => BLADES[k].s.nums.length === 3 && BLADES[k].s.nums.every((v) => v > 0)),
);
// no thin points: nowhere does the edge drop away faster than a blunt nose does
const steep = tops.filter((q) => {
  let n = 0;
  for (let i = 0; i < N; i++) if (Math.abs(q.d.c.R[(i + 1) % N] - q.d.c.R[i]) / ((q.d.c.R[i] * 2 * Math.PI) / N) > 2.2) n++;
  return n > 0;
});
ok(
  'no spikes',
  !steep.length,
  steep.map((q) => q.k),
);

const one = Object.keys(ASSISTS)[0];
const [yes, no] = [ids.find(isCustom), ids.find((k) => !isCustom(k))];
ok(
  'an assist blade works under a Custom blade and no other',
  assemble({ ...base, blade: yes, assist: one }).assist && !assemble({ ...base, blade: no, assist: one }).assist,
);
const run = Run.start(STARTERS[0].id, 3);
Object.assign(run.d.build, { blade: no, assist: one });
const old = mendSave(JSON.parse(JSON.stringify(run.d)));
ok('one on an old save goes back in the bag, once', !old.build.assist && old.bag.filter((q) => q.k === 'assist').length === 1, old.bag);
Object.assign(run.d.build, { blade: yes, assist: one });
run.d.bag = [{ k: 'blade', id: no }];
run.fit(0);
ok(
  'and it comes off when you change to another kind',
  !run.d.build.assist && run.d.bag.some((q) => q.k === 'assist') && run.d.bag.some((q) => q.id === yes),
  run.d.bag,
);
// the assist blade can be left off
Object.assign(run.d.build, { blade: yes, assist: one });
run.d.bag = [];
ok('the assist blade comes off into the bag', run.bare() && !run.d.build.assist && run.d.bag[0]?.id === one && !run.bare(), run.d.bag);
ok('and goes back on', run.fit(0) && run.d.build.assist === one && !run.d.bag.length);
// one-piece blades: the ratchet comes with the blade, stays with it, and is nobody else's
{
  const own = Object.keys(OWN_RATCHET);
  ok(
    'one-piece blades all exist',
    own.length === 5 && own.every((k) => BLADES[k] && assemble({ ...base, blade: k }).core === OWN_RATCHET[k]),
    own,
  );
  Object.assign(run.d.build, { blade: no, core: 'penta', assist: null });
  run.d.bag = [
    { k: 'blade', id: 'rebound' },
    { k: 'core', id: 'tri' },
  ];
  run.fit(0);
  ok('its ratchet goes on with it', run.d.build.blade === 'rebound' && coreOf(run.d.build) === 'own_rebound');
  const i = run.d.bag.findIndex((q) => q.k === 'core');
  ok('no other ratchet fits it', run.fit(i) === false && run.can(i).locked && !run.can(i).ok && run.d.bag.length === 2, run.d.bag);
  ok('it lives through a save', mendSave(JSON.parse(JSON.stringify(run.d))).build.blade === 'rebound');
  run.fit(run.d.bag.findIndex((q) => q.k === 'blade'));
  ok(
    'and the one from before is back with another blade',
    assemble(run.d.build).core === 'penta' && run.d.bag.length === 2,
    run.d.build.core,
  );
  Object.assign(run.d.build, { blade: 'millwheel', core: 'penta' });
  ok('Millwheel brings a ratchet that reaches it', assemble(run.d.build).core === 'r9_65');
  run.d.bag = [
    { k: 'core', id: 'quad' },
    { k: 'core', id: 'r4_55' },
  ];
  ok('and takes only the plain ones', run.fit(0) === false && run.can(0).locked && run.fit(1) && assemble(run.d.build).core === 'r4_55');
  const r = rng(5);
  let bad = 0;
  for (let q = 0; q < 400; q++) if (/^own_/.test(run.draw(['core'], r, 'any')?.id)) bad++;
  ok('a built-in ratchet is never found on its own', !bad, bad);
}
// paint: any top can wear a coat, it changes nothing but the look, and one that no longer exists is dropped
const plain = assemble({ ...base }),
  shiny = assemble({ ...base, paint: 'chrome' });
ok(
  'a coat of paint only changes the look',
  shiny.look.coat && !plain.look.coat && build(shiny).m === build(plain).m && build(shiny).Ia === build(plain).Ia,
);
run.d.build.paint = 'mud';
ok('and one there is no tin of is stripped', !mendSave(JSON.parse(JSON.stringify(run.d))).build.paint);
finish();
