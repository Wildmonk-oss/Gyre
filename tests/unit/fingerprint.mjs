// Twelve fixed battles, and one number for where everything ended up. If you did not mean to change how tops move, it must not change.
// If you did mean to: node tests/unit/fingerprint.mjs --keep
import fs from 'node:fs';
import { RogueBaker } from '../../rogue/bake.js';
import { STARTERS } from '../../rogue/data.js';
import { assemble, Run } from '../../rogue/run.js';
import { finish, ok, ROOT } from '../lib.mjs';

const FILE = ROOT + '/tests/unit/fingerprint.txt';
const RINGS = ['xline', 'xtight', 'xring', 'xinf', 'xdouble', 'xgates', 'xsumo', 'xturn', 'hex', 'delta', 'classic', 'sumo'];
const TOPS = [
  ['scythe', 'titanium', 'flat', 'penta', 'slash'],
  ['rampart', 'magnet', 'needle', 'quad', null],
  ['talon', 'ice', 'dash', 'nona', 'wheel'],
  ['halo', 'carbide', 'bearing', 'nona', 'free'],
  ['lotus', 'superball', 'taper', 'tri', 'heavy'],
  ['bulwark', 'gallium', 'orb', 'quad', 'dual'],
  ['raptor', 'aluminium', 'rubber', 'r0_60', null],
];
const float = new Float64Array(1);
const bits = new BigUint64Array(float.buffer);
let sum = 0n;
const mix = (v) => {
  float[0] = v;
  sum = (sum * 1000003n + bits[0]) % ((1n << 61n) - 1n);
};
for (let k = 0; k < 12; k++) {
  const run = Run.start(STARTERS[k % 11].id, 9000 + k);
  const foe = run.foe({ y: 2, x: 0, type: 'fight', arena: RINGS[k] });
  foe.arena = RINGS[k];
  const top = (i) => {
    const [blade, metal, tip, core, assist] = TOPS[(k + i) % 7];
    const s = assemble({ ...run.d.build, blade, tip, core, assist, gm: i ? ['mail'] : ['coil', 'roller'] });
    s.blade.metal = metal; // the game only uses one, the engine knows them all
    return s;
  };
  const pulls = [
    { stance: 'slide', power: 1, angle: k },
    { stance: 'bank', power: 1, angle: k + 3 },
  ];
  const q = new RogueBaker({
    ...run.battle(foe, { stance: 'bank', power: 1 }),
    specs: [top(0), top(3)],
    live: true,
    seed: 77 + k,
    abilities: [[], []],
    worn: [null, null],
    twist: null,
    pulls,
  });
  while (q.sim.t < 2.5 && !q.done && !q.sim.over) q.chunk(0.05);
  for (const b of q.sim.bodies) [...b.s, b.spin, b.tipV].forEach(mix);
  mix(q.sim.n);
}
const now = sum.toString(36);
if (process.argv.includes('--keep')) fs.writeFileSync(FILE, now + '\n');
const was = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').trim() : '';
ok('the tops move exactly as they did', now === was, { was, now });
finish();
