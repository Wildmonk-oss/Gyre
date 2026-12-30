// Every name used exists, in every file. This is what catches a function left behind when code moves from one file to another.
import { ESLint } from 'eslint';
import { finish, ok, ROOT } from '../lib.mjs';

const results = await new ESLint({ cwd: ROOT }).lintFiles(['.']);
const wrong = results.flatMap((r) =>
  r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.slice(ROOT.length + 1)}:${m.line} ${m.message}`),
);
ok(`${results.length} files, no missing names`, results.length > 50 && !wrong.length, wrong.slice(0, 8));
finish();
