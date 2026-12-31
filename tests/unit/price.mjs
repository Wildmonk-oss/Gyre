// Firing an ability costs spin, starts its cooldown, and cannot be paid for by a top that is nearly stopped.
import { ABILITIES, PRICE } from '../../rogue/abilities.js';
import { RogueBaker } from '../../rogue/bake.js';
import { STARTERS } from '../../rogue/data.js';
import { Run } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const ids = Object.keys(ABILITIES);
ok(
  'every ability has a price',
  ids.every((k) => PRICE[k] >= 0),
  PRICE,
);
const run = Run.start(STARTERS[0].id, 5);
const foe = run.foe({ y: 2, x: 0, type: 'fight', arena: 'xline' });
const wrong = [];
for (const id of ids) {
  const q = new RogueBaker({ ...run.battle(foe, { stance: 'bank', power: 1 }), live: true, abilities: [[id], []], twist: null });
  for (let i = 0; i < 8; i++) q.chunk(0.1);
  const b = q.sim.bodies[0];
  const was = Math.abs(b.spin) / b.spin0;
  const fired = q.hook.use(0, id);
  const cost = was - Math.abs(b.spin) / b.spin0;
  if (!fired || (PRICE[id] ? Math.abs(cost - PRICE[id]) > 0.002 : cost > 0)) wrong.push([id, fired, cost]);
  if (q.hook.use(0, id)) wrong.push([id, 'fired twice']);
  // the half of its losses a live top gets back must not hand the price back
  const left = Math.abs(b.spin) / b.spin0;
  q.chunk(0.05);
  if (PRICE[id] && id !== 'antigrav' && Math.abs(b.spin) / b.spin0 > left + 0.005) wrong.push([id, 'price came back']);
  if (PRICE[id]) {
    const s = new RogueBaker({ ...run.battle(foe, { stance: 'bank', power: 1 }), live: true, abilities: [[id], []], twist: null });
    for (let i = 0; i < 8; i++) s.chunk(0.1);
    s.sim.bodies[0].spin *= 0.08;
    if (s.hook.use(0, id)) wrong.push([id, 'fired with nothing to pay']);
  }
}
ok('each takes exactly that much, once, and waits', !wrong.length, wrong);
finish();
