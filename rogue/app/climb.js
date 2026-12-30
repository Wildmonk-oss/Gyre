// The map, and walking up it.
import { SEAM } from '../stadiums.js';
import { fetchCast } from '../people.js';
import { worldMap } from '../worldmap.js';
import { readyFace } from '../tag.js';
import { PLACES, placeOf, readyPlace } from '../places.js';
import { $, acts, beside, esc, game, hud, pal, save, sfx, tint, ui, wide } from './core.js';
import { bar } from './panel.js';
import { bench } from './workshop.js';
import { draft, pend } from './opening.js';
import { ST, readySpot } from './people.js';
import { prep } from './prep.js';

// the paintings for wherever you could go next, fetched while you are still choosing
const ARTS = {};

export const art = (at) => {
  let i = ARTS[at];
  if (!i || (i.complete && !i.naturalWidth)) {
    i = ARTS[at] = new Image();
    i.alt = '';
    i.src = new URL(`../arenas/${at}.webp`, import.meta.url).href;
  }
  return i;
};

// and, once the map is up and nothing else is happening, every other arena there is, one at a time, so no card ever comes up without its picture
let trickling = 0;

const trickle = async () => {
  if (trickling++) return;
  for (const at of Object.keys(PLACES)) {
    while (game.mode === 'battle' || game.mode === 'load') await new Promise((q) => setTimeout(q, 1500));
    try {
      await art(at).decode();
    } catch {
      /* it will be asked for again when it is needed */
    }
  }
};

const STOP = { shop: ['odile', 'shop'], rest: ['brandt', 'rest'], dojo: ['kaito', 'master'], altar: ['sable', 'market'] };

function ahead() {
  const d = game.run.d;
  for (const [y, x] of game.run.open()) {
    const q = d.map[y][x];
    if (STOP[q.type]) {
      fetchCast(STOP[q.type][0]);
      readySpot(STOP[q.type][1]);
    } else if (q.type === 'fight') {
      const at = placeOf({ type: 'fight' }, d.act, (d.seed || 0) + y * 5 + x * 3 + d.act, y < SEAM ? 0 : 1);
      art(at);
      readyPlace(at);
    }
  }
}

export function map() {
  game.mode = 'menu';
  hud.innerHTML = '';
  pend(null);
  game.arenaKey = '';
  tint(pal());
  beside();
  const d = game.run.d;
  if (game.run.ring('scout')) {
    for (const [y, x] of game.run.open()) game.run.scout(y, x);
    save();
  }
  ahead();
  setTimeout(trickle, 1200);
  ui.innerHTML =
    bar(`<button data-a="bench">Workshop</button>`) +
    worldMap(
      game.run,
      wide(),
      esc(game.run.boss.rival),
      `<div class="wayfoot"><b>Act ${d.act + 1} of 3</b><span>${esc(game.run.boss.rival)} waits at the end. ${game.run.ticket ? 'Your ticket goes anywhere in the next row.' : d.at ? 'Pick where to go next.' : 'Pick a way in.'}</span><button class="quiet" data-a="title">Menu</button></div>`,
    );
  const m = $('#map'),
    at = m.querySelector('.here') || m.querySelector('.can'),
    box = m.parentElement;
  if (at && box.scrollHeight > box.clientHeight)
    box.scrollTop = at.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight * 0.6;
  m.onkeydown = (v) => {
    if (v.key === 'Enter' || v.key === ' ') {
      const g = v.target.closest('.can');
      if (g) {
        v.preventDefault();
        acts.go(...g.dataset.a.split(':').slice(1));
      }
    }
  };
}

{
  let t = 0,
    w = innerWidth,
    h = innerHeight;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (Math.abs(innerWidth - w) + Math.abs(innerHeight - h) > 40) {
        if ($('.world')) map();
        else if ($('.sheet') && game.mode === 'menu') game.run.d.draft ? draft() : bench();
      }
      w = innerWidth;
      h = innerHeight;
    }, 180);
  });
}

acts.map = map;

acts.go = (y, x) => {
  const n = game.run.enter(+y, +x);
  if (['fight', 'elite', 'legend', 'boss', 'mini'].includes(n.type)) {
    game.run.d.foe = game.run.meet(n);
    pend('prep');
    prep();
    const who = game.run.d.foe;
    if (n.type === 'mini' || n.type === 'boss' || n.type === 'legend' || who.build.avatar === 'zephyrax') {
      sfx.play(who.build.avatar === 'vorhelm' ? 'breath' : 'roar');
      readyFace(who.build.avatar);
    }
  } else if (n.type === 'shop') {
    game.run.d.turns = 0;
    game.run.d.stock = game.run.stock();
    pend('shop');
    ST.shop();
  } else if (n.type === 'dojo') {
    game.run.d.dojo = game.run.dojo();
    pend('dojo');
    ST.dojo();
  } else if (n.type === 'altar') {
    pend('altar');
    ST.altar();
  } else if (n.type === 'rest') {
    game.run.heal();
    game.run.d.wb = { job: '' };
    pend('rest');
    ST.rest();
  } else {
    const id = game.run.event();
    pend('event', { id });
    ST.event(id);
  }
};

export const done = () => {
  const { at, map: m } = game.run.d;
  if (at) m[at[0]][at[1]].done = true;
};
acts.leave = () => {
  done();
  map();
};
