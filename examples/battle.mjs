// The smallest useful program: two tops, one bowl, and what happened. Run: node examples/battle.mjs
import { PRESETS, ARENA_PRESETS, Baker, clone } from '../engine/index.js';

const a = clone(PRESETS[0]), b = clone(PRESETS[4]);
b.blade.metal = 'titanium';

const run = new Baker({ specs: [a, b], arena: ARENA_PRESETS.basin, seed: 7, launch: { rpm: 9400, kind: 'string', scatter: 1 } });
const hits = []; let c;
do { c = run.chunk(0.1); hits.push(...c.ev.filter(e => e.type === 'hit')); } while (!c.over && c.t1 < 200);

const hard = hits.reduce((m, h) => Math.max(m, h.peak), 0);
console.log(`${a.name} (${a.blade.metal}) against ${b.name} (${b.blade.metal})`);
console.log(c.over.winner < 0 ? 'Draw' : `${[a, b][c.over.winner].name} wins: ${c.over.how}, ${c.over.t.toFixed(1)} s, ${hits.length} hits, hardest ${hard.toFixed(0)} N`);
