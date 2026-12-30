// Opens every screen on a computer, a phone and a phone on its side. Nothing may complain, and no panel may be wider than the screen.
import { browser, DESK, draw, finish, newRun, ok, open, PHONE, photo, serve, SIDEWAYS, visit, wait } from '../lib.mjs';

const site = await serve();
const b = await browser();
const press = (page, act, ...args) => page.evaluate(([k, a]) => __gb.acts[k](...a), [act, args]);
const meet = (page, event) =>
  page.evaluate((id) => {
    const d = __gb.run.d;
    d.at = [1, 0];
    d.box = null;
    d.pend = { k: 'event', id };
    d.scrap = 140;
    localStorage.setItem('gyrebound.run', JSON.stringify(d));
    __gb.acts.cont();
  }, event);
const reward = (page, type) =>
  page.evaluate((t) => {
    const r = __gb.run;
    const d = r.d;
    d.foe = r.foe({ y: 2, x: 0, type: t, arena: 'xline' });
    d.at = [2, 0];
    d.offer = r.offers(d.foe);
    d.last = { scrap: 45, how: 'burst', tough: t !== 'fight', boss: t === 'boss' };
    d.pend = { k: 'reward' };
    localStorage.setItem('gyrebound.run', JSON.stringify(d));
    __gb.acts.cont();
  }, type);

for (const [name, size] of Object.entries({ computer: DESK, phone: PHONE, sideways: SIDEWAYS })) {
  const page = await open(b, site.url, { size });
  await draw(page, false);
  const wide = [];
  const look = async (what) => {
    await wait(350);
    const over = await page.evaluate(() =>
      [...document.querySelectorAll('#ui .panel, #ui .sheet, #ui .versus, #ui .book')]
        .filter((e) => e.scrollWidth > e.clientWidth + 14)
        .map((e) => e.className),
    );
    if (over.length) wide.push([what, over]);
    const text = await page.evaluate(() => document.querySelector('#ui').innerText);
    if (/undefined|NaN|\[object/.test(text)) wide.push([what, 'says ' + text.match(/.{0,30}(undefined|NaN|\[object).{0,30}/)[0]]);
    await photo(page, `${name}-${what}`);
  };
  await look('title');
  await press(page, 'how');
  await look('how');
  await page.evaluate(() => document.querySelector('.dialog')?.remove());
  for (const tab of ['parts', 'who', 'people', 'arenas']) {
    await press(page, 'book');
    await press(page, 'book', 'tab', tab);
    await look('collection-' + tab);
  }
  await press(page, 'title');
  await newRun(page);
  await look('map');
  await page.evaluate(() =>
    Object.assign(__gb.run.d, {
      scrap: 200,
      rings: ['penny', 'haggle', 'widow', 'garnet', 'scout'],
      hand: ['penny', 'haggle', 'widow', 'garnet', 'scout'],
      bag: ['scythe', 'raptor'].map((id) => ({ k: 'blade', id })),
    }),
  );
  for (const stop of ['shop', 'dojo', 'altar', 'rest']) {
    await visit(page, stop);
    await look(stop);
  }
  for (const event of await page.evaluate(async () => (await import('./rogue/data.js')).EVENTS.map((e) => e.id))) {
    await meet(page, event);
    await look('event-' + event);
  }
  for (const type of ['fight', 'elite', 'boss']) {
    await reward(page, type);
    await look('reward-' + type);
  }
  await page.evaluate(() => {
    __gb.run.d.pend = null;
    __gb.acts.map();
    __gb.acts.bench();
  });
  for (const part of ['build', 'fight', 'scrap', 'rings']) {
    await press(page, 'part', part);
    await look('workshop-' + part);
  }
  ok(`${name}: every screen opens without a complaint`, !page.errors.length, page.errors);
  ok(`${name}: everything fits and reads`, !wide.length, wide);
  await page.context().close();
}
await b.close();
site.close();
finish();
