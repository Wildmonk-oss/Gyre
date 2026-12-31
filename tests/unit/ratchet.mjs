// A ratchet can be hit: it is as big as it is drawn, it stands at its own height, and a hard enough knock works the lock loose, how hard depending on how well it holds.
import { build } from '../../parts.js';
import { CORES } from '../../rogue/data.js';
import { Gimmicks } from '../../rogue/gimmicks.js';
import { Run, assemble } from '../../rogue/run.js';
import { STARTERS } from '../../rogue/data.js';
import { finish, ok } from '../lib.mjs';

const base = Run.start(STARTERS[0].id, 3).d.build;
const top = (core) => build(assemble({ ...base, core, tip: 'ball', assist: null, gm: [], charms: [] }));
const slab = (d) => d.slabs.find((q) => q.part === 'core');
const bumps = (R) => {
  const mid = (Math.max(...R) + Math.min(...R)) / 2;
  return R.reduce((n, v, i) => n + (v > mid && R[(i + R.length - 1) % R.length] <= mid ? 1 : 0), 0);
};
const list = Object.keys(CORES).filter((k) => CORES[k].teeth != null);
const odd = list.filter((k) => {
  const c = slab(top(k)).c;
  return CORES[k].teeth ? bumps(c.R) !== CORES[k].teeth || c.max < 0.0126 : c.max !== c.R[0];
});
ok(`${list.length} ratchets, each with the teeth in its name`, !odd.length, odd);
const [low, high] = ['r4_50', 'r4_80'].map((k) => (CORES[k] ? k : 'low')).map((k) => slab(top(k)));
ok('a taller one stands higher, and lifts the blade with it', high.zlo - low.zlo > 0.0029 && high.zhi - low.zhi > 0.0029, [
  low.zlo,
  high.zlo,
]);

// what a knock does
const knock = (lock, peak, clicks = 0) => {
  const out = { burst: 0 };
  const sim = { burstsOn: true, t: 5, events: [], burst: () => out.burst++ };
  const b = { id: 0, clicks, def: { lock } };
  Gimmicks.prototype.knocked.call({ sim, say() {}, pin: Gimmicks.prototype.pin }, b, peak, sim);
  return { ...out, clicks: b.clicks };
};
const [poor, best] = [Math.min(...list.map((k) => CORES[k].lock)), Math.max(...list.map((k) => CORES[k].lock))];
ok('the same knock loosens a poor lock and not the best one', knock(poor, 150).clicks === 1 && knock(best, 150).clicks === 0);
ok('a light one does nothing', knock(poor, 60).clicks === 0);
ok('with two pins gone it comes apart', knock(poor, 400, 2).burst === 1 && knock(poor, 400, 1).burst === 0);
finish();
