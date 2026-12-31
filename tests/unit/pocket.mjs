// A top in a pocket is still in the round until it stops spinning there, and nothing but its own shape and spin gets it out.
import { RogueBaker } from '../../rogue/bake.js';
import { STARTERS } from '../../rogue/data.js';
import { scaleSpin } from '../../rogue/gimmicks.js';
import { Run } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const run = Run.start(STARTERS[5].id, 5);
const foe = run.foe({ y: 2, x: 0, type: 'fight', arena: 'xline' });
foe.arena = 'xline';
function drop(share) {
  const q = new RogueBaker({
    ...run.battle(foe, { stance: 'bank', power: 1 }),
    live: true,
    versus: true,
    abilities: [[], []],
    twist: null,
  });
  for (let i = 0; i < 65; i++) q.chunk(0.1); // past the opening, when nobody can be out yet
  const s = q.sim,
    ar = s.arena,
    b = s.bodies[0],
    g = ar.gap[0],
    a = g[0] + g[1] / 2,
    r = (ar.polar(a, ar.R) + ar.polar(a, ar.tub.back)) / 2;
  b.s[0] = Math.cos(a) * r;
  b.s[1] = Math.sin(a) * r;
  b.s[2] = ar.hR + 0.004 + b.def.zc - b.def.zlo; // let go just above the edge, so it finds its own way down
  b.s[3] = b.s[4] = b.s[5] = 0;
  if (share < 1) scaleSpin(b, share);
  q.hook.g[0].was = 0;
  s.bodies[1].active = false; // nobody else about
  const ev = [];
  let out = 0;
  for (let i = 0; i < 40 && b.alive && !q.done; i++) {
    ev.push(...q.chunk(0.1).ev.filter((e) => e.type === 'pit' && e.a === 0));
    out = Math.abs(b.spin);
  }
  return { alive: b.alive, fin: b.fin, in: ev.some((e) => !e.back), back: ev.some((e) => e.back), out, t: s.t };
}
const fast = drop(1),
  slow = drop(0.03);
ok(
  'a fast one is seen to fall in, and the pocket does not end it while it spins',
  fast.in && (fast.alive || fast.fin === 'Fly out' || fast.out < 40),
  fast,
);
ok('one with no spin left is out, by the pocket', !slow.alive && slow.fin === 'Ring out', slow);
finish();
