// Fires every ability in a real battle, with and without its tip synergy, and checks the physics stays sane: node tools/abilities.mjs
import { Run } from '../rogue/run.js'; import { RogueBaker } from '../rogue/bake.js'; import { ABILITIES } from '../rogue/abilities.js';
for (const id in ABILITIES) for (const tip of [Object.keys(ABILITIES[id].syn)[0], 'none']) {
  const run = Run.start('ironrow', 41); run.d.build.items = [id]; if (tip !== 'none') run.d.build.tip = tip;
  const node = run.enter(0, 0), foe = run.foe(node); foe.build.items = [id]; const b = new RogueBaker(run.battle(foe, { stance: 'sweep', power: 1 }));
  let used = 0, bad = 0, C, ev = {};
  for (let i = 0; i < 900; i++) { if (i % 8 === 4 && b.hook.use(0, id)) used++; C = b.chunk(.1); for (const e of C.ev) if (e.type === 'gim') ev[e.k + (e.a ? '/rival' : '')] = (ev[e.k + (e.a ? '/rival' : '')] || 0) + 1; for (const q of b.sim.bodies) if (!q.s.every(Number.isFinite)) bad++; if (C.hold) b.resolve({ took: [.2, .2], broke: -1 }); if (C.done) break; }
  console.log(id.padEnd(9), tip.padEnd(8), 'used', used, 'over', b.sim.over?.how, b.sim.over?.t.toFixed(1), bad ? 'BROKEN ' + bad : 'ok', JSON.stringify(ev));
}
