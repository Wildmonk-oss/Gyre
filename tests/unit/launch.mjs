// How it is let go: a launch at an angle stays at one, and pays for it in spin. And the three kinds of top each have one they beat.
import { RogueBaker, STANCES } from '../../rogue/bake.js';
import { Run, assemble, fighter } from '../../rogue/run.js';
import { BEATS, Brawl, EDGE } from '../../rogue/brawl.js';
import { Fight } from '../../rogue/fight.js';
import { finish, ok } from '../lib.mjs';

const run = Run.start('ironrow', 5),
  base = { ...run.d.build, charms: [], gm: [], items: [], assist: null, blade: 'scythe', core: 'quad' },
  foe = run.foe({ y: 2, x: 0, type: 'fight', arena: 'xline' });
foe.arena = 'xline';
const cfg = run.battle(foe, { stance: 'bank', power: 1 });
// one top alone. What it leans, in degrees, and the spin it has left after so many seconds
const alone = (stance, t) => {
  const a = assemble({ ...base, tip: 'taper' }),
    pull = { stance, power: 1, angle: 1, shaky: 0 };
  const q = new RogueBaker({
    ...cfg,
    live: true,
    versus: true,
    grace: 0,
    specs: [a, a],
    pulls: [pull, pull],
    abilities: [[], []],
    worn: [null, null],
    twist: null,
    solo: true,
    seed: 1,
  });
  while (q.sim.t < t) q.chunk(0.05);
  const b = q.sim.bodies[0];
  return [(Math.acos(Math.min(1, b.s[21] ?? b.s[17])) * 180) / Math.PI, Math.abs(b.spin) / b.spin0];
};
const S = Object.fromEntries(Object.keys(STANCES).map((k) => [k, [alone(k, 0.6), alone(k, 5)]]));
ok('a steep launch is still tilted well after it lands', S.flash[0][0] > 12 && S.flat[0][0] < 3, [S.flash[0], S.flat[0]]);
ok('and comes up by itself', S.flash[1][0] < S.flash[0][0], [S.flash[0], S.flash[1]]);
ok(
  'leaning costs spin: the steepest pays the most, the level one the least',
  S.flash[1][1] < S.bank[1][1] && S.bank[1][1] < S.flat[1][1] && S.flat[1][1] - S.flash[1][1] > 0.04,
  Object.entries(S).map(([k, v]) => [k, v[1][1]]),
);
{
  const tip = { attack: 'flat', stamina: 'ball', defense: 'needle', balance: 'taper' };
  const edge = (a, b) => {
    const T = [a, b].map((k) => assemble({ ...base, tip: tip[k] })),
      f = new Fight(fighter({ ...base, tip: tip[a] }, T[0]), fighter({ ...base, tip: tip[b] }, T[1]), { live: 1, both: true });
    return new Brawl(
      f,
      [tip[a], tip[b]],
      T.map((t) => t.rule),
    ).edge;
  };
  for (const a in BEATS) ok(`${a} beats ${BEATS[a]}`, edge(a, BEATS[a])[0] === EDGE[a] && edge(a, BEATS[a])[1] === 1 && EDGE[a] > 1.2);
  ok('balance beats nobody and nobody beats it', edge('balance', 'attack').join() === '1,1' && edge('stamina', 'balance').join() === '1,1');
}
finish();
