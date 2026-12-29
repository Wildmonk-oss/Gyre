// A PlayStation controller means the same thing however the browser hands it over: in the standard order, or as Firefox sometimes does, off the wire.
import { Pads, wired } from '../../rogue/pad.js';
import { finish, ok } from '../lib.mjs';

const button = (on) => ({ pressed: !!on, value: on ? 1 : 0 });
const pad = (id, mapping, n, on, axes) => ({
  index: 0,
  id,
  mapping,
  connected: true,
  axes,
  buttons: Array.from({ length: n }, (_, i) => button(on.includes(i))),
});
const read = (g) => {
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [g] }, configurable: true });
  const P = new Pads();
  return [P.read()[0], P];
};
const chrome = (on, axes = [0, 0, 0, 0]) => pad('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'standard', 18, on, axes);
const REST = 3.28;
const firefox = (on, dial = REST, axes = [0, 0, 0, -1, -1, 0]) =>
  pad('054c-0ce6-DualSense Wireless Controller', '', 14, on, [...axes, 0, 0, 0, dial]);

const SAME = { A: [0, 1], B: [1, 2], X: [2, 0], Y: [3, 3], LB: [4, 4], RB: [5, 5], LT: [6, 6], RT: [7, 7], BACK: [8, 8], START: [9, 9], PAD: [17, 13] };
const wrong = [];
for (const [k, [std, raw]] of Object.entries(SAME))
  for (const g of [chrome([std]), firefox([raw])]) {
    const got = [...read(g)[0].hit].join();
    if (got !== k) wrong.push([k, g.id, got]);
  }
ok('every button is the same button both ways', !wrong.length, wrong);

const cross = [['U'], ['U', 'R'], ['R'], ['D', 'R'], ['D'], ['D', 'L'], ['L'], ['U', 'L']].filter(
  (want, i) => [...read(firefox([], -1 + (i * 2) / 7))[0].held].sort().join() !== [...want].sort().join(),
);
ok('the cross works in all eight directions', !cross.length, cross);
ok('nothing is pressed at rest', !read(firefox([]))[0].live && !read(firefox([], 0))[0].live);
const s = read(firefox([], REST, [0, 0, 1, -1, -1, 0]))[0];
ok('the right stick is the right stick, not a trigger', s.rx === 1 && s.ry === 0, s);
const x = pad('Xbox', 'standard', 17, [], [0, 0, 0, 0]);
ok('other pads are left alone', wired(x) === x);

const [, P] = read(chrome([]));
ok('it shows PlayStation buttons', ['A', 'B', 'X', 'Y', 'LT', 'RB'].map((k) => P.word(k)).join(' ') === '✕ ○ □ △ L2 R1');
const [, Q] = read(x);
Q.as = 'sony';
ok('and so does one in disguise, when Settings says so', Q.word('A') === '✕');
finish();
