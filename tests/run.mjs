// Runs the tests, each in a process of its own.
//   npm test                     the quick ones: about two minutes
//   npm run test:all             all of them, with whole matches and online play: about a quarter of an hour
//   node tests/run.mjs saves     just the ones with that in their name
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const SLOW = ['pace', 'lesson', 'match', 'two', 'online', 'robot'];
const all = ['unit', 'browser'].flatMap((d) =>
  fs
    .readdirSync(path.join(ROOT, 'tests', d))
    .filter((f) => f.endsWith('.mjs'))
    .map((f) => `${d}/${f}`),
);
const want = process.argv[2] || 'quick';
const slow = (f) => SLOW.includes(path.basename(f, '.mjs'));
const list = all.filter((f) => (want === 'all' ? true : want === 'quick' ? !slow(f) : f.includes(want)));
if (!list.length) {
  console.log(`No test has "${want}" in its name. There are: ${all.join(', ')}`);
  process.exit(1);
}
const bad = [];
for (const f of list) {
  const t = Date.now();
  console.log(`\n== ${f}`);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tests', f)], { stdio: 'inherit', timeout: 15 * 60000 });
  if (r.status !== 0) bad.push(f);
  console.log(`   ${((Date.now() - t) / 1000).toFixed(0)} s`);
}
console.log(bad.length ? `\nFAILED: ${bad.join(', ')}` : `\nAll ${list.length} passed.`);
process.exit(bad.length ? 1 : 0);
