// Two on one screen.
import { ARENA_PRESETS } from '../../physics.js';
import { pairOf } from '../gui.js';
import { Run, assemble } from '../run.js';
import { AVATARS, STARTERS } from '../data.js';
import { icon } from '../icons.js';
import { clearTag, fan, readyFace } from '../tag.js';
import { $, acts, endReel, esc, game, hud, sfx, show, sound, stage, ui, wide } from './core.js';
import { prep } from './prep.js';
import { energy } from './events.js';
import { mapDraw, mapRow, mapSaved } from './maps.js';
import { netEnd } from './netfight.js';
import { pads } from './pads.js';

// Each side calls three, turn about. Any mix will do: two pads, one pad and the keyboard, or both of you on one keyboard
export let vs = null;

acts.versus = () => {
  vs = { L: [[], []], won: vs?.won || [0, 0], map: vs?.map || mapSaved() };
  versusPick();
};

// how many matches each of you has won against the other
export const tally = (w) =>
  w[0] + w[1] ? `<div class="mid"><em>vs</em><b>${w[0]} : ${w[1]}</b><small>matches won</small></div>` : '<em>vs</em>';

export function versusPick() {
  game.mode = 'menu';
  endReel();
  game.run = null;
  hud.innerHTML = '';
  const n = vs.L[0].length + vs.L[1].length,
    who = n % 2,
    P = pads.count,
    row = (i) =>
      `<div class="mine${who === i && n < 6 ? ' turn' : ''}"><b>Player ${i + 1}</b>${[0, 1, 2].map((k) => (vs.L[i][k] ? icon('avatar', vs.L[i][k]) : '<i></i>')).join('')}<small>${P > 1 ? `Controller ${i + 1}` : P ? (i ? 'Controller' : 'Keyboard: WASD, J K L U I') : i ? 'Arrows and number pad' : 'WASD, J K L U I'}</small></div>`;
  ui.innerHTML = `<div class="versus"><h2>Two players</h2><div class="sides">${row(0)}${tally(vs.won)}${row(1)}</div><p class="lead">${n < 6 ? `Player ${who + 1}, call number ${vs.L[who].length + 1}.` : 'Ready.'}</p><div class="faces">${STARTERS.map(
    (q) => q.avatar,
  )
    .map(
      (a) =>
        `<button data-a="vpick:${a}" ${vs.L[who].includes(a) || n > 5 ? 'disabled' : ''}>${icon('avatar', a)}<small>${AVATARS[a].name}</small></button>`,
    )
    .join(
      '',
    )}</div>${mapRow(vs.map)}<div class="row end"><button class="go" data-a="vgo" ${n < 6 ? 'disabled' : ''}>To the ring</button><button data-a="vundo" ${n ? '' : 'disabled'}>Undo</button>${vs.won[0] + vs.won[1] ? '<button class="quiet" data-a="vzero">Reset score</button>' : ''}<button class="quiet" data-a="title">Menu</button></div></div>`;
  if (pads.count) (n > 5 ? $('.versus .go') : $('.versus .faces button:not(:disabled)'))?.focus();
}

acts.vpick = (a) => {
  const n = vs.L[0].length + vs.L[1].length;
  if (n > 5) return;
  vs.L[n % 2].push(a);
  sfx.tone(300 + n * 90, 700 + n * 90, 0.1, 0.2, 'square');
  readyFace(a);
  versusPick();
};

acts.vzero = () => {
  vs.won = [0, 0];
  versusPick();
};

acts.vundo = () => {
  const n = vs.L[0].length + vs.L[1].length;
  if (n) vs.L[(n - 1) % 2].pop();
  versusPick();
};

const HANDY = [
  ['jump', 'anchor'],
  ['tilt', 'boost'],
  ['ghost', 'antigrav'],
];

export const ringsFor = () => Object.keys(ARENA_PRESETS).filter((k) => k[0] === 'x');

// L: three names each. me: which of the two is sitting here. If both call the same fighter, the second one's wears its colours the other way about
export function bout(L, { seed, arena, theme, place = null, me = 0, rival = 'Player 2', net: on = 0 }) {
  const side = (ids) => {
      const r = Run.begin(STARTERS[0].id, seed);
      delete r.d.draft;
      r.bind(ids);
      r.d.team.forEach((t, i) => {
        t.build.items = [...HANDY[i]];
        t.build.style = null;
      });
      return r;
    },
    S = L.map(side);
  for (const t of S[1].d.team)
    if (L[0].includes(t.build.avatar)) {
      const c = t.build.colors;
      t.build.name = 'Second ' + t.build.name;
      t.build.colors = [c[1], c[0], c[2]];
    }
  game.run = S[me];
  game.run.d.versus = true;
  game.run.d.items = [...game.run.d.build.items];
  const o = S[1 - me],
    f = game.run.foe({ y: 2, x: 0, type: 'fight', arena });
  delete f.trick;
  delete f.twist;
  Object.assign(f, {
    versus: true,
    net: on,
    rival,
    title: '',
    ai: 0.5,
    pow: 1,
    hp: 1,
    hp0: 1,
    team: o.d.team.map((t) => ({ build: t.build })),
    build: o.d.team[0].build,
    theme,
    place,
    match: null,
  });
  game.run.d.foe = f;
  game.run.d.at = null;
  game.met = null;
  prep();
}

acts.vgo = () => {
  bout(vs.L, {
    seed: 1 + Math.floor(Math.random() * 1e6),
    ...mapDraw(vs.map),
    theme: vs.L[(Math.random() * 2) | 0][(Math.random() * 3) | 0],
  });
};

export function versusEnd(M) {
  if (game.foe.net) return netEnd(M);
  game.bt.fin = true;
  clearTag();
  game.worker.postMessage({ fn: 'stop' });
  sound.feed(game.bt.pl, 0, false);
  const w = M.s[0] >= M.to ? 0 : 1,
    b = [game.run.d.build, game.foe.build][w];
  vs.won[w]++;
  game.bt = null;
  stage.over = null;
  energy.end();
  game.arenaKey = '';
  game.mode = 'menu';
  hud.innerHTML = '';
  sfx.play('win');
  show([{ spec: assemble(b), avatar: b.avatar }], { solo: 1 });
  const [x, y] = pairOf(b.colors);
  fan('max', {
    word: `Player ${w + 1} wins`,
    sub: `${M.s[0]} to ${M.s[1]}`,
    side: w,
    a: x,
    b: y,
    face: b.avatar,
    ms: 1900,
    y: wide() ? 0.78 : 0.26,
  });
  ui.innerHTML = `<div class="panel short"><h2>Player ${w + 1} wins</h2><p class="lead">${M.s[0]} to ${M.s[1]}, with ${esc(b.name)} last in the ring.</p><p class="lead">Matches won: Player 1 ${vs.won[0]}, Player 2 ${vs.won[1]}.</p><div class="row end"><button class="go" data-a="vgo">Again</button><button data-a="versus">New teams or map</button><button class="quiet" data-a="title">Menu</button></div></div>`;
  delete game.foe.match;
}
