// Whoever is waiting at a stop: hands stalls.js what it needs to run the shops, the trainer, the altar and the encounters.
import { ROWS } from '../run.js';
import { chat, npc } from '../people.js';
import { icon, info, says } from '../icons.js';
import { stalls } from '../stalls.js';
import { $, acts, beside, esc, game, save, sfx, ui } from './core.js';
import { bar } from './panel.js';
import { bench, card } from './workshop.js';
import { pend } from './opening.js';
import { done, map } from './climb.js';
import { prep } from './prep.js';

// which of their lines comes up here
const said = () => (game.run.d.seed || 0) + (game.run.d.at?.[0] || 0) * 3 + (game.run.d.at?.[1] || 0) + game.run.d.act;

// where you are: a painting of the place behind whoever is in it (spots/). Asked again without a name, it stays where it was
let spot_ = 'market'; // after a reload nobody has said where yet

const spotUrl = (id) => new URL(`../spots/${id}.webp`, import.meta.url).href;

export const spot = (id) => {
  spot_ = id || spot_;
  return spot_
    ? `<div class="spot" data-at="${spot_}" aria-hidden="true"><i style="background-image:url('${spotUrl(spot_)}')"></i></div>`
    : '';
};

export const readySpot = (id) => {
  new Image().src = spotUrl(id);
};

export function learn() {
  game.mode = 'menu';
  beside();
  ui.innerHTML =
    spot(spot_ === 'rest' ? '' : 'master') +
    bar() +
    `${npc(spot_ === 'rest' ? 'brandt' : 'kaito', said())}<div class="panel short met"><h2>Learn a technique</h2><div class="cards">${game.run.d.offer.map((q, i) => card(q, `data-a="take:${i}"`)).join('')}</div><div class="row end"><button class="quiet" data-a="leave">Learn nothing</button></div></div>`;
}

export function booster() {
  game.mode = 'menu';
  beside();
  ui.innerHTML =
    spot() +
    bar() +
    `<div class="panel"><h2>Pick one</h2><p class="sub">Keep one of these.</p><div class="cards">${game.run.d.offer.map((q, i) => card(q, `data-a="take:${i}"`)).join('')}</div></div>`;
}

acts.chat = chat;

const told = (h, p, who, r = who) => {
  save();
  ui.innerHTML =
    spot() +
    bar() +
    `${who ? npc(who, said(), true, r) : ''}<div class="panel short${who ? ' met' : ''}"><h2>${h}</h2><p class="lead">${p}</p><div class="row end"><button class="go" data-a="leave">Move on</button></div></div>`;
};

function challenge(type, extra, arena) {
  const d = game.run.d,
    n = d.map[d.at[0]][d.at[1]];
  d.foe = Object.assign(game.run.foe({ ...n, type, arena: arena || null }), extra);
  pend('prep');
  prep();
}

const rar = (k, id) => {
  const v = info({ k, id });
  return `<i class="rar" data-r="${v.rarity}">${v.rar}</i>`;
};

export const ST = stalls({
  get run() {
    return game.run;
  },
  menu: () => {
    game.mode = 'menu';
  },
  acts,
  ui,
  $,
  esc,
  sfx,
  icon,
  info,
  says,
  card: (...a) => card(...a),
  npc,
  spot,
  said,
  bar,
  save,
  pend: (...a) => pend(...a),
  done: (...a) => done(...a),
  map: (...a) => map(...a),
  beside,
  told,
  challenge,
  bench: () => bench(),
  booster: () => booster(),
  rar,
  ROWS,
});

acts.take = (i) => {
  game.run.take(game.run.d.offer[+i]);
  sfx.play('get');
  done();
  map();
};
