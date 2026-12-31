// What the top does for whoever rides it: Attack hits hard and pays for it, Stamina dashes and swings cheaply, Defence takes less and blocks better.
import { build } from '../../parts.js';
import { makeText } from '../../rogue/plain.js';
import { BLADES, STARTERS } from '../../rogue/data.js';
import { assemble, fighter, Run } from '../../rogue/run.js';
import { makeOf } from '../../rogue/xparts.js';
import { finish, ok } from '../lib.mjs';

const [mid, atk, def, sta] = [
  [82, 62, 66, 20],
  [120, 45, 40, 20],
  [55, 95, 70, 20],
  [45, 55, 120, 20],
].map(makeOf);
ok(
  'an even top changes nothing',
  ['pow', 'swing', 'again', 'far', 'tough', 'guard', 'spd'].every((k) => Math.abs(mid[k] - 1) < 0.02) && mid.tax === 0,
  mid,
);
ok('Attack hits harder than any other', atk.pow > 1.15 && atk.pow > def.pow && atk.pow > sta.pow, [atk.pow, def.pow, sta.pow]);
ok('and pays more for each swing, even one that lands', atk.swing > 1.2 && atk.tax > 0 && !def.tax && !sta.tax, atk);
ok('Stamina dashes again sooner and swings cheaply', sta.again < 0.75 && sta.again < def.again && sta.swing < 0.85, sta);
ok('Defence takes less from hits', def.tough > 1.12 && def.tough > sta.tough && def.tough > atk.tough, [def.tough, sta.tough, atk.tough]);
ok('and its guard lasts longer and lets less through', def.guard > 1.25 && def.chip < sta.chip && def.chip < atk.chip, def);
const wild = [makeOf([999, 999, 999, 999]), makeOf([-99, -99, -99, -99]), makeOf(null)];
ok(
  'no top can push it past sense',
  wild.every((m) => m.swing > 0.4 && m.swing <= 1.5 && m.again >= 0.5 && m.tough >= 0.8 && m.chip >= 0.03 && m.guard >= 0.6),
  wild,
);
ok(
  'each is told in words',
  /harder/.test(makeText(atk)) && /often/.test(makeText(sta)) && /less from hits/.test(makeText(def)) && /even top/.test(makeText(mid)),
  [makeText(atk), makeText(sta), makeText(def)],
);
// the whole way through: two real tops, the same rider
const b = { ...Run.start(STARTERS[0].id, 3).d.build, gm: [], assist: null, charms: [], items: [] };
const F = Object.keys(BLADES)
  .map((blade) => ({ ...b, blade }))
  .map((q) => ({ q, s: assemble(q) }))
  .map(({ q, s }) => ({ a: s.total[0], f: fighter(q, s), d: build(s) }))
  .sort((p, q) => p.a - q.a);
ok('changing only the blade changes the fighter', F.at(-1).f.pow > F[0].f.pow * 1.1 && F.at(-1).f.make.swing > F[0].f.make.swing, [
  F[0].f.make,
  F.at(-1).f.make,
]);
const g = F.map((q) => q.d.m * 1000);
ok('and a whole top weighs what a real one does (40 to 50 g)', Math.min(...g) > 40 && Math.max(...g) < 50, [
  Math.min(...g),
  Math.max(...g),
]);
finish();
