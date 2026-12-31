// build.json says what is out. With an old stamp, players go on with the copy their browser kept.
import fs from 'node:fs';
import { stamp } from '../../tools/stamp.mjs';
import { VERSION } from '../../rogue/version.js';
import { finish, ok, ROOT } from '../lib.mjs';

const B = JSON.parse(fs.readFileSync(ROOT + '/build.json', 'utf8'));
ok('the stamp is of this code (npm run stamp)', B.build === stamp());
ok('and the number people see goes with it', B.n === VERSION, [B.n, VERSION]);
finish();
