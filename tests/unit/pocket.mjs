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
  fast.in && (fast.alive || fast.back || fast.out < 40),
  fast,
);
ok('one with no spin left is out, by the pocket', !slow.alive && slow.fin === 'Ring out', slow);

// nothing leaves by the ceiling: thrown up and out at it as hard as anything throws, over and over, in every kind of ring that has one
const over = [];
for (const id of ['xline', 'xring', 'xinf', 'xgates']) {
  foe.arena = id;
  const q = new RogueBaker({
    ...run.battle(foe, { stance: 'bank', power: 1 }),
    live: true,
    versus: true,
    abilities: [[], []],
    twist: null,
  });
  const s = q.sim,
    ar = s.arena;
  for (let i = 0; i < 90 && !q.done; i++) {
    if (i > 15 && i % 6 === 0)
      for (const k of [0, 1]) {
        const b = s.bodies[k].s,
          a = i * 1.7 + k * 3;
        b[3] = Math.cos(a) * 2.4;
        b[4] = Math.sin(a) * 2.4;
        b[5] = 2.6;
      }
    q.chunk(0.05);
    for (const b of s.bodies.slice(0, 2)) if (b.fin === 'Fly out' || b.s[2] > ar.lid.zo + 0.02) over.push([id, s.t, b.fin, b.s[2]]);
  }
}
ok('nothing gets out past the dome', !over.length, over);
finish();
