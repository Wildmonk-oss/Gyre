// Controllers as people really have them: a second one listed that nobody is holding (Steam, or a cable and Bluetooth at once), and one whose buttons come in an order of their own.
import { browser, draw, finish, newRun, ok, open, photo, serve, until, wait } from '../lib.mjs';

const fake = () => {
  const make = (index, id, mapping, n, axes) => ({
    index,
    id,
    mapping,
    connected: true,
    axes,
    buttons: Array.from({ length: n }, () => ({ pressed: false, value: 0 })),
  });
  self.PADS = [
    make(0, 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'standard', 18, [0, 0, 0, 0]),
    make(1, 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'standard', 17, [0, 0, 0, 0]),
  ];
  navigator.getGamepads = () => self.PADS;
  self.ODD = make(0, 'Bluetooth Gamepad', '', 13, [0, 0, 0, 0, -1, -1, 3.28]);
  self.PUSH = (i, k, on) => (self.PADS[i].buttons[k] = { pressed: on, value: on ? 1 : 0 });
};
const site = await serve();
const b = await browser();
const page = await open(b, site.url, { before: fake });
await draw(page, false);
await newRun(page);
await page.evaluate(() => document.querySelector('#map .can').dispatchEvent(new MouseEvent('click', { bubbles: true })));
await page.waitForSelector('#launch', { timeout: 90000 });
// the pad launches, and plays
await page.evaluate(() => {
  self.HANDS = setInterval(() => {
    const g = __gb,
      set = g.mode === 'prep' && !document.body.classList.contains('setup');
    self.PUSH(0, 3, set && !g.lg && performance.now() % 600 < 200);
    self.PUSH(0, 0, set && !!g.lg && performance.now() % 300 < 120);
  }, 50);
});
const froze = await until(page, () => __gb.bt?.sta?.u >= 0.22, 240);
ok('a match starts with only the controller', !!froze, await page.evaluate(() => __gb.mode));
await page.evaluate(() => {
  clearInterval(self.HANDS);
  self.PADS[0].axes = [1, 0, 0, 0];
  self.PUSH(0, 6, true);
});
await wait(400);
const got = [];
for (let i = 0; i < 6; i++) {
  got.push(await page.evaluate(() => [__gb.bt?.stick?.[0] ?? null, !!__gb.bt?.sta]));
  await wait(120);
}
ok(
  'in a fight, an idle second controller does not let go of the stick',
  got.filter(([, on]) => on).every(([x]) => x > 0.9) && got[0][1],
  got,
);
await page.evaluate(() => {
  self.PADS[0].axes = [0, 0, 0, 0];
  self.PUSH(0, 6, false);
  __gb.acts.title();
  self.PADS = [];
  __gb.acts.settings();
  document.querySelector('[data-s=teach]').click();
});
await wait(400);
await photo(page, 'pad-none');
ok('with none, it says what to do', await page.evaluate(() => /Press any button/.test(document.querySelector('#teach').textContent)));
await page.evaluate(() => (self.PADS = [self.ODD]));
await wait(300);
await photo(page, 'pad-odd');
await page.evaluate(() => document.querySelector('#teach [data-t=go]').click());
// its own order: button 12 is the bottom one, the right trigger is an axis, the cross a dial
const ODD = [12, 11, 10, 9, 8, 7, 6, 'a5', 5, 'd-1', 'd0.143', 'd0.714', 'd-0.429', 's0', 's1', 's2', 's3'];
for (const [n, w] of ODD.entries()) {
  await until(page, (k) => new RegExp(`\\b${k} of 17`).test(document.querySelector('#teach').textContent), 20, n + 1);
  if (n === 0) await photo(page, 'pad-ask');
  await wait(900);
  await page.evaluate((q) => {
    const P = self.PADS[0];
    if (typeof q === 'number') self.PUSH(0, q, true);
    else P.axes = P.axes.map((v, i) => (q[0] === 'd' ? (i === 6 ? +q.slice(1) : v) : i === +q.slice(1) ? 1 : v));
  }, w);
  await wait(700);
  await page.evaluate((q) => {
    if (typeof q === 'number') self.PUSH(0, q, false);
    self.PADS[0].axes = [0, 0, 0, 0, -1, -1, 3.28];
  }, w);
}
ok(
  'a strange one is learned by pressing each button once',
  await until(page, () => /Saved/.test(document.querySelector('#teach').textContent), 20),
  await page.evaluate(() => document.querySelector('#teach').textContent),
);
const back = await page.evaluate(async () => {
  document.querySelector('#teach [data-t=shut]').click();
  const { Pads } = await import('./rogue/pad.js');
  const P = new Pads();
  P.maps = JSON.parse(localStorage.getItem('gyrebound.pads'));
  const g = self.PADS[0];
  const see = (f) => {
    P.was = {};
    g.axes = [0, 0, 0, 0, -1, -1, 3.28];
    g.buttons.forEach((_, i) => self.PUSH(0, i, false));
    f(g);
    const q = P.read()[0];
    return [...q.hit].sort().join('') + (q.x ? 'x' + q.x : '');
  };
  return [
    see(() => {}),
    see(() => self.PUSH(0, 12, true)),
    see((q) => (q.axes[5] = 1)),
    see((q) => (q.axes[6] = -1)),
    see((q) => (q.axes[6] = 1)),
    see((q) => (q.axes[0] = -1)),
  ];
});
ok('and then every button is what it was taught', JSON.stringify(back) === JSON.stringify(['', 'A', 'RT', 'U', 'LU', 'x-1']), back);
ok('without a complaint', !page.errors.length, page.errors);
await b.close();
site.close();
finish();
