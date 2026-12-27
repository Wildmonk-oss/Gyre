// Plays roguelike battles with no screen: checks every starter, every part combination, and how battles end.
import { Run, assemble, makeMap } from '../rogue/run.js'; import { RogueBaker } from '../rogue/bake.js'; import { STARTERS, BLADES, MATS, TIPS, CORES } from '../rogue/data.js';
let bad = []; for (const b in BLADES) for (const m in MATS) for (const t in TIPS) for (const c in CORES) if (!assemble({ name: 'x', blade: b, metal: m, tip: t, core: c, colors: ['#fff', '#000', '#fff'] }).ok) bad.push([b, m, t, c]);
console.log('unplayable combos', bad.length, 'of', Object.keys(BLADES).length * Object.keys(MATS).length * Object.keys(TIPS).length * Object.keys(CORES).length); const cn = {}; bad.forEach(q => q.forEach(k => cn[k] = (cn[k] || 0) + 1)); console.log(Object.entries(cn).sort((a, b) => b[1] - a[1]).slice(0, 8).map(e => e.join(' ')).join(', '));
const n = +(process.argv[2] || 1), act = +(process.argv[3] || 0); const how = {}; let cl = 0, T = 0, c = 0, wins = 0; const gim = {};
for (const S of STARTERS) for (let k = 0; k < n; k++) {
  const run = Run.start(S.id, 100 + k * 17 + STARTERS.indexOf(S) * 31); run.d.act = act; run.d.map = makeMap(act, run.rnd()); const node = run.enter(0, k % 3), foe = run.foe(node), cfg = run.battle(foe, { stance: ['strike', 'sweep', 'center'][k % 3], power: 1 }), b = new RogueBaker(cfg), t0 = performance.now(); let ev = [], cs = [], C, res = [];
  for (let i = 0; i < 2000; i++) { C = b.chunk(.1); ev.push(...C.ev); if (C.hold) { cs.push(C.hold.t.toFixed(1) + 's/' + C.hold.peak.toFixed(0) + 'N'); const r = b.resolve({ took: [Math.random() * .4, Math.random() * .4], broke: -1 }); res.push(r.map(v => v.toFixed(0)).join('/')); } if (C.done) break; }
  const o = b.sim.over; for (const e of ev) if (e.type === 'gim') gim[e.k] = (gim[e.k] || 0) + 1; how[o?.how] = (how[o?.how] || 0) + 1; cl += cs.length; T += o?.t || 80; c++; if (o?.winner === 0) wins++;
  console.log(S.id.padEnd(10), 'v', cfg.specs[1].name.padEnd(18), foe.arena.padEnd(9), (o?.winner === 0 ? 'WIN ' : 'loss'), o?.how, o?.t.toFixed(1) + 's', 'clashes', cs.join(' '), 'rpm', res.join(' '), ((performance.now() - t0) / 1000).toFixed(1) + 's cpu', C.why, C.state ? 'state ok' : 'NO STATE');
}
console.log(JSON.stringify(how), 'clashes/battle', (cl / c).toFixed(1), 'avg', (T / c).toFixed(1) + 's', 'wins', wins + '/' + c, JSON.stringify(gim));
