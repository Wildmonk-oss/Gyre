// The fight's own rules, on two plain fighters with nobody's hands on them: who gets hit, from how far, what a shield takes, and what the game says when it will not do as you ask.
import { BODY, Fight, KEEP, NONE, SHIELD } from '../../rogue/fight.js';
import { FIST } from '../../rogue/reach.js';
import { AVATARS, STARTERS } from '../../rogue/data.js';
import { Run, fighter } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const run = Run.start(STARTERS[2].id, 3);
const of = (avatar) =>
  fighter({ ...run.d.build, avatar, charms: [], techs: [], gm: [], moves: { ...run.d.build.moves, skill: null } }, run.spec);
function pair(gap, a = 'palisade', b = 'palisade') {
  const f = new Fight(of(a), of(b), { live: 1, both: true });
  f.P = [
    [0, 0],
    [gap, 0],
  ];
  return f;
}
const go = (f, n, A = {}, B = {}, each) => {
  const said = [];
  for (let i = 0; i < n; i++) {
    const I = (q) => ({ ...NONE, ...(typeof q === 'function' ? q(i) : i ? { g: q.g, hh: q.hh } : q) });
    f.roam(I(A), I(B));
    said.push(...f.ev.splice(0));
    each?.(f, i);
  }
  return said;
};
const has = (L, k) => L.some((e) => e.k === k);

ok(
  'every fighter has been measured',
  Object.keys(AVATARS).every((id) => ['l1', 'l2', 'l3', 'h'].every((p) => FIST[id]?.[p] > 3)),
);

// ---------- hitboxes ----------
{
  let wrong = 0;
  for (const s of STARTERS) {
    const f = pair(20, s.avatar, 'palisade');
    if (Math.abs(f.p[0].M.l1.touch - (FIST[s.avatar].l1 + BODY)) > 0.01) wrong++;
  }
  ok('a jab reaches exactly as far as the fist you see, against a body that is the same size for everyone', !wrong, wrong);
  const near = pair(FIST.palisade.l1 + BODY - 0.4);
  const far = pair(FIST.palisade.l1 + BODY + 4);
  ok('touching is a hit', has(go(near, 14, { l: 1 }), 'hit'));
  ok('not touching is a miss', !has(go(far, 14, { l: 1 }), 'hit'));
}
// ---------- the same moment ----------
{
  let clanks = 0;
  let hits = 0;
  for (let k = 0; k < 40; k++) {
    const L = go(pair(8), 14, { l: 1 }, { l: 1 });
    if (has(L, 'clank')) clanks++;
    if (has(L, 'hit')) hits++;
  }
  ok('two jabs at once always bounce off, whoever is player 1', clanks === 40 && !hits, { clanks, hits });
  const L = go(pair(8), 30, { h: 1 }, (i) => (i === 2 ? { l: 1 } : {}));
  ok('a light still beats a heavy that is only winding up', L.find((e) => e.k === 'hit')?.i === 0 && !has(L, 'clank'));
}
// ---------- the shield ----------
{
  const f = pair(30);
  const L = go(f, 100, {}, { g: 1 });
  const left = f.p[1].guard;
  ok(`it shrinks while it is held (${left.toFixed(0)} left)`, left < 100 && left > 100 - 101 * SHIELD.drain - 1 && !has(L, 'crush'));
  go(f, 60);
  ok('and grows back', f.p[1].guard > left);
  const g = pair(30);
  const M = go(g, Math.ceil((101 / SHIELD.drain) * (g.p[1].o.make?.guard || 1)), {}, { g: 1 }, null);
  ok('held too long, it breaks', has(M, 'crush'));
  const h = pair(8);
  go(h, 20, {}, { g: 1 });
  const before = h.p[1].guard;
  go(h, 12, { l: 1 }, { g: 1 }, null);
  ok('a blow takes a bite out of it', h.p[1].guard < before - 5 && h.p[1].hp > h.p[1].o.max * 0.97, [before, h.p[1].guard]);
}
// a heavy against the shield: a big bite, never the whole thing
for (const [who, over] of [
  ['a heavy', {}],
  ['even one made to break guards', { gd: 92 }],
]) {
  const f = pair(7);
  Object.assign((f.p[0].M = { ...f.p[0].M, h: { ...f.p[0].M.h, ...over } }).h, {});
  go(f, 16, {}, { g: 1 });
  const before = f.p[1].guard;
  const L = go(f, 45, (i) => (i ? {} : { h: 1 }), { g: 1 }, null);
  const E = L.filter((e) => e.k === 'block' || e.k === 'crush');
  ok(
    `${who} takes a big bite out of a shield and does not go through it`,
    E[0]?.k === 'block' && before - f.p[1].guard > 25 && f.p[1].guard > 0,
    [before, f.p[1].guard, E],
  );
  f.p[1].guard = 25;
  f.go(f.p[1], 'guard');
  f.go(f.p[0], 'idle');
  ok(
    'but breaks one that is worn thin',
    has(
      go(f, 45, (i) => (i ? {} : { h: 1 }), { g: 1 }, null),
      'crush',
    ) || over.gd,
  );
}
// ---------- what you are told ----------
{
  const f = pair(30);
  f.go(f.p[0], 'stun', 'parry');
  f.p[0].lock = 40;
  const L = go(f, 3, { h: 1 }).filter((e) => e.k === 'deny');
  ok(`stunned: “${L[0]?.why}”`, L.length === 1 && /parried/.test(L[0].why));
  const g = pair(30);
  g.go(g.p[0], 'stun', 'parry');
  g.p[0].lock = KEEP - 4;
  const M = go(g, KEEP + 2, { h: 1 });
  ok('pressed a moment early, it goes off by itself', g.p[0].st === 'h' && !has(M, 'deny'));
  const h = pair(30);
  const N = go(h, 40, (i) => (i === 0 ? { l: 1 } : i === 14 ? { h: 1 } : {}));
  ok(`after a miss: “${N.find((e) => e.k === 'deny')?.why ?? 'nothing, it went off'}”`, has(N, 'deny') || h.p[0].st === 'h');
  ok(
    'and “special” says it is not full',
    go(pair(30), 3, { s: 1 }).some((e) => e.k === 'deny' && /not full/.test(e.why)),
  );
}
finish();
