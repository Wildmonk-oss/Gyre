// What every test uses: a tiny web server for the repo, a browser that can draw it, and a few shortcuts into the running game.
// The game puts a handle on itself, `__gb` (see the end of rogue/game.js), and everything here goes through that.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'tests', 'out');
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// ---------- saying what went wrong ----------
let failed = 0;
export function ok(what, fine, detail) {
  if (!fine) failed++;
  console.log(`${fine ? 'ok  ' : 'FAIL'} ${what}${!fine && detail !== undefined ? `\n     ${JSON.stringify(detail).slice(0, 600)}` : ''}`);
  return fine;
}
export const finish = () => process.exit(failed ? 1 : 0);

// ---------- the repo, served ----------
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};
export function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((done) =>
    server.listen(0, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })),
  );
}

// ---------- a browser ----------
export async function browser() {
  const { chromium } = await import('playwright');
  return chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });
}
export const DESK = { width: 1280, height: 760 };
export const PHONE = { width: 390, height: 800 };
export const SIDEWAYS = { width: 844, height: 390 };

// A page with the game on its title screen. Everything the page complains about goes into page.errors.
//   store: what is in the browser's storage before it starts, by the short name (run, name, broker)
export async function open(b, base, { size = DESK, store = {}, hash = '', before } = {}) {
  const touch = size !== DESK;
  const context = await b.newContext({ viewport: size, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(String(e.stack || e).slice(0, 500)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|GL_|0\.peerjs\.com/.test(m.text())) page.errors.push(m.text().slice(0, 500));
  });
  // a picture, model or sound that is not where the game looks for it
  page.on(
    'response',
    (r) =>
      r.status() === 404 &&
      r.url().startsWith(base) &&
      !/favicon/.test(r.url()) &&
      page.errors.push('not there: ' + r.url().slice(base.length)),
  );
  page.on('dialog', (d) => d.dismiss());
  // three.js from node_modules, so a test never waits for the internet
  const three = path.join(ROOT, 'node_modules', 'three');
  await page.route('**/three.*.min.js', (r) =>
    r.fulfill({ path: path.join(three, 'build', path.basename(r.request().url())), contentType: 'text/javascript' }),
  );
  await page.route('**/examples/jsm/**', (r) =>
    r.fulfill({ path: path.join(three, 'examples', 'jsm', r.request().url().split('/examples/jsm/')[1]), contentType: 'text/javascript' }),
  );
  await page.route('**/fonts.g*.com/**', (r) => r.abort());
  await page.addInitScript(
    (s) => {
      for (const k in s) if (localStorage.getItem('gyrebound.' + k) === null) localStorage.setItem('gyrebound.' + k, JSON.stringify(s[k]));
    },
    { told: ['prologue', 'act0', 'act1', 'act2'], ...store },
  );
  if (before) await page.addInitScript(before);
  await page.goto(`${base}/index.html${hash}`);
  await ready(page);
  return page;
}
// the title is up; pictures as cheap as they go, and drawn only while page.draw says so
export async function ready(page) {
  await page.waitForFunction(() => self.__gb && document.querySelector('#title, .net, #story'), null, { timeout: 90000 });
  await page.evaluate(() => {
    const s = __gb.stage;
    s.setQuality('low');
    s.eyeLv = 3;
    __gb.setup.v.pic = 'x';
    const render = s.r.render.bind(s.r);
    self.DRAW = true;
    s.r.render = (a, c) => self.DRAW && render(a, c);
  });
}
export const draw = (page, on) => page.evaluate((v) => (self.DRAW = v), on);
// PHOTOS=1 npm test   keeps a picture of every screen in tests/out. Drawing is what takes the time, so it is off unless you ask
export async function photo(page, name) {
  if (!process.env.PHOTOS) return;
  fs.mkdirSync(OUT, { recursive: true });
  await page.evaluate(
    () =>
      new Promise((done) => {
        const was = self.DRAW;
        self.DRAW = true;
        let n = 0;
        const next = () => (++n > 3 ? (done(), (self.DRAW = was)) : requestAnimationFrame(next));
        requestAnimationFrame(next);
      }),
  );
  await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 90000 });
}

// every sculpted fighter has arrived
export async function models(page) {
  for (let i = 0; i < 300; i++) {
    if ((await page.evaluate(async () => Object.keys((await import('./rogue/avatar.js')).SCULPT).length)) >= 14) return;
    await wait(300);
  }
}

// ---------- shortcuts ----------
// a new run with the opening picks made: the first three spirits, the first two abilities
export async function newRun(page) {
  await page.evaluate(() => {
    __gb.acts.pick2();
    const r = __gb.run;
    let n = 0;
    while (r.d.draft && n++ < 12) {
      const o = r.d.draft.offer;
      r.draftPick(o[0].k === 'avatar' ? o.slice(0, 3).map((q) => q.id) : o[0].k === 'item' && o.length >= 3 ? [0, 1] : 0);
    }
    r.d.pend = null;
    __gb.acts.map();
  });
}
// stand on a stop of this kind, as if you had walked there
export const visit = (page, type) =>
  page.evaluate((t) => {
    const d = __gb.run.d;
    const x = d.map[0][0].next[0];
    d.at = [0, 0];
    d.pend = null;
    Object.assign(d.map[1][x], { type: t, paid: 0, done: false });
    __gb.acts.go(1, x);
  }, type);
// hands that play: they pick, launch, close in and hit. Slow machines need it: a fight is minutes of real time without a graphics card
export const autoplay = (page) =>
  page.evaluate(() => {
    self.STATE = { freezes: 0, hits: 0 };
    let frozen = false;
    setInterval(() => {
      const g = __gb;
      const b = g.bt;
      if (g.mode === 'prep') {
        if (document.body.classList.contains('setup')) return;
        if (!document.querySelector('.lg, .nwait')) return g.acts.rip();
        document.querySelector('.lg .tap:not(:disabled)')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        return dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }));
      }
      if (g.mode !== 'battle' || !b || b.veil > 0) return;
      if (b.sta && !frozen) self.STATE.freezes++;
      frozen = !!b.sta;
      if (b.brink && !b.brink.i) return b.pl.t - b.brink.t > 0.12 && g.acts.save();
      const tap = (k, ms) => {
        g.press(k);
        setTimeout(() => g.lift(k), ms);
      };
      if (!b.sta) {
        b.stick = null;
        if (Math.random() < 0.05) g.acts.ab(Math.floor(Math.random() * 2));
        return;
      }
      const P = b.f.P || b.W;
      if (!P) return;
      const dx = P[1][0] - P[0][0];
      const dy = P[1][1] - P[0][1];
      const l = Math.hypot(dx, dy);
      b.stick = l > 5 ? [dx / l, dy / l] : [0, 0];
      if (l < 10 && Math.random() < 0.5) {
        self.STATE.hits++;
        tap('lhdgtu'[Math.floor(Math.random() * 6)], 90);
      }
      if (b.f.p[0].meter >= 100) tap('s', 60);
    }, 110);
  });
// waits for one of the names to come true: { won: fn, lost: fn }. The functions run in the page
export async function until(page, fn, seconds, arg) {
  const t = Date.now();
  while (Date.now() - t < seconds * 1000) {
    const v = await page.evaluate(fn, arg);
    if (v) return v;
    await wait(300);
  }
  return null;
}
