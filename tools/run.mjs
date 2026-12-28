// Bots play whole runs at full physics: node tools/run.mjs <runs> <player skill 0..1> <seed>
import { Run, fighter, assemble } from '../rogue/run.js'; import { RogueBaker } from '../rogue/bake.js'; import { Fight, Brain } from '../rogue/fight.js'; import { STARTERS } from '../rogue/data.js'; import { rng } from '../physics.js';
const n = +(process.argv[2] || 1), skill = +(process.argv[3] || .7), sd = +(process.argv[4] || 1), W = [[0, 0], [0, 0], [0, 0]], CW = [[0, 0], [0, 0], [0, 0]], T = {}; let tot = 0, tm = 0, cl = 0;
for (let k = 0; k < n; k++) {
  const S = STARTERS[(k + sd) % 6], run = Run.start(S.id, sd * 1000 + k), r = rng(sd * 77 + k); let end = ''; const log = [];
  for (let guard = 0; guard < 60 && !end; guard++) {
    const O = run.open(), q = O[Math.floor(r() * O.length)], node = run.enter(...q), d = run.d; let type = node.type;
    if (type === 'shop') { for (const s of run.stock()) if (d.scrap >= s.cost && r() < .7) { d.scrap -= s.cost; run.take(s); } if (d.scrap > 25) d.worn = null; } else if (type === 'rest') { if (run.wearPct() > 15) d.worn = null; else run.take(run.techs3()[0]); } else if (type === 'event') { if (r() < .5) d.scrap += 25; else if (r() < .5) run.take(run.booster()[0]); else type = 'elite'; }
    for (let i = d.bag.length - 1; i >= 0; i--) if (r() < .4) run.fit(i, 0);
    if (['fight', 'elite', 'legend', 'boss'].includes(type)) for (let tries = 0; tries < 9; tries++) {
      const foe = tries ? run.d.foe : (run.d.foe = run.foe(node, type)), cfg = run.battle(foe, { stance: ['strike', 'sweep', 'center'][Math.floor(r() * 3)], power: r() < .5 ? 1.07 : 1 }), F = [fighter(d.build, cfg.specs[0]), fighter(foe.build, cfg.specs[1], { pow: foe.pow, hp: foe.hp })], b = new RogueBaker(cfg); let hp = F.map(f => f.max), m = [0, 0], C, nc = 0;
      for (let i = 0; i < 1500; i++) { if (i % 25 === 12 && r() < skill) { const a = b.hook.ab[0].find(q => q.left > 0); if (a) b.hook.use(0, a.id); } C = b.chunk(.1); if (C.hold) { nc++; const h = C.hold, A = F.map((f, j) => ({ ...f, hp: Math.max(hp[j], f.max * .3), meter: m[j] + 22 * Math.min(1, h.spin[j]), pow: f.pow * (.88 + .16 * Math.min(1, h.spin[j])) })), _ = (A[1].twist = foe.twist), f = new Fight(A[0], A[1], { secs: run.has('bell') ? 13 : 10 }), P = new Brain(skill, r), E = new Brain(foe.ai, r); while (!f.over) f.step({ ...P.think(f, 0) }, { ...E.think(f, 1) }); hp = f.p.map((q, j) => f.over.loser === j ? q.o.max * .4 : q.hp); m = f.p.map(q => q.meter * .6); if (f.over.winner >= 0) CW[d.act][f.over.winner]++; b.resolve({ took: f.over.took, broke: f.over.loser, steal: [run.has('leech') && f.over.winner === 0 ? 2 : 1, 1] }); } if (C.done) break; }
      const win = b.sim.over?.winner === 0; W[d.act][win ? 0 : 1]++; T[type] ||= [0, 0]; T[type][win ? 0 : 1]++; tot++; tm += b.sim.over?.t || 0; cl += nc; const res = run.settle(foe, win, C.state?.[0], {}); log.push((type[0]) + (win ? '+' : '-') + nc); if (win) { const o = run.offers(foe); run.take(o[Math.floor(r() * o.length)]); } if (res.dead) { end = 'dead'; break; } if (type !== 'boss' || win) break;
    }
    if (!end && node.type === 'boss' && !run.nextAct()) end = 'WON';
  }
  console.log(S.id.padEnd(10), end, 'act', Math.min(3, run.d.act + 1), 'lives', run.d.lives, log.join(' '));
}
console.log('win rate by act', W.map(w => w.join('-')).join('  '), ' clash wins by act', CW.map(w => w.join('-')).join('  '), JSON.stringify(T), 'avg', (tm / tot).toFixed(1) + 's', (cl / tot).toFixed(1), 'clashes');
