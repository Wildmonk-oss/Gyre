// The practice match, step by step, by hands that do what it says. On a computer and on a phone.
import { browser, DESK, draw, finish, ok, open, PHONE, photo, serve, SIDEWAYS, until, wait } from '../lib.mjs';

const site = await serve();
const b = await browser();
const sizes = { computer: DESK, phone: PHONE, sideways: SIDEWAYS };
for (const name of process.env.ONLY ? [process.env.ONLY] : ['computer', 'phone']) {
  const page = await open(b, site.url, { size: sizes[name], store: { run: { mine: 1 } } });
  const kept = await page.evaluate(() => localStorage.getItem('gyrebound.run'));
  await page.evaluate(() => __gb.acts.learn());
  await page.waitForSelector('#launch', { timeout: 90000 });
  await page.waitForSelector('#lesson:not([hidden])', { timeout: 90000 });
  await photo(page, `lesson-${name}-0`);
  await draw(page, false);
  await page.evaluate(() => {
    // hands: they press what the step on screen asks for
    self.HEADS = [];
    self.HANDS = setInterval(() => {
      const g = __gb,
        head = document.querySelector('#lesson:not([hidden]) h3')?.textContent;
      if (head && self.HEADS.at(-1) !== head) self.HEADS.push(head);
      if (g.mode === 'prep' && !g.lg) return document.querySelector('#launch [data-a=rip]') && g.acts.rip();
      if (g.mode === 'prep') return g.lg.tap();
      const f = g.bt?.f;
      if (!f) return;
      if (!g.bt.sta) return /moves of its own/.test(head) && g.acts.ab(0);
      const P = f.P,
        d = [P[1][0] - P[0][0], P[1][1] - P[0][1]],
        l = Math.hypot(...d) || 1;
      g.bt.stick = l > 7.3 && !/^Shield/.test(head) ? [d[0] / l, d[1] / l] : null;
      for (const k of 'lhdtg') g.lift(k);
      if (/^Light/.test(head) && l < 7.8) g.press('l');
      if (/^Heavy/.test(head) && l < 7.8) g.press('h');
      if (/^The arrow/.test(head))
        self.DASHED ? l < 7.8 && g.press('l') : ((self.DASHED = 1), (g.bt.stick = [d[0] / l, d[1] / l]), g.press('d'));
      if (/^Shield/.test(head)) g.press('g');
      if (/shielding/.test(head) && l < 7.8) g.press('t');
    }, 120);
  });
  const see = async (word, tag) => {
    const at = await until(page, (w) => self.HEADS.some((h) => h.startsWith(w)), 200, word);
    ok(`${name}: ${word}`, !!at, await page.evaluate(() => [self.HEADS, __gb.mode, __gb.bt?.f?.p.map((q) => q.st)]));
    if (at) await photo(page, `lesson-${name}-${tag}`);
    return at;
  };
  for (const [w, t] of [
    ['The tops hit', 1],
    ['Light', 2],
    ['Heavy', 3],
    ['The arrow', 4],
    ['Shield', 5],
    ['Now he is the one', 6],
    ['Your top has', 7],
    ['When is', 8],
    ['Now he fights', 9],
    ['That is all', 10],
  ])
    if (!(await see(w, t))) break;
  await page.evaluate(() => clearInterval(self.HANDS));
  await page.evaluate(() => (document.querySelector('#lesson [data-a=lquit]') || document.querySelector('#ui [data-a=title]'))?.click());
  await wait(500);
  ok(
    `${name}: leaving goes back to the title and takes the lesson with it`,
    await page.evaluate(() => !!document.querySelector('#title') && !document.querySelector('#lesson')),
  );
  ok(`${name}: nothing was saved over your run`, (await page.evaluate(() => localStorage.getItem('gyrebound.run'))) === kept);
  ok(`${name}: without a complaint`, !page.errors.length, page.errors);
  await page.context().close();
}
await b.close();
site.close();
finish();
