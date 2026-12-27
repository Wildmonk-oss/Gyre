// One controlled strike between two materials. Run: node examples/hit.mjs steel zinc
import { PRESETS, METALS, impact, clone } from '../engine/index.js';

const [m1 = 'steel', m2 = 'zinc'] = process.argv.slice(2);
for (const m of [m1, m2]) if (!METALS[m]) { console.error(`No material called ${m}. Try: ${Object.keys(METALS).join(', ')}`); process.exit(1); }
const top = m => { const t = clone(PRESETS[0]); t.blade.metal = m; return t; };
console.log(`${METALS[m1].name} meets ${METALS[m2].name} at 1 m/s, both at 9,000 rpm`);
const r = impact({ a: top(m1), b: top(m2), v: 1, n: 16 });
console.log(`Peak force ${r.peak.toFixed(0)} N on average. ${r.loss.toFixed(2)} J lost. Spin lost: ${r.spinA.toFixed(0)} rpm (${m1}), ${r.spinB.toFixed(0)} rpm (${m2}).`);
