// The basics: a real match against somebody who stands still, waits, and does what the next thing you learn needs. Nobody has to play it: it is a button on the title screen.
// Each step says one thing and is over when you have done it. The clock of the fight does not run while a step in it is open.
import { AVATARS, STARTERS } from '../data.js';
import { NONE } from '../fight.js';
import { Run } from '../run.js';
import { $, acts, endReel, game, hud, sfx, show, sound, stage, ui } from './core.js';
import { energy } from './events.js';
import { pads } from './pads.js';
import { prep } from './prep.js';

const HE = 'galewing',
  ME = 'cinderhorn';
const KEY = {
  move: ['W A S D', 'the stick'],
  l: ['J', 'Light'],
  h: ['K', 'Heavy'],
  g: ['L', 'Shield'],
  t: ['O', 'Grab'],
  d: ['Space', 'Dash'],
  ab: ['1 2', 'the two icons'],
};
const key = (k) => {
  const [kb, touch] = KEY[k];
  if (document.body.classList.contains('touch')) return `<b>${touch}</b>`;
  return `<kbd>${k === 'ab' && pads.count ? `${pads.word(['LB', 'RB'][0], 1)} ${pads.word(['LB', 'RB'][1], 1)}` : kb}</kbd>`;
};

// at: where it happens: prep (the launch screen), fight (time stopped), spin (time running). n: how many times. on: an event that counts. he: what the rival does meanwhile
const STEPS = [
  { at: 'prep', head: 'Launch your top', say: () => 'Press Launch and follow the ring. After that the top fights on its own.' },
  {
    at: 'fight',
    head: 'The tops hit, so time stopped',
    say: () => `Walk up to him with ${key('move')}.`,
    near: 1,
  },
  {
    at: 'fight',
    head: 'Light hits',
    say: () => `${key('l')} is fast. Press it again as it lands to keep going.`,
    n: 3,
    on: (e) => e.k === 'hit' && e.i === 1 && e.m?.[0] === 'l',
  },
  {
    at: 'fight',
    head: 'Heavy hits',
    say: () => `${key('h')} is slow and pushes his top the most. If you miss, you are open.`,
    n: 1,
    on: (e) => e.k === 'hit' && e.i === 1 && e.m === 'h',
  },
  {
    at: 'fight',
    head: 'The arrow',
    say: () => `His top will fly where the arrow points. ${key('d')} goes through him: get behind, then hit him the other way.`,
    n: 1,
    on: (e, L) => (e.k === 'dash' && e.i === 0 && (L.dashed = true), L.dashed && e.k === 'hit' && e.i === 1),
  },
  {
    at: 'fight',
    head: 'Shield',
    say: () => `Hold ${key('g')} to stop his hits. The bubble shrinks, and if it pops you are stunned.`,
    n: 2,
    on: (e) => (e.k === 'block' || e.k === 'parry') && e.i === 0,
    he: 'hits',
  },
  {
    at: 'fight',
    head: 'Now he is the one shielding',
    say: () => `Hits will not get through, but ${key('t')} grabs him. Hold a direction to choose where he is thrown.`,
    n: 1,
    on: (e) => e.k === 'toss' && e.i === 0,
    he: 'shield',
  },
  {
    at: 'spin',
    head: 'Your top has two moves of its own',
    say: () => `Use one now with ${key('ab')}. They come back after a few seconds.`,
    n: 1,
    on: (e) => e.k === 'ab',
  },
  {
    at: 'spin',
    head: 'When is the next fight?',
    say: () => 'When the bar at the bottom is full, the next hit between the tops stops time.',
    freeze: 1,
  },
  {
    at: 'fight',
    head: 'Now he fights back',
    say: () => 'Shield beats hits, grab beats shield, hits beat grab. And now the clock runs: about five seconds.',
    real: 1,
  },
  { at: 'any', head: 'That is all of it', say: () => 'Finish the match if you like. The rest is in How to play.', end: 1 },
];

let L = null; // the lesson being played: k the step, n how often it has been done, t how long it has been open, ok seconds left of the tick that says well done
export const lesson = () => (L && game.foe?.lesson ? L : null);
// time stands still in a fight for as long as there is something to learn in it
export const held = () => !!lesson() && STEPS[L.k].at === 'fight' && !STEPS[L.k].real;

acts.learn = () => {
  endReel();
  $('.dialog')?.remove();
  hud.innerHTML = '';
  const side = (ids) => {
      const r = Run.begin(STARTERS[0].id, 11);
      delete r.d.draft;
      r.bind(ids);
      r.d.team.forEach((t) => {
        t.build.items = ['tilt', 'boost'];
        t.build.style = null;
      });
      return r;
    },
    a = side([ME, 'palisade', 'tidecoil']),
    b = side([HE, 'kabuto', 'orchid']);
  game.run = a;
  a.d.versus = true; // nothing here is saved as a run
  a.d.items = [...a.d.build.items];
  const f = a.foe({ y: 0, x: 0, type: 'fight', arena: 'xline' });
  delete f.trick;
  delete f.twist;
  Object.assign(f, { lesson: true, rival: 'Practice partner', title: '', ai: 0, theme: ME, place: null, match: null });
  f.team = b.d.team.map((t) => ({ build: t.build }));
  f.build = f.team[0].build;
  a.d.foe = f;
  a.d.at = null;
  game.met = null;
  L = { k: 0, n: 0, t: 0, ok: 0 };
  prep();
};

const next = () => {
  L.k = Math.min(L.k + 1, STEPS.length - 1);
  L.n = L.t = L.ok = 0;
  L.dashed = false;
  L.drawn = null;
};
acts.lskip = () => lesson() && next();
acts.lquit = () => {
  drop();
  acts.title();
};
export function drop() {
  L = null;
  $('#lesson')?.remove();
}

function did() {
  if (L.ok) return;
  if (++L.n < (STEPS[L.k].n || 1)) {
    L.drawn = null;
    sfx.tone(700, 1000, 0.08, 0.25, 'triangle');
    return;
  }
  L.ok = 0.9;
  L.drawn = null;
  sfx.play('get');
}

const phase = () => (game.mode === 'prep' ? 'prep' : game.mode !== 'battle' || !game.bt?.f ? '' : game.bt.sta ? 'fight' : 'spin');

// every event of the fight, and the top's own moves as { k: 'ab' }
export function hear(e) {
  if (!lesson()) return;
  const S = STEPS[L.k];
  if (S.on && S.at === phase() && S.on(e, L)) did();
}

// what the rival presses while a step is open; null: let it think for itself
export function partner(f) {
  if (!held()) return null;
  const S = STEPS[L.k],
    I = { ...NONE, ix: 0, iy: 0 },
    q = f.p[1],
    d = [f.P[0][0] - f.P[1][0], f.P[0][1] - f.P[1][1]],
    l = Math.hypot(...d) || 1;
  // nobody is worn down while they learn, and no top is thrown out of the ring by it
  for (const p of f.p)
    if (p.hp < p.o.max * 0.8) {
      p.hp = p.o.max * 0.8;
      p.took = p.o.max - p.hp;
    }
  for (const F of game.bt.brawl.force) {
    const k = Math.hypot(...F);
    if (k > 0.5) for (const i of [0, 1]) F[i] *= 0.5 / k;
  }
  game.bt.brawl.pins = [0, 0];
  if (S.he === 'shield') {
    I.g = 1;
    q.guard = 100;
  }
  if (S.he === 'hits' && !L.ok) {
    // two bodies touch at about 7.1
    if (l > 7.8) {
      I.mv = 1;
      I.ix = (d[0] / l) * 0.6;
      I.iy = (d[1] / l) * 0.6;
    } else if (f.t % 75 === 0) I.l = 1;
  }
  if (S.near && l < 8 && L.t > 0.4) did();
  return I;
}

// called every frame
export function lessonTick(dt) {
  if (!lesson()) return void (L && drop());
  const at = phase(),
    S = STEPS[L.k];
  let e = $('#lesson');
  if (!at || (at !== 'prep' && game.bt.veil > 0)) return void (e && (e.hidden = true));
  if (at === S.at || S.end) L.t += dt;
  if (L.ok && (L.ok -= dt) <= 0) next();
  else if (S.at === 'prep' && at !== 'prep') next();
  else if (S.freeze && at === 'fight' && L.t > 2.5) next();
  else if (S.real && at === 'fight') L.seen = true;
  else if (S.real && L.seen && at === 'spin') next();
  if (!e) {
    e = document.createElement('div');
    e.id = 'lesson';
    e.setAttribute('role', 'status');
    e.onclick = (c) => {
      const [n, x] = c.target.closest('[data-a]')?.dataset.a.split(':') || [];
      acts[n]?.(x);
    };
    document.body.append(e);
  }
  const N = STEPS[L.k],
    away = N.at !== at && !N.end,
    sig = [L.k, L.n, !!L.ok, away, pads.count].join();
  // between rounds, and while the next clash is still coming, there is nothing to ask for
  e.hidden =
    game.bt?.endT > 0 ||
    !!game.bt?.brink ||
    (away && at === 'prep') ||
    (at === 'prep' && (!!game.lg || document.body.classList.contains('setup')));
  if (L.drawn === sig) return;
  L.drawn = sig;
  e.className = `${L.ok ? 'ok' : ''} ${at}`;
  const todo = N.n > 1 ? `<i>${Array.from({ length: N.n }, (_, i) => `<u class="${i < L.n || L.ok ? 'on' : ''}"></u>`).join('')}</i>` : '';
  e.innerHTML = away
    ? `<p>${N.at === 'fight' ? 'The next time the tops hit each other, time stops again.' : 'Watch the tops go.'}</p><div><button data-a="lquit">Leave</button></div>`
    : `<h3>${L.ok ? 'Good' : N.head}${todo}</h3><p>${N.say()}</p><div>${N.end ? '<button data-a="pick">Start a run</button>' : '<button data-a="lskip">Skip</button>'}<button data-a="lquit">Leave</button></div>`;
}

// the match is over
export function graduate(M) {
  const won = M.s[0] >= M.to;
  game.bt.fin = true;
  game.worker.postMessage({ fn: 'stop' });
  sound.feed(game.bt.pl, 0, false);
  const b = { spec: game.bt.cfg.specs[0], avatar: game.bt.F[0].avatar };
  game.bt = null;
  stage.over = null;
  energy.end();
  game.arenaKey = '';
  game.mode = 'menu';
  hud.innerHTML = '';
  drop();
  show([b], { solo: 1 });
  sfx.play('win');
  ui.innerHTML = `<div class="panel short"><h2>${won ? 'You beat him' : 'He got you, and that is fine'}</h2><p class="lead">${M.s[0]} to ${M.s[1]}. ${AVATARS[ME].name} is one of fourteen, and they all play differently.</p><div class="row end"><button class="go" data-a="pick">Start a run</button><button data-a="learn">Practice again</button><button class="quiet" data-a="title">Menu</button></div></div>`;
}
