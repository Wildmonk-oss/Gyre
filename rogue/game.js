// Gyromancer: starts everything, and runs the loop that hands control back and forth between the physics battle and the avatar fight. The screens and the fight are in app/.
import * as THREE from 'three';
import { ARENA_PRESETS, makeArena } from '../physics.js';
import { FightView } from './view.js';
import { SONGS, songOf } from './music.js';
import { fetchSculpt } from './avatar.js';
import { ACTS, AVATARS } from './data.js';
import { regionOf } from './worldmap.js';
import { PLACES } from './places.js';
import { $, acts, arena, game, music, onStage, portrait, show, show_, small, sound, stage, store, ui } from './app/core.js';
import { seat, turned } from './app/panel.js';
import './app/workshop.js';
import { title } from './app/title.js';
import { arrTick } from './app/arrange.js';
import './app/story.js';
import './app/collection.js';
import { pactTick, resume } from './app/opening.js';
import { board, boardTick } from './app/drawing.js';
import './app/climb.js';
import './app/people.js';
import { aim, film, ringUp } from './app/prep.js';
import { battleTick, shotFrame, warmUp } from './app/battle.js';
import './app/spinhud.js';
import { dome, energy } from './app/events.js';
import './app/stasis.js';
import './app/blows.js';
import './app/replay.js';
import './app/fighthud.js';
import './app/fightview.js';
import './app/result.js';
import { lift, press } from './app/input.js';
import './app/versus.js';
import './app/maps.js';
import './app/online.js';
import { knock, netEnd, netTick } from './app/netfight.js';
import { padStep } from './app/pads.js';
import { gui, setup } from './app/options.js';
import { tour, tourTick } from './app/tour.js';

const SCULPTED = {
  bull: 1,
  raptor: 1,
  knight: 1,
  serpent: 1,
  scorpion: 1,
  moth: 1,
  dragon: 1,
  hellbender: 1,
  salamander: 1,
  mantis: 1,
  beetle: 1,
  king: 1,
  warlord: 1,
  wyrm: 1,
};

// ---------- loop ----------
// ---------- keeping up ----------
// Six settings from sharpest to quickest. A second of slow frames drops one; twenty good ones win one back, unless that one has already failed twice.
// Where it settles is remembered, so the next visit starts there and not at the top.
const RUNGS = [
  ['desk', 0],
  ['desk', 1],
  ['mid', 2],
  ['phone', 2],
  ['low', 3],
  ['least', 3],
];

const gait = { n: null, sum: 0, k: 0, good: 0, last: 0, rest: 0, fell: {} };

function rung(n) {
  gait.n = n = Math.max(0, Math.min(RUNGS.length - 1, n));
  const [q, e] = RUNGS[n];
  if (stage.qn !== q) stage.setQuality(q);
  stage.eyeLv = e;
  gait.sum = gait.k = gait.good = 0;
  gait.rest = performance.now() + 1500;
  store.set('gait', n);
}

function paceStep(now) {
  const d = now - gait.last;
  gait.last = now;
  if (
    setup.v.pic !== 'auto' ||
    document.hidden ||
    d > 3000 ||
    game.mode === 'load' ||
    ringUp.busy ||
    document.body.classList.contains('setup') ||
    now < 5000
  )
    return;
  if (gait.n == null) return rung(store.get('gait') ?? (small ? 3 : 0));
  if (now < gait.rest) return;
  gait.sum += d;
  gait.k++;
  if (gait.sum < 1000 || gait.k < 8) return;
  const ms = gait.sum / gait.k;
  gait.sum = gait.k = 0;
  if (ms > 22) {
    gait.good = 0;
    if (++gait.bad >= (ms > 40 ? 1 : 2) && gait.n < RUNGS.length - 1) {
      gait.fell[gait.n] = (gait.fell[gait.n] || 0) + 1;
      gait.bad = 0;
      rung(gait.n + (ms > 45 ? 2 : 1));
    }
  } else {
    gait.bad = 0;
    if (ms < 17.5 && game.mode === 'battle' && ++gait.good > 20 && gait.n > (small ? 2 : 0) && (gait.fell[gait.n - 1] || 0) < 2)
      rung(gait.n - 1);
  }
}

gait.bad = 0;
let last = performance.now();

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  stage.resize(innerWidth, innerHeight);
  paceStep(now);
  stage.hot = game.mode === 'battle' || game.mode === 'load';
  padStep(now);
  if (document.body.dataset.m !== game.mode) {
    document.body.dataset.m = game.mode;
    if (game.mode !== 'prep') film('setup', false);
  }
  gui.tint(game.run?.d.build.avatar || null);
  if (setup.shown && setup.busy && !game.net?.them) return;
  const pace = game.net?.them ? 1 : setup.v.speed;
  if (game.net) netTick(); // nobody can stop the clock or slow it down for the other one
  if ((game.mode === 'menu' || game.mode === 'prep') && !game.lg && board.queue.length && !(tick.n = ((tick.n || 0) + 1) & 1)) board.work();
  music.song(
    game.foe?.versus && game.mode !== 'menu'
      ? (game.foe.song ||= Object.keys(SONGS)[(Math.random() * 4) | 0])
      : game.run?.d.map
        ? songOf(regionOf(game.run.d.act, game.run.d.at?.[0] || 0))
        : '',
  );
  music.step(
    game.mode === 'battle'
      ? !game.bt?.f || game.bt.tun != null
        ? 'prep'
        : game.bt.sta
          ? game.bt.sta.t < 36
            ? 'freeze'
            : 'fight'
          : game.bt.endT || game.bt.brink
            ? 'freeze'
            : 'spin'
      : game.mode === 'prep' || game.mode === 'load'
        ? 'prep'
        : 'menu',
    !!(game.bt?.f && game.mode === 'battle' && !game.bt.endT && game.bt.brawl.left(0) < (music.hot ? 0.4 : 0.34)),
  );
  try {
    if (game.mode === 'battle') battleTick(dt * pace);
    else if (game.mode === 'load') shotFrame(dt);
    else if (!pactTick(dt) && !boardTick(dt)) {
      board.show(false);
      arrTick();
      if (game.mode === 'prep' && document.body.classList.contains('setup') && (ringUp.busy || game.ringFor !== game.foe)) return;
      /* the curtain is down: leave the graphics card to the arena */ const o = {
        calm: 1,
        ...portrait,
        ...(portrait.solo ? seat : null),
        ...(portrait.safe?.call ? { safe: portrait.safe() } : null),
        turn: turned(dt),
      };
      game.mode === 'prep' && game.ringFor === game.foe && !ringUp.busy && !document.body.classList.contains('arrive')
        ? tourTick(dt, o)
        : game.view.frame(dt, null, o);
    }
  } catch (x) {
    const k = String(x?.message),
      S = (tick.said ||= new Set());
    if (S.size < 20 && !S.has(k)) {
      S.add(k);
      console.error(x);
    }
  } /* each kind of trouble once, not only the first */
}

stage.full = true;
stage.eyeLv = small ? 1 : 0; // a real photo studio for the metal to reflect; until it lands (or if it never does) the built one serves

import('three/addons/loaders/HDRLoader.js')
  .then((m) => new m.HDRLoader().loadAsync(new URL('./hdr/studio.hdr', import.meta.url).href))
  .then((t) => {
    t.mapping = THREE.UVMapping;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    stage.setSky(t);
  })
  .catch((e) => console.warn('studio light', e));

// the sculpted fighters, a few at a time, whoever is on show first; a simple built one stands in until each arrives
import('three/addons/loaders/GLTFLoader.js')
  .then((m) => {
    const left = Object.keys(SCULPTED),
      now = () => AVATARS[game.cur || game.run?.d.build.avatar]?.look;
    const next = async () => {
      while (left.length) {
        const asked = left.findIndex((L) => game.asked.includes(L)),
          i = asked < 0 ? Math.max(0, left.indexOf(now())) : asked,
          L = left.splice(i, 1)[0];
        try {
          await fetchSculpt(L, new URL('./models/' + L + '.glb', import.meta.url).href, m.GLTFLoader);
          if ($('#who') && now() === L) acts.book();
          else if (game.mode === 'menu' && !game.cur && onStage && game.view.men.some((m) => m.look === L && !m.rig)) {
            game.shown = '';
            game.view.key = null;
            show(onStage, portrait, 1);
          } /* whoever was standing there in a rough shape steps out in the real one */
        } catch (e) {
          console.warn('sculpt', L, e);
        }
      }
    };
    for (let i = 0; i < 4; i++) next();
  })
  .catch((e) => console.warn('sculpt', e));

try {
  stage.resize(innerWidth, innerHeight);
  stage.setArena(makeArena(ARENA_PRESETS.basin), ACTS[0].pal);
  game.view = new FightView(stage);
  setup.start();
  if (!knock()) title();
  requestAnimationFrame(tick);
  setTimeout(() => {
    if (game.mode === 'menu') warmUp();
  }, 700);
  const h = self.claude?.hot;
  h?.ready?.((d) => {
    if (d?.run && !store.get('run')) {
      store.set('run', d.run);
      title();
    }
  });
} catch (x) {
  console.error(x);
  ui.innerHTML = '<p id="boot">This game needs WebGL 2, and this browser would not give it any.</p>';
}

self.__gb = {
  get aim() {
    return aim;
  },
  board,
  music,
  setup,
  resume: () => resume(),
  get ring() {
    return [game.ringFor === game.foe, ringUp.busy, tour.t];
  },
  tourOn: () => tour.f === game.foe && tour.t > 0.2,
  tourAt: (t) => {
    tour.t = t;
  },
  dome,
  energy,
  PLACES,
  replace(id) {
    const k = game.arenaKey;
    game.arenaKey = '';
    arena(game.foe.arena, game.foe.theme, id);
  },
  get show() {
    return show_;
  },
  get mode() {
    return game.mode;
  },
  get run() {
    return game.run;
  },
  get bt() {
    return game.bt;
  },
  acts,
  stage,
  get worker() {
    return game.worker;
  },
  get view() {
    return game.view;
  },
  press,
  lift,
  sound,
  get net() {
    return game.net;
  },
  netEnd,
};
