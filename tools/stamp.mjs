// The stamp of what is being sent out: one number for all the code and styles together, in build.json. The page looks at it before it starts, and fetches everything again
// when it is not the one it has, so nobody plays an old copy their browser kept. After changing anything: npm run stamp
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'tests', 'tools', 'docs', '.git', '.github']);
const walk = (d) =>
  fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => {
    if (SKIP.has(e.name) || e.name.startsWith('.')) return [];
    const f = path.posix.join(d, e.name);
    return e.isDirectory() ? walk(f) : /\.(js|css)$/.test(e.name) && f !== 'rogue/version.js' ? [f] : [];
  });
export function stamp() {
  const h = createHash('sha256');
  for (const f of [...walk('.'), 'index.html'].sort())
    h.update(f)
      .update('\0')
      .update(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n'));
  return h.digest('hex').slice(0, 12);
}
// the number people see (bottom right on the title, and where friends meet). It goes up by one with every new stamp, and it is in the code itself, so it says what is really running
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const was = JSON.parse(fs.readFileSync(path.join(ROOT, 'build.json'), 'utf8')),
    build = stamp(),
    n = was.build === build ? was.n : (was.n || 0) + 1;
  fs.writeFileSync(path.join(ROOT, 'build.json'), JSON.stringify({ build, n }) + '\n');
  fs.writeFileSync(path.join(ROOT, 'rogue/version.js'), `// Written by tools/stamp.mjs (npm run stamp).\nexport const VERSION = ${n};\n`);
  console.log('version', n, build);
}
