// Somebody with an old copy in their browser: the server lets files be kept, like the live link does, and then a new game goes out.
// They must get it by opening the page, and, with the page already open, by going online or by being told that a friend's is newer.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { PeerServer } from 'peer';
import { chromium } from 'playwright';
import { finish, ok, ROOT, until, wait } from '../lib.mjs';

let build = 'one';
let NETV = 90;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end();
  let body = fs.readFileSync(f);
  if (f.endsWith('build.json')) body = JSON.stringify({ build });
  if (f.endsWith('rogue/net.js')) body = String(body).replace(/NETV = \d+/, 'NETV = ' + NETV);
  if (f.endsWith('title.js')) body = String(body).replace('Gyromancer</span></h1>', `Gyromancer</span></h1><i id="which">${build}</i>`);
  const tag = `"${build}-${body.length}"`;
  if (q.headers['if-none-match'] === tag) return r.writeHead(304, { etag: tag, 'cache-control': 'max-age=600' }).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600', etag: tag }).end(
    body,
  );
});
await new Promise((d) => server.listen(0, '127.0.0.1', d));
const url = `http://game.test:${server.address().port}/index.html`;
const PORT = 9023;
const introducer = await new Promise((d) => {
  const s = PeerServer({ port: PORT, path: '/', host: '127.0.0.1' }, () => d(s));
});
const b = await chromium.launch({
  args: [
    '--host-resolver-rules=MAP game.test 127.0.0.1',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-features=WebRtcHideLocalIpsWithMdns',
  ],
});
const player = async (name) => {
  const c = await b.newContext({ viewport: { width: 900, height: 600 } });
  const three = path.join(ROOT, 'node_modules', 'three');
  await c.route('**/three.*.min.js', (r) =>
    r.fulfill({ path: path.join(three, 'build', path.basename(r.request().url())), contentType: 'text/javascript' }),
  );
  await c.route('**/examples/jsm/**', (r) =>
    r.fulfill({ path: path.join(three, 'examples', 'jsm', r.request().url().split('/examples/jsm/')[1]), contentType: 'text/javascript' }),
  );
  await c.addInitScript(
    ([n, port]) => {
      const put = (k, v) => localStorage.getItem('gyrebound.' + k) === null && localStorage.setItem('gyrebound.' + k, JSON.stringify(v));
      put('told', ['prologue']);
      put('name', n);
      put('broker', { host: '127.0.0.1', port, path: '/', secure: false, config: { iceServers: [] } });
    },
    [name, PORT],
  );
  const p = await c.newPage();
  await p.goto(url);
  return p;
};
const quiet = (p) => p.evaluate(() => ((__gb.stage.r.render = () => {}), 1));
const which = (p) => until(p, () => self.__gb && document.querySelector('#which')?.textContent, 90);
const running = (p) => p.evaluate(async () => (await import('./rogue/net.js')).NETV);

const ada = await player('Ada');
ok('the first visit plays what is out', (await which(ada)) === 'one' && (await running(ada)) === 90);
const ben = await player('Ben');
await which(ben);
build = 'two';
NETV = 91;
await ada.reload();
ok('opening the page again gets the new game, whatever the browser kept', (await which(ada)) === 'two' && (await running(ada)) === 91);
// Ben never closed his. Ada, who has the new one, calls him
await quiet(ben);
await quiet(ada);
build = 'one'; // he looks when he opens the screen: nothing newer yet
await ben.evaluate(() => __gb.acts.online());
await ben.waitForFunction(() => __gb.net?.link.up, null, { timeout: 30000 });
await wait(500);
build = 'two';
const his = await ben.evaluate(() => document.querySelector('.codes output').textContent);
await ada.evaluate(() => __gb.acts.online());
await ada.waitForFunction(() => __gb.net?.link.up, null, { timeout: 30000 });
await ada.evaluate((c) => __gb.acts.ncall(c), his);
ok(
  'a friend with the newer game calls: the older page fetches it by itself',
  await until(ben, () => self.BUILD === 'two' && self.__gb?.net, 90),
);
ok('and it is the new one that runs', (await running(ben)) === 91);
ok(
  'it calls back, and she only has to say yes',
  await until(ada, () => document.querySelector('#nring'), 60),
  await ada.evaluate(() => document.querySelector('#nsay')?.textContent),
);
await b.close();
introducer.close?.();
server.close();
finish();
process.exit();
