// A save from an older build, and broken ones, must open or be put aside. They must never stop the game.
import { browser, finish, newRun, ok, open, ready, serve, wait } from '../lib.mjs';

const site = await serve();
const b = await browser();
const page = await open(b, site.url);
await newRun(page);
await wait(800);
const good = await page.evaluate(() => JSON.parse(localStorage.getItem('gyrebound.run')));
const but = (change) => {
  const d = structuredClone(good);
  change(d);
  return d;
};
const without = (...keys) => but((d) => keys.forEach((k) => delete d[k]));
const CASES = {
  'a good one': [good, true],
  'from before teams': [without('team', 'me', 'avatars', 'items', 'launchers', 'moves'), true],
  'from before rings': [without('rings', 'hand'), true],
  'a bit that no longer exists': [but((d) => (d.build.tip = 'nonsense')), true],
  'arenas that no longer exist': [but((d) => d.map.flat().forEach((n) => (n.arena = 'basin99'))), true],
  'spares that no longer exist': [
    but((d) => {
      d.bag = [
        { k: 'blade', id: 'gone' },
        { k: 'zzz', id: 'x' },
      ];
    }),
    true,
  ],
  empty: [{}, false],
  'only words': ['hello', false],
  'no map': [without('map'), false],
  'no top': [without('build'), false],
};
for (const [name, [save, opens]] of Object.entries(CASES)) {
  page.errors.length = 0;
  await page.evaluate((d) => localStorage.setItem('gyrebound.run', JSON.stringify(d)), save);
  await page.reload();
  await ready(page);
  const offered = await page.evaluate(() => !!document.querySelector('[data-a=cont]'));
  let there = true;
  if (offered) {
    await page.evaluate(() => __gb.acts.cont());
    await wait(900);
    there = await page.evaluate(() => !!document.querySelector('#map'));
    await page.evaluate(() => __gb.acts.bench());
    await wait(500);
  }
  ok(`${name}: ${offered ? 'opens' : 'is put aside'}`, offered === opens && there && !page.errors.length, {
    offered,
    there,
    errors: page.errors,
  });
}
await b.close();
site.close();
finish();
