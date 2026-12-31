// What the top does for whoever rides it: Attack hits hard and pays for it, Stamina dashes and swings cheaply, Defence takes less and blocks better.
import { build } from '../../parts.js';
import { makeText } from '../../rogue/plain.js';
import { BLADES, STARTERS } from '../../rogue/data.js';
import { assemble, fighter, Run } from '../../rogue/run.js';
import { makeOf } from '../../rogue/xparts.js';
import { BODY, Fight, FLOW, NONE } from '../../rogue/fight.js';
import { FIST } from '../../rogue/reach.js';
import { finish, ok } from '../lib.mjs';

const [mid, atk, def, sta] = [
  [76, 70, 62, 20],
  [115, 52, 38, 20],
  [50, 104, 66, 20],
  [40, 62, 116, 20],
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
  /harder/.test(makeText(atk)) &&
    /often/.test(makeText(sta)) &&
    /less from hits/.test(makeText(def)) &&
    /^Balanced \(100%\)/.test(makeText(mid)),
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
ok('and a whole top weighs what a real one does (35 to 51 g)', Math.min(...g) > 34 && Math.max(...g) < 52, [
  Math.min(...g),
  Math.max(...g),
]);
// ---- Balance: what it gets for changing what it does ----
ok('Balance is for even tops only', mid.flow === 1 && !atk.flow && !def.flow && !sta.flow, [mid.flow, atk.flow, def.flow, sta.flow]);
const man = (make) => ({
  ...F[0].f,
  avatar: 'palisade',
  make: { ...mid, ...make },
  pow: 1,
  grd: 1,
  max: 4000,
  tech: [],
  charm: [],
  gm: [],
});
const duel = (m0, m1 = { flow: 0 }) => {
  const f = new Fight(man(m0), man(m1), { live: 1, both: true });
  f.P = [
    [0, 0],
    [FIST.palisade.l1 + BODY - 0.4, 0],
  ];
  f.roam({ ...NONE }, { ...NONE });
  return f;
};
// what is pressed is pressed once; the shield is held
const run = (f, n, a, b = {}) => {
  const E = [];
  for (let i = 0; i < n; i++) {
    const I = (q) => ({ ...NONE, ...(i ? { g: q.g || 0 } : q) });
    f.roam(I(a), I(b));
    E.push(...f.ev.splice(0));
  }
  return E;
};
const hurt = (flow, boost) => {
  const f = duel({ flow });
  if (boost) f.flow(f.p[0], 'swing');
  return run(f, 40, { l: 1 }).find((e) => e.k === 'hit')?.d;
};
ok('a swing after a block hits 20% harder', Math.abs(hurt(1, true) / hurt(1, false) - 1 - FLOW.swing) < 0.01, [
  hurt(1, true),
  hurt(1, false),
]);
ok('and does nothing for the rest', hurt(0, true) === hurt(0, false));
{
  const f = duel({ flow: 1 });
  f.p[0].dcd = 100;
  let at = null;
  for (let i = 0; i < 40 && at == null; i++) if (run(f, 1, i ? {} : { l: 1 }).some((e) => e.k === 'hit')) at = f.p[0].dcd;
  ok('landing one has the next dash nearly ready', at != null && at <= 10 && f.p[0].boost === 'dash', at);
  run(f, 90, {});
  ok('a boost runs out', f.p[0].boost === null);
  const g = duel({ flow: 1 });
  run(g, 1, { d: 1 });
  ok('a dash strengthens the guard', g.p[0].boost === 'guard' && g.tone(g.p[0]) === 'guard', g.p[0].boost);
  const h = duel({ flow: 0 }, { flow: 1 });
  run(h, 12, {}, { g: 1 }); // past the moment that would turn it
  const E = run(h, 30, { l: 1 }, { g: 1 });
  ok('a block sets up the swing', E.some((e) => e.k === 'block') && h.p[1].boost === 'swing', [E.map((e) => e.k), h.p[1].boost]);
  const left = (boost) => {
    const k = duel({ flow: 0 }, { flow: 1 });
    run(k, 12, {}, { g: 1 });
    if (boost) k.flow(k.p[1], 'guard');
    run(k, 30, { l: 1 }, { g: 1 });
    return [k.p[1].guard, k.p[1].hp];
  };
  const [w, n] = [left(true), left(false)];
  ok('a strengthened guard loses less, and less gets through', w[0] > n[0] && w[1] > n[1], [w, n]);
}
finish();
