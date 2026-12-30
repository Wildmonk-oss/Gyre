// Every file the game asks for is there: imports, pictures, models, songs, style sheets. Missing ones only show up on the live link otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { AVATARS } from '../../rogue/data.js';
import { finish, ok, ROOT } from '../lib.mjs';

const here = (f) => fs.existsSync(path.join(ROOT, f));
const missing = [];
for (const dir of ['.', 'rogue', 'rogue/app']) {
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((n) => n.endsWith('.js'))) {
    const text = fs.readFileSync(path.join(ROOT, dir, f), 'utf8');
    for (const m of text.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(\s*)['"](\.{1,2}\/[^'"$]+\.[a-z0-9]+)['"]/g)) {
      const to = path.join(dir, m[1]);
      if (!here(to)) missing.push(`${dir}/${f} wants ${to}`);
    }
  }
}
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const m of html.matchAll(/href="(rogue\/[^"]+)"/g)) if (!here(m[1])) missing.push(`index.html wants ${m[1]}`);
for (const id in AVATARS) {
  for (const f of [`rogue/faces/${id}.webp`, `rogue/cuts/${id}.webp`, `rogue/models/${AVATARS[id].look}.glb`])
    if (!here(f)) missing.push(`${id} wants ${f}`);
}
ok('everything asked for is there', !missing.length, missing);
finish();
