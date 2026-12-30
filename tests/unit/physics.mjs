// The simulator against theory: tops in a vacuum, on ice, tipping over. The same list as `npm run check`.
import { CHECK_IDS, validate } from '../../lab.js';
import { finish, ok } from '../lib.mjs';

for (const id of CHECK_IDS) {
  const r = validate(id);
  ok(`${r.name}: ${(r.err * 100).toFixed(2)}% off`, r.pass, r);
}
finish();
