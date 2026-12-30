// Going back in time must land in exactly the same place: a battle rewound and played again ends up where it did the first time. Online play and the last-second save rest on this.
import { STARTERS } from '../../rogue/data.js';
import { RogueBaker } from '../../rogue/bake.js';
import { load, save } from '../../rogue/rewind.js';
import { assemble, Run } from '../../rogue/run.js';
import { finish, ok } from '../lib.mjs';

const where = (q) => q.sim.bodies.map((b) => [...b.s].join()).join('|') + q.sim.t;
let same = 0;
let different = 0;
const ends = {};
for (let k = 0; k < 14; k++) {
  const run = Run.start(STARTERS[k % 11].id, 300 + k * 7);
  const foe = run.foe({ y: 2, x: 0, type: 'fight', arena: ['xline', 'xsumo', 'classic', 'xring'][k % 4] });
  const top = (i) => {
    const s = assemble({
      ...run.d.build,
      blade: ['shatterglass', 'talon', 'raptor'][(k + i) % 3],
      tip: 'flat',
      core: 'tri',
      gm: k % 3 ? [] : ['split'],
    });
    s.blade.metal = ['glassy', 'ice', 'marble', 'diamond', 'titanium'][(k + i) % 5]; // some that shatter
    return s;
  };
  const battle = {
    ...run.battle(foe, { stance: 'slide', power: 1.05 }),
    specs: [top(0), top(1)],
    live: true,
    abilities: [[], []],
    twist: null,
  };
  const q = new RogueBaker(battle);
  let kept = null;
  for (let i = 0; i < 120 && !q.done; i++) {
    if (i === 30) kept = save(q);
    q.chunk(0.05);
    if (i === 33) {
      const first = where(q);
      load(kept);
      for (let j = 0; j < 4; j++) q.chunk(0.05);
      where(q) === first ? same++ : different++;
    }
    if (i % 25 === 3) q.hook.shove({ i: i % 2, abs: 1, v: 2.4, dir: [Math.cos(i), Math.sin(i)], d: 0, big: 3 });
  }
  const how = q.sim.over?.how || 'still spinning';
  ends[how] = (ends[how] || 0) + 1;
}
ok(`${same} battles rewound and played again the same (${JSON.stringify(ends)})`, same > 0 && !different, { same, different });
finish();
