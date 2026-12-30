// Starting a run: who answers, the capsule machine, the opening picks. And picking a run up again where it was left.
import { PARTS, partOf } from '../blueprint.js';
import { ACT_STORY } from '../lore.js';
import { BASIC, DRAFT, FIRST_TOP, KEEP, Run, TEAM, assemble, fighter, mendSave } from '../run.js';
import { AVATARS, STARTERS } from '../data.js';
import { icon, info, says } from '../icons.js';
import { LAUNCHERS, PATH } from '../launch.js';
import { ABILITIES } from '../abilities.js';
import { readyFace } from '../tag.js';
import { about, calling, hue, machine } from '../team.js';
import { Pact } from '../pact.js';
import { $, REDUCED, acts, endReel, game, hud, save, sfx, stage, store, ui } from './core.js';
import { title } from './title.js';
import { heard, story } from './story.js';
import { board, paper } from './drawing.js';
import { map } from './climb.js';
import { ST, booster, learn } from './people.js';
import { prep } from './prep.js';
import { actEnd, reward } from './result.js';

acts.pick = () => {
  if (store.get('run') && !acts.pick.ok) {
    const d = document.createElement('div');
    d.className = 'dialog';
    d.innerHTML =
      '<h2>Start over?</h2><p class="lead">You have a run in progress. Starting a new one replaces it.</p><div class="row"><button class="go" data-a="cont">Continue run</button><button data-a="pick2">Start a new run</button></div>';
    ui.append(d);
    return;
  }
  begin();
};

acts.pick2 = () => begin();

// a run opens with a call, and three of the eleven answer, never the three from last time. Look them over, then pick one
function begin() {
  endReel();
  const last = store.get('called') || [];
  game.run = Run.begin(STARTERS[0].id, 1 + Math.floor(Math.random() * 1e6));
  psel = ksel = 0;
  game.back = null;
  game.run.d.draft = { i: 0, skip: Array.isArray(last) ? last.slice(0, 3) : [last] };
  game.run.draftRoll();
  store.set(
    'called',
    game.run.d.draft.offer.map((q) => q.id),
  );
  pend('draft');
  heard('act0') ? draft() : story(ACT_STORY[0], draft);
}

acts.fresh = begin;
let ansT = 0;
let ksel = 0;
let souls = [];
let told = 0;
let pact = null;

// made while nobody is waiting for it
export const readyPact = () => (pact ||= new Pact(stage));

// the circle and whoever stands on it, for as long as the page is asking who answers. True while it is up
export function pactTick(dt) {
  const el = pact?.L && $('.ritual');
  if (!el) {
    if (pact?.L) pact.drop();
    return false;
  }
  if (el.classList.contains('now')) pact.now();
  if (el.classList.contains('done')) pact.leave();
  const spots = [...el.querySelectorAll('.stand')].map((e) => e.getBoundingClientRect());
  if (!spots.length || !spots[0].width) return true;
  pact.step(dt, spots, { told, bound: souls, full: souls.length >= TEAM });
  pact.draw();
  return true;
}

// the plain top each of them brings, and how they would be on it
function starter(id) {
  const B = BASIC[FIRST_TOP[id]];
  return {
    ...game.run.d.build,
    avatar: id,
    colors: STARTERS.find((q) => q.avatar === id).colors,
    blade: B.blade,
    core: B.core,
    tip: B.tip,
    moves: { ...game.run.d.build.moves, special: null },
  };
}

function summon() {
  game.mode = 'menu';
  hud.innerHTML = '';
  souls = [];
  const L = game.run.d.draft.offer.map((q) => q.id);
  ui.innerHTML = calling(L);
  const el = $('.ritual');
  told = 0;
  tell(L[0], 1);
  clearTimeout(ansT);
  const at = (i) => (REDUCED ? 0 : 350 + i * 420 + 480);
  readyPact().call(
    L.map((id) => ({ id, spec: assemble({ ...starter(id), items: [], charms: [], techs: [], gm: [] }), hue: hue(id)[0] })),
    L.map((_, i) => at(i) / 1000),
  );
  game.asked = L.map((id) => AVATARS[id].look);
  sfx.tone(50, 90, 2.4, 0.35, 'sine');
  sfx.noise(200, 0.5, 2, 0.16, 'lowpass');
  L.forEach((id, i) =>
    setTimeout(() => {
      if (!el.isConnected || el.classList.contains('now')) return;
      sfx.tone(170 + i * 40, 60, 0.4, 0.5, 'triangle');
      sfx.noise(2600, 0.5, 0.18, 0.3, 'bandpass');
      if (i === L.length - 1) {
        sfx.play('roar');
        el.classList.add('now');
      }
    }, at(i)),
  );
  el.addEventListener('pointerdown', () => el.classList.add('now'), { once: true });
}

// it speaks for itself. b: how it would be on the plain top it brings
function tell(id, quiet) {
  const b = starter(id);
  $('.about').innerHTML = about(id, fighter(b, assemble(b)));
  if (!quiet) {
    sfx.tone(300, 520, 0.07, 0.15, 'square');
  }
}

acts.soul = (i) => {
  const L = game.run.d.draft.offer,
    id = L[+i].id,
    k = souls.indexOf(+i);
  told = +i;
  if (k >= 0) souls.splice(k, 1);
  else if (souls.length >= TEAM) {
    sfx.play('no');
    tell(id, 1);
    return;
  } else {
    souls.push(+i);
    sfx.tone(120, 60, 0.18, 0.5, 'triangle');
    sfx.play('tick');
  }
  tell(id, k < 0);
  document.querySelectorAll('.soul').forEach((e, n) => {
    const q = souls.indexOf(n);
    e.setAttribute('aria-pressed', q >= 0);
    e.classList.toggle('told', n === told);
    if (q >= 0) {
      e.querySelector('.seal').textContent = q + 1;
      e.style.setProperty('--s', q);
    }
  });
  const g = $('[data-a=bind]'),
    left = TEAM - souls.length;
  g.disabled = left > 0;
  g.textContent = left ? `Bind ${['', 'one', 'two', 'three'][left]}${left < TEAM ? ' more' : ''}` : 'Seal the pact';
  $('.ritual').classList.toggle('full', !left);
};

acts.bind = () => {
  if (souls.length < TEAM || !game.run.d.draft) return;
  const el = $('.ritual');
  if (el.classList.contains('done')) return;
  el.classList.add('done', 'now');
  sfx.play('special');
  sfx.tone(90, 700, 0.8, 0.5, 'sawtooth');
  const ids = souls.map((i) => game.run.d.draft.offer[i].id);
  setTimeout(
    () => {
      if (!el.isConnected) return;
      game.run.draftPick(ids);
      pend('draft');
      draft();
    },
    REDUCED ? 100 : 850,
  );
};

// the capsule machine: three turns of the handle, then keep two
let caps = 0;

let capsel = [];

function gacha() {
  game.mode = 'menu';
  caps = 0;
  capsel = [];
  ui.innerHTML = machine(game.run.d.draft.offer, icon);
}

acts.crank = () => {
  const L = game.run.d.draft?.offer,
    el = $('.gacha');
  if (!L || caps >= L.length) return;
  const i = caps++,
    c = el.querySelectorAll('.cap')[i],
    t = $('.turn');
  el.querySelector('.crank').style.transform = `rotate(${caps * 180}deg)`;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  for (let k = 0; k < 4; k++) setTimeout(() => sfx.tone(260 + k * 40, 180, 0.04, 0.25, 'square'), k * 70);
  sfx.noise(900, 0.4, 0.3, 0.2, 'bandpass');
  setTimeout(
    () => {
      c.classList.add('out');
      sfx.tone(500, 160, 0.14, 0.3, 'triangle');
    },
    REDUCED ? 0 : 300,
  );
  setTimeout(
    () => {
      c.classList.add('open');
      c.disabled = false;
      const R = L[i].rarity;
      sfx.tone(500 * R, 900 * R, 0.16, 0.3, 'square');
      if (R > 1) sfx.play('get');
    },
    REDUCED ? 0 : 960,
  );
  t.textContent = caps < L.length ? `Again, ${L.length - caps} left` : 'All out';
  if (caps >= L.length) {
    t.disabled = true;
    el.classList.add('all');
  }
};

acts.capsel = (i) => {
  i = +i;
  const k = capsel.indexOf(i);
  if (k >= 0) capsel.splice(k, 1);
  else {
    if (capsel.length >= KEEP) capsel.shift();
    capsel.push(i);
  }
  sfx.tone(520, 760, 0.06, 0.14, 'square');
  document.querySelectorAll('.cap').forEach((e, n) => e.setAttribute('aria-pressed', capsel.includes(n)));
  const g = $('[data-a=capkeep]'),
    L = game.run.d.draft.offer;
  g.disabled = capsel.length < KEEP;
  g.textContent =
    capsel.length < KEEP ? (capsel.length ? 'One more' : 'Keep two') : `Keep ${capsel.map((q) => ABILITIES[L[q].id].name).join(' and ')}`;
};

acts.capkeep = () => {
  if (capsel.length < KEEP || !game.run.d.draft) return;
  game.run.draftPick([...capsel]);
  sfx.play('get');
  ksel = 0;
  pend('draft');
  draft();
};

// the opening picks: a launcher, two abilities, then one thing sight unseen. Saved like every other choice, so a reload shows the same ones
export function draft() {
  game.mode = 'menu';
  endReel();
  const q = game.run.d.draft,
    b = game.run.d.build;
  if (q.offer[0]?.k === 'avatar') return summon();
  if (DRAFT[q.i] === 'item') return gacha();
  ksel = Math.min(ksel, q.offer.length - 1);
  if (q.offer[0]?.k === 'path') {
    board.set(b);
    const i = Math.min(psel, 2),
      P = PATH[q.offer[i].id],
      L = P[2].map((k) => LAUNCHERS[k]);
    ui.innerHTML = paper(
      b,
      'Pick your launcher',
      '<p>You keep this path all run. Better ones turn up in shops and rewards.</p>',
      `<div class="opts">${q.offer
        .map((o, k) => {
          const Q = PATH[o.id];
          return `<button data-a="psel:${k}" aria-pressed="${k === i}" data-t="${o.id}">${PATHART[o.id]}<span><b>${Q[0]}</b>${Q[1]}</span></button>`;
        })
        .join(
          '',
        )}</div><div class="steps">${P[2].map((k, n) => `<div class="${n ? '' : 'now'}">${icon('launcher', k)}<b>${L[n].name}</b><small>Up to ${Math.round(L[n].hi * 100)}% power</small></div>`).join('')}</div><div class="end"><button class="go" data-a="draft:${i}">Take the ${L[0].name.toLowerCase()}</button></div>`,
    );
    return;
  }
  const c = q.offer[ksel],
    v = info(c),
    t = game.run.tryOn(c),
    on = PARTS.includes(partOf(c.k));
  game.bslot = on ? partOf(c.k) : 'blade';
  board.set(on ? t.build : b);
  ui.innerHTML = paper(
    on ? t.build : b,
    'Take one',
    `<p>Tap to look${on ? ', and see it on your top' : ''}. You keep the one you take.</p>`,
    `<div class="packs open">${q.offer
      .map((o, i) => {
        const w = info(o);
        return `<button class="pack" data-a="ksel:${i}" data-r="${w.rarity}" aria-pressed="${i === ksel}">${icon(o.k, o.id)}<b>${w.name}</b><small>${w.rar} ${w.kind.toLowerCase()}</small></button>`;
      })
      .join(
        '',
      )}</div><div class="note"><h3>${v.name}</h3><p>${says(v)}</p>${WHERE[c.k] ? `<p class="sub">${WHERE[c.k]}</p>` : ''}</div><div class="end"><button class="go" data-a="draft:${ksel}">Take ${v.name}</button></div>`,
  );
}

const WHERE = { item: 'Fire it while the tops spin.' };

acts.ksel = (i) => {
  ksel = +i;
  sfx.tone(520, 760, 0.06, 0.14, 'square');
  draft();
};

// what your hands do on each path
const pv = (q) =>
  `<svg viewBox="-50 -50 100 100" stroke="#fff1cf" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${q}</svg>`;

const PATHART = {
  timing: pv(
    '<rect x="-44" y="-13" width="88" height="26" fill="#1a0b3c"/><rect x="4" y="-13" width="20" height="26" fill="#f0442c"/><path d="M14-40V34M4-40H24L14-26z" fill="#ffd23e"/>',
  ),
  mash: pv(
    '<path d="M-38 16V30H38V16" fill="#16459e"/><path d="M-38 4Q0-10 38 4V18Q0 32-38 18z" fill="#3f8cff"/><path d="M0-18V-42M-24-14L-34-34M24-14L34-34" fill="none"/>',
  ),
  rhythm: pv(
    '<path d="M-46 0H46" fill="none"/><circle cx="-26" r="17" fill="none" stroke-width="7"/><circle cx="-26" r="7" fill="#2fae5b"/><circle cx="12" r="11" fill="#2fae5b"/><circle cx="38" r="8" fill="#ffd23e"/>',
  ),
};

let psel = 0;

acts.psel = (i) => {
  psel = +i;
  sfx.tone(520, 760, 0.06, 0.14, 'square');
  draft();
};

acts.draft = (i) => {
  const q = game.run.d.draft;
  if (!q) return;
  const L = q.offer,
    c = L[+i];
  if (!c) return;
  const more = game.run.draftPick(+i);
  sfx.play('get');
  if (more) {
    ksel = 0;
    pend('draft');
    draft();
    return;
  }
  sfx.tone(440, 1320, 0.3, 0.3, 'square');
  map();
};

acts.cont = () => {
  const d = mendSave(store.get('run'));
  if (!d) return title();
  game.run = new Run(d);
  try {
    resume();
  } catch (x) {
    console.error(x);
    game.run.d.pend = null;
    save();
    map();
  }
};

// a run is always saved between choices, so picking it up again lands on the same decision
export const resume = () => {
  const p = game.run.d.pend;
  if (!p) return map();
  ({
    draft: () => draft(),
    reward: () => reward(),
    shop: () => ST.shop(),
    dojo: () => ST.dojo(),
    altar: () => ST.altar(),
    gift: () => ST.gift(),
    bets: () => ST.bets(),
    rest: () => ST.rest(),
    event: () => ST.event(p.id),
    prep: () => prep(),
    learn: () => learn(p.back),
    booster: () => booster(),
    act: () => actEnd(),
  })[p.k]?.() ?? 0;
};

export const pend = (k, o = {}) => {
  game.run.d.pend = k ? { k, ...o } : null;
  save();
};
