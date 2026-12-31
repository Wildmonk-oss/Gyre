// The blades: every one is a basic shape with its weight moved, they weigh about the same, they are mostly round, and only the Custom ones take an assist blade.
import { build, N } from '../../parts.js';
import { MOTIF } from '../../plates.js';
import { ASSISTS, BLADES, isCustom, LINES, LOOKS, SHAPES, STARTERS, WEIGHTS } from '../../rogue/data.js';
import { assemble, mendSave, Run } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const ids = Object.keys(BLADES);
const base = { ...Run.start(STARTERS[0].id, 3).d.build, gm: [], assist: null, charms: [] };
ok(
  'each has a shape, a line, a weight and a creature on it',
  ids.every((k) => SHAPES[BLADES[k].shape] && LINES[BLADES[k].line] && WEIGHTS[BLADES[k].weight] && MOTIF[LOOKS[k].wings.motif]),
);
for (const s of Object.keys(SHAPES)) {
  const L = ids.filter((k) => BLADES[k].shape === s);
  ok(
    `${SHAPES[s].name}: ${L.length} of them, no two weighted and built alike`,
    L.length > 2 && new Set(L.map((k) => BLADES[k].weight + BLADES[k].line)).size === L.length,
    L,
  );
}
const tops = ids.map((k) => ({ k, s: assemble({ ...base, blade: k }) })).map((q) => ({ ...q, d: build(q.s) }));
ok(
  'all of them stand',
  tops.every((q) => q.s.ok),
  tops.filter((q) => !q.s.ok).map((q) => q.k),
);
const g = tops.map((q) => q.d.m * 1000);
ok('and weigh within 6 g of each other', Math.max(...g) - Math.min(...g) < 6, [Math.min(...g), Math.max(...g)]);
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
// paint: any top can wear a coat, it changes nothing but the look, and one that no longer exists is dropped
const plain = assemble({ ...base }),
  shiny = assemble({ ...base, paint: 'chrome' });
ok('a coat of paint only changes the look', shiny.look.coat && !plain.look.coat && build(shiny).m === build(plain).m && build(shiny).Ia === build(plain).Ia);
run.d.build.paint = 'mud';
ok('and one there is no tin of is stripped', !mendSave(JSON.parse(JSON.stringify(run.d))).build.paint);
finish();
