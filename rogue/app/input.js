// Keys, for one and for two.
import { NONE } from '../fight.js';
import { coolOf } from '../abilities.js';
import { OUT, TUNNEL } from '../tunnel.js';
import { $, acts, game, sfx } from './core.js';
import { duo } from './battle.js';
import { abTick } from './spinhud.js';
import { setup } from './options.js';

// One hand, one set of keys. While the tops spin, the attack keys are the abilities and the dash key stops time.
// A key still being mashed as a fight ends does nothing for a moment. The special key is the skill until the special is full.
const SPUN = { l: () => acts.ab(0), h: () => acts.ab(1), d: () => press('f') };
const tapKey = (k) => {
  const bt = game.bt;
  if (!bt.sta && SPUN[k]) {
    if (bt.since > 0.6 && !bt.endT) SPUN[k]();
    return;
  }
  const q = bt.f.p[0];
  press(k === 's' && q.M.sk && q.meter < 100 ? 'u' : k);
};

const key = { mv: 0, l: 0, h: 0, s: 0, g: 0, d: 0 };
export const down = new Set();

const KB = {
  KeyA: 'L',
  ArrowLeft: 'L',
  KeyD: 'R',
  ArrowRight: 'R',
  KeyS: 'X',
  ArrowDown: 'X',
  KeyW: 'W',
  ArrowUp: 'W',
  KeyJ: 'l',
  KeyZ: 'l',
  KeyK: 'h',
  KeyX: 'h',
  KeyL: 'g',
  KeyC: 'g',
  KeyI: 's',
  KeyU: 'u',
  KeyO: 't',
  Space: 'd',
  ShiftLeft: 'd',
  KeyF: 'f',
  Enter: 'f',
};

for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    (e) => {
      if (game.bt?.tun > 0.35 && !game.foe.net && !e.repeat && !setup.shown) game.bt.tun = Math.max(game.bt.tun, TUNNEL * OUT);
    },
    true,
  );

export const press = (k) => {
  down.add(k);
  if ('lhsduft'.includes(k)) game.hit[k] = 1;
  if (k === 'g') game.hit.gp = 1;
};

export const lift = (k) => down.delete(k);

addEventListener('keydown', (e) => {
  if (setup.shown) return;
  if ((e.code === 'Space' || e.code === 'KeyJ') && game.mode === 'prep' && !$('.dialog')) {
    e.preventDefault();
    if (!e.repeat) game.lg ? game.lg.tap() : acts.rip();
    return;
  }
  if (game.mode === 'prep' && game.lg2 && /^(Enter|NumpadEnter|Numpad0|ArrowUp)$/.test(e.code)) {
    e.preventDefault();
    if (!e.repeat) game.lg2.tap();
    return;
  }
  if (game.mode === 'battle' && duo() && KB2[e.code]) {
    e.preventDefault();
    if (!e.repeat) press2(KB2[e.code]);
    return;
  }
  if (game.mode === 'battle' && (e.code === 'Digit1' || e.code === 'Digit2')) {
    if (!e.repeat) acts.ab(e.code === 'Digit1' ? 0 : 1);
    return;
  }
  if (game.mode === 'battle' && game.bt?.brink && !game.bt.brink.i && ['Space', 'KeyF', 'KeyJ', 'KeyK', 'Enter'].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) acts.save();
    return;
  }
  if (game.mode === 'battle' && game.bt?.f && KB[e.code] && !e.target.closest?.('button')) {
    e.preventDefault();
    if (!e.repeat) tapKey(KB[e.code]);
    return;
  }
});

addEventListener('keyup', (e) => {
  if (duo() && KB2[e.code]) lift2(KB2[e.code]);
  else if (KB[e.code]) lift(KB[e.code]);
});
addEventListener('blur', () => down.clear());

// ---- the second player ----
const KB2 = {
  ArrowLeft: 'L',
  ArrowRight: 'R',
  ArrowUp: 'W',
  ArrowDown: 'X',
  Numpad1: 'l',
  Numpad2: 'h',
  Numpad3: 'g',
  Numpad0: 'd',
  NumpadDecimal: 'u',
  Numpad5: 's',
  NumpadEnter: 'f',
  Enter: 'f',
  Numpad7: 'a0',
  Numpad9: 'a1',
};

export const down2 = new Set();
export const H2 = { hit: {}, stick: null };

export const press2 = (k) => {
  if (game.bt?.brink?.i === 1) return acts.save(1);
  if (k[0] === 'a') return able2(+k[1]);
  down2.add(k);
  if ('lhsduft'.includes(k)) H2.hit[k] = 1;
  if (k === 'g') H2.hit.gp = 1;
};

export const lift2 = (k) => down2.delete(k);

// guard and light together is a grab, on every kind of control
const grip = (r) => {
  if (r.g && r.l) {
    r.t = 1;
    r.l = 0;
  }
  return r;
};

export const input2 = (first = true) => {
  const s = H2.stick,
    r = {
      ...NONE,
      ...(first ? H2.hit : {}),
      g: down2.has('g') ? 1 : 0,
      hh: down2.has('h') ? 1 : 0,
      ix: s ? s[0] : (down2.has('R') ? 1 : 0) - (down2.has('L') ? 1 : 0),
      iy: s ? s[1] : (down2.has('W') ? 1 : 0) - (down2.has('X') ? 1 : 0),
    };
  r.mv = Math.sign(r.ix);
  if (first) H2.hit = {};
  return grip(r);
};

export const able2 = (k) => {
  const id = game.foe.build.items?.[k];
  if (!id || !game.bt?.pl || game.bt.sta || game.bt.veil > 0 || game.bt.pl.t < (game.bt.at2?.[k] ?? 0.5)) return sfx.play('no');
  (game.bt.at2 ||= [0.5, 0.5])[k] = game.bt.pl.t + coolOf(id, game.foe.build.tip);
  game.worker.postMessage({ fn: 'use', id: game.bt.id, i: 1, ab: id, t: game.bt.pl.t, lead: 0.12 * Math.max(1, game.bt.scale) + 0.04 });
  abTick();
};

export const input = () => {
  const r = {
    ...NONE,
    ...game.hit,
    mv: (down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0),
    g: down.has('g') ? 1 : 0,
    hh: down.has('h') ? 1 : 0,
  };
  game.hit = {};
  return grip(r);
};

export const PAD =
  '<div id="pad"><button data-k="L" style="left:14px;bottom:20px" aria-label="Move left">Left</button><button data-k="R" style="left:98px;bottom:20px" aria-label="Move right">Right</button><button data-k="d" style="left:14px;bottom:104px">Dash</button><button data-k="g" style="left:98px;bottom:104px">Guard</button><button data-k="l" class="big" style="right:102px;bottom:18px">Light</button><button data-k="h" class="big" style="right:10px;bottom:56px">Heavy</button><button data-k="s" class="sp" style="right:104px;bottom:116px">Special</button><button data-k="u" style="right:14px;bottom:154px">Skill</button><button data-k="t" style="right:190px;bottom:182px">Grab</button></div>';
