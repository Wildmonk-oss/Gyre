// Before the launch: who goes in, how you let go, and where round the ring.
import { ARENA_PRESETS } from '../../physics.js';
import { BEATS, BITS, EDGE, TYPES } from '../brawl.js';
import { THEMES, arenaShape } from '../stadiums.js';
import { styleOf } from '../styles.js';
import { pairOf } from '../gui.js';
import { SCULPT } from '../avatar.js';
import { SAYS } from '../lore.js';
import { HABITS } from '../fight.js';
import { Run, TEAM, assemble, freshOf, gmOf, stageOf } from '../run.js';
import { BEST, STANCES } from '../bake.js';
import { Aim } from '../aim.js';
import { AVATARS, BOSSES, BUILT, GIMMICKS } from '../data.js';
import { Six } from '../six.js';
import { REGIONS, regionOf } from '../worldmap.js';
import { icon } from '../icons.js';
import { KITS, TWISTS, VERSUS } from '../kits.js';
import { LAUNCHERS, PATH, STYLE } from '../launch.js';
import { launchGame } from '../launchui.js';
import { INSTINCT } from '../instinct.js';
import { emblemTexture } from '../art.js';
import { PLACES, placeReady, readyPlace } from '../places.js';
import { trio } from '../team.js';
import {
  $,
  REDUCED,
  acts,
  arena,
  call,
  esc,
  game,
  hud,
  mine,
  portrait,
  save,
  sfx,
  show,
  stage,
  store,
  tint,
  ui,
  whereAt,
  wide,
} from './core.js';
import { ringside, seat } from './panel.js';
import { faced } from './collection.js';
import { art } from './climb.js';
import { ST } from './people.js';
import { badge, battle, duo, mkWorker } from './battle.js';
import { scoreHtml } from './fighthud.js';
import { vs } from './versus.js';
import { netRip } from './netfight.js';
import { pads } from './pads.js';

export let stance = 'bank';

// While the player looks at the match-up and pulls the cord, build that ring and get its shaders ready, so the loading screen has little left to do.
// fast tapping must never zoom the page
for (const k of ['dblclick', 'gesturestart', 'gesturechange']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });

document.addEventListener(
  'touchend',
  (e) => {
    if (game.lg && e.cancelable) e.preventDefault();
  },
  { passive: false },
);

export const habit = () => (game.foe && !TWISTS[game.foe.twist] ? HABITS[game.foe.build.style] : null);

export async function ringUp(after = 60) {
  const f = game.foe;
  if (game.ringFor === f) return;
  const me = (game.warming = {}),
    stop = () => game.lg || game.warming !== me || game.mode !== 'prep' || game.foe !== f;
  await new Promise((q) => setTimeout(q, after));
  if (stop()) return;
  try {
    readyPlace(whereAt(f));
    const ar = arena(f.arena, f.theme, whereAt(f));
    for (let i = 0; i < 80 && !placeReady(whereAt(f)) && !stop(); i++) await new Promise((q) => setTimeout(q, 100));
    await stage.settled();
    if (stop()) {
      game.arenaKey = '';
      return;
    }
    ringUp.busy = 1;
    game.ringFor = f;
    stage.setTops([game.run.spec, assemble(f.build)]);
    stage.cam.position.set(10, -50, 45);
    stage.cam.lookAt(0, 0, 1);
    stage.cam.updateMatrixWorld();
    await stage.prime();
    if (!stop()) await stage.warm(stop);
    if (stop() || game.lg) return;
    // rehearse one whole frame of the battle, and paint the match-up back over it before anyone can see
    const o = [0, 0, 0],
      bodies = stage.tops.map((t, i) => {
        const s = new Float64Array(31),
          d = t.main.userData.def;
        s[0] = i ? 0.05 : -0.05;
        ar.floor(s[0], 0, o);
        s[2] = o[0] + d.zc + 0.012;
        s[9] = 1;
        s[21] = 1;
        return { s, spin: 300, active: true, def: d, owner: i, id: i, piece: null };
      });
    stage.frame({ bodies, t: 0, g: 9.81 }, { shutter: 0.004, dt: 0, simDt: 0 });
    game.view.frame(0, null, {
      calm: 1,
      ...portrait,
      ...(portrait.solo ? seat : null),
      ...(portrait.safe?.call ? { safe: portrait.safe() } : null),
    });
    aim ||= new Aim(stage.scene);
    if (game.net?.a0 != null) {
      aim.a = game.net.a0;
      game.net.a0 = null;
    }
    preview();
  } catch (x) {
    console.error(x);
  } finally {
    ringUp.busy = 0;
    if (game.warming === me) game.warming = null;
  }
}

// Three shots: the rival up close, the face-off, and your own fighter winding up. Each is one glide, and a tap skips the first.
export const film = (c, on) => document.body.classList.toggle(c, on);

{
  const c = document.createElement('div');
  c.id = 'cine';
  c.setAttribute('aria-hidden', 'true');
  $('#gl').after(c);
}

// The card that hangs in front of a new match: a painting of the place, its name, and the ring laid out in it. It lifts when the ring and both fighters are really there
export const card_ = document.createElement('div');

card_.id = 'where';
$('#gl').after(card_);
export let cardAt = 0;
export const plan = (a) => {
  const q = arenaShape(a);
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="${q.out}" fill="#0b0714" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>${q.gaps}<g style="--rl:var(--c)">${q.rail || `<path d="${q.out}" transform="scale(.62)" fill="none" stroke="var(--c)" stroke-width="4"/>`}</g><path d="${q.out}" transform="scale(.25)" fill="var(--c)"/></svg>`;
};

function showCard() {
  const at = whereAt(game.foe),
    P = PLACES[at],
    A = ARENA_PRESETS[game.foe.arena],
    c = REGIONS[regionOf(game.run.d.act, game.run.d.at?.[0] || 0)];
  cardAt = performance.now();
  card_.wait = cardAt + 3000;
  card_.style.setProperty('--c', c.c);
  card_.innerHTML = `<div class="nm"><small>${c.name}</small><h2>${P.name}</h2><p>${plan(game.foe.arena)}<span><b>${A.name}</b>${A.note}</span></p></div><i class="ld"><svg viewBox="-24 -20 48 44"><path d="M-19-5H19L12 6H5L0 18-5 6H-12z" fill="#fff"/><path d="M-9-5L-6-15H6L9-5z" fill="#fff"/></svg>Setting the ring</i>`;
  const i = art(at),
    on = () => {
      if (card_.at !== at) return;
      i.className = 'pic';
      card_.prepend(i);
      card_.wait = performance.now() + 1300;
    };
  card_.at = at;
  if (i.complete && i.naturalWidth) on();
  else
    i.decode().then(on, () => {
      card_.wait = 0;
    });
}

// both fighters sculpted, or given up on
export const carved = () => performance.now() - cardAt > 14000 || !six?.L || six.L.every((q) => SCULPT[AVATARS[q.avatar].look]);

const seated = () => {
  if (!document.body.classList.contains('arrive')) return;
  film('arrive', false);
  film('cine', false);
};

document.addEventListener(
  'pointerdown',
  () => {
    if (game.mode !== 'prep' || !document.body.classList.contains('arrive')) return;
    if (game.view.cine) game.view.cine.near = null;
    game.view.shoot(0.45);
    film('hush', true);
    setTimeout(() => film('hush', false), 350);
    seated();
  },
  true,
);

export const newMatch = () => ({
  s: [0, 0],
  r: 1,
  to: game.foe.type === 'boss' ? 5 : 3,
  spirit: [0, 0],
  used: [[], []],
  ready: 0,
  last: -1,
  cracks: [],
});

const WHY = {
  attack: 'Attack tops slam Stamina tops around and grind their spin away.',
  stamina: 'Stamina tops outlast Defence tops.',
  defense: 'Defence tops shrug off Attack tops, which wear themselves out.',
};
// what your top does by itself, and who has the edge if you already know who they are sending
const ownRow = (b, shown) => {
  const a = BITS[b.tip].type,
    z = BITS[game.foe.build.tip].type,
    Q = INSTINCT[a],
    P = INSTINCT[z],
    m = (BEATS[a] === z) - (BEATS[z] === a);
  return `<div class="bits"><p class="ownit" data-t="${a}"><b>${Q.name}</b><small>${TYPES[a][0]} top, works by itself.</small> ${Q.note}</p>${shown ? `<p class="vs" data-t="${z}"><b>Theirs: ${P.name}.</b> ${P.note} ${m > 0 ? '<b class="up">Your type beats theirs. ${WHY[a]} You also hit ${Math.round(EDGE[a] * 100 - 100)}% harder.</b>' : m < 0 ? '<b class="dn">Their type beats yours. ${WHY[z]} They also hit ${Math.round(EDGE[z] * 100 - 100)}% harder.</b>' : ''}</p>` : ''}<p class="how2"></p></div>`;
};

// before a round: everyone back after three, a top you still have in hand, and if you lost the last one, the rival shows theirs first
function lineUp() {
  const m = (game.foe.match ||= newMatch());
  m.used ||= [[], []];
  // one bout, one ring: whoever is sent, the arena, its colours and the place around it stay as they were in round one
  if (m.ring) [game.foe.arena, game.foe.theme, game.foe.place] = m.ring;
  else {
    game.foe.theme ||= game.foe.build.avatar;
    m.ring = [game.foe.arena, game.foe.theme, whereAt(game.foe)];
  }
  if (!game.foe.team) {
    game.foe.team = [{ build: game.foe.build, twist: game.foe.twist, trick: game.foe.trick }];
    game.foe.hp0 = game.foe.hp;
  }
  if (m.used[0].length >= TEAM) {
    m.used = [[], []];
    m.back = m.r;
  }
  if (m.used[0].includes(game.run.d.me)) game.run.lead(freshOf(m.used[0], TEAM)[0]);
  if (game.foe.versus) {
    if (m.ready !== m.r) {
      Run.send(game.foe, freshOf(m.used[1], game.foe.team.length)[0]);
      m.ready = m.r;
    }
    return true;
  }
  if (m.ready !== m.r && m.last === 1) {
    Run.send(game.foe, game.run.foePick(game.foe, false));
    m.ready = m.r;
  } else if (m.ready !== m.r) Run.send(game.foe, freshOf(m.used[1], game.foe.team.length)[0]);
  save();
  return m.ready === m.r;
}

acts.send2 = (i) => {
  if (game.mode !== 'prep' || game.lg || !duo() || game.foe.match.used[1].includes(+i)) return;
  Run.send(game.foe, +i);
  sfx.tone(520, 1000, 0.08, 0.16, 'square');
  prep();
};

acts.send = (i) => {
  if (game.mode !== 'prep' || game.lg || game.foe.match.used[0].includes(+i) || !game.run.lead(+i)) return;
  sfx.tone(420, 900, 0.08, 0.16, 'square');
  save();
  prep();
};

export let six = null;

export const panels = () =>
  [0, 1].flatMap((i) => {
    const L = document.querySelectorAll(`.side.${i ? 'r' : 'l'} .trio>*`);
    return [0, 1, 2].map((k) => L[k]);
  });

export function prep() {
  game.lg?.stop();
  game.lg2?.stop();
  game.lg = game.lg2 = null;
  game.view.still();
  film('cine', false);
  film('arrive', false);
  game.foe = game.run.d.foe;
  lineUp();
  const M_ = game.foe.match,
    shown_ = duo();
  /* what the rival sends is their business until the tunnel */ const fresh = game.met !== game.foe && !REDUCED;
  game.met = game.foe;
  const keeper = BOSSES.find((q) => q.rival === game.foe.rival)?.id;
  if (keeper && !faced().includes(keeper)) store.set('faced', [...faced(), keeper]);
  game.foe.theme ||= game.foe.build.avatar;
  const h = assemble(game.foe.build),
    b = game.run.d.build,
    A = AVATARS[game.foe.build.avatar],
    B = AVATARS[b.avatar];
  game.mode = 'prep';
  hud.innerHTML = '';
  if (!game.chose) stance = BEST[BITS[b.tip].type];
  if (game.ringFor !== game.foe) game.arenaKey = '';
  if (game.ringFor !== game.foe) showCard();
  film('setup', game.ringFor !== game.foe);
  ringUp(30);
  tint(THEMES[game.foe.theme].pal);
  show([mine(), { spec: h, avatar: game.foe.build.avatar }], {
    x: wide() ? [-19, 19] : [-7.4, 7.4],
    d: wide() ? 39 : 42,
    z: wide() ? 3.4 : 1.5,
    fit: 1.4,
    ...(wide() ? { d: 53, shift: [0, innerHeight <= 520 ? 0.1 : 0.13] } : { shift: [0, 0] }),
    yaw: -0.65,
    yaw2: 0.65,
    safe: ringside,
  });
  game.view.home(game.foe.theme, THEMES[game.foe.theme].pal, emblemTexture(game.foe.theme));
  (six ||= new Six(stage)).set(
    [...game.run.d.team.map((t, i) => (i === game.run.d.me ? b : t.build)), ...game.foe.team.map((t) => t.build)].map((q) => ({
      avatar: q.avatar,
      spec: assemble(q),
    })),
  );
  const gm = (l) => l.map((g) => `<div class="g"><b>${GIMMICKS[g].name}</b>${GIMMICKS[g].sim}</div>`).join('');
  ui.innerHTML = `<div class="side l"><h2>${esc(b.name)}</h2><p>${B.name}</p>${trio(
    game.run.d.team.map((t, i) => (i === game.run.d.me ? b : t.build)),
    M_.used[0],
    game.run.d.me,
    true,
  )}${gm(gmOf(b))}</div><div class="where"><b>${PLACES[whereAt(game.foe)].name}</b><span><i>${ARENA_PRESETS[game.foe.arena].name}.</i> ${ARENA_PRESETS[game.foe.arena].note}</span>${shown_ ? '' : `<em>${M_.back === M_.r && M_.r > 1 ? 'Everyone is back. ' : ''}${game.foe.net ? `Neither of you sees who the other sends until the tunnel.` : M_.last === 0 ? 'You took the last round, so they see your pick first.' : 'You find out who they send in the tunnel.'}</em>`}</div><div class="bill" aria-hidden="true"><b style="--c:${pairOf(b.colors)[1]}">${badge(0)}${esc(B.name)}</b><i>vs</i><b style="--c:${pairOf(game.foe.build.colors)[1]}">${badge(1)}${esc(shown_ ? A.name : game.foe.rival.split(' ').at(-1))}</b><small>${game.foe.versus ? (([a, b]) => (a + b ? `Matches won ${a} : ${b}` : 'First match'))(game.foe.net ? game.net.won : vs.won) : game.foe.type === 'boss' ? 'Keeper’s match' : game.foe.type === 'fight' ? 'Crown Circuit' : 'Featured match'}. First to ${M_.to}</small></div><div class="side r"><h2>${esc(shown_ ? game.foe.build.name : game.foe.rival)}</h2><p>${shown_ ? esc(game.foe.rival) : ''}${game.foe.title ? (shown_ ? ', ' : '') + game.foe.title : ''}</p>${
    shown_
      ? trio(
          game.foe.team.map((t) => t.build),
          M_.used[1],
          game.foe.on,
          true,
        ).replaceAll('data-a="send:', 'data-a="send2:')
      : trio(
          game.foe.team.map((t) => t.build),
          M_.used[1],
          shown_ ? game.foe.on : -1,
        )
  }${shown_ && game.foe.trick ? `<div class="g"><b>Their trick</b>${game.foe.trick}</div>` : ''}${shown_ ? `<p class="tip"><b>${styleOf(game.foe.build.avatar).name}.</b> ${styleOf(game.foe.build.avatar).beat}</p><p class="tip"><b>${KITS[game.foe.build.avatar].sig.name}.</b> ${VERSUS[game.foe.build.avatar]}</p>${TWISTS[game.foe.twist] ? `<p class="tip"><b>${TWISTS[game.foe.twist].name}.</b> ${TWISTS[game.foe.twist].tip}</p>` : ''}${habit() ? `<p class="tip"><b>${habit().name}.</b> ${habit().tip}</p>` : ''}${gm(gmOf(game.foe.build))}` : ''}</div><div id="launch">${game.foe.match?.r > 1 ? `<div id="match" class="in">${scoreHtml(game.foe.match)}</div>` : `<p class="sub format">First to ${newMatch().to} points. Spin 1, Burst 2, Over 2, Xtreme 3.</p>`}${game.foe.trick ? `<p class="sub trick" style="grid-column:1/-1;text-align:center;color:var(--sun)">${shown_ ? game.foe.trick : ''}</p>` : ''}${ownRow(b, shown_)}<div class="seg stance" role="group" aria-label="How you let go">${Object.entries(
    STANCES,
  )
    .map(([k, s]) => `<button data-a="stance:${k}" aria-pressed="${k === stance}">${TRACE[k]}<span>${s.name}</span></button>`)
    .join(
      '',
    )}</div>${gmOf(b).includes('stage') ? `<div class="seg"><button data-a="stage:low" aria-pressed="${stageOf(b) === 'low'}">Low<small>Scoops under them. Heavies launch 20% harder.</small></button><button data-a="stage:high" aria-pressed="${stageOf(b) !== 'low'}">High<small>Keeps its spin. Swings cost 20% less.</small></button></div>` : ''}${gmOf(b).includes('flip') && !BUILT[b.blade]?.side ? `<div class="seg"><button data-a="flip:upper" aria-pressed="${b.flip !== 'smash'}">Upper<small>Lifts rivals. Heavies launch further.</small></button><button data-a="flip:smash" aria-pressed="${b.flip === 'smash'}">Smash<small>Drives them down. Heavies break guards.</small></button></div>` : ''}${
    game.run.d.path
      ? `<div class="mylaunch" data-r="${LAUNCHERS[game.run.d.launcher].rarity}">${icon('launcher', game.run.d.launcher)}<span><b>${LAUNCHERS[game.run.d.launcher].name}</b>${PATH[game.run.d.path][0]}, level ${LAUNCHERS[game.run.d.launcher].rarity} of 3</span><i>${[1, 2, 3].map((n) => `<u class="${n <= LAUNCHERS[game.run.d.launcher].rarity ? 'on' : ''}"></u>`).join('')}</i></div>`
      : `<div class="seg launchers">${game.run.d.launchers
          .map((id) => {
            const l = LAUNCHERS[id];
            return `<button data-r="${l.rarity}" data-a="gear:${id}" aria-pressed="${id === game.run.d.launcher}">${l.name}<small>${['', 'Common', 'Rare', 'Prize'][l.rarity]} · ${STYLE[l.style]} · ${Math.round(l.hi * 100)}%</small></button>`;
          })
          .join('')}</div>`
  }<button class="go" data-a="rip">Launch</button><div class="row" style="justify-content:space-between"><span class="sub">${game.foe.type === 'boss' ? 'Boss. ' : game.foe.type === 'elite' ? 'Tough rival. ' : ''}${PLACES[whereAt(game.foe)].name}, ${ARENA_PRESETS[game.foe.arena].name.toLowerCase()}.</span>${game.foe.match ? '' : '<button class="quiet" data-a="bench">Workshop</button>'}</div></div>${fresh ? `<div id="intro"><b>${esc(game.foe.rival)}</b><span>${game.foe.title ? esc(game.foe.title) : ''}</span>${keeper ? `<q>${SAYS[keeper]}</q>` : ''}<small>${PLACES[whereAt(game.foe)].name}, ${ARENA_PRESETS[game.foe.arena].name.toLowerCase()}</small></div>` : ''}`;
  if (game.ringFor === game.foe) preview();
  if (fresh) {
    sfx.tone(82, 38, 0.9, 0.4, 'triangle');
    sfx.noise(260, 0.7, 0.7, 0.16, 'lowpass');
  }
}

// each way of letting go, as the mark it leaves
const trace = (d) =>
  `<svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="28" fill="#0006" stroke="#fff6" stroke-width="2.5"/><path d="${d}" fill="none" stroke="var(--k-acc,#ffc21a)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const TRACE = {
  flat: trace('M-12 4C-8-8 10-8 9 2C8 10-5 9-4 1C-3-4 4-3 3 1'),
  bank: trace('M-18 6C-20-20 18-22 18-2C18 18-16 18-13-1C-11-13 10-13 9 0C8 9-5 8-4 1'),
  slide: trace('M-10-8L-23-4A23 23 0 0014 18L-9-19'),
  snipe: trace('M-22 9L23-10M23-10L11-12M23-10L14-1'),
  flash: trace('M-20 12L4-23L10 20L-21-8L22-6L-6 23'),
};

export let aim = null;
let asked = 0;
let waiting = false;
let dirty = false;
export const pull = () => ({ stance, angle: aim?.a, power: 1 });

// show where this launch would go. One question at a time: while the answer is on its way, only the latest one waits
function preview() {
  if (game.mode !== 'prep' || !game.foe) return;
  const S = STANCES[stance],
    n = $('.how2');
  if (n)
    n.innerHTML = `<b>${S.name}.</b> ${S.note} <span>Drag the ring on the floor to let go from somewhere else${document.body.classList.contains('touch') ? '' : ` (${pads.show ? `${pads.word('LT')} and ${pads.word('RT')}` : 'Q and E'} work too)`}.</span>`;
  if (!aim) return;
  aim.tint(pairOf(game.run.d.build.colors)[1]);
  aim.place(stage.ar, S.r);
  aim.path(null);
  if (waiting) {
    dirty = true;
    return;
  }
  waiting = true;
  dirty = false;
  game.worker ||= mkWorker();
  game.worker.postMessage({ fn: 'path', k: ++asked, cfg: game.run.alone(game.foe, pull()) });
}

export const traced = (m) => {
  waiting = false;
  if (game.mode !== 'prep') return;
  if (dirty) {
    dirty = false;
    preview();
    return;
  }
  if (m.path === asked && aim) aim.path(m.P);
};

export const swing = (d) => {
  if (game.mode !== 'prep' || game.lg || !aim) return;
  aim.a = (aim.a + d + Math.PI * 2) % (Math.PI * 2);
  sfx.tone(700, 760, 0.03, 0.07, 'square');
  preview();
};

{
  let on = false;
  const free = () =>
    game.mode === 'prep' &&
    !game.lg &&
    aim &&
    game.ringFor === game.foe &&
    !document.body.classList.contains('setup') &&
    !document.body.classList.contains('arrive');
  document.addEventListener('pointerdown', (e) => {
    if (!free() || e.target.closest?.('button,#launch,#sets,.trio')) return;
    const a = aim.at(e.clientX, e.clientY);
    if (a == null) return;
    on = true;
    aim.a = a;
    preview();
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (!on || !free()) return;
      const a = aim.at(e.clientX, e.clientY);
      if (a != null && Math.abs(a - aim.a) > 0.01) {
        aim.a = a;
        preview();
      }
    },
    { passive: true },
  );
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, () => {
      on = false;
    });
  addEventListener('keydown', (e) => {
    if (free() && !e.metaKey && !e.ctrlKey && !e.target.closest?.('input,select') && (e.code === 'KeyQ' || e.code === 'KeyE'))
      swing(e.code === 'KeyQ' ? 0.16 : -0.16);
  });
}

acts.stance = (k) => {
  stance = k;
  game.chose = true;
  document.querySelectorAll('[data-a^=stance]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === 'stance:' + k));
  preview();
};

acts.flip = (k) => {
  game.run.d.build.flip = k;
  save();
  prep();
};

acts.stage = (k) => {
  game.run.d.build.stage = k;
  save();
  prep();
};

acts.gear = (id) => {
  game.run.d.launcher = id;
  save();
  document.querySelectorAll('[data-a^=gear]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === 'gear:' + id));
};

acts.rip = () => {
  if (game.mode !== 'prep' || game.lg) return;
  if (document.body.classList.contains('arrive')) seated();
  const box = $('#launch');
  box.classList.add('live');
  document.activeElement?.blur();
  // whoever has not shown their top chooses now. If you took the last round, they have already seen yours
  {
    const m = game.foe.match;
    if (m.ready !== m.r) {
      Run.send(game.foe, game.run.foePick(game.foe, m.last === 0));
      m.ready = m.r;
      save();
    }
  }
  if (game.foe.net) return netRip(box);
  if (game.foe.versus) {
    // both wind up at once, each on their own half. The ring waits for the slower hand
    box.innerHTML =
      '<div class="two"><section><b>Player 1</b><div></div></section><section class="r"><b>Player 2</b><div></div></section></div>';
    const B = box.querySelectorAll('section>div');
    let n = 0;
    const o = (i) => ({
      sfx,
      key: pads.count > i || (i && pads.count) ? 'Any face button' : i ? 'Enter' : 'Space',
      hit: () => {
        stage.shake = 0.3;
      },
      done: (v) => {
        if (game.mode !== 'prep') return;
        i ? (game.score2 = v) : (game.score = v);
        sfx.play('rip');
        if (++n === 2) {
          sfx.tone(120, 30, 0.7, 0.55, 'triangle');
          sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
          setTimeout(battle, 420);
        }
      },
    });
    game.lg = launchGame(game.run.d.launcher, B[0], o(0));
    game.lg2 = launchGame(game.run.d.launcher, B[1], o(1));
    return;
  }
  game.lg = launchGame(game.run.d.launcher, box, {
    sfx,
    key: pads.show ? 'Any face button' : 'Space',
    wide: game.run.ring?.('steady'),
    hit: () => {
      stage.shake = 0.3;
      const e = $('.ringhand');
      if (e) {
        e.classList.remove('hit');
        void e.offsetWidth;
        e.classList.add('hit');
      }
    },
    done: (v) => {
      if (game.mode !== 'prep') return;
      game.score = v;
      sfx.play('rip');
      sfx.tone(120, 30, 0.7, 0.55, 'triangle');
      sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
      call(v > 0.9 ? 'Perfect launch' : v > 0.55 ? 'Good launch' : 'Sloppy launch', '', 800);
      setTimeout(battle, 420);
    },
  });
  // the hand that does it, and what it wears
  if (game.run.d.hand?.length) {
    const e = document.createElement('div');
    e.className = 'ringhand';
    e.innerHTML = ST.handArt(game.run.d.hand);
    box.append(e);
  }
};
