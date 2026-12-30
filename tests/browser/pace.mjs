// The game picks its own picture quality from how fast frames come. A quick machine that hitches while something loads must stay sharp, or get sharp again; a slow one must step down.
// The clock is a pretend one: every frame says it took as long as this file says.
import { browser, draw, finish, ok, open, serve, until, wait } from '../lib.mjs';

const clock = () => {
  const real = requestAnimationFrame.bind(self);
  let now = 0;
  self.STEP = () => 16;
  self.requestAnimationFrame = (f) => real(() => f((now += self.STEP())));
};
const site = await serve();
const b = await browser();
const page = await open(b, site.url, { before: clock, store: { pace: 5 } });
await draw(page, false);
await until(page, () => performance.getEntriesByType('resource').filter((e) => /\.glb$/.test(e.name)).length >= 14, 60);
await wait(3000);
const run = async (step, seconds) => {
  await page.evaluate((s) => {
    self.STEP = new Function('return ' + s);
    __gb.setup.v.pic = 'auto';
  }, step);
  await wait(seconds * 1000);
  return page.evaluate(() => __gb.stage.qn);
};
const quick = await run('Math.random() < 0.08 ? 95 : 6', 40);
ok(`a quick machine that hitches climbs from the bottom to the top (${quick})`, quick === 'desk', quick);
const slow = await run('38', 25);
ok(`a slow one steps down (${slow})`, slow !== 'desk', slow);
ok('without a complaint', !page.errors.length, page.errors);
await b.close();
site.close();
finish();
