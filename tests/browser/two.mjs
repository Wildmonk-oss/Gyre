// Two people, two controllers, one screen: from the title to the end of a match without touching a key.
import { browser, draw, finish, ok, open, photo, serve, until, wait } from '../lib.mjs';

const pads = () => {
  const make = (index) => ({
    index,
    id: index ? 'DualSense 054c' : 'Xbox',
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  });
  self.PADS = [make(0), make(1)];
  navigator.getGamepads = () => self.PADS;
  self.TAP = (i, k, ms = 100) => {
    self.PADS[i].buttons[k] = { pressed: true, value: 1 };
    setTimeout(() => (self.PADS[i].buttons[k] = { pressed: false, value: 0 }), ms);
  };
};
const A = 0;
const LB = 4;
const RB = 5;
const DOWN = 13;

const site = await serve();
const b = await browser();
const page = await open(b, site.url, { before: pads });
await draw(page, false);
const tap = async (i, k, ms = 350) => {
  await page.evaluate(([a, c]) => self.TAP(a, c, 160), [i, k]);
  await wait(ms);
};
const on = () => page.evaluate(() => document.activeElement?.dataset?.a || '');
await tap(0, DOWN);
for (let n = 0; n < 8 && (await on()) !== 'versus'; n++) await tap(0, DOWN);
await tap(0, A, 900);
ok('a controller finds the way to Two players', await page.evaluate(() => !!document.querySelector('.versus')));
for (let n = 0; n < 6; n++) await tap(n % 2, A, 500);
await photo(page, 'two-pick');
await tap(0, A, 1500);
ok('both pick three and the match starts', await until(page, () => __gb.mode === 'prep', 60));
await wait(3000);
await tap(1, RB);
await tap(0, RB);

await page.evaluate(
  (k) => {
    self.DID = [0, 0];
    setInterval(() => {
      const g = __gb;
      const bt = g.bt;
      if (g.mode === 'prep') {
        if (document.querySelector('.lg')) return [0, 1].forEach((i) => self.TAP(i, k.A));
        if (document.body.classList.contains('arrive')) return;
        if (document.activeElement?.dataset?.a !== 'rip') document.querySelector('[data-a=rip]')?.focus();
        return self.TAP(0, k.A, 150);
      }
      if (g.mode !== 'battle' || !bt) return;
      if (bt.tun != null) return self.TAP(0, k.A);
      for (const i of [0, 1]) {
        const P = bt.sta && bt.f?.P;
        if (!P) {
          self.PADS[i].axes = [0, 0, 0, 0];
          if (Math.random() < 0.25) self.TAP(i, [k.LB, k.RB, k.A][Math.floor(Math.random() * 3)]);
          continue;
        }
        const dx = P[1 - i][0] - P[i][0];
        const dy = P[1 - i][1] - P[i][1];
        const l = Math.hypot(dx, dy);
        self.PADS[i].axes = l > 5 ? [dx / l, -dy / l, 0, 0] : [0, 0, 0, 0];
        self.TAP(i, [2, 3, 0, 1, 5, 7][Math.floor(Math.random() * 6)]);
        self.DID[i]++;
      }
    }, 260);
  },
  { A, LB, RB },
);
const end = await until(page, () => __gb.mode === 'menu' && { title: document.querySelector('#ui h2')?.textContent, did: self.DID }, 480);
ok(`they play it out${end ? ` (“${end.title}”)` : ''}`, !!end && end.did.every((n) => n > 0), end);
ok('without a complaint', !page.errors.length, page.errors);
await b.close();
site.close();
finish();
