// Presses things at random and writes down whatever goes wrong: complaints, screens too wide, words like "undefined", and places you cannot get out of.
//   node tests/browser/robot.mjs 600 7        ten minutes, with the seventh set of dice. The same dice press the same things
import { rng } from '../../physics.js';
import { autoplay, browser, DESK, draw, finish, newRun, ok, open, PHONE, photo, ready, serve, wait } from '../lib.mjs';

const SECONDS = +process.argv[2] || 150;
const SEED = +process.argv[3] || 1;
const site = await serve();
const b = await browser();
for (const [name, size] of Object.entries({ computer: DESK, phone: PHONE })) {
  const r = rng(SEED * 31 + (size === PHONE ? 7 : 0));
  const page = await open(b, site.url, { size });
  const wrong = new Map();
  const path = [];
  const note = (what) => {
    if (!wrong.has(what)) wrong.set(what, path.slice(-5).join(' > '));
  };
  const begin = async () => {
    await draw(page, false);
    await autoplay(page);
  };
  await begin();
  await newRun(page);
  let stuck = 0;
  let last = '';
  let presses = 0;
  const t = Date.now();
  while (Date.now() - t < SECONDS * 1000) {
    const s = await page.evaluate(() => {
      const seen = (e) => {
        const q = e.getBoundingClientRect();
        const c = getComputedStyle(e);
        return (
          q.width > 3 &&
          q.height > 3 &&
          c.visibility !== 'hidden' &&
          +c.opacity > 0.05 &&
          q.bottom > 0 &&
          q.right > 0 &&
          q.top < innerHeight &&
          q.left < innerWidth
        );
      };
      const top = document.querySelector('.dialog, #setup:not([hidden])') || document;
      self.THINGS = [...top.querySelectorAll('[data-a], [data-s]')].filter((e) => !e.disabled && seen(e));
      const text = document.querySelector('#ui').innerText;
      return {
        mode: __gb.mode,
        title: document.querySelector('#ui h1, #ui h2')?.textContent || '',
        things: self.THINGS.map((e) => e.dataset.a || 's:' + e.dataset.s),
        odd: text.match(/.{0,20}(undefined|NaN|\[object).{0,20}/)?.[0],
        wide: [...document.querySelectorAll('#ui .panel, #ui .sheet, #ui .versus')].find((e) => e.scrollWidth > e.clientWidth + 14)
          ?.className,
      };
    });
    if (s.odd) note(`says “${s.odd}”`);
    if (s.wide) note(`${s.wide} is too wide on ${s.title}`);
    for (const e of page.errors.splice(0)) note(e);
    const now = JSON.stringify([s.mode, s.title, s.things.slice(0, 6)]);
    stuck = now === last && s.mode === 'menu' ? stuck + 1 : 0;
    last = now;
    if (stuck > 60) {
      note(`stuck on “${s.title}” with ${s.things.slice(0, 8)}`);
      await photo(page, `robot-stuck-${name}`);
    }
    if (stuck > 60 || r() < 0.01) {
      path.push('RELOAD');
      await page.reload();
      await ready(page);
      await begin();
      stuck = 0;
      continue;
    }
    if (s.mode === 'battle' || s.mode === 'load' || !s.things.length) {
      await wait(300);
      continue;
    }
    // some things lead somewhere, others only out
    const weight = (a) =>
      /^(title|quit|leave|versus|online|s:quit)/.test(a) ? 0.15 : /^(go:|claim|map|ev|take|keep|bind|rip|cont|next)/.test(a) ? 4 : 1;
    let pick = r() * s.things.reduce((n, a) => n + weight(a), 0);
    const i = Math.max(
      0,
      s.things.findIndex((a) => (pick -= weight(a)) <= 0),
    );
    path.push(s.things[i]);
    presses++;
    await page
      .evaluate((k) => {
        const e = self.THINGS[k];
        if (e?.isConnected) e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }, i)
      .catch((e) => note(String(e).slice(0, 200)));
    await wait([30, 100, 250][Math.floor(r() * 3)]);
  }
  ok(`${name}: ${presses} presses and nothing went wrong`, !wrong.size, [...wrong]);
  await page.context().close();
}
await b.close();
site.close();
finish();
