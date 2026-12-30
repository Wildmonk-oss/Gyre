// Whole runs with no screen: walks the map, wins and loses, does business with everyone, and checks that nothing goes missing, negative or round in circles.
//   node tests/unit/runs.mjs 300      more of them
import { rng } from '../../physics.js';
import { STARTERS } from '../../rogue/data.js';
import { assemble, makeMap, mendSave, ROWS, Run } from '../../rogue/run.js';
import * as T from '../../rogue/trade.js';
import { finish, ok } from '../lib.mjs';

const RUNS = +process.argv[2] || 60;
const wrong = [];
const bad = (what, detail) => wrong.push([what, detail]);
const FIGHTS = ['fight', 'elite', 'legend', 'boss', 'mini'];
let finished = 0;

// true if the state of a run still makes sense
function sane(run, after) {
  const d = run.d;
  if (d.scrap < 0 || !Number.isInteger(d.scrap)) bad(`scrap after ${after}`, d.scrap);
  if (d.hand.length > 5 || d.hand.some((i) => !d.rings.includes(i)) || new Set(d.rings).size !== d.rings.length)
    bad(`rings after ${after}`, [d.hand, d.rings]);
  if (!assemble(d.build).ok) bad(`a top that cannot be built after ${after}`, d.build);
  if (!mendSave(JSON.parse(JSON.stringify(d)))) bad(`a save that will not open after ${after}`, d.pend);
}

const visit = {
  shop(run, r) {
    const d = run.d;
    d.turns = 0;
    d.stock = run.stock();
    if (d.stock.length < 5) bad('a bare shop', d.stock);
    if (r() < 0.3) T.restock(run);
    for (const q of d.stock) {
      if (q.sold || d.scrap < q.cost || r() > 0.6) continue;
      d.scrap -= q.cost;
      q.sold = true;
      run.take(q);
    }
  },
  dojo(run, r, node) {
    const d = run.d;
    d.dojo = run.dojo();
    if (d.dojo.L.length < 2) bad('a trainer with nothing to teach', d.dojo);
    const lesson = d.dojo.L[0];
    if (d.scrap >= lesson.cost) {
      d.scrap -= lesson.cost;
      run.take(lesson);
    }
    T.drill(run, T.known(run)[0]);
    const lives = d.lives;
    run.settle({ ...run.foe(node, 'fight'), spar: true }, r() < 0.5, null, {});
    if (d.lives !== lives) bad('sparring cost a life', [lives, d.lives]);
  },
  altar(run, r) {
    const gifts = T.gifts(run);
    if (!gifts.length) return;
    const given = T.give(
      run,
      gifts
        .sort(() => r() - 0.5)
        .slice(0, 1 + Math.floor(r() * 2))
        .map((q) => q.id),
    );
    if (given.good && given.L.length < 3) bad('fewer than three blessings', given.L);
    if (given.good) run.take(given.L[0]);
  },
  rest(run, r) {
    const d = run.d;
    run.heal();
    weld: for (let i = 0; i < d.bag.length; i++) {
      for (let j = i + 1; j < d.bag.length; j++) {
        if (!T.canWeld(run, i, j)) continue;
        const was = T.rarOf(d.bag[i]);
        const made = T.weld(run, i, j);
        if (!made) bad('a weld that came to nothing', d.bag);
        else if (T.rarOf(made) <= was) bad('a weld no rarer than what went in', made);
        break weld;
      }
    }
    if (T.build(run, T.BUILDS[Math.floor(r() * T.BUILDS.length)], true) && d.built) T.keepBuilt(run, 0);
  },
  event(run, r, node, k) {
    const d = run.d;
    const id = run.event();
    if (id === 'kid') {
      d.kid = { at: d.wins + 2 };
      run.take({ k: 'ring', id: 'cap' });
    }
    if (id === 'capsule') {
      const q = run.draw(['ring'], run.rnd(), 'machine');
      if (q) run.take(q);
    }
    if (id === 'bet' && d.scrap >= T.STAKE) {
      d.scrap -= T.STAKE;
      d.bet = { id: Object.keys(T.BETS)[k % 3] };
    }
  },
};

for (let k = 0; k < RUNS; k++) {
  const r = rng(k * 77 + 5);
  const run = Run.begin(STARTERS[k % 11].id, 1 + k * 911);
  const d = run.d;
  d.draft = { i: 0 };
  run.draftRoll();
  run.draftPick(d.draft.offer.slice(0, 3).map((q) => q.id));
  run.draftPick(k % 3);
  run.draftPick([0, 1]);
  run.draftPick(0);
  for (let step = 0; step < 60; step++) {
    const ways = run.open();
    if (!ways.length) {
      bad('nowhere to go', d.at);
      break;
    }
    const [y, x] = ways[Math.floor(r() * ways.length)];
    if (r() < 0.3) run.scout(y, x);
    const node = run.enter(y, x);
    if (!FIGHTS.includes(node.type)) (visit[node.type] || visit.event)(run, r, node, k);
    else {
      const foe = run.meet(node);
      const won = r() < 0.8;
      if (run.settle(foe, won, null, { theirs: Math.floor(r() * 4), bursts: r() < 0.4 ? 1 : 0 }).dead) break;
      if (!won) {
        if (node.type === 'boss') d.at = [ROWS - 2, 0];
        continue;
      }
      d.offer = run.offers(foe);
      if (!d.offer.length || d.offer.some((q) => !q)) bad('an empty reward', d.offer);
      if (run.ring('again')) {
        const n = d.offer.length;
        if (run.again(foe).length !== n) bad('a second look with fewer rewards', d.offer);
      }
      run.loot(foe);
      const best = [...d.offer].sort((a, b) => b.rarity - a.rarity)[0];
      run.take(best);
      if (best.k !== 'avatar' && d.bag.length && r() < 0.7) run.fit(d.bag.length - 1);
      if (node.type === 'boss' && !run.nextAct()) {
        finished++;
        break;
      }
    }
    while (d.bag.length > 6) T.smash(run, 0);
    sane(run, node.type);
  }
}
ok(`${RUNS} runs, ${finished} of them to the end`, finished > 0 && !wrong.length, wrong.slice(0, 5));

// building parts and breaking them down again must never make scrap, even with every ring for it
for (const act of [0, 1, 2]) {
  const run = Run.begin(STARTERS[0].id, 5);
  const d = run.d;
  d.act = act;
  d.rings = d.hand = ['magpie', 'tinker', 'loaded'];
  d.scrap = 1e6;
  let n = 0;
  for (; n < 400 && T.build(run, 'any', true); n++) {
    if (d.built) {
      const [a, b] = d.built.map((q) => T.worth(run, q));
      T.keepBuilt(run, a > b ? 0 : 1);
    }
    while (d.bag.length) T.smash(run, 0);
  }
  const each = (d.scrap - 1e6) / n;
  ok(`act ${act + 1}: a part built and broken down costs ${(-each).toFixed(1)} scrap`, each < 0);
}

// you can always reach a trainer and Doctor Sable
let without = 0;
for (let i = 0; i < 300; i++) {
  const types = makeMap(i % 3, rng(i + 1))
    .flat()
    .map((n) => n.type);
  if (!types.includes('dojo') || !types.includes('altar')) without++;
}
ok('every map has a trainer and an altar', !without, without);
finish();
