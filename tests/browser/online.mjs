// Two browsers and a friend code. The server that introduces them runs here, so nothing goes over the internet: it cannot tell you about somebody's strict network.
//   LAG=80 node tests/browser/online.mjs      with that many milliseconds each way
import { PeerServer } from 'peer';
import { autoplay, browser, draw, finish, ok, open, photo, serve, until, wait } from '../lib.mjs';

const LAG = +process.env.LAG || 0;
const PORT = 9017;
const introducer = await new Promise((done) => {
  const s = PeerServer({ port: PORT, path: '/', host: '127.0.0.1' }, () => done(s));
});
const site = await serve();
const b = await browser();
const slowLine = `(() => {
  const send = RTCDataChannel.prototype.send;
  let queue = Promise.resolve();
  RTCDataChannel.prototype.send = function (data) {
    const at = performance.now() + ${LAG} + Math.random() * ${LAG / 3};
    queue = queue.then(() => new Promise((r) => setTimeout(r, Math.max(0, at - performance.now())))).then(() => this.readyState === 'open' && send.call(this, data));
  };
})()`;
const player = (name, hash) =>
  open(b, site.url, {
    hash,
    store: { name, broker: { host: '127.0.0.1', port: PORT, path: '/', secure: false, config: { iceServers: [] } } },
    before: LAG ? slowLine : undefined,
  });
const say = (p) => p.evaluate(() => document.querySelector('#nsay')?.textContent || '');
const act = (p, name, ...args) => p.evaluate(([k, a]) => __gb.acts[k](...a), [name, args]);
const up = (p) => p.waitForFunction(() => __gb.net?.link.up, null, { timeout: 30000 });
const code = (p) => p.evaluate(() => document.querySelector('.codes output').textContent);

// ---------- finding each other ----------
const ada = await player('Ada');
const ben = await player('Ben <b>');
for (const p of [ada, ben]) {
  await draw(p, false);
  await act(p, 'online');
  await up(p);
}
const hers = await code(ada);
await act(ben, 'ncall', 'AB');
ok(`half a code is refused: “${await say(ben)}”`, (await say(ben)).length > 0);
await act(ben, 'ncall', 'ZZZZZZZZ');
ok('a code nobody has says so', await until(ben, () => /Nobody/.test(document.querySelector('#nsay').textContent), 25));
await act(ben, 'ncall', hers);
await ada.waitForSelector('#nring', { timeout: 20000 });
await act(ada, 'nanswer');
await wait(1500);
ok('she can say no', !(await ada.evaluate(() => __gb.net.link.conn)));
await act(ben, 'ncall', hers.toLowerCase());
await ada.waitForSelector('#nring', { timeout: 20000 });
await photo(ada, 'online-ring');
await act(ada, 'nanswer', 1);
ok('she can say yes', await until(ben, () => __gb.net.stage === 'pick', 15));
ok('his name is only text', !(await ada.evaluate(() => !!document.querySelector('.versus b b, .net b b'))));

// ---------- a match ----------
const teams = [
  [ada, ['cinderhorn', 'galewing', 'tidecoil']],
  [ben, ['cinderhorn', 'duskmoth', 'longwei']],
];
for (const [p, team] of teams) {
  for (const id of team) await act(p, 'nface', id);
  await act(p, 'nready');
}
for (const [p] of teams) await p.waitForSelector('#launch', { timeout: 90000 });
for (const [p] of teams) await autoplay(p);
const tags = (p) => until(p, () => __gb.mode === 'battle' && [...document.querySelectorAll('#hud .who')].map((e) => e.textContent), 120);
const [hersSee, hisSee] = await Promise.all([tags(ada), tags(ben)]);
ok(
  `both screens agree who is P1 (${hersSee}; ${hisSee})`,
  hersSee?.length === 2 &&
    hisSee?.length === 2 &&
    hersSee[0].replace(' You', '') === hisSee[1] &&
    hisSee[0].replace(' You', '') === hersSee[1],
);
const over = () => {
  const end = __gb.mode === 'menu' && document.querySelector('#nend') && document.querySelector('#ui .panel');
  return end && { title: end.querySelector('h2').textContent, score: end.innerText.match(/(\d+) to (\d+)/)?.slice(1) };
};
const [one, two] = await Promise.all([until(ada, over, 600), until(ben, over, 600)]);
ok(`the match ends on both screens (“${one?.title}”, “${two?.title}”)`, !!one && !!two, [one, two]);
ok('and both saw the same score', one?.score && two?.score && one.score[0] === two.score[1] && one.score[1] === two.score[0], [
  one?.score,
  two?.score,
]);

// ---------- somebody leaves ----------
await ben.context().close();
ok('she is told when he goes', await until(ada, () => !!document.querySelector('#nsay')?.textContent, 40));
await act(ada, 'title');
ok('without a complaint', !ada.errors.length && !ben.errors.length, [ada.errors, ben.errors]);
await b.close();
site.close();
introducer.close?.();
finish();
