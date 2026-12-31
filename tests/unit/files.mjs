// Every file the game asks for is there: imports, pictures, models, songs, style sheets. Missing ones only show up on the live link otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { AVATARS } from '../../rogue/data.js';
import { PLACES } from '../../rogue/places.js';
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
    // names filled in while playing, like `../spots/${id}.webp`: at least the folder has to be the right one
    for (const m of text.matchAll(/new URL\(\s*['"`](\.{1,2}\/[^'"`$]*\/)/g)) {
      const to = path.join(dir, m[1]);
      if (!here(to)) missing.push(`${dir}/${f} looks in ${to}`);
    }
  }
}
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const m of html.matchAll(/href="(rogue\/[^"]+)"/g)) if (!here(m[1])) missing.push(`index.html wants ${m[1]}`);
// the looks that wear their chunkier model, as avatar.js lists them
const ow = (fs.readFileSync(path.join(ROOT, 'rogue/avatar.js'), 'utf8').match(/OW_LOOKS = \[([^\]]*)\]/)?.[1] || '').match(/\w+/g) || [];
for (const id in AVATARS) {
  for (const f of [
    `rogue/faces/${id}.webp`,
    `rogue/cuts/${id}.webp`,
    `rogue/models/${AVATARS[id].look}.glb`,
    ...(ow.includes(AVATARS[id].look) ? [`rogue/models/${AVATARS[id].look}_ow.glb`] : []),
  ])
    if (!here(f)) missing.push(`${id} wants ${f}`);
}
// a painting for every place, and for everybody you can meet
for (const id of Object.keys(PLACES)) if (!here(`rogue/arenas/${id}.webp`)) missing.push(`the place ${id} wants a painting`);
const met = fs.readFileSync(path.join(ROOT, 'rogue/stalls.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'rogue/app/people.js'), 'utf8');
for (const m of met.matchAll(/(?:spot|readySpot)\('(\w+)'\)/g))
  if (!here(`rogue/spots/${m[1]}.webp`)) missing.push(`spot('${m[1]}') wants a painting`);
ok('everything asked for is there', !missing.length, missing);
finish();
