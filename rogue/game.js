// Gyromancer: screens, input, and the loop that hands control back and forth between the physics battle and the avatar fight.
import * as THREE from 'three';
import { makeArena, ARENA_PRESETS } from '../physics.js';
import { Stage } from '../render.js';
import { Player } from '../player.js';
import { Sound } from '../audio.js';
import { statsOf } from '../random.js';
import { FightView } from './view.js';
import { Brawl, STASIS, linedUp, exitFrom, BITS, TYPES, BEATS } from './brawl.js';
import { pack } from './host.js';
import { arenaShape, finishOf, FINISH, lipAt, SEAM } from './stadiums.js';
import { Board, PARTS, partOf } from './blueprint.js';
import { styleOf, styleSay } from './styles.js';
import { Music, SONGS, songOf } from './music.js';
import { Settings } from './settings.js';
import { Kit as Gui, pairOf } from './gui.js';
import { fetchSculpt, SCULPT } from './avatar.js';
import { PROLOGUE, ACT_STORY, ENDING, SAYS, LEGENDS, VOICE } from './lore.js';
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
import { Fight, Brain, NONE, HABITS, DAZE } from './fight.js';
import * as BK from './book.js';
import { ARMOUR, POSE } from './avatar.js';
import { mendSave, Run, assemble, fighter, ROWS, clamp, DRAFT, BASIC, TEAM, KEEP, FIRST_TOP, freshOf, stageOf } from './run.js';
import { STANCES, BEST } from './bake.js';
import { Aim } from './aim.js';
import { TIPS, AVATARS, GIMMICKS, STARTERS, BOSSES, ACTS, EVENTS, METALS, ASSISTS } from './data.js';
import { graph } from './graph.js';
import { npc, MET, chat, fetchCast } from './people.js';
import { Six } from './six.js';
import { worldMap, regionOf, REGIONS } from './worldmap.js';
import { TALK, verdict, asks } from './voices.js';
import { Pads, spots, start as firstSpot, step as moveFocus, back as goBack, tabs, scroll as padScroll } from './pad.js';
import { icon, info, says, card as cardOf, setArt } from './icons.js';
import { STATS, moveText } from './plain.js';
import { Sfx } from './sfx.js';
import { MOVE_LIST, SLOTS, moveName } from './moves.js';
import { KITS, TWISTS, VERSUS } from './kits.js';
import { LAUNCHERS, STYLE, PATH, launchPower } from './launch.js';
import { launchGame } from './launchui.js';
import { THEMES, pitOpen } from './stadiums.js';
import { INSTINCT } from './instinct.js';
import { ABILITIES, synergy, coolOf } from './abilities.js';
import { BRINK } from './gimmicks.js';
import { decorate, emblemTexture } from './art.js';
import { tag, fan, clearTag, readyFace } from './tag.js';
import { Energy } from './energy.js';
import { Dome } from './dome.js';
import { ArenaShow, SHOW } from './arenashow.js';
import { PLACES, placeOf, setPlace, placePal, readyPlace, placeReady } from './places.js';
import { TUNNEL, OUT } from './tunnel.js';
import { Drop } from './drop.js';
import { Link, Mirror, slim, fat, newCode, readCode, goodCode, showCode, cleanName, other, turnSay } from './net.js';
import { stalls } from './stalls.js';
import { RINGS as BANDS } from './rings.js';
import { CURSES } from './trade.js';
import { teamBar, mates, trio, calling, about, machine } from './team.js';
const $ = (s) => document.querySelector(s),
  ui = $('#ui'),
  hud = $('#hud'),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = {
  get(k) {
    try {
      return JSON.parse(localStorage.getItem('gyrebound.' + k));
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      v == null ? localStorage.removeItem('gyrebound.' + k) : localStorage.setItem('gyrebound.' + k, JSON.stringify(v));
    } catch {}
  },
};
const small = matchMedia('(max-width:820px)').matches || matchMedia('(pointer:coarse)').matches;
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
const musicOn = () => store.get('music') ?? true;
const stage = new Stage($('#gl'), small ? 'phone' : 'desk'),
  sound = new Sound(),
  sfx = new Sfx(sound);
stage.chunky = store.get('chunky') ?? false;
document.body.classList.toggle('pixels', stage.chunky);
let view,
  run = null,
  mode = 'menu',
  portrait = {},
  foe = null,
  bt = null,
  muted = !!store.get('mute');
const save = () => {
  if (run && !run.d.versus) {
    run.sync();
    store.set('run', run.d);
    self.claude?.hot?.snapshot?.(() => ({ run: run.d }));
  }
};
sound.setVol(0.16); // the arena only: tops, walls and floor. Clash and menu sounds have their own level in sfx.js. The sandbox plays at .8
const music = new Music(sound, musicOn());
let callT = 0,
  hush = 0;
const call = (a, b = '', ms = 900, lo = false) => {
  if (hush) return;
  const c = $('#call');
  c.className = lo ? 'lo' : '';
  c.innerHTML = a + (b ? `<small>${b}</small>` : '');
  void c.offsetWidth;
  c.className = (lo ? 'lo ' : '') + 'on';
  clearTimeout(callT);
  callT = setTimeout(() => (c.className = lo ? 'lo' : ''), ms);
};
const pal = () => ACTS[run ? Math.min(run.d.act, 2) : 0].pal,
  tint = (p) => {
    document.documentElement.style.setProperty('--sky', p.sky);
  };
let arenaKey = '';
let show_ = null;
const arena = (id, theme, place = 'lot') => {
  const k = id + theme + place;
  const ar = makeArena(ARENA_PRESETS[id]);
  if (k !== arenaKey) {
    arenaKey = k;
    const p = { ...(THEMES[theme]?.pal || pal()), ...placePal(place) };
    stage.setArena(ar, p);
    decorate(stage, ar, theme, p);
    setPlace(stage, place, ar.R * 100);
    stage.lidG?.children.forEach((o) => {
      if (o.layers.mask === 4) o.layers.set(4);
      if (o.userData.pane) o.visible = false;
    });
    /* the near half of the glass waits for the fighters */ show_ = new ArenaShow(stage, ar, p);
    tint(p);
  }
  return ar;
};
// the place a fight is set in, kept with the rival so a reload brings you back to it
const whereAt = (f) =>
  (f.place ||= placeOf(
    f,
    run.d.act,
    (run.d.seed || 0) + (run.d.at?.[0] || 0) * 5 + (run.d.at?.[1] || 0) * 3 + run.d.act,
    run.d.at ? (run.d.at[0] < SEAM ? 0 : 1) : null,
  ));
const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;
let shown = '',
  onStage = null;
const show = (L, o = {}, reel = 0) => {
  onStage = L;
  if (!reel) endReel();
  const k =
    L.map((q) => q.avatar + JSON.stringify(q.spec.blade) + q.spec.colors + q.spec.tip + q.spec.core + (q.spec.look?.up || '')).join('|') +
    (run?.d.act || 0);
  if (k !== shown) {
    shown = k;
    view.load(L, pal());
  }
  portrait = o;
};
const TURN = 0.0105,
  wide = () => innerWidth > innerHeight,
  mine = () => ({ spec: run.spec, avatar: run.d.build.avatar }),
  beside = () => show([mine()], { solo: 1 });
// A lone fighter always stands in the middle of whatever the panel leaves free. Upright screens get the panel as a sheet along the bottom: its handle
// folds it away with a tap, and drags it to any of three heights.
let seat = {},
  sheet = { key: '', at: '', part: '', top: 0 };
function place() {
  const e = $('.stand');
  if (e) {
    const q = e.getBoundingClientRect();
    seat = { safe: [q.left / innerWidth + 0.02, q.top / innerHeight + 0.02, q.right / innerWidth - 0.02, q.bottom / innerHeight - 0.02] };
    return;
  }
  const p = $('.panel') || $('.world.beside');
  if (!p) return;
  const q = p.getBoundingClientRect(),
    W = innerWidth,
    H = innerHeight,
    s = $('.turner');
  if (s) {
    s.style.left = (wide() ? q.left / 2 : W / 2) + 'px';
    s.style.bottom = (wide() ? 22 : H - q.top + 10) + 'px';
  }
  if (wide()) {
    seat = { safe: [0.02, 0.05, q.left / W - 0.02, s ? 0.86 : 0.94] };
    return;
  }
  const top = 52 / H,
    room = Math.max(0.16, q.top / H - top);
  seat = { safe: [0.05, top, 0.95, top + room - (s ? 56 / H : 0.015)] };
}
function dress() {
  for (const s of ui.querySelectorAll('.tabs,.launchers')) {
    const b = s.querySelector('[aria-pressed=true]');
    if (b && s.scrollWidth > s.clientWidth) s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2;
  }
  const p = $('.panel');
  if (!p || p.dressed) return;
  p.dressed = true;
  const key = p.className,
    part = key + (p.dataset.s || '');
  if (key !== sheet.key) sheet.at = '';
  if (part !== sheet.part) sheet.top = 0;
  sheet.key = key;
  sheet.part = part;
  if (!p.classList.contains('short')) {
    const g = document.createElement('button'),
      set = (at) => {
        sheet.at = at;
        p.classList.remove('low', 'full');
        if (at) p.classList.add(at);
        p.style.height = '';
        g.setAttribute('aria-label', at === 'low' ? 'Open the panel' : 'Fold the panel down');
        place();
      };
    let from = null,
      moved = false;
    g.className = 'grab';
    p.prepend(g);
    set(sheet.at);
    g.onpointerdown = (e) => {
      from = { y: e.clientY, h: p.offsetHeight };
      moved = false;
      g.setPointerCapture(e.pointerId);
    };
    g.onpointermove = (e) => {
      if (!from) return;
      const d = from.y - e.clientY;
      if (!moved && Math.abs(d) < 6) return;
      moved = true;
      p.style.height = clamp(from.h + d, 110, innerHeight * 0.88) + 'px';
      place();
    };
    g.onpointerup = g.onpointercancel = () => {
      if (!from) return;
      from = null;
      if (!moved) return;
      const h = p.offsetHeight;
      let best = '',
        gap = 1e9;
      for (const at of ['low', '', 'full']) {
        set(at);
        const d = Math.abs(p.offsetHeight - h);
        if (d < gap) {
          gap = d;
          best = at;
        }
      }
      set(best);
    };
    g.onclick = () => {
      if (moved) {
        moved = false;
        return;
      }
      set(sheet.at ? '' : 'low');
    };
  }
  p.scrollTop = sheet.top;
  place();
}
ui.addEventListener(
  'scroll',
  (e) => {
    if (e.target.classList?.contains('panel') && e.target.isConnected) sheet.top = e.target.scrollTop;
  },
  true,
);
new MutationObserver(() => {
  dress();
  if ($('.world.beside')) place();
}).observe(ui, { childList: true });
let reT = 0;
addEventListener('resize', () => {
  place();
  clearTimeout(reT);
  if ($('.world')) reT = setTimeout(() => $('.world') && !$('.dialog') && map(), 180);
});
// On an upright screen the notes beside the names fold down to their titles, so the rival can be seen. A tap opens one.
ui.addEventListener('click', (e) => {
  const t = e.target.closest?.('.side .tip');
  if (t) t.classList.toggle('open');
});
// The part of the screen the two of them have before a fight: above the launch panel, and between the notes at the sides when there is room. With no room at all they stand behind it.
const ringside = () => {
  if (document.body.classList.contains('arrive')) return wide() ? [0.04, 0.12, 0.96, 0.82] : [0.03, 0.12, 0.97, 0.74];
  const a = $('#launch'),
    L = $('.side.l'),
    R = $('.side.r'),
    W = innerWidth,
    H = innerHeight;
  if (!a || !L || !R) return [0.04, 0.08, 0.96, 0.92];
  const top = (e, y = 0) => {
    for (; e && e !== document.body; e = e.offsetParent) y += e.offsetTop;
    return y;
  };
  let l = (L.offsetLeft + L.offsetWidth) / W,
    r = R.offsetLeft / W,
    t = 0.05;
  const b = top(a) / H - 0.015;
  if (r - l < 0.42) {
    l = 0.03;
    r = 0.97;
    const q = Math.max(top(L) + L.offsetHeight, top(R) + R.offsetHeight) / H + 0.01;
    t = b - q > 0.2 ? q : Math.min(0.2, 74 / H);
  }
  if (W / H > 1.2) return [0.05, H < 520 ? 0.16 : 0.2, 0.95, Math.max(0.5, b)];
  return b - t < 0.2 ? [0.03, 0.06, 0.97, 0.94] : [l + 0.01, t, r - 0.01, b];
};
// Looking a starter over: drag it round (it keeps a little of the swing), hold a turn button, or use the arrow keys. It stays how it was left until another is picked.
const spin = { a: 0, v: 0, hold: 0, from: null },
  canSpin = () => mode === 'menu' && !!$('#who') && !$('.dialog'),
  still = () => {
    spin.a = spin.v = spin.hold = 0;
    spin.from = null;
  };
for (const G of [$('#gl'), ui])
  G.addEventListener('pointerdown', (e) => {
    if (G === ui && e.target.id !== 'who') return;
    if (!canSpin() || spin.from) return;
    spin.from = { id: e.pointerId, x: e.clientX, t: performance.now() };
    spin.v = 0;
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {}
    document.body.classList.add('turning');
  });
addEventListener('pointermove', (e) => {
  const f = spin.from;
  if (!f || f.id !== e.pointerId) return;
  const d = (e.clientX - f.x) * TURN,
    t = performance.now(),
    dt = Math.max(0.004, (t - f.t) / 1000);
  spin.a += d;
  spin.v += (clamp(d / dt, -9, 9) - spin.v) * 0.35;
  f.x = e.clientX;
  f.t = t;
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    const f = spin.from;
    if (!f || f.id !== e.pointerId) return;
    if (performance.now() - f.t > 90) spin.v = 0;
    spin.from = null;
    document.body.classList.remove('turning');
  });
ui.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-turn]');
  if (!b) return;
  spin.hold = +b.dataset.turn;
  b.setPointerCapture?.(e.pointerId);
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (spin.hold = 0));
ui.addEventListener('click', (e) => {
  const b = e.target.closest('[data-turn]');
  if (b && !e.detail) spin.v = +b.dataset.turn * 4;
}); // a turn button pressed from the keyboard
const turnKey = (e) => ({ ArrowLeft: -1, ArrowRight: 1 })[e.code];
addEventListener('keydown', (e) => {
  const k = turnKey(e);
  if (k && canSpin()) {
    e.preventDefault();
    spin.hold = k;
  }
});
addEventListener('keyup', (e) => {
  if (turnKey(e)) spin.hold = 0;
});
addEventListener('blur', () => (spin.hold = 0));
const turned = (dt) => {
  if (!canSpin()) {
    if (spin.a || spin.from) {
      const m = view?.men[0];
      if (m) m.yaw += Math.atan2(Math.sin(spin.a), Math.cos(spin.a));
      still();
      document.body.classList.remove('turning');
    }
    return 0;
  }
  if (!spin.from) {
    if (spin.hold) spin.v += (spin.hold * 3.2 - spin.v) * (1 - Math.exp(-dt * 12));
    spin.a += spin.v * dt;
    spin.v *= Math.exp(-dt * 2.6);
    if (Math.abs(spin.v) < 0.01) spin.v = 0;
  }
  return spin.a;
};
// ---------- actions: every button carries data-a="name:arg" ----------
const acts = {};
ui.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  unlock();
  const [n, ...x] = b.dataset.a.split(':');
  if (n !== 'rip') sfx.play('ui');
  acts[n]?.(...x);
});
hud.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b) {
    const [n, ...x] = b.dataset.a.split(':');
    acts[n]?.(...x);
  }
});
addEventListener('contextmenu', (e) => {
  if (matchMedia('(pointer:coarse)').matches) e.preventDefault();
});
const unlock = () => {
  if (!muted && !sound.on) sound.start();
};
addEventListener('keydown', unlock, { once: true });
addEventListener('pointerdown', unlock, { once: true });
// full: say under each one what it does
const bars = (s, o, w, full) => {
  const row = (s, o) => {
      const q = statsOf(s),
        f = fighter(o, s),
        n = (k) => [q[k], Math.round(q[k] * 100), ''];
      return {
        weight: n('weight'),
        stamina: n('stamina'),
        bite: n('bite'),
        grip: n('grip'),
        burst: n('burst'),
        pow: [(f.pow - 0.7) / 0.8, Math.round(f.pow * 100), '%'],
        spd: [(f.spd - 0.7) / 0.8, Math.round(f.spd * 100), '%'],
        max: [(f.max - 70) / 90, f.max, ''],
      };
    },
    A = row(s, o),
    Z = w && row(w.spec, w.build),
    at = (v) => Math.round(clamp(v, 0.03, 1) * 100);
  return `<div class="bars two${full ? ' full' : ''}">${Object.entries(STATS)
    .map(([k, [name, what]]) => {
      const [v, n, u] = A[k],
        z = Z?.[k],
        d = z ? z[1] - n : 0;
      return `<div title="${what}"><span>${name}</span><i style="--v:${at(v)}%${z ? `;--w:${at(z[0])}%` : ''}"></i><b>${z ? z[1] : n}${u}${d ? `<u class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '\u2212'}${Math.abs(d)}</u>` : ''}</b>${full ? `<small>${what}</small>` : ''}</div>`;
    })
    .join('')}</div>`;
};
const HEART =
    '<svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="M-14-3H14L9 4H3L0 13-3 4H-9z" fill="#e8402a" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6-3L-4-10H4L6-3z" fill="#ffd12e" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  BOLT =
    '<svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="M-7-13H7L13 0 7 13H-7L-13 0z" fill="#c9ccd1" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/><circle r="5" fill="#17181c"/></svg>';
const bar = (extra = '') =>
  `<div id="bar"><span title="Lives" aria-label="${run.d.lives} lives">${HEART}${run.d.lives}</span><span title="Scrap" aria-label="${run.d.scrap} scrap">${BOLT}${run.d.scrap}</span>${run.d.curse ? `<span class="curse" title="${CURSES[run.d.curse.id].note}">${CURSES[run.d.curse.id].name}<b>${run.d.curse.left}</b></span>` : ''}${extra}${teamBar(run.d)}</div>`;
// put another of your three in hand, and draw the same screen again with it
acts.lead = (i) => {
  if (!run || lg || mode === 'load' || mode === 'battle') return;
  if (!run.lead(+i)) {
    if ($('.sheet') && !run.d.draft) acts.slotk(bslot === 'avatar' ? 'blade' : 'avatar');
    return;
  }
  look = -1;
  slot = 0;
  sfx.tone(420, 900, 0.08, 0.16, 'square');
  save();
  run.d.draft ? draft() : $('.sheet') ? bench() : run.d.pend ? resume() : map();
};

// ---------- title and choosing a top ----------
// Someone alone in the ring, filmed. Each cut goes through black, which hides the work of building them, and waits for the real model.
const film0 = document.createElement('div');
film0.id = 'dip';
film0.setAttribute('aria-hidden', 'true');
$('#gl').after(film0);
let cur = null,
  cut = 0,
  reelT = 0;
const dip = (on) => film0.classList.toggle('on', on),
  endReel = () => {
    cut++;
    clearTimeout(reelT);
    cur = null;
    dip(false);
    document.body.classList.remove('shade');
    if (view) view.cine = null;
  };
const cast = {},
  person = (id) => {
    if (id === 'mine') return run && { ...mine(), id };
    if (cast[id]) return cast[id];
    const s = STARTERS.find((q) => q.avatar === id),
      b = BOSSES.find((q) => q.id === id);
    if (s) return (cast[id] = { id, avatar: id, spec: Run.start(s.id, 7).spec });
    const { acts: A, id: _, twist, ...L } = b;
    return (cast[id] = { id, avatar: b.avatar, spec: assemble({ ...L, ...A[0], charms: [], emblem: 0, serial: 7 }) });
  };
const crowd = () =>
  (crowd.L ||= [...STARTERS.map((q) => q.avatar), 'zephyrax', 'vorhelm', 'hollow'].map((id) => {
    const p = person(id),
      A = AVATARS[p.avatar];
    return { look: A.look, colors: p.spec.colors, size: A.size };
  }));
const SHOTS = {
  back: { x: 6, z: 9.5, d: 19, az: 0.6, el: 0.02 },
  face: { z: 10.2, d: 14, az: 0.62, el: -0.03 },
  low: { z: 2.2, d: 17, az: -0.55, el: 0.02 },
  side: { z: 7.5, d: 20, az: 1.15, el: 0.1 },
  wide: { z: 6.4, d: 58, az: -0.35, el: 0.16 },
};
function pose(id, shot, o = {}) {
  const me = ++cut,
    p = person(id);
  clearTimeout(reelT);
  if (!p) return;
  cur = p.avatar;
  dip(true);
  const t0 = performance.now(),
    look = AVATARS[p.avatar].look;
  const go = () => {
    if (me !== cut) return;
    if (!SCULPT[look] && performance.now() - t0 < 7000) {
      reelT = setTimeout(go, 120);
      return;
    }
    const w = wide(),
      sx = w ? (o.sx ?? -0.19) : 0,
      sy = w ? 0 : (o.sy ?? 0.02),
      T = THEMES[p.avatar];
    shown = '';
    view.key = null;
    show(
      [{ spec: p.spec, avatar: p.avatar }],
      o.host === 'line'
        ? {
            x: [w ? 7.5 : 5],
            cx: w ? -2.5 : 0,
            d: w ? 34 : 34,
            z: 8.2,
            fit: w ? 1.2 : 0.8,
            yaw: 2.35,
            az: 0.34,
            el: 0.03,
            shift: [0, w ? -0.05 : sy],
          }
        : {
            x: [0],
            d: o.host ? (w ? 43 : 40) : w ? 33 : 31,
            z: o.host ? 8.4 : 6.6,
            fit: w ? 1.4 : 0.86,
            yaw: o.host ? -1.57 : w ? -1.95 : -1.55,
            ...(o.host ? { el: 0.15 } : {}),
            shift: [sx, sy],
          },
      1,
    );
    shown = 'reel';
    view.men[0].yaw = undefined;
    view.home(p.avatar, T.pal, emblemTexture(p.avatar));
    view.bg.a.value.set(T.pal.sky).multiplyScalar(o.host ? 0.38 : 0.55);
    if (o.host) view.gather(o.host, crowd(), look, view.bg.a.value, store.get('host.' + o.host));
    document.body.classList.toggle('shade', !!o.dark);
    const S = SHOTS[shot];
    let up = 0;
    const lift = () => {
      if (me === cut && !up) {
        up = 1;
        dip(false);
        o.on?.();
      }
    };
    if (REDUCED) lift();
    else {
      view.shoot(
        o.dur || 6,
        {
          x: 0,
          fit: w ? 1 : 0.7,
          sx,
          sy,
          ...S,
          safe:
            shot === 'wide'
              ? null
              : w
                ? Math.abs(sx) < 0.05
                  ? [0.12, 0.05, 0.88, 0.86]
                  : [0.4, 0.04, 0.99, 0.96]
                : [0.04, 0.13, 0.96, 0.6],
        },
        { begin: lift },
      );
      setTimeout(lift, 2600);
    }
  };
  reelT = setTimeout(go, 340);
}
let act1 = -1,
  seenLogo = 0;
const ORDER = STARTERS.map((q) => q.avatar).sort(() => Math.random() - 0.5);
function reel() {
  if (!$('#title') || $('#story')) return;
  const n = ORDER.length;
  let k = act1;
  for (let i = 1; i <= n; i++) {
    k = (act1 + i) % n;
    if (SCULPT[AVATARS[ORDER[k]].look]) break;
  }
  if (act1 >= 0 && k === act1) k = (act1 + 1) % n;
  if (act1 < 0 && !Object.keys(SCULPT).length) k = ORDER.indexOf('cinderhorn');
  act1 = k;
  const id = ORDER[k],
    cap = $('#cap');
  cap?.classList.remove('on');
  pose(id, ['face', 'low', 'face'][k % 3], {
    host: 'wedge',
    dur: 7,
    on: () => {
      const c = $('#cap');
      if (c) {
        c.innerHTML = `<b>${AVATARS[id].name}</b><span>${LEGENDS[id][0]}</span><small>${THEMES[id].name}</small>`;
        c.classList.add('on');
      }
      clearTimeout(reelT);
      if (!REDUCED)
        reelT = setTimeout(function next() {
          if (document.hidden || $('.dialog')) reelT = setTimeout(next, 1500);
          else reel();
        }, 12500);
    },
  });
}
function title() {
  netLeave();
  document.body.classList.remove('duo');
  mode = 'menu';
  hud.innerHTML = '';
  run = null;
  const sv = mendSave(store.get('run')),
    b = store.get('best'),
    once = !seenLogo++;
  if (!sv && !b && !store.get('told')) {
    store.set('told', ['prologue']);
    return story(PROLOGUE, title);
  }
  ui.innerHTML = `<div id="title" class="${once ? 'fresh' : ''}"><div class="mast"><h1>Gyromancer</h1><p>Win and your top grows. Lose and the Patron takes it.</p></div><nav>${sv ? '<button class="go" data-a="cont">Continue run</button>' : ''}<button class="${sv ? '' : 'go'}" data-a="pick">New run</button><button data-a="versus">Two players</button><button data-a="online">Play a friend online</button><button data-a="book">Collection</button><button data-a="how">How to play</button><div class="row"><button class="quiet" data-a="settings">Settings</button><button class="quiet" data-a="chunky" id="chunky">${stage.chunky ? 'Pixels on' : 'Pixels off'}</button><a class="btn quiet" href="sandbox.html">Gyre sandbox</a>${tools ? '<button class="quiet" data-a="arrange">Arrange spirits</button>' : ''}</div></nav><div id="cap" aria-hidden="true"></div></div>`;
  reel();
}
// ---------- arrange mode: put the crowd where you want it. A tool for whoever is making the game: on the public site it only shows with #arrange on the address ----------
const tools = !/github\.io$/.test(location.hostname) || location.hash === '#arrange';
let arr = null;
const NAMES = () => Object.fromEntries(Object.values(AVATARS).map((a) => [a.look, a.name]));
acts.arrange = (kind = 'wedge') => {
  mode = 'menu';
  run = null;
  hud.innerHTML = '';
  arr = { kind, sel: null, undo: [], drag: null };
  ui.innerHTML = `<div id="arr"><div class="box"><div class="row head"><h2>Arrange spirits</h2><button data-a="arrdone">Done</button></div><div class="seg"><button data-a="arrange:wedge" aria-pressed="${kind === 'wedge'}">Menu crowd</button><button data-a="arrange:line" aria-pressed="${kind === 'line'}">Prologue line</button></div><div id="one"></div><div class="row"><button data-a="arradd">Add one</button><button data-a="arrundo">Undo</button><button data-a="arrreset">Start over</button><button data-a="arrcopy">Copy layout</button></div><div id="out" hidden><p class="sub">Paste this to whoever builds the game to make it the default for everyone.</p><textarea readonly rows="4" aria-label="Layout"></textarea></div></div></div>`;
  arrOne();
  const set = () => {
    if (!arr || !view.host) return;
    view.cine = null;
    portrait.az ??= 0;
    view.host.t = 99;
  };
  pose(kind === 'line' ? 'tidecoil' : 'cinderhorn', kind === 'line' ? 'back' : 'face', {
    host: kind,
    ...(kind === 'line' ? { sx: 0, sy: -0.06 } : {}),
    on: set,
  });
};
const arrKeep = () => {
    arr.undo.push(JSON.stringify(pack(view.host.slots)));
    if (arr.undo.length > 60) arr.undo.shift();
  },
  arrSave = () => {
    store.set('host.' + arr.kind, pack(view.host.slots));
    $('#out').hidden = true;
  };
const arrLoad = (L) => {
  view.gather(arr.kind, crowd(), AVATARS[cur].look, view.bg.a.value, L);
  view.host.t = 99;
  arr.sel = null;
  arrOne();
};
function arrOne() {
  const q = arr.sel,
    el = $('#one');
  if (!el) return;
  if (!q) {
    el.innerHTML = `<p class="sub">${document.body.classList.contains('touch') ? 'Tap' : 'Click'} a spirit to pick it. Drag it sideways to move it, up to send it further back, down to bring it closer.</p>`;
    return;
  }
  const R = (k, n, a, b, v, st) =>
    `<label><span>${n}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
  el.innerHTML = `<label><span>Who</span><select data-k="look">${Object.entries(NAMES())
    .filter(([k]) => k !== AVATARS[cur].look)
    .map(([k, n]) => `<option value="${k}" ${k === q.look ? 'selected' : ''}>${n}</option>`)
    .join(
      '',
    )}</select></label>${R('s', 'Size', 0.3, 3, q.s, 0.02)}${R('z', 'Height', -8, 20, q.z, 0.1)}${R('y', 'Distance', -8, 110, q.y, 0.5)}${R('b', 'Blur', 0, 1, q.b ?? Math.min(1, Math.max(0, q.y) / 90), 0.01)}<div class="row"><button data-a="arrflip">Mirror</button><button data-a="arrdup">Copy</button><button data-a="arrdel">Remove</button></div>`;
}
ui.addEventListener('pointerdown', (e) => {
  if (arr && e.target.matches?.('#one input')) arrKeep();
});
ui.addEventListener('input', (e) => {
  const k = e.target.dataset?.k,
    q = arr?.sel;
  if (!q || !k || !$('#arr')) return;
  if (k === 'look') {
    arrKeep();
    view.host.drop(q);
    q.look = e.target.value;
    view.host.put(q);
  } else q[k] = +e.target.value;
  arrSave();
});
acts.arrflip = () => {
  arrKeep();
  arr.sel.flip = arr.sel.flip ? 0 : 1;
  arrSave();
};
acts.arrdel = () => {
  arrKeep();
  view.host.drop(arr.sel);
  arr.sel = null;
  arrSave();
  arrOne();
};
acts.arrdup = () => {
  arrKeep();
  const { o, ...q } = arr.sel;
  arr.sel = view.host.put({ ...q, x: q.x + 7 });
  arrSave();
  arrOne();
};
acts.arradd = () => {
  arrKeep();
  const L = crowd()
      .map((c) => c.look)
      .filter((l) => l !== AVATARS[cur].look),
    n = view.host.slots;
  arr.sel = view.host.put({
    look: L.find((l) => !n.some((q) => q.look === l)) || L[n.length % L.length],
    x: 9,
    y: 12,
    z: 0,
    s: 1,
    b: null,
    flip: 0,
  });
  arrSave();
  arrOne();
};
acts.arrundo = () => {
  const L = arr.undo.pop();
  if (!L) return;
  arrLoad(JSON.parse(L));
  arrSave();
};
acts.arrreset = () => {
  arrKeep();
  store.set('host.' + arr.kind, null);
  arrLoad(null);
};
acts.arrcopy = () => {
  const o = $('#out'),
    t = o.querySelector('textarea');
  t.value = `${arr.kind}: ${JSON.stringify(pack(view.host.slots))}`;
  o.hidden = false;
  t.focus();
  t.select();
  try {
    navigator.clipboard
      ?.writeText(t.value)
      .then(() => call('Copied', '', 700, true))
      .catch(() => {});
  } catch {}
};
acts.arrdone = () => {
  arr = null;
  mark.visible = false;
  title();
};
const mark = new THREE.Mesh(
  new THREE.RingGeometry(3.1, 3.7, 40),
  new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.95, depthTest: false }),
);
mark.visible = false;
mark.renderOrder = 20;
{
  const G = $('#gl'),
    ray = new THREE.Raycaster(),
    v2 = new THREE.Vector2(),
    v3 = new THREE.Vector3(),
    at = (e) => {
      const r = G.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
    },
    live = () => arr && $('#arr') && view.host?.root.visible;
  G.addEventListener('pointerdown', (e) => {
    if (!live()) return;
    const [x, y] = at(e);
    ray.setFromCamera(v2.set(x, y), view.cam);
    const q = view.host.pick(ray);
    if (q !== arr.sel) {
      arr.sel = q;
      arrOne();
    }
    if (!q) return;
    v3.set(q.x, q.y, 0).project(view.cam);
    arr.drag = { id: e.pointerId, dx: v3.x - x, dy: v3.y - y, kept: 0 };
    try {
      G.setPointerCapture(e.pointerId);
    } catch {}
  });
  // the feet follow the pointer along the floor: higher up the picture is further back
  G.addEventListener('pointermove', (e) => {
    const D = live() && arr.drag;
    if (!D || D.id !== e.pointerId) return;
    const [x, y] = at(e);
    ray.setFromCamera(v2.set(x + D.dx, y + D.dy), view.cam);
    const o = ray.ray.origin,
      d = ray.ray.direction,
      k = d.z < -0.02 ? Math.min(170, -o.z / d.z) : 170;
    if (!D.kept) {
      D.kept = 1;
      arrKeep();
    }
    arr.sel.x = clamp(o.x + d.x * k, -120, 120);
    arr.sel.y = clamp(o.y + d.y * k, -8, 110);
  });
  for (const n of ['pointerup', 'pointercancel'])
    G.addEventListener(n, (e) => {
      if (!arr?.drag || arr.drag.id !== e.pointerId) return;
      const k = arr.drag.kept;
      arr.drag = null;
      if (k) {
        arrSave();
        arrOne();
      }
    });
  G.addEventListener(
    'wheel',
    (e) => {
      if (!live() || !arr.sel) return;
      e.preventDefault();
      if (!arr.wh) {
        arrKeep();
        arr.wh = 1;
      }
      clearTimeout(arr.wt);
      arr.wt = setTimeout(() => {
        if (arr) {
          arr.wh = 0;
          arrSave();
          arrOne();
        }
      }, 250);
      arr.sel.s = clamp(arr.sel.s * Math.exp(-e.deltaY * 0.0012), 0.3, 3);
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (!live() || !arr.sel || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const m = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] }[e.code];
    if (m) {
      e.preventDefault();
      arrKeep();
      arr.sel[m[0]] += m[1] * (e.shiftKey ? 4 : 1);
      arrSave();
      arrOne();
    } else if (e.code === 'Delete' || e.code === 'Backspace') {
      e.preventDefault();
      acts.arrdel();
    }
  });
}
const arrTick = () => {
  const q = arr?.sel;
  if (!q || !$('#arr')) {
    mark.visible = false;
    return;
  }
  if (mark.parent !== view.scene) view.scene.add(mark);
  mark.visible = true;
  mark.position.set(q.x, q.y, 0.15);
  mark.scale.setScalar(q.s);
};
// ---------- the story ----------
const heard = (k) => {
  const L = store.get('told') || [];
  if (L.includes(k)) return true;
  store.set('told', [...L, k]);
  return false;
};
function story(beats, done) {
  mode = 'menu';
  hud.innerHTML = '';
  ui.innerHTML =
    '<div id="story" role="dialog" aria-label="Story"><p aria-live="polite"></p><div class="row"><button class="quiet" data-a="hush">Skip</button><button data-a="beat">Next</button></div></div>';
  let i = -1;
  const p = $('#story p');
  const fin = () => {
      acts.beat = acts.hush = null;
      removeEventListener('keydown', key);
      done();
    },
    next = () => {
      if (++i >= beats.length) return fin();
      const q = beats[i];
      p.classList.remove('on');
      setTimeout(() => {
        if (!p.isConnected) return;
        p.textContent = q.t;
        p.classList.add('on');
      }, 420);
      if (i === beats.length - 1) $('#story [data-a=beat]').textContent = 'Go on';
      pose(q.who, q.shot, { dark: q.dark, host: q.host, sx: 0, sy: -0.06, dur: 8 });
    };
  const key = (e) => {
    if (!p.isConnected) return removeEventListener('keydown', key);
    if (e.repeat) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      fin();
    } else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') && !e.target.closest?.('button')) {
      e.preventDefault();
      next();
    }
  };
  acts.beat = next;
  acts.hush = fin;
  addEventListener('keydown', key);
  next();
}
// ---------- the collection: everything there is, to leaf through (book.js). The Five stay in the dark until you have faced them; in a preview they are all open ----------
const isBoss = (id) => BOSSES.find((b) => b.id === id),
  faced = () => store.get('faced') || [];
acts.book = (what, v = '') => {
  mode = 'menu';
  run = null;
  if (what === 'part') {
    const [k, id] = v.split('.');
    if (k === 'who') {
      BK.go('tab', 'who');
      BK.go('id', id);
    } else {
      BK.go('tab', 'parts');
      BK.go('kind', k);
      BK.go('id', id);
    }
  } else if (what) BK.go(what, v);
  const q = BK.now;
  const suit = () => {
    const m = view.men[0],
      R = ui.querySelector('.suit'),
      on = m?.rig?.parts ? m.worn : null;
    if (!R) return;
    R.hidden = !on;
    if (on)
      for (const b of R.children) {
        const k = b.dataset.a.split(':')[2];
        b.setAttribute('aria-pressed', k ? on.has(k) : !on.size);
      }
  }; // armour, a piece at a time
  if (what === 'suit') {
    const m = view.men[0],
      on = new Set(m?.worn);
    if (v) on.has(v) ? on.delete(v) : on.add(v);
    else if (on.size) on.clear();
    else ARMOUR.forEach((k) => on.add(k));
    m?.armour([...on]);
    suit();
    return;
  }
  if (what === 'pose' && view.men[0]) {
    view.men[0].show = POSE[q.pose];
    for (const b of ui.querySelectorAll('.poses [data-a]')) b.setAttribute('aria-pressed', b.dataset.a === 'book:pose:' + q.pose);
    return;
  }
  const keep = ui.querySelector('.cells')?.scrollTop || 0,
    same = ui.querySelector('.book') && !['tab', 'kind', 'part'].includes(what);
  document.body.classList.toggle('shade', q.tab === 'who' && !tools && !!isBoss(q.who) && !faced().includes(q.who));
  if (q.tab !== 'parts') board.oneOff();
  ui.innerHTML = BK.page(board, {
    style: styleOf,
    home: (a) => THEMES[a].name,
    shut: (id) => !tools && isBoss(id) && !faced().includes(id),
  });
  {
    const c = ui.querySelector('.cells'),
      on = c.querySelector('[aria-pressed=true]');
    if (same) c.scrollTop = keep;
    if (on && (on.offsetTop < c.scrollTop || on.offsetTop + on.offsetHeight > c.scrollTop + c.clientHeight))
      c.scrollTop = on.offsetTop - c.offsetTop - 8;
    const k = ui.querySelector('.kinds [aria-pressed=true]');
    if (k) k.parentElement.scrollLeft = k.offsetLeft - 40;
  }
  board.queue = board.queue.filter((w) => [...ui.querySelectorAll('.p3w')].some((e) => e.dataset.p === w.key)); // what is on the page gets drawn, not what was on the one before
  if (q.tab === 'who') {
    const p = person(q.who);
    if (what !== 'pose') q.pose = '';
    still();
    shown = '';
    view.key = null;
    show([p], { solo: 1 });
    cur = p.avatar;
    view.home(p.avatar, THEMES[p.avatar].pal, emblemTexture(p.avatar));
    view.bg.a.value.set(THEMES[p.avatar].pal.sky).multiplyScalar(0.7);
    for (const b of ui.querySelectorAll('.poses [data-a]')) b.setAttribute('aria-pressed', b.dataset.a === 'book:pose:');
    place();
    suit();
  }
  if (q.tab === 'parts' && ui.querySelector('#one')) {
    const id = q.id[q.kind] ?? ui.querySelector('.cells [aria-pressed=true]')?.dataset.a.split(':')[2];
    q.kind === 'top' ? board.one('all', id, BK.topOf(id)) : board.one(q.kind, id, BK.BASE);
  }
};
{
  let d = null;
  ui.addEventListener('pointerdown', (e) => {
    if (e.target.id === 'one') {
      d = [e.clientX, e.clientY];
      board.drag = true;
    }
  });
  addEventListener('pointermove', (e) => {
    if (!d) return;
    board.oaz += (e.clientX - d[0]) * 0.012;
    board.el = clamp(board.el + (e.clientY - d[1]) * 0.008, -1.35, 1.35);
    d = [e.clientX, e.clientY];
  });
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, () => {
      if (d) {
        d = null;
        board.drag = false;
      }
    });
}
acts.prologue = () => story(PROLOGUE, title);
acts.chunky = () => {
  stage.chunky = !stage.chunky;
  store.set('chunky', stage.chunky);
  document.body.classList.toggle('pixels', stage.chunky);
  stage.stale = true;
  stage.resize(innerWidth, innerHeight);
  document.querySelectorAll('#chunky').forEach((b) => (b.textContent = stage.chunky ? 'Pixels on' : 'Pixels off'));
};
acts.title = () => title();
const HOW =
  `<div class="how"><kbd>F</kbd><span><b>Freeze.</b> Stops time when the tops are close, and catches the rival off guard. Pick your moment: line them up with an exit first.</span><kbd>W A S D</kbd><span><b>Move</b> anywhere while time is stopped. Where you hit from sets the arrow.</span><kbd>Space</kbd><span><b>Dash.</b> Free, and it goes straight through them, so use it to get behind. You need a breath before the next one, and the last steps can be caught. Attack out of a dash to hit harder. Dash through a blow at the last moment and they are left open. While being hit, it spends half your special to burst free.</span><kbd>J</kbd><span><b>Light.</b> Fast. Land it and press again to go on with the string. Miss and you stand there open. Beats heavies.</span><kbd>K</kbd><span><b>Heavy.</b> Stores the most force and cracks guards. Hold it to wind up for even more. Miss, or hit a guard, and they have all the time they need to answer.</span><kbd>L</kbd><span><b>Guard.</b> Hold to block, then answer: whoever hit your guard with a heavy or the end of a string is open. Tap it just before a hit to parry and stun.</span><kbd>O</kbd><span><b>Grab.</b> Goes straight through a guard. Lean where you want them thrown, and attack to let go early. Short reach, so a dash gets away. Caught? Grab back at once to break it. Guard and light together does it too.</span><kbd>U I</kbd><span><b>Skill</b> and <b>special</b>, when they are ready.</span><kbd>▨</kbd><span><b>The Xtreme gate.</b> Over pockets are always open. The Xtreme zone has a striped gate that rises and sinks on a timer, and up, it throws tops back in. The timer stops when time does, so freeze while it is down.</span><kbd>◉◉◉</kbd><span><b>Lock pins.</b> Three hold a top together. Hard hits knock them out, and a perfect guard clicks one back. On the last pin, a heavy that lands gives you the Burst Strike: time it and they come apart.</span><kbd>!</kbd><span><b>Last-second save.</b> Knocked out with half your spin left? A ring closes on your screen. Hit it in the gold and your ability pulls you back in.</span><kbd>●</kbd><span><b>Orbs</b> drift across the ring, come off the edge once and fade. They never follow you. Walk between them, dash through them, or guard. A near miss charges your special.</span><kbd>5</kbd><span><b>Fighting styles.</b> Brawler, Guardian, Ranged, Assassin, Grappler. Yours is on the pick screen.</span><kbd>▮▮▮</kbd><span><b>Spin.</b> Your health and your ammo, in three slots. Swings cost a little: land one and most of it comes back, miss and it is gone. Dashes are free. Lose a slot and you are stunned for over a second. A rival can knock one slot out of you in a freeze and no more, but on your last slot that finishes you.</span><kbd>▼</kbd><span><b>Types.</b> Attack beats stamina, stamina beats defence, defence beats attack: the better type hits 15% harder. The bit on the bottom of your top decides its type.</span><kbd>1 2</kbd><span><b>Your two abilities</b> act on the top itself while time is running. Each needs a few seconds to come back, and that clock stops in a freeze too.</span></div><p class="sub" style="margin-top:10px"><b>Your third bar is your signature.</b> Every avatar has its own, and it is what makes yours different to play.</p>`
    .replace(/<kbd>(.*?)<\/kbd>/g, (m, k) =>
      document.body.classList.contains('touch')
        ? `<kbd>${{ '1 2': 'Icons', F: 'Freeze', 'W A S D': 'Stick', J: 'Light', K: 'Heavy', L: 'Guard', Space: 'Dash', 'U I': 'Skill, Special' }[k] || k}</kbd>`
        : m,
    )
    .replace(document.body.classList.contains('touch') ? ' Arrow keys work too.' : '\0', '');
acts.how = () => {
  const d = document.createElement('div');
  d.className = 'dialog';
  d.innerHTML = `<h2>How to play</h2><p class="lead">Choose one of your three tops, how you let go, and where round the ring, then launch. From there the tops fight on their own: real metal, real physics. When they clash, or when you call it, <b>time stops</b>. The tops freeze, and the fighters burst out of them and brawl.</p><p class="lead">Every blow you land is stored in the rival’s frozen top, and pushes its arrow <b>the way you hit</b>. So get round behind them and knock them toward an exit. When time starts again it all lets go at once.</p><p class="lead"><b>Every swing is a promise.</b> There is no way out of one early. Pick your moment, make them miss or block, then hit them while they are open for 30% more.</p><p class="lead">A match is first to 4 points, 7 against a boss. Outlast them for 1. Burst them for 2. Knock them into an Over pocket for 2, or into the Xtreme zone for 3.</p>${HOW}<p class="lead">Knock them into a wall and it hurts twice. Break their last slot and they are thrown, stunned, and their lock slips a notch: three and they burst.</p><p class="lead">Win battles to earn metals, blades, bits and moving gimmicks. Three acts, three bosses, three lives. Dents stay on your top until you fix them.</p><p class="lead"><b>Playing a friend?</b> Two players shares one screen. Play a friend online gives you a friend code: swap codes, pick three each and a map, and you both see yourselves on the left. The matches each of you has won are kept with the code. An online fight cannot be paused.</p><div class="row"><button class="go" data-a="shut">Got it</button></div>`;
  ui.append(d);
};
acts.shut = () => $('.dialog')?.remove();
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
  run = Run.begin(STARTERS[0].id, 1 + Math.floor(Math.random() * 1e6));
  psel = ksel = 0;
  back = null;
  run.d.draft = { i: 0, skip: Array.isArray(last) ? last.slice(0, 3) : [last] };
  run.draftRoll();
  store.set(
    'called',
    run.d.draft.offer.map((q) => q.id),
  );
  pend('draft');
  heard('act0') ? draft() : story(ACT_STORY[0], draft);
}
acts.fresh = begin;
let ansT = 0,
  ksel = 0,
  souls = [];
function summon() {
  mode = 'menu';
  hud.innerHTML = '';
  souls = [];
  const L = run.d.draft.offer.map((q) => q.id);
  L.forEach(readyFace);
  ui.innerHTML = calling(L);
  const el = $('.ritual');
  tell(L[0], 1);
  clearTimeout(ansT);
  const at = (i) => (REDUCED ? 0 : 350 + i * 420 + 480);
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
  const k = FIRST_TOP[id],
    B = BASIC[k],
    b = { ...run.d.build, avatar: id, blade: B.blade, core: B.core, tip: B.tip, moves: { ...run.d.build.moves, special: null } };
  $('.about').innerHTML = about(id, fighter(b, assemble(b)));
  if (!quiet) {
    sfx.tone(300, 520, 0.07, 0.15, 'square');
  }
}
acts.soul = (i) => {
  const L = run.d.draft.offer,
    id = L[+i].id,
    k = souls.indexOf(+i);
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
  if (souls.length < TEAM || !run.d.draft) return;
  const el = $('.ritual');
  if (el.classList.contains('done')) return;
  el.classList.add('done', 'now');
  sfx.play('special');
  sfx.tone(90, 700, 0.8, 0.5, 'sawtooth');
  const ids = souls.map((i) => run.d.draft.offer[i].id);
  setTimeout(
    () => {
      if (!el.isConnected) return;
      run.draftPick(ids);
      pend('draft');
      draft();
    },
    REDUCED ? 100 : 850,
  );
};
// the capsule machine: three turns of the handle, then keep two
let caps = 0,
  capsel = [];
function gacha() {
  mode = 'menu';
  caps = 0;
  capsel = [];
  ui.innerHTML = machine(run.d.draft.offer, icon);
}
acts.crank = () => {
  const L = run.d.draft?.offer,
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
    L = run.d.draft.offer;
  g.disabled = capsel.length < KEEP;
  g.textContent =
    capsel.length < KEEP ? (capsel.length ? 'One more' : 'Keep two') : `Keep ${capsel.map((q) => ABILITIES[L[q].id].name).join(' and ')}`;
};
acts.capkeep = () => {
  if (capsel.length < KEEP || !run.d.draft) return;
  run.draftPick([...capsel]);
  sfx.play('get');
  ksel = 0;
  pend('draft');
  draft();
};
// ---------- the drawing board: the top taken apart on a sheet of paper. Used for the opening picks and for the workshop ----------
const board = new Board(stage);
let stock = null;
const baseOf = () => run?.d.build || (stock?.k === 0 ? stock.b : (stock = { k: 0, b: Run.begin(STARTERS[0].id, 7).d.build }).b);
setArt((k, id, stand) => board.tag(k, id, baseOf(), stand));
const SLOT = { avatar: 'Avatar core', blade: 'Blade', metal: 'Metal', assist: 'Assist', gimmick: 'Gimmick', core: 'Ratchet', tip: 'Bit' };
const nameOf = (b, k) =>
  k === 'avatar'
    ? AVATARS[b.avatar].name
    : k === 'gimmick'
      ? b.gm.map((id) => GIMMICKS[id].name).join(' + ') || 'Empty'
      : k === 'assist'
        ? ASSISTS[b.assist]?.name || 'Empty'
        : info({ k, id: b[k] }).name.replace(/ bit$/, '');
// the workshop's page: your three across the top of the drawing, the top itself under them with its parts beside it, and one panel of notes.
// z: how much bigger to draw it on a big screen, so the buttons keep pace with the window
const bigger = () =>
  clamp(wide() ? Math.min(innerWidth / 1400, innerHeight / 840) : Math.min(innerWidth / 480, innerHeight / 900), 1, 1.6).toFixed(2);
const slotRow = (b, k, spare) => {
  const none = k === 'gimmick' ? !b.gm.length : !b[k];
  return `<button class="callout${none ? ' empty' : ''}" data-k="${k}" data-a="slotk:${k}" aria-pressed="${k === bslot}">${none ? '<i class="none"></i>' : icon(k, k === 'gimmick' ? b.gm[0] : b[k])}<span><small>${SLOT[k]}</small><b>${esc(nameOf(b, k))}</b>${k === 'blade' ? `<i>${esc(nameOf(b, 'metal'))}</i>` : ''}</span>${spare[k] ? `<em>+${spare[k]}<i> spare</i></em>` : ''}</button>`;
};
const paper = (b, title, head, side, spare = {}) => {
  document.documentElement.style.setProperty('--z', bigger());
  return `<div class="sheet"><header><h2>${title}</h2>${head}</header><div class="board" id="board"><svg class="leads" aria-hidden="true"></svg>${run?.d.team ? mates(run.d) : ''}<div class="slots">${PARTS.filter(
    (k) => k !== 'avatar',
  )
    .map((k) => slotRow(b, k, spare))
    .join('')}</div></div><div class="notes">${side}</div></div>`;
};
// lines from each piece to its name
function leads(at) {
  const box = $('#board'),
    S = box?.querySelector('.leads');
  if (!S) return;
  const R = box.getBoundingClientRect();
  let d = '';
  for (const e of box.querySelectorAll('.callout')) {
    const p = at[e.dataset.k];
    if (!p || e.classList.contains('empty')) continue;
    const q = e.getBoundingClientRect(),
      y = q.top + q.height / 2 - R.top,
      x2 = q.left - R.left,
      x1 = p[0] - R.left,
      y1 = p[1] - R.top;
    d += `<path class="${e.getAttribute('aria-pressed') === 'true' ? 'on' : ''}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${Math.max(x1 + 6, x2 - 22).toFixed(1)} ${y.toFixed(1)}H${(x2 + 4).toFixed(1)}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3"/>`;
  }
  if (S.d !== d) {
    S.d = d;
    S.innerHTML = d;
  }
}
function boardTick(dt) {
  const O = $('#one');
  if (O) {
    const q = O.getBoundingClientRect();
    board.frameOne(dt, [q.left, q.top, q.width, q.height]);
    return true;
  }
  if (board.oneP) board.oneOff();
  const e = $('#board');
  if (!e) return false;
  board.show(true);
  board.sel = bslot;
  board.bare = e.classList.contains('bare');
  const q = e.getBoundingClientRect(),
    w = board.bare ? 1 : innerWidth > innerHeight ? 0.62 : 0.56,
    m = e.querySelector('.mates')?.offsetHeight || 0;
  leads(board.frame(dt, [q.left, q.top + m, q.width * w, q.height - m]));
  return true;
}
let bslot = 'blade';
acts.slotk = (k) => {
  bslot = k;
  look = -1;
  slot = 0;
  sfx.tone(700, 900, 0.05, 0.12, 'square');
  if (run?.d.draft) draft();
  else {
    part = 'build';
    bench();
  }
};
{
  let d = null;
  ui.addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('#board') && !e.target.closest('button')) {
      d = e.clientX;
      board.drag = true;
    }
  });
  addEventListener('pointermove', (e) => {
    if (d == null) return;
    board.az += (e.clientX - d) * 0.012;
    d = e.clientX;
  });
  addEventListener('pointerup', () => {
    d = null;
    board.drag = false;
  });
}
// the opening picks: a launcher, two abilities, then one thing sight unseen. Saved like every other choice, so a reload shows the same ones
function draft() {
  mode = 'menu';
  endReel();
  const q = run.d.draft,
    b = run.d.build;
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
    t = run.tryOn(c),
    on = PARTS.includes(partOf(c.k));
  bslot = on ? partOf(c.k) : 'blade';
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
    `<svg viewBox="-50 -50 100 100" stroke="#fff1cf" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${q}</svg>`,
  PATHART = {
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
  const q = run.d.draft;
  if (!q) return;
  const L = q.offer,
    c = L[+i];
  if (!c) return;
  const more = run.draftPick(+i);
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
  run = new Run(d);
  try {
    resume();
  } catch (x) {
    console.error(x);
    run.d.pend = null;
    save();
    map();
  }
};
// a run is always saved between choices, so picking it up again lands on the same decision
const resume = () => {
  const p = run.d.pend;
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
const pend = (k, o = {}) => {
  run.d.pend = k ? { k, ...o } : null;
  save();
};

// ---------- map ----------
// the paintings for wherever you could go next, fetched while you are still choosing
const ARTS = {},
  art = (at) => {
    let i = ARTS[at];
    if (!i || (i.complete && !i.naturalWidth)) {
      i = ARTS[at] = new Image();
      i.alt = '';
      i.src = new URL(`./arenas/${at}.webp`, import.meta.url).href;
    }
    return i;
  };
// and, once the map is up and nothing else is happening, every other arena there is, one at a time, so no card ever comes up without its picture
let trickling = 0;
const trickle = async () => {
  if (trickling++) return;
  for (const at of Object.keys(PLACES)) {
    while (mode === 'battle' || mode === 'load') await new Promise((q) => setTimeout(q, 1500));
    try {
      await art(at).decode();
    } catch {
      /* it will be asked for again when it is needed */
    }
  }
};
const STOP = { shop: ['odile', 'shop'], rest: ['brandt', 'rest'], dojo: ['kaito', 'master'], altar: ['sable', 'market'] };
function ahead() {
  const d = run.d;
  for (const [y, x] of run.open()) {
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
function map() {
  mode = 'menu';
  hud.innerHTML = '';
  pend(null);
  arenaKey = '';
  tint(pal());
  beside();
  const d = run.d;
  if (run.ring('scout')) {
    for (const [y, x] of run.open()) run.scout(y, x);
    save();
  }
  ahead();
  setTimeout(trickle, 1200);
  ui.innerHTML =
    bar(`<button data-a="bench">Workshop</button>`) +
    worldMap(
      run,
      wide(),
      esc(run.boss.rival),
      `<div class="wayfoot"><b>Act ${d.act + 1} of 3</b><span>${esc(run.boss.rival)} waits at the end. ${run.ticket ? 'Your ticket goes anywhere in the next row.' : d.at ? 'Pick where to go next.' : 'Pick a way in.'}</span><button class="quiet" data-a="title">Menu</button></div>`,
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
        else if ($('.sheet') && mode === 'menu') run.d.draft ? draft() : bench();
      }
      w = innerWidth;
      h = innerHeight;
    }, 180);
  });
}
acts.map = map;
acts.go = (y, x) => {
  const n = run.enter(+y, +x);
  if (['fight', 'elite', 'legend', 'boss', 'mini'].includes(n.type)) {
    run.d.foe = run.meet(n);
    pend('prep');
    prep();
    const who = run.d.foe;
    if (n.type === 'mini' || n.type === 'boss' || n.type === 'legend' || who.build.avatar === 'zephyrax') {
      sfx.play(who.build.avatar === 'vorhelm' ? 'breath' : 'roar');
      readyFace(who.build.avatar);
    }
  } else if (n.type === 'shop') {
    run.d.turns = 0;
    run.d.stock = run.stock();
    pend('shop');
    ST.shop();
  } else if (n.type === 'dojo') {
    run.d.dojo = run.dojo();
    pend('dojo');
    ST.dojo();
  } else if (n.type === 'altar') {
    pend('altar');
    ST.altar();
  } else if (n.type === 'rest') {
    run.heal();
    run.d.wb = { job: '' };
    pend('rest');
    ST.rest();
  } else {
    const id = run.event();
    pend('event', { id });
    ST.event(id);
  }
};
const done = () => {
  const { at, map: m } = run.d;
  if (at) m[at[0]][at[1]].done = true;
};
acts.leave = () => {
  done();
  map();
};

// ---------- workshop ----------
// the same three colours as the reward cards, always with the word
// Tapping a card only looks at it: the fighter tries it on and a button to confirm appears. The card carries what confirming does
const card = (q, attr, foot) => {
  const a = /data-a="([^"]+)"/.exec(attr)?.[1];
  return cardOf(
    q,
    a
      ? attr.replace(a, 'peek:' + a).replace(/disabled/, foot?.includes('Yours') ? 'disabled' : 'data-poor') + ' aria-pressed="false"'
      : attr,
    foot,
    run?.d.build,
  );
};
acts.peek = (n, i) => {
  const q = (n === 'buy' ? run.d.stock : n === 'lesson' ? run.d.dojo?.L : n === 'keepone' ? run.d.built : run.d.offer)?.[+i],
    P = $('.panel'),
    at = `peek:${n}:${i}`;
  if (!q || !P) return;
  P.querySelectorAll('.item').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === at));
  const t = run.tryOn(q),
    v = info(q),
    price = n === 'buy' || (n === 'lesson' && !(run.d.dojo.free > 0)) ? q.cost : 0,
    short = price - run.d.scrap;
  if (!$('.npc.big')) show([{ spec: t.spec, avatar: t.build.avatar }], { solo: 1 });
  P.querySelector('.peekg')?.remove();
  if (['blade', 'metal', 'core', 'tip', 'assist'].includes(q.k)) {
    const g = document.createElement('div');
    g.className = 'peekg cmp';
    g.innerHTML = `<h4>${esc(run.d.build.name)} with ${v.name}</h4>${graph(run.d.build, t.build)}`;
    P.querySelector('.end')?.before(g) ?? P.append(g);
  }
  P.querySelector('.voice.on')?.remove();
  {
    const say =
      q.k === 'avatar'
        ? TALK[q.id] && voice(q.id, `${TALK[q.id].play} ${TALK[q.id].who}`, 'on')
        : thinks(q, run.d.build, t.build).replace('voice ', 'voice on ');
    const top = n === 'claim' && P.querySelector('.voice');
    if (say && top) top.outerHTML = say.replace(' on ', ' ');
    else if (say) {
      const e = P.querySelector('.peekg') || P.querySelector('.end');
      e ? e.insertAdjacentHTML('beforebegin', say) : P.insertAdjacentHTML('beforeend', say);
    }
  }
  let E = P.querySelector('.end');
  if (!E) {
    E = document.createElement('div');
    E.className = 'row end';
    P.append(E);
  }
  E.querySelector('.sure')?.remove();
  const g = document.createElement('button');
  g.className = 'go sure';
  g.dataset.a = `${n}:${i}`;
  g.disabled = price > 0 && short > 0;
  g.textContent = g.disabled
    ? `${short} scrap short`
    : n === 'buy'
      ? `Buy ${v.name}, ${q.cost}`
      : n === 'lesson'
        ? `Learn ${v.name}${price ? `, ${price}` : ''}`
        : n === 'keepone'
          ? `Keep ${v.name}`
          : `Take ${v.name}`;
  E.prepend(g);
  place();
  sfx.tone(520, 760, 0.06, 0.14, 'square');
};
const rr = (k, id) => `data-r="${info({ k, id }).rarity}"`;
let look = -1,
  slot = 0,
  part = 'build',
  made = false;
ui.addEventListener(
  'toggle',
  (e) => {
    if (e.target.className === 'made') made = e.target.open;
  },
  true,
);
function bench() {
  mode = 'menu';
  endReel();
  if (!['fight', 'scrap', 'rings'].includes(part)) part = 'build';
  const d = run.d,
    b = d.build;
  look = Math.min(look, d.bag.length - 1);
  const c = look >= 0 ? run.can(look, slot) : null,
    wear = run.wearPct(),
    q = c && d.bag[look],
    i = q && info(q),
    t = c?.build || b;
  board.set(t);
  const spare = {};
  for (const p of d.bag) spare[partOf(p.k)] = (spare[partOf(p.k)] || 0) + 1;
  if (d.avatars.length > 1) spare.avatar = d.avatars.length - 1;
  const own = bslot === 'gimmick' ? b.gm.map((id) => ({ k: 'gimmick', id })) : b[bslot] ? [{ k: bslot, id: b[bslot] }] : [],
    row = (p, attr) => {
      const v = info(p, attr ? b : null);
      return `<${attr ? 'button' : 'div'} class="part" data-r="${v.rarity}" ${attr || ''}>${icon(p.k, p.id)}<span><b>${v.name}</b>${says(v)}</span></${attr ? 'button' : 'div'}>`;
    },
    bagged = d.bag.map((p, k) => [p, k]).filter(([p]) => p.k === bslot);
  // what the blade is made of folds out from under it
  const metals = d.bag.map((p, k) => [p, k]).filter(([p]) => p.k === 'metal'),
    madeOf =
      bslot !== 'blade'
        ? ''
        : `<details class="made" ${made || (c && q.k === 'metal') ? 'open' : ''}><summary><small>Metal</small><b>${esc(nameOf(b, 'metal'))}</b><span>${metals.length ? `${metals.length} spare` : 'No spares yet'}</span></summary>${row({ k: 'metal', id: b.metal })}${metals.map(([p, k]) => row(p, `data-a="look:${k}" aria-pressed="${k === look}"`)).join('')}</details>`;
  const side =
    part === 'fight'
      ? fights()
      : part === 'scrap'
        ? ST.scrapper()
        : part === 'rings'
          ? ST.rings()
          : bslot === 'avatar'
            ? rider()
            : `<h3>${SLOT[bslot]}</h3>${c ? thinks(q, b, c.build) : ''}${own.map((p) => row(p)).join('')}${madeOf}${bagged.length ? `<h4>In your bag</h4>${bagged.map(([p, k]) => row(p, `data-a="look:${k}" aria-pressed="${k === look}"`)).join('')}` : `<p class="sub">${own.length ? 'No spares' : 'Nothing fitted'} yet. Win, buy or find ${bslot === 'gimmick' ? 'gimmicks' : bslot === 'assist' ? 'assist blades' : 'more'} on the way.</p>`}${bslot === 'blade' && wear > 1 ? `<p class="sub">Worn ${wear.toFixed(0)}%. A new blade or metal starts clean.</p>` : ''}${c ? `<div class="cmp">${graph(b, c.build)}${bars(run.spec, b, c)}</div><div class="end">${q.k === 'gimmick' && b.gm.length >= b.slots && b.slots > 1 ? b.gm.map((m, k) => `<button data-a="slot:${k}" aria-pressed="${k === slot}">Replace ${GIMMICKS[m].name}</button>`).join('') : ''}<button class="go" data-a="fit" ${c.ok ? '' : 'disabled'}>${c.ok ? `Fit ${i.name}` : 'Will not balance'}</button></div>` : `<h4>Your whole top</h4>${graph(b)}${bars(run.spec, b)}${extras(b)}`}`;
  const y = $('.notes')?.dataset.p === part + bslot ? $('.notes').scrollTop : 0;
  ui.innerHTML = paper(
    t,
    esc(b.name),
    `<nav>${[
      ['build', 'Parts'],
      ['fight', 'Moves'],
      ['scrap', 'Scrap'],
      ['rings', `Rings${d.rings.length ? ` ${d.hand.length}` : ''}`],
    ]
      .map(([k, n]) => `<button data-a="part:${k}" aria-pressed="${k === part}">${n}</button>`)
      .join('')}</nav><button class="done" data-a="benchx">Done</button>`,
    side,
    spare,
  );
  const N = $('.notes');
  N.dataset.p = part + bslot;
  N.scrollTop = y;
}
// techniques and charms: always working, nothing to choose
const extras = (b) => {
  const L = [...b.techs.map((id) => ['tech', id]), ...b.charms.map((id) => ['charm', id])];
  return L.length
    ? `<h4>Always working</h4><div class="two">${L.map(([k, id]) => fact(icon(k, id), info({ k, id }).name, says(info({ k, id })))).join('')}</div>`
    : '';
};
const fact = (pic, name, text, attr = '') =>
  `<${attr ? 'button' : 'div'} class="part" ${attr}>${pic}<span><b>${name}</b>${text}</span></${attr ? 'button' : 'div'}>`;
// everything you do with your hands, on one page: two abilities for the spin, four moves for the brawl, and what works without you
function fights() {
  const d = run.d,
    b = d.build,
    A = AVATARS[b.avatar],
    K = KITS[b.avatar],
    ty = BITS[b.tip].type,
    touch = document.body.classList.contains('touch');
  const items = d.items
    .map((id) => {
      const n = b.items.indexOf(id),
        syn = synergy(id, b.tip);
      return fact(
        icon('item', id),
        ABILITIES[id].name,
        `${ABILITIES[id].note}${syn ? ` <strong>With your bit:</strong> ${syn}.` : ''}`,
        `data-r="${ABILITIES[id].rarity}" data-a="equip:${id}" aria-pressed="${n >= 0}"`,
      );
    })
    .join('');
  const moves = SLOTS.map(([sl, label]) => {
    const on = b.moves[sl],
      have = [...(sl === 'light' ? ['jab'] : sl === 'heavy' ? ['smash'] : []), ...d.moves.filter((m) => MOVE_LIST[m].slot === sl)];
    return `<div><h4>${touch ? label.replace(/ \(.*/, '') : label}</h4>${sl === 'special' ? fact(icon('move', 'sp_' + b.avatar), A.special, A.sp, `data-a="move:special:" aria-pressed="${!on}"`) : ''}${have.map((m) => fact(icon('move', m), moveName(m, b.avatar), moveText(m, b.avatar), `data-r="${MOVE_LIST[m].rarity || 1}" data-a="move:${sl}:${m}" aria-pressed="${on === m}"`)).join('') || (sl === 'skill' ? '<p class="sub">None yet.</p>' : '')}</div>`;
  }).join('');
  return `<h3>While the tops spin</h3><p class="sub">Carry two. ${touch ? 'Tap them' : 'Fire them with 1 and 2'} in the fight.</p><div class="two">${items}</div><h3>When time stops</h3><div class="two mv">${moves}</div><h3>Works by itself</h3><div class="two">${fact(icon('tip', b.tip), INSTINCT[ty].name, INSTINCT[ty].note)}${fact(icon('avatar', b.avatar), K.sig.name, K.sig.note)}</div>`;
}
// a spirit saying something: its face and a few of its own words
const voice = (id, text, k = '') =>
  text
    ? `<div class="voice ${k}" style="--c:${pairOf(STARTERS.find((q) => q.avatar === id)?.colors || run.d.build.colors)[0]}">${icon('avatar', id)}<q>${text}</q></div>`
    : '';
const thinks = (q, was, will) => {
  const v = verdict(was.avatar, q, statsOf(assemble(was)), statsOf(assemble(will)));
  return v ? voice(was.avatar, v.say, v.s > 0 ? 'yes' : v.s < 0 ? 'no' : '') : '';
};
// whoever rides this top, and who could ride it instead
function rider() {
  const d = run.d,
    id = d.build.avatar,
    Z = styleOf(id),
    more = d.avatars.filter((a) => a !== id);
  return `<h3>${AVATARS[id].name}, ${Z.name.toLowerCase()}</h3><p>${Z.plan} ${Z.how}</p>${
    TALK[id]
      ? `${voice(id, TALK[id].play)}<h4>What to build under them</h4><p>${TALK[id].want} Asks for ${asks(id)
          .join(', ')
          .replace(/, ([^,]*)$/, ' or $1')}.</p>`
      : ''
  }${more.length ? `<h4>Put someone else on this top</h4><div class="faces">${more.map((a) => `<button data-a="wear:${a}">${icon('avatar', a)}<small>${AVATARS[a].name}</small></button>`).join('')}</div>` : ''}`;
}
acts.wear = (id) => {
  if (run.d.build.avatar === id || !run.wear(id)) return;
  sfx.play('get');
  sfx.tone(180, 900, 0.25, 0.25, 'square');
  save();
  $('.sheet') ? bench() : resume();
};
let back = null;
acts.part = (k) => {
  part = k;
  look = -1;
  bench();
};
acts.bench = () => {
  look = -1;
  slot = 0;
  part = 'build';
  bslot = run.d.bag[0]?.k && PARTS.includes(partOf(run.d.bag[0].k)) ? partOf(run.d.bag[0].k) : 'blade';
  back = resume;
  bench();
};
acts.benchx = () => {
  look = -1;
  (back || resume)();
};
acts.look = (k) => {
  look = look === +k ? -1 : +k;
  bench();
};
acts.slot = (k) => {
  slot = +k;
  bench();
};
acts.equip = (id) => {
  const L = run.d.build.items,
    k = L.indexOf(id);
  if (k >= 0) L.splice(k, 1);
  else {
    if (L.length >= 2) L.shift();
    L.push(id);
  }
  save();
  bench();
};
acts.move = (sl, m) => {
  run.d.build.moves[sl] = m || null;
  save();
  bench();
};
acts.fit = () => {
  if (run.fit(look, slot)) {
    sfx.play('get');
    look = -1;
    save();
    bench();
  }
};

// ---------- shop, workbench, odd encounters ----------
// which of their lines comes up here
const said = () => (run.d.seed || 0) + (run.d.at?.[0] || 0) * 3 + (run.d.at?.[1] || 0) + run.d.act;
// where you are: a painting of the place behind whoever is in it (spots/). Asked again without a name, it stays where it was
let spot_ = '';
const spotUrl = (id) => new URL(`./spots/${id}.webp`, import.meta.url).href,
  spot = (id) => {
    spot_ = id || spot_;
    return spot_
      ? `<div class="spot" data-at="${spot_}" aria-hidden="true"><i style="background-image:url('${spotUrl(spot_)}')"></i></div>`
      : '';
  },
  readySpot = (id) => {
    new Image().src = spotUrl(id);
  };
function learn() {
  mode = 'menu';
  beside();
  ui.innerHTML =
    spot(spot_ === 'rest' ? '' : 'master') +
    bar() +
    `${npc(spot_ === 'rest' ? 'brandt' : 'kaito', said())}<div class="panel short met"><h2>Learn a technique</h2><div class="cards">${run.d.offer.map((q, i) => card(q, `data-a="take:${i}"`)).join('')}</div><div class="row end"><button class="quiet" data-a="leave">Learn nothing</button></div></div>`;
}
function booster() {
  mode = 'menu';
  beside();
  ui.innerHTML =
    spot() +
    bar() +
    `<div class="panel"><h2>Pick one</h2><p class="sub">Keep one of these.</p><div class="cards">${run.d.offer.map((q, i) => card(q, `data-a="take:${i}"`)).join('')}</div></div>`;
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
  const d = run.d,
    n = d.map[d.at[0]][d.at[1]];
  d.foe = Object.assign(run.foe({ ...n, type, arena: arena || null }), extra);
  pend('prep');
  prep();
}
const rar = (k, id) => {
  const v = info({ k, id });
  return `<i class="rar" data-r="${v.rarity}">${v.rar}</i>`;
};
const ST = stalls({
  get run() {
    return run;
  },
  menu: () => {
    mode = 'menu';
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
  run.take(run.d.offer[+i]);
  sfx.play('get');
  done();
  map();
};

// ---------- before the launch ----------
let stance = 'bank',
  chose = false,
  score = 0.5,
  lg = null,
  lg2 = null,
  score2 = 0.5;
// While the player looks at the match-up and pulls the cord, build that ring and get its shaders ready, so the loading screen has little left to do.
// fast tapping must never zoom the page
for (const k of ['dblclick', 'gesturestart', 'gesturechange']) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
document.addEventListener(
  'touchend',
  (e) => {
    if (lg && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
const habit = () => (foe && !TWISTS[foe.twist] ? HABITS[foe.build.style] : null);
let ringFor = null;
async function ringUp(after = 60) {
  const f = foe;
  if (ringFor === f) return;
  const me = (warming = {}),
    stop = () => lg || warming !== me || mode !== 'prep' || foe !== f;
  await new Promise((q) => setTimeout(q, after));
  if (stop()) return;
  try {
    readyPlace(whereAt(f));
    const ar = arena(f.arena, f.theme, whereAt(f));
    for (let i = 0; i < 80 && !placeReady(whereAt(f)) && !stop(); i++) await new Promise((q) => setTimeout(q, 100));
    await stage.settled();
    if (stop()) {
      arenaKey = '';
      return;
    }
    ringUp.busy = 1;
    ringFor = f;
    stage.setTops([run.spec, assemble(f.build)]);
    stage.cam.position.set(10, -50, 45);
    stage.cam.lookAt(0, 0, 1);
    stage.cam.updateMatrixWorld();
    await stage.prime();
    if (!stop()) await stage.warm(stop);
    if (stop() || lg) return;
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
    view.frame(0, null, {
      calm: 1,
      ...portrait,
      ...(portrait.solo ? seat : null),
      ...(portrait.safe?.call ? { safe: portrait.safe() } : null),
    });
    aim ||= new Aim(stage.scene);
    if (net?.a0 != null) {
      aim.a = net.a0;
      net.a0 = null;
    }
    preview();
  } catch (x) {
    console.error(x);
  } finally {
    ringUp.busy = 0;
  }
}
// Three shots: the rival up close, the face-off, and your own fighter winding up. Each is one glide, and a tap skips the first.
const film = (c, on) => document.body.classList.toggle(c, on);
let met = null;
{
  const c = document.createElement('div');
  c.id = 'cine';
  c.setAttribute('aria-hidden', 'true');
  $('#gl').after(c);
}
// The card that hangs in front of a new match: a painting of the place, its name, and the ring laid out in it. It lifts when the ring and both fighters are really there
const card_ = document.createElement('div');
card_.id = 'where';
$('#gl').after(card_);
let cardAt = 0;
const plan = (a) => {
  const q = arenaShape(a);
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="${q.out}" fill="#0b0714" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>${q.gaps}<g style="--rl:var(--c)">${q.rail || `<path d="${q.out}" transform="scale(.62)" fill="none" stroke="var(--c)" stroke-width="4"/>`}</g><path d="${q.out}" transform="scale(.25)" fill="var(--c)"/></svg>`;
};
function showCard() {
  const at = whereAt(foe),
    P = PLACES[at],
    A = ARENA_PRESETS[foe.arena],
    c = REGIONS[regionOf(run.d.act, run.d.at?.[0] || 0)];
  cardAt = performance.now();
  card_.wait = cardAt + 3000;
  card_.style.setProperty('--c', c.c);
  card_.innerHTML = `<div class="nm"><small>${c.name}</small><h2>${P.name}</h2><p>${plan(foe.arena)}<span><b>${A.name}</b>${A.note}</span></p></div><i class="ld"><svg viewBox="-24 -20 48 44"><path d="M-19-5H19L12 6H5L0 18-5 6H-12z" fill="#fff"/><path d="M-9-5L-6-15H6L9-5z" fill="#fff"/></svg>Setting the ring</i>`;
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
const carved = () => performance.now() - cardAt > 14000 || !six?.L || six.L.every((q) => SCULPT[AVATARS[q.avatar].look]);
const seated = () => {
  if (!document.body.classList.contains('arrive')) return;
  film('arrive', false);
  film('cine', false);
};
document.addEventListener(
  'pointerdown',
  () => {
    if (mode !== 'prep' || !document.body.classList.contains('arrive')) return;
    if (view.cine) view.cine.near = null;
    view.shoot(0.45);
    film('hush', true);
    setTimeout(() => film('hush', false), 350);
    seated();
  },
  true,
);
const newMatch = () => ({
  s: [0, 0],
  r: 1,
  to: foe.type === 'boss' ? 7 : foe.spar ? 3 : 4,
  spirit: [0, 0],
  used: [[], []],
  ready: 0,
  last: -1,
  cracks: [],
});
// what your top does by itself, and who has the edge if you already know who they are sending
const ownRow = (b, shown) => {
  const a = BITS[b.tip].type,
    z = BITS[foe.build.tip].type,
    Q = INSTINCT[a],
    P = INSTINCT[z],
    m = (BEATS[a] === z) - (BEATS[z] === a);
  return `<div class="bits"><p class="ownit" data-t="${a}"><b>${Q.name}</b><small>${TYPES[a][0]} top, works by itself.</small> ${Q.note}</p>${shown ? `<p class="vs" data-t="${z}"><b>Theirs: ${P.name}.</b> ${P.note} ${m > 0 ? '<b class="up">Your type beats theirs: you hit 15% harder.</b>' : m < 0 ? '<b class="dn">Their type beats yours: they hit 15% harder.</b>' : ''}</p>` : ''}<p class="how2"></p></div>`;
};
// before a round: everyone back after three, a top you still have in hand, and if you lost the last one, the rival shows theirs first
function lineUp() {
  const m = (foe.match ||= newMatch());
  m.used ||= [[], []];
  // one bout, one ring: whoever is sent, the arena, its colours and the place around it stay as they were in round one
  if (m.ring) [foe.arena, foe.theme, foe.place] = m.ring;
  else {
    foe.theme ||= foe.build.avatar;
    m.ring = [foe.arena, foe.theme, whereAt(foe)];
  }
  if (!foe.team) {
    foe.team = [{ build: foe.build, twist: foe.twist, trick: foe.trick }];
    foe.hp0 = foe.hp;
  }
  if (m.used[0].length >= TEAM) {
    m.used = [[], []];
    m.back = m.r;
  }
  if (m.used[0].includes(run.d.me)) run.lead(freshOf(m.used[0], TEAM)[0]);
  if (foe.versus) {
    if (m.ready !== m.r) {
      Run.send(foe, freshOf(m.used[1], foe.team.length)[0]);
      m.ready = m.r;
    }
    return true;
  }
  if (m.ready !== m.r && m.last === 1) {
    Run.send(foe, run.foePick(foe, false));
    m.ready = m.r;
  } else if (m.ready !== m.r) Run.send(foe, freshOf(m.used[1], foe.team.length)[0]);
  save();
  return m.ready === m.r;
}
acts.send2 = (i) => {
  if (mode !== 'prep' || lg || !duo() || foe.match.used[1].includes(+i)) return;
  Run.send(foe, +i);
  sfx.tone(520, 1000, 0.08, 0.16, 'square');
  prep();
};
acts.send = (i) => {
  if (mode !== 'prep' || lg || foe.match.used[0].includes(+i) || !run.lead(+i)) return;
  sfx.tone(420, 900, 0.08, 0.16, 'square');
  save();
  prep();
};
let six = null;
const panels = () =>
  [0, 1].flatMap((i) => {
    const L = document.querySelectorAll(`.side.${i ? 'r' : 'l'} .trio>*`);
    return [0, 1, 2].map((k) => L[k]);
  });
function prep() {
  lg?.stop();
  lg2?.stop();
  lg = lg2 = null;
  view.still();
  film('cine', false);
  film('arrive', false);
  foe = run.d.foe;
  lineUp();
  const M_ = foe.match,
    shown_ = duo();
  /* what the rival sends is their business until the tunnel */ const fresh = met !== foe && !REDUCED;
  met = foe;
  const keeper = BOSSES.find((q) => q.rival === foe.rival)?.id;
  if (keeper && !faced().includes(keeper)) store.set('faced', [...faced(), keeper]);
  foe.theme ||= foe.build.avatar;
  const h = assemble(foe.build),
    b = run.d.build,
    A = AVATARS[foe.build.avatar],
    B = AVATARS[b.avatar];
  mode = 'prep';
  hud.innerHTML = '';
  if (!chose) stance = BEST[BITS[b.tip].type];
  if (ringFor !== foe) arenaKey = '';
  if (ringFor !== foe) showCard();
  film('setup', ringFor !== foe);
  ringUp(30);
  tint(THEMES[foe.theme].pal);
  show([mine(), { spec: h, avatar: foe.build.avatar }], {
    x: wide() ? [-19, 19] : [-7.4, 7.4],
    d: wide() ? 39 : 42,
    z: wide() ? 3.4 : 1.5,
    fit: 1.4,
    ...(wide() ? { d: 53, shift: [0, innerHeight <= 520 ? 0.1 : 0.13] } : { shift: [0, 0] }),
    yaw: -0.65,
    yaw2: 0.65,
    safe: ringside,
  });
  view.home(foe.theme, THEMES[foe.theme].pal, emblemTexture(foe.theme));
  (six ||= new Six(stage)).set(
    [...run.d.team.map((t, i) => (i === run.d.me ? b : t.build)), ...foe.team.map((t) => t.build)].map((q) => ({
      avatar: q.avatar,
      spec: assemble(q),
    })),
  );
  const gm = (l) => l.map((g) => `<div class="g"><b>${GIMMICKS[g].name}</b>${GIMMICKS[g].sim}</div>`).join('');
  ui.innerHTML = `<div class="side l"><h2>${esc(b.name)}</h2><p>${B.name} · ${METALS[b.metal].name}</p>${trio(
    run.d.team.map((t, i) => (i === run.d.me ? b : t.build)),
    M_.used[0],
    run.d.me,
    true,
  )}${gm(b.gm)}</div><div class="where"><b>${PLACES[whereAt(foe)].name}</b><span><i>${ARENA_PRESETS[foe.arena].name}.</i> ${ARENA_PRESETS[foe.arena].note}</span>${shown_ ? '' : `<em>${M_.back === M_.r && M_.r > 1 ? 'Everyone is back. ' : ''}${foe.net ? `Neither of you sees who the other sends until the tunnel.` : M_.last === 0 ? 'You took the last round, so they see your pick first.' : 'You find out who they send in the tunnel.'}</em>`}</div><div class="bill" aria-hidden="true"><b style="--c:${pairOf(b.colors)[1]}">${esc(B.name)}</b><i>vs</i><b style="--c:${pairOf(foe.build.colors)[1]}">${esc(shown_ ? A.name : foe.rival.split(' ').at(-1))}</b><small>${foe.versus ? (([a, b]) => (a + b ? `Matches won ${a} : ${b}` : 'First match'))(foe.net ? net.won : vs.won) : foe.type === 'boss' ? 'Keeper’s match' : foe.type === 'fight' ? 'Crown Circuit' : 'Featured match'}. First to ${M_.to}</small></div><div class="side r"><h2>${esc(shown_ ? foe.build.name : foe.rival)}</h2><p>${shown_ ? esc(foe.rival) : ''}${foe.title ? (shown_ ? ', ' : '') + foe.title : ''}</p>${
    shown_
      ? trio(
          foe.team.map((t) => t.build),
          M_.used[1],
          foe.on,
          true,
        ).replaceAll('data-a="send:', 'data-a="send2:')
      : trio(
          foe.team.map((t) => t.build),
          M_.used[1],
          shown_ ? foe.on : -1,
        )
  }${shown_ && foe.trick ? `<div class="g"><b>Their trick</b>${foe.trick}</div>` : ''}${shown_ ? `<p class="tip"><b>${styleOf(foe.build.avatar).name}.</b> ${styleOf(foe.build.avatar).beat}</p><p class="tip"><b>${KITS[foe.build.avatar].sig.name}.</b> ${VERSUS[foe.build.avatar]}</p>${TWISTS[foe.twist] ? `<p class="tip"><b>${TWISTS[foe.twist].name}.</b> ${TWISTS[foe.twist].tip}</p>` : ''}${habit() ? `<p class="tip"><b>${habit().name}.</b> ${habit().tip}</p>` : ''}${gm(foe.build.gm)}` : ''}</div><div id="launch">${foe.match?.r > 1 ? `<div id="match" class="in">${scoreHtml(foe.match)}</div>` : `<p class="sub format">First to ${foe.type === 'boss' ? 7 : 4} points. Spin 1, Burst 2, Over 2, Xtreme 3.</p>`}${foe.trick ? `<p class="sub trick" style="grid-column:1/-1;text-align:center;color:var(--sun)">${shown_ ? foe.trick : ''}</p>` : ''}${ownRow(b, shown_)}<div class="seg stance" role="group" aria-label="How you let go">${Object.entries(
    STANCES,
  )
    .map(([k, s]) => `<button data-a="stance:${k}" aria-pressed="${k === stance}">${TRACE[k]}<span>${s.name}</span></button>`)
    .join(
      '',
    )}</div>${b.gm.includes('stage') ? `<div class="seg"><button data-a="stage:low" aria-pressed="${stageOf(b) === 'low'}">Low<small>Scoops under them. Heavies launch 20% harder.</small></button><button data-a="stage:high" aria-pressed="${stageOf(b) !== 'low'}">High<small>Keeps its spin. Swings cost 20% less.</small></button></div>` : ''}${b.gm.includes('flip') ? `<div class="seg"><button data-a="flip:upper" aria-pressed="${b.flip !== 'smash'}">Upper<small>Lifts rivals. Heavies launch further.</small></button><button data-a="flip:smash" aria-pressed="${b.flip === 'smash'}">Smash<small>Drives them down. Heavies break guards.</small></button></div>` : ''}${
    run.d.path
      ? `<div class="mylaunch" data-r="${LAUNCHERS[run.d.launcher].rarity}">${icon('launcher', run.d.launcher)}<span><b>${LAUNCHERS[run.d.launcher].name}</b>${PATH[run.d.path][0]}, level ${LAUNCHERS[run.d.launcher].rarity} of 3</span><i>${[1, 2, 3].map((n) => `<u class="${n <= LAUNCHERS[run.d.launcher].rarity ? 'on' : ''}"></u>`).join('')}</i></div>`
      : `<div class="seg launchers">${run.d.launchers
          .map((id) => {
            const l = LAUNCHERS[id];
            return `<button data-r="${l.rarity}" data-a="gear:${id}" aria-pressed="${id === run.d.launcher}">${l.name}<small>${['', 'Common', 'Rare', 'Prize'][l.rarity]} · ${STYLE[l.style]} · ${Math.round(l.hi * 100)}%</small></button>`;
          })
          .join('')}</div>`
  }<button class="go" data-a="rip">Launch</button><div class="row" style="justify-content:space-between"><span class="sub">${foe.type === 'boss' ? 'Boss. ' : foe.type === 'elite' ? 'Tough rival. ' : ''}${PLACES[whereAt(foe)].name}, ${ARENA_PRESETS[foe.arena].name.toLowerCase()}.</span>${foe.match ? '' : '<button class="quiet" data-a="bench">Workshop</button>'}</div></div>${fresh ? `<div id="intro"><b>${esc(foe.rival)}</b><span>${foe.title ? esc(foe.title) : ''}</span>${keeper ? `<q>${SAYS[keeper]}</q>` : ''}<small>${PLACES[whereAt(foe)].name}, ${ARENA_PRESETS[foe.arena].name.toLowerCase()}</small></div>` : ''}`;
  if (ringFor === foe) preview();
  if (fresh) {
    sfx.tone(82, 38, 0.9, 0.4, 'triangle');
    sfx.noise(260, 0.7, 0.7, 0.16, 'lowpass');
  }
}
// each way of letting go, as the mark it leaves
const trace = (d) =>
    `<svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="28" fill="#0006" stroke="#fff6" stroke-width="2.5"/><path d="${d}" fill="none" stroke="var(--k-acc,#ffc21a)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  TRACE = {
    flat: trace('M-12 4C-8-8 10-8 9 2C8 10-5 9-4 1C-3-4 4-3 3 1'),
    bank: trace('M-18 6C-20-20 18-22 18-2C18 18-16 18-13-1C-11-13 10-13 9 0C8 9-5 8-4 1'),
    slide: trace('M-10-8L-23-4A23 23 0 0014 18L-9-19'),
    snipe: trace('M-22 9L23-10M23-10L11-12M23-10L14-1'),
    flash: trace('M-20 12L4-23L10 20L-21-8L22-6L-6 23'),
  };
let aim = null,
  asked = 0,
  waiting = false,
  dirty = false;
const pull = () => ({ stance, angle: aim?.a, power: 1 });
// show where this launch would go. One question at a time: while the answer is on its way, only the latest one waits
function preview() {
  if (mode !== 'prep' || !foe) return;
  const S = STANCES[stance],
    n = $('.how2');
  if (n)
    n.innerHTML = `<b>${S.name}.</b> ${S.note} <span>Drag the ring on the floor to let go from somewhere else${document.body.classList.contains('touch') ? '' : ` (${pads.show ? `${pads.word('LT')} and ${pads.word('RT')}` : 'Q and E'} work too)`}.</span>`;
  if (!aim) return;
  aim.tint(pairOf(run.d.build.colors)[1]);
  aim.place(stage.ar, S.r);
  aim.path(null);
  if (waiting) {
    dirty = true;
    return;
  }
  waiting = true;
  dirty = false;
  worker ||= mkWorker();
  worker.postMessage({ fn: 'path', k: ++asked, cfg: run.alone(foe, pull()) });
}
const traced = (m) => {
  waiting = false;
  if (mode !== 'prep') return;
  if (dirty) {
    dirty = false;
    preview();
    return;
  }
  if (m.path === asked && aim) aim.path(m.P);
};
const swing = (d) => {
  if (mode !== 'prep' || lg || !aim) return;
  aim.a = (aim.a + d + Math.PI * 2) % (Math.PI * 2);
  sfx.tone(700, 760, 0.03, 0.07, 'square');
  preview();
};
{
  let on = false;
  const free = () =>
    mode === 'prep' &&
    !lg &&
    aim &&
    ringFor === foe &&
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
  chose = true;
  document.querySelectorAll('[data-a^=stance]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === 'stance:' + k));
  preview();
};
acts.flip = (k) => {
  run.d.build.flip = k;
  save();
  prep();
};
acts.stage = (k) => {
  run.d.build.stage = k;
  save();
  prep();
};
acts.gear = (id) => {
  run.d.launcher = id;
  save();
  document.querySelectorAll('[data-a^=gear]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === 'gear:' + id));
};
acts.rip = () => {
  if (mode !== 'prep' || lg) return;
  if (document.body.classList.contains('arrive')) seated();
  const box = $('#launch');
  box.classList.add('live');
  document.activeElement?.blur();
  // whoever has not shown their top chooses now. If you took the last round, they have already seen yours
  {
    const m = foe.match;
    if (m.ready !== m.r) {
      Run.send(foe, run.foePick(foe, m.last === 0));
      m.ready = m.r;
      save();
    }
  }
  if (foe.net) return netRip(box);
  if (foe.versus) {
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
        if (mode !== 'prep') return;
        i ? (score2 = v) : (score = v);
        sfx.play('rip');
        if (++n === 2) {
          sfx.tone(120, 30, 0.7, 0.55, 'triangle');
          sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
          setTimeout(battle, 420);
        }
      },
    });
    lg = launchGame(run.d.launcher, B[0], o(0));
    lg2 = launchGame(run.d.launcher, B[1], o(1));
    return;
  }
  lg = launchGame(run.d.launcher, box, {
    sfx,
    key: pads.show ? 'Any face button' : 'Space',
    wide: run.ring?.('steady'),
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
      if (mode !== 'prep') return;
      score = v;
      sfx.play('rip');
      sfx.tone(120, 30, 0.7, 0.55, 'triangle');
      sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
      call(v > 0.9 ? 'Perfect launch' : v > 0.55 ? 'Good launch' : 'Sloppy launch', '', 800);
      setTimeout(battle, 420);
    },
  });
  // the hand that does it, and what it wears
  if (run.d.hand?.length) {
    const e = document.createElement('div');
    e.className = 'ringhand';
    e.innerHTML = ST.handArt(run.d.hand);
    box.append(e);
  }
};

// ---------- the battle ----------
const LANE = ['#f0442c', '#2f8fff'];
let worker = null,
  jid = 0;
const LC = LANE.map((c) => new THREE.Color(c)),
  cam = { az: -1.4, el: 0.7, dist: 62, tx: 0, ty: 0, tz: 1 };
// the physics, if it is this browser that runs it (two screens: only one of them does)
const phys = (m) => {
    if (!bt?.far) worker?.postMessage(m);
  },
  duo = () => !!foe?.versus && !foe.net; // duo: two players on this one screen
// The round has been called and scored. An ability pressed in its last moment may still come back from the worker with another ending: that one no longer counts, on either screen.
function tooLate(m) {
  if (!bt.endT || m.err) return false;
  if ('used' in m) {
    bt.deaf ||= m.cut != null;
    const no = { used: m.used, i: m.i, ok: false, cut: null };
    if (bt.mir) passOn(no);
    if (!m.i) used(m.used, false);
    return true;
  }
  if ('cut' in m) bt.deaf = true;
  return !!bt.deaf;
}
const mkWorker = () => {
  const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  w.onmessage = (e) => {
    const m = e.data;
    if ('path' in m) return traced(m);
    if (!bt || m.id !== bt.id || tooLate(m)) return;
    if (bt.mir && !bt.far) passOn(m);
    if ('used' in m) {
      if (m.cut != null) {
        bt.pl.cut(m.cut);
        bt.slow = Math.max(bt.slow, 0.45);
      }
      if (!m.i) used(m.used, m.ok, m.cut);
      return;
    }
    if ('cut' in m) {
      bt.pl.cut(m.cut);
      if (m.tag && bt.place) bt.place.at = m.cut;
      return;
    }
    if (m.err) {
      console.error(m.err);
      bt.err = m.err;
      return;
    }
    bt.pl.push(m.chunk);
  };
  w.onerror = (e) => {
    console.error('worker', e.message || e);
    if (bt) bt.err = 'worker';
  };
  return w;
};
// The loading screen: both fighters, live, floating in front of a split screen (FightView.duo). The heavy work is done beforehand or in slivers, so they
// keep moving. The arena's first few frames are drawn underneath and painted over, and then it cuts across.
// It stays up until the worker has the whole stretch up to the next clash (or the end), and comes back after every clash for the one after.
const VEIL = { min: 2600, again: 1600, most: 15000, at: 0 }; // shortest time on screen before the first stretch and before later ones, and the longest wait for a stretch that will not end, in ms
// Get the graphics card ready for a first battle while the player is still in the menus: a stand-in arena and two tops, a sliver at a time.
let warming = null;
async function warmUp() {
  const me = (warming = {}),
    stop = () => warming !== me || mode === 'load' || mode === 'battle';
  try {
    stage.setTops([STARTERS[0], STARTERS[3]].map((q) => Run.start(q.id, 7).spec));
    stage.cam.position.set(10, -50, 45);
    stage.cam.lookAt(0, 0, 1);
    stage.cam.updateMatrixWorld();
    await stage.prime();
    if (!stop()) await view.prime();
    if (!stop()) await stage.warm(stop);
  } catch (x) {
    console.error(x);
  }
}
// What you see between pressing launch and the first frame of the fight: your top tearing down the tunnel. It lasts as long as the ring needs, and never less than a second
let shot = null;
function shotStart() {
  told_ = false;
  shot = { t: 0 };
  VEIL.at = performance.now();
  clearTag();
  film(REDUCED ? 'dark' : 'tun', true);
  if (REDUCED) return;
  sfx.noise(300, 0.5, 1.9, 0.5, 'bandpass', 0, 4200);
  sfx.tone(60, 340, 1.9, 0.4, 'sawtooth');
  sfx.play('dash');
}
// the cut to the rival: the first anyone hears of who they sent
let told_ = false;
const sent = () => {
  if (duo() || told_) return;
  told_ = true;
  const [a, b] = pairOf(foe.build.colors);
  clearTag();
  fan('max', {
    word: AVATARS[foe.build.avatar].name,
    sub: `${foe.rival} sends`,
    side: 1,
    a,
    b,
    face: foe.build.avatar,
    ms: 1500,
    y: wide() ? 0.8 : 0.8,
  });
  $('#tag')?.classList.add('reveal');
};
const shotEnd = () => {
  shot = null;
  film('tun', false);
  film('dark', false);
};
function shotFrame(dt) {
  if (!shot || REDUCED || !view.men[0] || !view.tops[0]) return;
  const H = TUNNEL * 0.8;
  shot.t += shot.t < TUNNEL * 0.5 ? dt : (H - shot.t) * (1 - Math.exp(-dt * 0.9));
  if (shot.t > 0.12) sent();
  view.frame(dt, null, { duo: 1, tun: shot.t });
}
async function battle() {
  clearGoo();
  clearSlabs();
  lg = lg2 = null;
  view.still();
  for (const c of ['cine', 'wind', 'go', 'arrive']) film(c, false);
  mode = 'load';
  warming = null;
  ui.innerHTML = '';
  hud.innerHTML = '';
  bt = null;
  seatFov();
  film('drop', false);
  const gear = LAUNCHERS[run.d.launcher],
    look = THEMES[foe.theme].pal,
    cfg = {
      ...run.battle(foe, { ...pull(), power: launchPower(run.d.launcher, score), shaky: (1 - score) * gear.aim }),
      live: true,
      versus: !!foe.versus,
    };
  if (foe.versus)
    cfg.pulls = [score, score2].map((v, i) => ({
      stance: i ? BEST[BITS[foe.build.tip].type] : stance,
      angle: i ? undefined : aim?.a,
      power: launchPower(run.d.launcher, v),
      shaky: 1 - v,
    }));
  if (foe.net) netPulls(cfg);
  view.load(
    cfg.specs.map((s, i) => ({ spec: s, avatar: [run.d.build, foe.build][i].avatar })),
    look,
  );
  view.home(foe.theme, look, emblemTexture(foe.theme));
  shown = 'battle';
  for (const q of [run.d.build, foe.build]) readyFace(q.avatar);
  shotStart();
  await new Promise((q) => setTimeout(q, 30));
  call('Coil release', esc(cfg.specs[0].name), 1100, true);
  tag(
    'Coil release',
    cfg.specs[0].name,
    ...pairOf(cfg.specs[0].colors),
  ); /* unseen: the browser gets the lettering and the graffiti ready */
  if (REDUCED) sent();
  ringFor = null;
  const ar = arena(foe.arena, foe.theme, whereAt(foe)),
    F = [
      foe.versus ? fighter(run.d.build, cfg.specs[0]) : run.me(cfg.specs[0]),
      fighter(foe.build, cfg.specs[1], { pow: foe.pow, hp: foe.hp }),
    ];
  save();
  worker ||= mkWorker();
  bt = {
    id: ++jid,
    cfg,
    ar,
    pl: new Player(cfg, ar),
    F,
    hp: F.map((f) => f.max),
    meter: [score > 0.9 ? gear.spirit : 0, foe.versus && score2 > 0.9 ? gear.spirit : 0],
    n: 0,
    best: 0,
    prev: [],
    scale: 1,
    slow: 0,
    wait: true,
    won: null,
    shattered: false,
    x: 1,
    veil: 3,
    ab: run.d.build.items.map((id) => ({ id, at: 0.5, cd: coolOf(id, run.d.build.tip) })),
    ...(foe.net ? { r: netKey(), mir: new Mirror(), out: [], far: net.host ? null : [], snapAt: 0 } : null),
  };
  liveSet();
  if (foe.net) netBout();
  stage.fadeReset();
  stage.over = null;
  energy.begin([run.d.build.avatar, foe.build.avatar]);
  dome.fit(ar, look, ((foe.match ||= newMatch()).cracks ||= []));
  const me = bt;
  phys({ fn: 'bake', id: me.id, cfg });
  rings();
  stage.setTops(cfg.specs, true);
  if (run.d.worn) stage.age(0, { n: run.d.wins + run.d.losses, w: run.d.worn, m: [] });
  stage.trail.clear();
  for (const k of ['sparks', 'debris', 'dust', 'shards']) stage[k].clear();
  stage.mk = null;
  sound.setup(cfg.specs, ARENA_PRESETS[foe.arena]);
  sound.lid(!!ar.lid);
  Object.assign(cam, { az: -1.4, el: 0.8, dist: stage.W < stage.H ? 112 : 74, tx: 0, ty: 0, tz: 1 });
  await Promise.race([
    stage
      .prime()
      .then(() => stage.warm(() => me !== bt))
      .then(() => view.chill(() => me !== bt))
      .catch((x) => console.error(x)),
    new Promise((q) => setTimeout(q, 15000)),
  ]);
  if (me !== bt) return;
  clearTag();
  mode = 'battle';
  battleHud();
  cheer(0);
  cheer(1);
}
const side = (i, extra = '') =>
  `<div class="card ${i ? 'r' : 'l'}" id="c${i}" style="--c:${LANE[i]}"><b>${esc(bt.cfg.specs[i].name)}</b><div class="bar" data-l="Spin"><s></s><u></u></div><div class="bar sm" data-l="Spirit" style="--c:#9be0c1"><u></u></div><small></small>${extra}</div>`;
// ability buttons: keys 1 and 2, or tap
function abHud() {
  const box = $('#abs');
  if (!box || !bt) return;
  box.innerHTML = bt.ab
    .map((a, k) => {
      const syn = synergy(a.id, run.d.build.tip);
      return `<button data-a="ab:${k}" class="${syn ? 'syn' : ''}">${icon('item', a.id)}<span><kbd>${k + 1}</kbd>${ABILITIES[a.id].name}<small></small></span><i class="cd"></i></button>`;
    })
    .join('');
  if (duo()) {
    let e = $('#abs2');
    if (!e) {
      e = document.createElement('div');
      e.id = 'abs2';
      box.after(e);
    }
    e.innerHTML = (foe.build.items || [])
      .map(
        (id, k) =>
          `<div><span><b>${ABILITIES[id].name}</b><small>${pads.count ? pads.word(['LB', 'RB'][k], 1) : ['7', '9'][k]}</small></span>${icon('item', id)}<i class="cd"></i></div>`,
      )
      .join('');
  }
  abTick();
}
// the cooldown: a shade that drains off the button, in the top's own time, so it stands still while a freeze lasts
function abTick() {
  if (duo() && bt?.pl) {
    const E = $('#abs2')?.children;
    if (E)
      for (let k = 0; k < E.length; k++) {
        const id = foe.build.items[k],
          u = Math.max(0, (bt.at2?.[k] ?? 0.5) - bt.pl.t) / coolOf(id, foe.build.tip);
        E[k].style.setProperty('--cd', Math.min(1, u));
        E[k].classList.toggle('on', u <= 0);
      }
  }
  const B = $('#abs')?.children;
  if (!B || !bt?.pl) return;
  bt.ab.forEach((a, k) => {
    const b = B[k];
    if (!b) return;
    const left = Math.max(0, a.at - bt.pl.t),
      on = left <= 0 && !a.wait;
    b.disabled = !on;
    b.style.setProperty('--cd', a.wait ? 1 : Math.min(1, left / a.cd));
    const t = on ? 'Ready' : left > 0 ? left.toFixed(1) + ' s' : '';
    if (a.say !== t) {
      a.say = t;
      b.querySelector('small').textContent = t;
    } else if (!b.querySelector('small').textContent) b.querySelector('small').textContent = t;
    if (on && a.on === false && bt.pl.t > 1) {
      b.classList.add('ping');
      setTimeout(() => b.classList.remove('ping'), 450);
      sfx.tone(880, 1320, 0.08, 0.12, 'square');
    }
    a.on = on;
  });
}
function used(id, ok, cut) {
  const a = bt.ab.find((q) => q.id === id);
  if (!a) return;
  a.wait = false;
  if (ok) a.at = (cut ?? bt.pl.t) + a.cd;
  else sfx.play('no');
  abTick();
}
acts.ab = (k) => {
  if (bt?.brink && !bt.brink.i) return acts.save();
  const a = bt?.ab[+k];
  if (mode !== 'battle' || bt.veil > 0 || bt.sta || !a || a.wait || bt.pl.t < a.at) return;
  a.wait = true;
  if (bt.far) return (net.link.send({ k: 'use', r: bt.r, id: a.id }), abTick());
  worker.postMessage({ fn: 'use', id: bt.id, ab: a.id, t: bt.pl.t, lead: 0.12 * Math.max(1, bt.scale) + 0.04 });
  abTick();
};
// knocked out with spin to spare: the ring closes on the ability that can still bring you back, and it has to be pressed in the gold. One try.
acts.save = (i = 0) => {
  const Q = bt?.brink;
  if (!Q || Q.i !== +i || Q.tried) return;
  const u = (bt.pl.t - Q.t) / BRINK.len,
    ok = u >= BRINK.band[0] && u <= BRINK.band[1];
  Q.tried = ok ? 2 : 1;
  $('#save')?.classList.add(ok ? 'hit' : 'miss');
  if (ok) {
    if (bt.far) net.link.send({ k: 'save', r: bt.r, id: Q.id, t: bt.pl.t });
    phys({ fn: 'use', id: bt.id, i: Q.i, ab: Q.id, t: bt.pl.t, lead: 0.035 });
    sfx.play('parry');
    sfx.tone(600, 1900, 0.3, 0.3, 'square');
    view.white = Math.max(view.white, 0.5);
  } else {
    sfx.play('no');
    call(u < BRINK.band[0] ? 'Too early' : 'Too late', '', 700, true);
  }
};
function saveHud() {
  const Q = bt.brink,
    el = $('#save');
  if (Q && (bt.pl.t > Q.t + BRINK.len + 0.03 || bt.endT)) bt.brink = null;
  if (!bt.brink || (bt.brink.i && !duo())) {
    el?.remove();
    return;
  }
  let e = el;
  if (!e) {
    e = document.createElement('button');
    e.id = 'save';
    e.dataset.a = 'save:' + Q.i;
    e.innerHTML = `<span>${icon('item', Q.id)}<i></i><em></em></span><b>Save it</b><small>${document.body.classList.contains('touch') ? 'Tap in the gold' : 'Press <kbd>1</kbd> or <kbd>Space</kbd> in the gold'}</small>`;
    hud.append(e);
  }
  const u = (bt.pl.t - Q.t) / BRINK.len,
    p = bt.pl.bodies[Q.i].s,
    [x, y] = scr([p[0], p[1], p[2]]);
  e.style.left = clamp(x, 110, innerWidth - 110) + 'px';
  e.style.top = clamp(y, 150, innerHeight - 150) + 'px';
  e.style.setProperty('--u', 2.5 - 1.7 * u);
  e.classList.toggle('now', u >= BRINK.band[0] && u <= BRINK.band[1]);
}
function battleHud() {
  if (bt.f) return liveHud();
  hud.innerHTML =
    side(0) +
    side(1) +
    `<div id="abs"></div><output id="time" class="sm"></output><button id="ff" data-a="ff">${bt.x > 1 ? 'Normal speed' : 'Double speed'}</button>`;
  abHud();
}
acts.ff = () => {
  if (!bt) return;
  bt.x = bt.x > 1 ? 1 : 2;
  $('#ff').textContent = bt.x > 1 ? 'Normal speed' : 'Double speed';
};
const set = (el, p, v) => {
  if (el) el.style.transform = `scaleX(${clamp(v, 0, 1)})`;
};
function hudBattle() {
  if (bt.f) return hudLive();
  const pl = bt.pl,
    s = pl.stat(pl.t);
  if (!s) return;
  $('#time').textContent = pl.t.toFixed(1);
  for (let i = 0; i < 2; i++) {
    const c = $('#c' + i);
    if (!c) return;
    const m = (bt.max ||= []);
    m[i] = Math.max(m[i] || 1, i in m ? m[i] : Math.abs(s[i].spin), pl.t < 0.3 ? Math.abs(s[i].spin) : 0);
    set(c.querySelector('.bar u'), 0, Math.abs(s[i].spin) / m[i]);
    set(c.querySelector('.bar s'), 0, Math.abs(s[i].spin) / m[i]);
    set(c.querySelector('.bar.sm u'), 0, bt.hp[i] / bt.F[i].max);
    const k = Math.round(s[i].lock * 3);
    c.querySelector('small').textContent =
      `${(Math.round(Math.abs(s[i].spin) * 0.95493) * 10).toLocaleString('en-US')} rpm${k ? `, lock slipped ${k} of 3` : ''}`;
    c.classList.toggle('dead', !s[i].alive);
  }
}
const pan = (b) => {
  const c = stage.cam,
    e = c.matrixWorld.elements,
    dx = b.s[0] * 100 - c.position.x,
    dy = b.s[1] * 100 - c.position.y,
    dz = b.s[2] * 100 - c.position.z,
    d = Math.hypot(dx, dy, dz) + 1,
    x = clamp(((dx * e[0] + dy * e[1] + dz * e[2]) / d) * 2.2, -1, 1),
    g = clamp(52 / d, 0.45, 1.7),
    a = ((x + 1) * Math.PI) / 4;
  return [Math.cos(a) * g, Math.sin(a) * g];
};
const BURN = {
  magnesium: [0.7, 690, 3300, 0.1],
  titanium: [2, 1200, 3050, 0.5],
  steel: [1, 1250, 2350, 0.45],
  ferro: [7, 430, 2950, 0.6],
  carbide: [0.5, 1300, 2050],
  tungsten: [0.45, 1350, 2100],
  uranium: [3, 620, 3100, 0.4],
  osmium: [0.35, 1250, 1950],
  castiron: [1.1, 1150, 2250, 0.6],
  magnet: [1.2, 700, 2800, 0.35],
  glassy: [2.2, 900, 3200, 0.3],
  nitinol: [1.5, 1200, 2950, 0.4],
};
const GIMSAY = {
  slam: () => 'Slam!',
  ab: (e) => ABILITIES[e.id].name + (e.syn ? ' +' : ''),
  dash: () => 'Rail dash',
  barrier: (e) => (e.on ? 'Centrifuge Wall out' : null),
  split: () => 'Breakaway!',
  coil: () => 'Coil release',
  twist: () => 'Sting Twist',
  mail: () => null,
  roller: () => null,
  ratch: () => null,
  stage: () => null,
  jaw: () => null,
  canopy: () => null,
};
// a gimmick going off: its name sprayed up as a graffiti tag, three shock rings, sparks thrown every way in the top's colour, and a beat of slow motion
// It is always called by the name it has in the workshop, with what it just did under it. bump and wake are not parts: the gate throwing a top back in, and a sleeper waking up
const DID = {
    barrier: 'Guards out, hits glance off',
    split: 'Splits in two',
    coil: 'Spring lets go',
    twist: 'Grip tip out',
    mail: 'Takes the sting out',
    jaw: 'Wins spin back',
    canopy: 'Steadies the wobble',
    roller: 'Hit slides off',
    ratch: 'Wound up, kicks back',
    fused: 'Holds together',
    stage: 'Scoops under',
    flip: 'Flips over',
    bump: 'Thrown back in',
    wake: 'Spins up again',
  },
  NAMED = { bump: 'Xtreme gate', wake: 'Sleeper wakes' };
// the big ones: the word on a band from its own side, with the avatar cut into it
const shout = (kind, i, word, sub = '', o = {}) => {
  if (hush || !bt) return;
  const [a, b] = pairOf(bt.cfg.specs[i].colors);
  fan(kind, { word, sub, side: i, a, b, face: bt.F?.[i]?.avatar, ...o });
};
// what the arena has to say for itself: a warning first, then what it did
function showSays(what, at) {
  const q = SHOW[show_.kind];
  if (!bt || bt.sta || bt.endT) return;
  if (what === 'warn' && q.warn) {
    call(q.warn, '', 800, true);
    sfx.tone(520, 780, 0.09, 0.2, 'square');
    sfx.tone(520, 780, 0.09, 0.2, 'square');
  }
  if (what === 'thud') {
    stage.shake = Math.max(stage.shake, 0.5);
    sfx.tone(70, 30, 0.4, 0.6, 'triangle');
    sfx.noise(500, 0.6, 0.25, 0.4, 'lowpass');
  }
  if (what === 'pop') {
    sfx.tone(160, 60, 0.18, 0.4, 'square');
    for (const p of at) stage.sparks.emit([p[0], p[1], 0.01], [0, 0, 0.9], 26, 0.8, 2500, 0.7, 0.2);
  }
}
function showUsed(e) {
  const k = e.g,
    sp = bt.cfg.specs[e.a];
  if (k === 'pop') {
    show_.pop(e.t, e.until);
    stage.shake = Math.max(stage.shake, 0.7);
    ring(e.p, '#ffcf1f', 0);
    sfx.tone(180, 720, 0.14, 0.5, 'square');
    sfx.tone(90, 45, 0.3, 0.6, 'triangle');
  }
  if (k === 'charge') {
    show_.spent(e.t);
    energy.dash(e.a, e.p);
    blast(e.p, sp, true);
    sfx.play('dash');
  }
  if (k === 'portal') {
    energy.puff(e.a, e.from, 14, 18, 0.6, 2);
    energy.puff(e.a, e.p, 18, 22, 0.7, 2);
    energy.A[e.a].pts.length = 0;
    ring(e.from, '#2fa8ff', 0);
    ring(e.p, '#ff8a1e', 60);
    sfx.tone(300, 1500, 0.22, 0.3, 'sine');
    bt.W && (bt.W[e.a] = [e.p[0], e.p[1]]);
  }
  if (k === 'piston') {
    energy.dash(e.a, e.p);
    stage.shake = Math.max(stage.shake, 0.6);
    sfx.tone(90, 420, 0.16, 0.5, 'square');
  }
  if (k === 'press') {
    stage.sparks.emit(e.p, [0, 0, 0.5], 40, 1.4, 2600, 0.6, 0.2);
    stage.shake = Math.max(stage.shake, 0.4);
    return;
  }
  if (SHOW[k].used) tag(SHOW[k].used, '', ...pairOf(sp.colors), k === 'charge', e.a ? 1 : 0);
}
const energy = new Energy(stage),
  dome = new Dome();
energy.calm = REDUCED;
// how hard a meeting was, 0 to 1
const might = (e) => clamp((e.peak - 40) / 620, 0, 1);
const cheer = (i) =>
  $('#c' + i)?.animate(
    [
      { filter: 'brightness(3)', scale: 1.12 },
      { filter: 'none', scale: 1 },
    ],
    500,
  );
function fanfare(e, sp) {
  if (e.k === 'split' && e.a < 2) (bt.apart ||= [0, 0])[e.a] = 1;
  const name = GIMMICKS[e.k]?.name || NAMED[e.k];
  if (!name || (e.k === 'barrier' && !e.on)) return;
  const key = e.a + e.k,
    seen = (bt.seen ||= {}),
    big = ['coil', 'split', 'twist', 'barrier'].includes(e.k);
  if (e.t - (seen[key] ?? -9) < (big ? 1.2 : 4)) return;
  seen[key] = e.t;
  tag(name, DID[e.k] || sp.name, ...pairOf(sp.colors), big, e.a ? 1 : 0);
  blast(e.p, sp, big);
  if (big) bt.slow = Math.max(bt.slow, 0.35);
  sfx.play('get');
  cheer(e.a ? 1 : 0);
}
// a fountain straight up, eight jets fanned round it, then a second volley a moment later
function blast(p, sp, big) {
  const run_ = bt,
    volley = (k) => {
      if (bt !== run_ || mode !== 'battle') return;
      stage.sparks.emit(p, [0, 0, 1.8], (big ? 210 : 110) * k, big ? 2.8 : 2.2, 3100, 0.9, 0.5);
      for (let i = 0; i < 8; i++) {
        const q = (i * Math.PI) / 4 + k * 0.4;
        stage.sparks.emit(p, [Math.cos(q) * 1.8 * k, Math.sin(q) * 1.8 * k, 0.9], (big ? 22 : 10) * k, 0.5, 3000, 0.6, 0.3);
      }
    };
  volley(1);
  setTimeout(volley, 130, 0.7);
  if (big) setTimeout(volley, 290, 0.5);
  ring(p, sp.colors[0], 0);
  ring(p, sp.colors[2], 110);
  ring(p, '#ffffff', 230);
  stage.shake = Math.max(stage.shake, big ? 1 : 0.55);
}
// the shock rings are kept from battle to battle, so their shader is ready before the first one is needed
const RINGS = [];
function rings() {
  while (RINGS.length < 9) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1, 64),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    m.renderOrder = 3;
    m.frustumCulled = false;
    m.visible = false;
    stage.scene.add(m);
    RINGS.push(m);
  }
}
function ring(p, color, delay) {
  rings();
  const m = RINGS.shift(),
    t0 = performance.now() + delay,
    id = (m.userData.id = {});
  RINGS.push(m);
  m.material.color.set(color);
  m.material.opacity = 0;
  m.position.set(p[0] * 100, p[1] * 100, p[2] * 100 + 0.3);
  const step = () => {
    if (m.userData.id !== id) return;
    const k = (performance.now() - t0) / 600;
    if (k >= 1 || mode !== 'battle') {
      m.visible = false;
      return;
    }
    if (k > 0) {
      m.visible = true;
      m.scale.setScalar(2 + 11 * (1 - (1 - k) ** 3));
      m.material.opacity = 1 - k;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// slime stays on the floor for as long as it works, following the dish
let goo = [];
const clearGoo = () => {
  for (const q of goo) {
    stage.scene.remove(q.m);
    q.m.geometry.dispose();
    q.m.material.dispose();
  }
  goo = [];
};
function puddle(e) {
  const R = e.r * 100,
    g = new THREE.RingGeometry(0.02, R, 40, 10),
    P = g.attributes.position,
    o = [0, 0, 0];
  for (let i = 0; i < P.count; i++) {
    const an = Math.atan2(P.getY(i), P.getX(i)),
      w = 1 + ((0.12 * Math.sin(an * 5) + 0.07 * Math.sin(an * 9 + 2)) * Math.hypot(P.getX(i), P.getY(i))) / R,
      x = e.p[0] + (P.getX(i) / 100) * w,
      y = e.p[1] + (P.getY(i) / 100) * w;
    bt.ar.floor(x, y, o);
    P.setXYZ(i, x * 100, y * 100, o[0] * 100 + 0.12);
  }
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ color: e.a ? '#c86bff' : '#8ee53a', transparent: true, opacity: 0.72, depthWrite: false }),
  );
  m.renderOrder = 2;
  stage.scene.add(m);
  goo.push({ m, until: e.t + e.dur });
}
function events(to) {
  goo = goo.filter((q) => {
    if (to <= q.until) return true;
    stage.scene.remove(q.m);
    return false;
  });
  const pl = bt.pl,
    sp = pl.cfg.specs,
    own = (i) => pl.bodies[i]?.owner ?? 0;
  while (pl.evi < pl.ev.length && pl.ev[pl.evi].t <= to) {
    const e = pl.ev[pl.evi++];
    if (e.type === 'hit' && e.b >= 0) {
      if (e.t <= (pl.over?.t ?? 1e9)) bt.best = Math.max(bt.best, e.peak);
      const A = sp[own(e.a)].blade,
        B = sp[own(e.b)].blade,
        v = e.v,
        l = Math.hypot(...v) + 1e-6,
        k = Math.min(1, 9 / l),
        Vv = [v[0] * k * 0.32, v[1] * k * 0.32, v[2] * k * 0.3 + 0.35];
      for (const [m, o] of [
        [A, B],
        [B, A],
      ]) {
        const Q = m.rim === 'bare' && BURN[m.metal];
        if (Q && e.T > Q[1] && e.E > 0.002) {
          stage.sparks.emit(
            e.p,
            Vv,
            Math.min(420, Math.round(Q[0] * (2 + e.E * 170) * clamp((e.T - Q[1]) / 500 + 0.35, 0, 1.4))),
            Math.min(3.2, 0.5 + e.peak / 420),
            Q[2],
            0.6,
            Q[3] || 0,
          );
        }
      }
      if (e.peak > 150) {
        stage.sparks.emit(e.p, Vv, Math.min(120, Math.round(e.peak / 9)), Math.min(3, 0.6 + e.peak / 380), 2600, 0.6, 0.3);
        stage.hit(e, '#ffe2b0');
        const w = sp[own(e.da >= e.db ? e.a : e.b)].blade;
        if (w.rim === 'bare') stage.dust.flecks(e.p, e.v, 5, 0.16, METALS[w.metal].color);
      }
      if (e.peak > 90) stage.shake = Math.min(1, stage.shake + e.peak / 1100);
      if (e.peak > 40 && own(e.a) !== own(e.b)) {
        const i = own(e.a),
          k = might(e),
          P = pl.bodies[e.a].s,
          Q = pl.bodies[e.b].s;
        if (e.t - (bt.wavT ?? -9) > 0.05) {
          bt.wavT = e.t;
          energy.clash(e.p, Math.atan2(Q[1] - P[1], Q[0] - P[0]) + Math.PI, i, own(e.b), k);
          if (k > 0.3) dome.hit(e.p[0], e.p[1], k);
        }
      }
    } else if (e.type === 'panel') {
      stage.fade_(e.n, e.left);
      if (!e.left) {
        stage.shake = 1;
        stage.sparks.emit(e.p, [0, 0, 0.5], 120, 2.4, 2600, 0.7, 0.3);
        sfx.play('crush');
        call('Wall gone', '', 700, true);
      } else sfx.play('block');
    } else if (e.type === 'wall') {
      if (bt.f) wallSlam(e);
      if (e.peak > 45) dome.hit(e.p[0], e.p[1], clamp(e.peak / 500, 0.15, 1));
      if (e.peak > 420) dome.crack(e.p[0], e.p[1], clamp((e.peak - 420) / 900, 0, 0.7));
      if (e.peak > 90) stage.shake = Math.min(1, stage.shake + e.peak / 2600);
    } else if (e.type === 'chip') stage.debris.emit(e.p, e.v, e.h, METALS[sp[own(e.a)].blade.metal].color);
    else if (e.type === 'lid') {
      stage.shake = 1;
      call('The lid comes off', '', 1300, true);
    } else if (e.type === 'shatter') {
      stage.shake = 1;
      stage.shards.shatter(e, sp[e.a], pl.defs[e.a]);
      sound.shatter(sp[e.a].blade.metal, 0);
      if (e.a === 0) bt.shattered = true;
    } else if (e.type === 'gim' && e.k === 'arena') showUsed(e);
    else if (e.type === 'gim' && ['brink', 'saved', 'relock', 'solid', 'own'].includes(e.k)) lateSay(e);
    else if (e.type === 'click' && bt.f) lateSay(e);
    else if (e.type === 'gim') {
      if (e.id === 'ghost') bt.thin = [e.a, e.t + e.dur];
      if (e.k === 'ab' && e.id === 'slime') puddle(e);
      if (e.k === 'slam') {
        if (bt.f && !bt.far && e.a < 2) bt.f.slam(1 - e.a, 8, 34) && (bt.f.p[e.a].meter = Math.min(100, bt.f.p[e.a].meter + 20));
        stage.shake = 1;
        stage.sparks.emit(e.p, [0, 0, 0.5], 110, 2.4, 2800, 0.6, 0.3);
      }
      if (e.k === 'ab' || e.k === 'slam') {
        const q = sp[e.a];
        tag(GIMSAY[e.k](e), q.name, ...pairOf(q.colors), false, e.a ? 1 : 0);
        blast(e.p, q, false);
      } else if (e.k === 'dash') {
        if (!bt.far) bt.brawl?.dashed(e.a);
        if (e.a === 0 && BITS[sp[0].tip]?.rail) call('Rail dash', 'Next freeze is free', 700, true);
      } else fanfare(e, sp[e.a]);
      if (e.k === 'dash') {
        energy.dash(e.a, e.p);
        sfx.play('dash');
        stage.sparks.emit(e.p, [0, 0, 0.4], 70, 1.8, 2400, 0.6, 0.3);
      }
      stage.hit({ p: e.p, E: 0.5, peak: 900 }, e.a ? '#6fb0ff' : '#ffb080');
      if (e.k === 'split' || e.k === 'coil') {
        stage.shake = 1;
        stage.sparks.emit(e.p, [0, 0, 0.5], 120, 2.6, 2900, 0.6, 0.3);
      }
    } else if (e.type === 'out') {
      stage.shake = Math.max(stage.shake, 0.5);
      const n = esc(sp[e.a].name);
      if (!(pl.over && e.t > pl.over.t + 0.01))
        call(
          {
            'Spin out': `${n} stops`,
            Burst: `${n} bursts`,
            Shattered: `${n} shatters`,
            'Fly out': `${n} flies out`,
            'Ring out': `${n} is out`,
          }[e.how] || n,
          '',
          1500,
          true,
        );
    }
  }
}
// the edge of defeat, and the three pins that hold a top together
function lateSay(e) {
  const q = bt.cfg.specs[e.a],
    mine = !e.a;
  if (e.k === 'solid') {
    bt.thin = null;
    return;
  }
  if (e.k === 'own') {
    energy.puff(e.a, e.p, 12, 14, 0.5, 1.5);
    sfx.tone(mine ? 620 : 420, mine ? 1100 : 760, 0.08, 0.16, 'square');
    if (mine) call(INSTINCT[e.id].name, '', 750, true);
    return;
  }
  if (e.k === 'brink') {
    bt.brink = { i: e.a, id: e.id, t: e.t, tried: 0 };
    stage.shake = Math.max(stage.shake, 0.6);
    if (mine) {
      sfx.tone(1200, 200, 0.7, 0.3, 'sine');
      sfx.tone(70, 60, 0.9, 0.5, 'sine');
    } else call('Not gone yet', '', 700, true);
  }
  if (e.k === 'saved') {
    shout('big', e.a, mine ? 'Not today' : 'They come back', ABILITIES[e.id].name);
    energy.dash(e.a, e.p);
    blast(e.p, q, true);
    const a = bt.ab.find((v) => mine && v.id === e.id);
    if (a) {
      a.at = e.t + a.cd * 1.5;
      a.wait = false;
    }
  }
  if (e.k === 'relock') {
    call(mine ? 'Pin back in' : 'They lock a pin', '', 700, true);
    sfx.tone(700, 1400, 0.09, 0.3, 'square');
    energy.puff(e.a, e.p, 10, 12, 0.5, 1.4);
  }
  if (e.type === 'click') {
    sfx.tone(240, 90, 0.12, 0.5, 'square');
    sfx.noise(3000, 1, 0.08, 0.4, 'highpass');
    energy.puff(e.a, bt.pl.bodies[e.a].s, 8, 16, 0.5, 1.6);
    const last = e.n >= 2;
    if (e.n < 3)
      call(
        last ? (mine ? 'Your last pin' : 'Last pin') : mine ? 'You lose a pin' : 'Pin loose',
        last && !mine ? 'Land a heavy to burst them' : '',
        last ? 1300 : 700,
        true,
      );
    $('#c' + e.a + ' .pins')?.animate(
      [
        { filter: 'brightness(4)', scale: 1.3 },
        { filter: 'none', scale: 1 },
      ],
      420,
    );
  }
}
function battleCam(dt) {
  const pl = bt.pl,
    ar = bt.ar,
    S = 100,
    live = pl.bodies.filter((b) => b.active && b.piece !== 1 && b.s[2] > -0.03 && Math.hypot(b.s[0], b.s[1]) < 0.3),
    fit = Math.max(1, 1.05 / (stage.W / stage.H));
  let x = 0,
    y = 0,
    sp = 0;
  for (const b of live) {
    x += (b.s[0] * S) / live.length;
    y += (b.s[1] * S) / live.length;
  }
  for (const b of live) sp = Math.max(sp, Math.hypot(b.s[0] * S - x, b.s[1] * S - y));
  let P = null;
  for (let i = pl.evi; i < pl.ev.length && pl.ev[i].t < pl.t + 0.5; i++) if (pl.ev[i].type === 'hit' && pl.ev[i].peak > 240) P = pl.ev[i].p;
  bt.q = (bt.q || 0) + ((P ? 1 : 0) - (bt.q || 0)) * (1 - Math.exp(-dt * (P ? 7 : 1.6)));
  if (P) bt.P = P;
  const q = bt.q * 0.5,
    H = bt.P || [0, 0];
  const tall = stage.W < stage.H,
    low = !tall && innerHeight < 520,
    m = tall ? 0.94 : 0.88,
    z = low ? 1.22 : 1,
    qq = tall ? q * 0.4 : q;
  const gx = x * m * (1 - qq) + H[0] * S * qq,
    gy = y * m * (1 - qq) + H[1] * S * qq,
    gd = clamp((sp * (tall ? 2.8 : 2.6) + 22) * fit, 29 * fit, 68 * fit) * (1 - (tall ? 0.08 : 0.26) * bt.q) * z,
    a = 1 - Math.exp(-(2.2 + 3 * bt.q) * dt);
  cam.tx += (gx - cam.tx) * a;
  cam.ty += (gy - cam.ty) * a;
  cam.dist += (gd - cam.dist) * a;
  cam.el += (0.52 + sp * 0.008 - cam.el) * a;
  cam.az += dt * 0.07;
  cam.tz = 1;
  camPlace(ar);
}
function camPlace(ar) {
  const e = clamp(cam.el, 0.06, 1.5),
    r = cam.dist,
    dx = Math.cos(cam.az) * Math.cos(e) * r,
    dy = Math.sin(cam.az) * Math.cos(e) * r;
  let lift = 0;
  if (ar.wall) {
    const o = [0, 0, 0, 0];
    ar.rho((cam.tx + dx) / 100, (cam.ty + dy) / 100, o);
    if (o[0] > ar.R) {
      let A = 0,
        B = 1;
      for (let i = 0; i < 12; i++) {
        const m = (A + B) / 2;
        ar.rho((cam.tx + dx * m) / 100, (cam.ty + dy * m) / 100, o);
        o[0] < ar.R ? (A = m) : (B = m);
      }
      lift = 1 + (ar.wall.top * 100 - 0.2) / Math.max(0.25, B);
    }
  }
  stage.shake *= 0.9;
  const j = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : stage.shake * (bt?.f ? 0.36 : 0.16),
    jx = (Math.random() - 0.5) * j,
    jy = (Math.random() - 0.5) * j,
    c = stage.cam;
  c.position.set(cam.tx + dx + jx, cam.ty + dy + jy, Math.max(cam.tz + Math.sin(e) * r, lift));
  c.up.set(0, 0, 1);
  c.lookAt(cam.tx + jx, cam.ty + jy, cam.tz);
  const n = clamp(r * 0.16, 0.25, 4);
  if (Math.abs(n - c.near) > 0.02 * n) {
    c.near = n;
    c.updateProjectionMatrix();
  }
  stage.focus = r;
  stage.aperture = 0.9;
}
const brace = (pl) => {
  for (let i = pl.evi; i < pl.ev.length && pl.ev[i].t < pl.t + 0.07; i++)
    if (pl.ev[i].type === 'hit' && pl.ev[i].b >= 0 && pl.ev[i].peak > 240) return true;
  return false;
};
// The stretch being played is finished before it starts, so nothing here waits for physics. The one exception is just after an ability, when the rest is being
// worked out again: a moment of slow motion gives it a head start, and if a slow computer still falls behind, the picture eases down instead of stopping.
// PACE: how fast the ring runs next to real time when nobody is fighting live (LIVE_PACE, below, is for when they are). Real tops are a blur; this is slow enough to follow, and it eases down further as a big hit comes in. It changes the playback only, never the result.
const PACE = 0.45,
  BRACE = 0.24,
  FOV0 = stage.cam.fov,
  seatFov = () => {
    stage.cam.fov = FOV0;
    stage.cam.updateProjectionMatrix();
  };
function battleTick(dt) {
  // the shot down the tunnel. Any key or a tap cuts it short
  if (bt.tun != null) {
    bt.tun += dt;
    if (bt.tun > 0.12) sent();
    if (bt.tun < TUNNEL) return view.frame(dt, null, { duo: 1, tun: bt.tun });
    bt.tun = null;
    document.body.classList.remove('tun');
    clearTag();
    view.white = 0.85;
    view.fx.clear();
    sfx.noise(5200, 0.6, 0.95, 0.5, 'bandpass', 0, 420);
    sfx.tone(420, 90, 0.9, 0.3, 'sawtooth');
    film('drop', true);
    view.lines(620, bt.cfg.specs[0].colors[0]);
    bt.fly = 'new';
  }
  if (bt.fly?.t != null && !bt.fly.done) {
    bt.fly.t += dt;
    if (bt.fly.done) landed();
  } else if (bt.fly?.t != null) bt.fly.t += dt;
  const air = bt.fly === 'new' || (bt.fly && !bt.fly.done);
  if (air) bt.scale = 0;
  if (bt.rep) return replayTick(dt);
  if (bt.sta) bt.thaw = bt.pl.t;
  const pl = bt.pl;
  if (bt.err) {
    shotEnd();
    call('The simulator tripped', 'Replaying this battle', 1800, true);
    bt = null;
    worker?.terminate();
    worker = null;
    arenaKey = '';
    setTimeout(prep, 1500);
    mode = 'load';
    return;
  }
  if (!pl.ch.length) return;
  const lead = pl.len - pl.t;
  let sim = 0;
  const hid = bt.veil > 0,
    ready = pl.done,
    up = performance.now() - VEIL.at;
  if (bt.wait && (ready || (bt.f ? lead > 0.05 : hid ? up > VEIL.most && lead > 4 : lead > 0.12))) bt.wait = false;
  else if (!bt.wait && lead < 0.02 && !ready) bt.wait = true;
  // behind the loading screen the clock stands still while the first few frames are drawn
  if (hid && (bt.veil > 1 || (!bt.wait && up > (bt.n ? VEIL.again : 950) && netSet()))) {
    bt.veil--;
  }
  if (bt.f && !hid) {
    bt.far ? farFight(dt) : liveFight(dt);
    if (bt.mir && !bt.far) netSnap();
  }
  const want = air
    ? 0
    : bt.far && !hid
      ? farRate(lead)
      : bt.f
        ? liveRate(lead)
        : bt.slow > 0
          ? 0.3
          : pl.over && pl.t > pl.over.t - 0.15 && pl.t < pl.over.t + 0.4
            ? 0.3
            : bt.x === 1 && brace(pl)
              ? BRACE
              : Math.min(PACE * bt.x, ready ? 9 : clamp(lead * 3, 0.15, 2));
  bt.scale += (want - bt.scale) * Math.min(1, dt * (bt.f ? (want < bt.scale ? 60 : 22) : want < bt.scale ? 24 : 5));
  if (!hid) bt.slow -= dt;
  if (hid) pl.sample();
  else if (!bt.wait) {
    const t0 = pl.t;
    pl.t = Math.min(pl.len, pl.t + dt * bt.scale, bt.far && bt.host && !bt.host.k && !bt.loose ? Math.max(t0, bt.host.t) : 1e9);
    sim = pl.t - t0;
    pl.sample();
    if (bt.fly === 'new' && pl.bodies.length > 1)
      bt.fly = new Drop(
        pl.bodies,
        bt.ar,
        [0, 1].map((i) => bt.cfg.pulls[i].stance),
        LIVE_PACE,
        (stage.room || 92) / 100,
      );
    if (air && bt.fly.pose) bt.fly.pose(pl.bodies);
    events(pl.t);
    const p = bt.ar.cfg.pit;
    stage.pit(!!p && pitOpen(p, pl.t));
  }
  if (hid && bt.veil === 1 && bt.under) return shotFrame(dt);
  if (hid && bt.veil === 1) bt.under = 1;
  sound.feed(pl, sim > 0 ? bt.scale : 0, sim > 0, pan);
  if (sim > 0)
    for (const b of pl.bodies) {
      const q = bt.prev[b.id],
        s = b.s;
      if (b.piece == null && b.active && s[2] < 0.06 && q && Math.hypot(s[0] - q[0], s[1] - q[1]) < 0.03) {
        const l = LC[b.owner];
        stage.trail.line(q[0], q[1], s[0], s[1], 0.07, { r: l.r * 0.3, g: l.g * 0.3, b: l.b * 0.3 }, 0.02);
      }
      bt.prev[b.id] = [s[0], s[1]];
    }
  if (bt.f && !hid && pl.bodies.length) feet(dt);
  bt.f && !hid ? liveCam(dt) : battleCam(hid ? 0 : dt);
  stage.fadeStep(dt);
  if (bt.f && !hid) liveDraw(dt);
  stage.shapes(pl);
  stage.marks(pl, pl.cfg.specs);
  stage.ripple(pl);
  stage.slide(pl.table);
  stage.lidPose(pl);
  stage.frame(pl, { shutter: (Math.max(air ? LIVE_PACE : bt.scale, 0.0008) / 60) * 0.55, dt, simDt: sim });
  hudBattle();
  if (hid && bt.veil) shotFrame(dt);
  if (hid && !bt.veil) {
    if (bt.f && !REDUCED && !bt.shot) {
      bt.shot = 1;
      bt.tun = shot?.t || 0;
      shot = null;
      clearTag();
      return view.frame(0, null, { duo: 1, tun: bt.tun });
    }
    shotEnd();
    if (bt.n) {
      bt.scale = 0.1;
      stage.shake = 1;
    } else if (!bt.shot) shout('big', 0, score > 0.93 ? 'Perfect launch' : 'Launch', bt.cfg.specs[0].name);
  }
  // three seconds after it is decided, whatever is still rolling about, we are gone. By the clock on the wall, so a slow machine waits no longer than a fast one
  if (pl.over && pl.t >= pl.over.t - 0.01) {
    bt.cut ??= performance.now();
    const been = performance.now() - bt.cut,
      again = bt.f && ['xtreme', 'over', 'burst'].includes(bt.fin_);
    if (
      again
        ? been > 1900 && (pl.done || been > LEAVE)
        : been > LEAVE || (pl.done && (bt.f ? bt.endT > 2.4 : pl.t >= Math.min(pl.len, pl.over.t + 1.9) - 1e-6))
    )
      again ? replay() : finish();
  }
}
// ---------- the live fight: the fighters ride the tops, and every blow lands on the metal ----------
// Real seconds against the tops' own: a little slower than life, so a blow can be read, quicker for a moment after a big one so the knock flies.
const LIVE_PACE = 0.95,
  LEAVE = 3000;
function liveSet() {
  const m = (foe.match ||= newMatch()),
    F = bt.F.map((f, i) => ({ ...f, meter: Math.min(100, bt.meter[i] + (m.spirit?.[i] || 0)) }));
  F[1].twist = foe.twist;
  F[1].style = habit() ? foe.build.style : null;
  bt.live = m;
  bt.f = new Fight(F[0], F[1], {
    live: 1,
    human: 0,
    both: !!foe.versus,
    slots: [3, foe.type === 'boss' ? 4 : 3],
    lvl: foe.ai,
    ease: (1.3 - 0.15 * Math.min(2, run.d.act)) * (document.body.classList.contains('touch') ? 1.15 : 1),
  });
  bt.W = null;
  bt.stick = null;
  bt.show = 0;
  bt.brain = new Brain(foe.ai, Math.random, F[1].style);
  bt.brawl = new Brawl(
    bt.f,
    bt.cfg.specs.map((s) => s.tip),
    bt.cfg.specs.map((s) => s.rule),
  );
  bt.brawl.steal = [(bt.F[0].avatar === 'tidecoil' ? 1.4 : 1) * (run.has('leech') ? 2 : 1), bt.F[1].avatar === 'tidecoil' ? 1.4 : 1];
  bt.sta = null;
  bt.since = 0;
  bt.fly = 0;
  bt.acc = 0;
  bt.endT = 0;
  bt.froze = 0;
  view.ice = null;
  stage.ice = 0;
  hit = {};
  down.clear();
  view.zoom = null;
}
const gapOf = () => (bt.W ? Math.hypot(bt.W[1][0] - bt.W[0][0], bt.W[1][1] - bt.W[0][1]) * STASIS.size : 10);
const apart = () => {
  const [a, b] = bt.pl.bodies;
  return Math.hypot(b.s[0] - a.s[0], b.s[1] - a.s[1]);
};
// is the camera behind them? Then left and right swap, with some slack so it does not flutter
const flipOf = () => {
  const [a, b] = bt.W || [
      [0, 0],
      [1, 0],
    ],
    e = stage.cam.matrixWorld.elements,
    x = b[0] - a[0],
    y = b[1] - a[1],
    k = (e[0] * x + e[1] * y) / (Math.hypot(x, y) + 1e-6);
  return k < -0.22 ? true : k > 0.22 ? false : !!bt.f.flip;
};
const liveRate = (lead) => {
  const pl = bt.pl;
  if (bt.sta) return 0;
  if (bt.brink)
    return Math.min(
      bt.brink.tried === 2 || (bt.brink.i && !foe.versus) ? 0.5 : document.body.classList.contains('touch') ? 0.22 : 0.26,
      clamp(lead * 20, 0.02, 2),
    );
  let k = LIVE_PACE * bt.x;
  if (pl.over && pl.t > pl.over.t - 0.02) k = bt.endT < 1 ? 0.16 : 0.6;
  else if (bt.snap > 0) k = 0.02;
  else if (bt.slow > 0) k = 0.35;
  return Math.min(k, clamp(lead * 20, 0.02, 2));
};
const up = (i) => {
    const b = bt.pl.bodies[i];
    return (b.active || bt.apart?.[i]) && b.s[2] > -0.02;
  },
  wrap = (a) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
// may time be stopped right now?
const mayFreeze = () =>
  !bt.brink &&
  !bt.thin &&
  bt.began &&
  !bt.sta &&
  !bt.endT &&
  bt.froze &&
  bt.since > STASIS.again &&
  apart() < STASIS.reach &&
  up(0) &&
  up(1);
// ---- stasis: time stops, and the fighters come out of the metal ----
function burstOut(i, out) {
  const B = bt.pl.bodies[i].s,
    c = bt.cfg.specs[i].colors,
    p = [B[0], B[1], B[2] + 0.01];
  stage.sparks.emit(p, [0, 0, 1.1], out ? 130 : 60, out ? 2 : 1.2, 3000, 0.8, 0.4);
  ring(p, c[2], 0);
  if (out) ring(p, c[0], 90);
  energy.column(i, [B[0], B[1], B[2]], out);
}
function freeze(by) {
  music.grab();
  if (bt.mir && !bt.far) {
    bt.out.push({ z: other(by) });
    bt.mir.fresh();
  }
  const f = bt.f,
    w = bt.brawl,
    Z = STASIS.size,
    B = bt.pl.bodies,
    o = [0, 0, 0, 0];
  bt.froze++;
  w.open();
  {
    const s = bt.pl.stat(bt.pl.t);
    f.shells = [];
    w.pins = [0, 1].map((i) => Math.min(2, Math.round((s?.[i].lock || 0) * 3)));
  }
  bt.W = [0, 1].map((i) => [B[i].s[0], B[i].s[1]]);
  f.stand(gapOf(), false);
  for (const q of f.p) {
    q.vel = null;
    q.v = 0;
    q.buf = null;
    q.dv = null;
    if (q.st === 'ko') q.guard = 100;
    f.go(q, 'idle');
  }
  f.P = bt.W.map((p) => [p[0] * Z, p[1] * Z]);
  bt.P0 = null;
  f.slabs = [];
  for (const q of f.p) q.run = 0;
  f.out = (i) =>
    exitFrom(
      bt.ar,
      stage.fades?.map((F) => F.v),
      bt.pl.bodies[i].s,
    );
  w.T = f.P.map((p) => [...p]);
  f.wall = (p) => {
    bt.ar.rho(p[0] / Z, p[1] / Z, o);
    const m = bt.ar.R * 0.82;
    if (o[0] <= m) return false;
    p[0] *= m / o[0];
    p[1] *= m / o[0];
    return true;
  };
  if (by >= 0) {
    const q = f.p[1 - by];
    f.go(q, 'stun');
    q.lock = 30;
    q.v = 0;
  }
  bt.sta = { t: 0, len: STASIS.len + (run.has('bell') ? 60 : 0), by, ko: -1, tk: 0, u: 0 };
  bt.scale = 0;
  bt.acc = 0;
  hit = {};
  bt.brain.wait = 14;
  bt.sta.want = exitFrom(
    bt.ar,
    stage.fades?.map((F) => F.v),
    B[0].s,
  );
  burstOut(0, 1);
  burstOut(1, 1);
  view.white = 0.5;
  view.shake = Math.max(view.shake, 0.6);
  sfx.tone(1900, 240, 0.5, 0.3, 'sine');
  sfx.tone(950, 118, 0.6, 0.25, 'triangle');
  sfx.noise(5200, 1.2, 0.5, 0.22, 'bandpass', 0, 300);
  by < 0
    ? call('Clash', '', 650, true)
    : shout(
        'hit',
        by,
        'Freeze',
        by ? (duo() ? 'Player 2' : foe.net ? foe.rival : foe.rival.split(' ')[0]) : duo() ? 'Player 1' : 'Your move',
      );
  document.body.classList.add('stasis');
  keysHud();
}
function thaw() {
  if (bt.mir && !bt.far) {
    netSnap(true);
    bt.out.push({ z: 'w' });
    bt.mir.fresh();
  }
  const S = bt.sta,
    w = bt.brawl,
    f = bt.f,
    list = [],
    B = bt.pl.bodies;
  let top = 0;
  w.settle();
  if (run.has('quartz') && w.lost[1] > w.lost[0]) w.win(0, 0.05);
  bt.F.forEach((q, i) => {
    if (q.trait === 'heal') w.win(i, 0.02);
  });
  for (let i = 0; i < 2; i++) {
    const v = w.launch(i, S.ko === i),
      a = w.way(i);
    const c = w.bill(i);
    if (v > 0) list.push({ i, abs: 1, v, dir: [Math.cos(a), Math.sin(a)], d: 0, big: S.ko === i ? 3 : v > 1.6 ? 2 : 1 });
    if (Math.abs(c) > 1e-4) list.push({ i, v: 0, d: 0, c, hurt: w.lost[i], own: 1, big: 0 });
    w.jar(i, v);
    if (w.slip[i] || w.broke === i) list.push({ i, v: 0, d: 0, big: 0, pin: w.slip[i], burst: w.broke === i, own: 1 });
    top = Math.max(top, v);
    if (v > 0.6) {
      bt.hitBy ||= {};
      bt.hitBy[i] = bt.pl.t + 0.25;
    }
    if (v > 0.3) {
      const c = bt.cfg.specs[1 - i].colors[2],
        p = [B[i].s[0], B[i].s[1], B[i].s[2]],
        n = Math.round(40 + 60 * v);
      stage.sparks.emit(p, [Math.cos(a) * -v * 0.5, Math.sin(a) * -v * 0.5, 0.7], Math.min(220, n), 1 + v * 0.8, 3000, 0.7, 0.3);
      ring(p, c, 0);
      if (v > 1.4) {
        ring(p, '#ffffff', 60);
        ring(p, '#ffc21a', 130);
      }
    } else burstOut(i, 0);
  }
  if (list.length) phys({ fn: 'shove', id: bt.id, t: bt.pl.t, list });
  w.shut();
  f.shells = [];
  f.slabs = [];
  clearSlabs();
  view.fx.clear();
  for (const q of f.p) if (q.st !== 'ko') f.go(q, 'idle');
  f.P = null;
  bt.sta = null;
  bt.since = 0;
  bt.snap = top > 0.3 ? 0.12 : 0.04;
  document.body.classList.remove('stasis');
  down.clear();
  down2.clear();
  H2.hit = {};
  bt.stick = null;
  hit = {};
  keysHud();
  view.mp = view.fx.map = null;
  if (top > 0.3) {
    view.white = Math.min(0.9, 0.25 + top * 0.2);
    stage.shake = Math.min(1.2, 0.3 + top * 0.3);
    sfx.tone(140 + top * 20, 28, 0.5 + top * 0.1, 0.8, 'triangle');
    sfx.noise(900, 0.5, 0.35 + top * 0.06, 0.6, 'bandpass', 0, 160);
    if (top > 1.4) {
      view.lines(420, '#ffe14a');
      sfx.play('quake');
      const L = list.reduce((a, q) => (q.v > (a?.v || 0) ? q : a), null);
      if (L) shout(top > 2.7 ? 'big' : 'hit', 1 - L.i, top > 2.7 ? 'Full force' : 'Launched');
    }
  }
}
// the rival does not swing on an empty chest, or not often
function breathe(i, I, lvl) {
  const w = bt.brawl;
  const low = w.left(i);
  for (const k of ['h', 'l', 'u'])
    if (I[k] && (!w.can(i, k) || (low < 0.3 && Math.random() < 0.35 * lvl))) {
      I[k] = 0;
      if (Math.random() < 0.5) I.g = 1;
    }
  return I;
}
// where each fighter is in the arena while time is stopped, and what is under its feet: the floor, or the back of a top
function feet(dt) {
  const B = bt.pl.bodies,
    f = bt.f,
    Z = STASIS.size,
    o = [0, 0, 0],
    on = !!bt.sta;
  bt.show = clamp((bt.show || 0) + (on ? dt / 0.22 : -dt / 0.13), 0, 1);
  bt.W ||= [0, 1].map((i) => [B[i].s[0], B[i].s[1]]);
  bt.Hz ||= [0, 0];
  if (!on && !bt.show) return;
  for (let i = 0; i < 2; i++) {
    const w = bt.W[i],
      ride = (view.men[i].lift || 0) / 122;
    if (f.P && bt.far) {
      const k = 1 - Math.exp(-dt * 38),
        c = f.P[i];
      w[0] += (c[0] / Z - w[0]) * k;
      w[1] += (c[1] / Z - w[1]) * k;
    } else if (f.P) {
      const k = clamp(bt.acc * 60, 0, 1),
        a = bt.P0?.[i] || f.P[i],
        c = f.P[i];
      w[0] = (a[0] + (c[0] - a[0]) * k) / Z;
      w[1] = (a[1] + (c[1] - a[1]) * k) / Z;
    } else {
      const k = 1 - Math.exp(-dt * 22);
      w[0] += (B[i].s[0] - w[0]) * k;
      w[1] += (B[i].s[1] - w[1]) * k;
    }
    bt.ar.floor(w[0], w[1], o);
    let h = Math.max(-0.02, o[0]) + 0.002,
      best = 0;
    const g = h;
    for (let j = 0; j < 2; j++) {
      const s = B[j].s,
        r = Math.hypot(w[0] - s[0], w[1] - s[1]),
        t = 1 - clamp((r - 0.019) / 0.008, 0, 1);
      if (t > best) {
        best = t;
        h = g + (s[2] - (view.tops[j]?.userData.def.zc || 0) + ride - g) * t;
      }
    }
    bt.Hz[i] += (h - bt.Hz[i]) * (bt.show < 0.3 ? 1 : 1 - Math.exp(-dt * 18));
  }
}
function liveFight(dt) {
  const f = bt.f,
    pl = bt.pl,
    w = bt.brawl;
  if (!pl.bodies.length) return;
  worker.postMessage({ fn: 'at', id: bt.id, t: pl.t }); // tells the worker how far the picture has got
  if (pl.over && pl.t >= pl.over.t - 0.01) {
    if (!bt.endT) liveEnd();
    bt.endT += dt;
    f.p.forEach((q) => q.f++);
    return;
  }
  if (pl.t < 0.5) {
    f.stand(gapOf(), flipOf());
    return;
  }
  if (!bt.began) {
    bt.began = 1;
    hit = {};
    bt.sawT = pl.t;
  }
  bt.snap = Math.max(0, (bt.snap || 0) - dt);
  const I = input();
  bt.acc = Math.min(0.06, bt.acc + dt);
  const S = bt.sta;
  if (S && S.u < 0.22) {
    S.u += dt;
    bt.acc = 0;
    return;
  }
  if (!S) {
    bt.since += dt;
    f.stand(gapOf(), flipOf());
    while (bt.acc >= 1 / 60) {
      bt.acc -= 1 / 60;
      f.step({ ...NONE }, { ...NONE });
      w.tick(false);
    }
    for (const e of f.ev.splice(0)) if (!['over', 'swing'].includes(e.k)) bothHear(e, f);
    // what a wall or a slam cost while time was running
    if (w.cost_[0] + w.cost_[1] > 0) {
      const list = [0, 1].filter((i) => w.cost_[i] > 0).map((i) => ({ i, v: 0, d: 0, c: w.cost_[i], hurt: w.cost_[i], own: 1, big: 0 }));
      w.cost_ = [0, 0];
      w.force = [
        [0, 0],
        [0, 0],
      ];
      worker.postMessage({ fn: 'shove', id: bt.id, t: pl.t, list });
    }
    let clash = false;
    for (let k = pl.ev.length - 1; k >= 0; k--) {
      const e = pl.ev[k];
      if (e.t > pl.t) continue;
      if (e.t <= bt.sawT) break;
      if (e.type === 'hit' && e.b >= 0 && e.a < 2 && e.b < 2 && e.peak > 40) clash = true;
    }
    bt.sawT = pl.t;
    if (clash && up(0) && up(1) && (bt.since > STASIS.auto || (!bt.froze && pl.t > 0.65))) return freeze(-1);
    if (I.f) {
      if (mayFreeze()) return freeze(0);
      sfx.play('no');
      if (bt.froze && apart() >= STASIS.reach) call('Too far apart', '', 500, true);
    }
    if (foe.versus) {
      const J = input2();
      if (J.f) {
        if (mayFreeze()) return freeze(1);
        if (!foe.net) sfx.play('no');
      }
      return;
    }
    // the rival calls it when your top is lined up with a way out
    if (mayFreeze() && Math.random() < dt * foe.ai * 1.5) {
      const [a, b] = pl.bodies,
        x = exitFrom(
          bt.ar,
          stage.fades?.map((F) => F.v),
          a.s,
        ),
        ok = x != null && Math.abs(wrap(x - Math.atan2(a.s[1] - b.s[1], a.s[0] - b.s[0]))) < 0.8;
      if (ok || Math.random() < 0.12) return freeze(1);
    }
    return;
  }
  {
    const s = bt.stick;
    I.ix = s ? s[0] : (down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0);
    I.iy = s ? s[1] : (down.has('W') ? 1 : 0) - (down.has('X') ? 1 : 0);
  }
  let first = true;
  while (bt.acc >= 1 / 60 && bt.sta) {
    bt.acc -= 1 / 60;
    const A = first ? I : { ...NONE, ix: I.ix, iy: I.iy, g: I.g, hh: I.hh };
    f.flip = false;
    bt.P0 = f.P.map((p) => [...p]);
    if (foe.net && f.q?.i === 1) f.q.lag ??= clamp(Math.round(net.link.rtt / 16.7), 0, 18);
    f.roam(
      { ...A },
      foe.versus ? input2(first) : f.q ? { ...NONE } : w.steer(1, breathe(1, { ...bt.brain.think(f, 1) }, foe.ai), S.want, foe.ai),
    );
    first = false;
    w.tick(true);
    if (!f.q && f.stop <= 0) S.t++;
    for (const e of f.ev.splice(0)) {
      if (e.k === 'strike') S.len = Math.min(S.len, S.t + 14);
      if (e.k === 'ko') {
        S.ko = e.i;
        S.len = Math.min(S.len, S.t + 16);
      }
      if (e.k === 'hit' && e.i === 1) bt.n++;
      bothHear(e, f);
    }
    // the ticking, faster and faster
    const left = (S.len - S.t) / 60;
    if (left > 0 && S.t >= S.tk) {
      S.tk = S.t + Math.max(5, Math.round(6 + left * 9));
      sfx.tone(left < 1 ? 1500 : 1050, 900, 0.05, left < 1 ? 0.2 : 0.11, 'square');
    }
    if (S.t >= S.len && (!f.off || S.ko >= 0)) return thaw();
  }
}
// the weight of a blow: a crack on top, a body under it, a flash, a shove of the picture, and gold running into the metal
function thump(e, f) {
  const b = e.big || 0,
    by = f.p[1 - e.i],
    n = Math.min(8, e.combo || 1),
    grown = by.st === 'h' ? (by.chg || 0) / 34 : 0;
  sfx.noise(3400, 0.5, 0.05 + b * 0.025, 0.5 + b * 0.18, 'highpass');
  sfx.tone(150 - b * 25, 32, 0.16 + b * 0.12, 0.7 + b * 0.12, 'sine');
  sfx.tone(300 * 2 ** (n / 12), 120, 0.07, 0.25, 'square');
  if (b > 1) {
    sfx.tone(62, 24, 0.5 + grown * 0.3, 0.9, 'triangle');
    sfx.noise(700, 0.5, 0.3, 0.5, 'lowpass');
  }
  view.pop = Math.max(view.pop || 0, [0, 0.1, 0.42][b] + grown * 0.25);
  view.shake = Math.max(view.shake, [0.12, 0.4, 1][b] + grown * 0.5);
  view.streak(e.i, [6, 14, 30][b], '#ffc52e');
  if (b > 1) view.ring(e.x, 0.2, 30, '#ffc52e', 0.45, 1, 0.16);
  if (e.i === 1 && navigator.vibrate) navigator.vibrate(b > 1 ? 40 : b ? 22 : 10);
}
// a wall of stone out of the floor, in the colours of whoever called it
let slabs = [];
const clearSlabs = () => {
  for (const q of slabs) {
    stage.scene.remove(q.g);
    q.g.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose?.();
    });
  }
  slabs = [];
};
function slabUp(e) {
  const g = new THREE.Group(),
    Z = STASIS.size,
    x = e.p[0] / Z,
    y = e.p[1] / Z,
    c = bt.cfg.specs[e.i].colors,
    o = [0, 0, 0],
    k = 100 / Z,
    W = e.w * 2 * k;
  bt.ar.floor(x, y, o);
  for (let i = 0; i < 5; i++) {
    const w = W / 5,
      h = [3.2, 4.6, 5.6, 4.9, 3.5][i],
      m = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.94, 0.95, h),
        new THREE.MeshStandardMaterial({ color: i % 2 ? '#8b8594' : '#77717f', roughness: 0.85, flatShading: true }),
      ),
      t = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.96, 1.0, 0.38),
        new THREE.MeshStandardMaterial({ color: c[2], emissive: c[2], emissiveIntensity: 0.9, roughness: 0.4 }),
      );
    m.position.set((i - 2) * w, i % 2 ? 0.12 : -0.12, h / 2);
    t.position.set((i - 2) * w, i % 2 ? 0.12 : -0.12, h * 0.8);
    m.castShadow = true;
    g.add(m, t);
  }
  g.position.set(x * 100, y * 100, o[0] * 100);
  g.rotation.z = Math.atan2(e.n[1], e.n[0]) + Math.PI / 2;
  g.scale.z = 0.02;
  stage.scene.add(g);
  slabs.push({ g, t: 0, life: 185 / 60, z: o[0] * 100 });
  stage.shake = Math.max(stage.shake, 0.7);
  stage.sparks.emit([x, y, o[0] + 0.01], [0, 0, 0.7], 70, 1.6, 2300, 0.6, 0.3);
  sfx.play('quake');
}
const slabStep = (dt) => {
  for (const q of slabs) {
    q.t += dt;
    const up = Math.min(1, q.t / 0.12),
      dn = clamp((q.life - q.t) / 0.25, 0, 1);
    q.g.scale.z = Math.max(0.02, (up < 1 ? up : 1) * dn);
    if (q.t > q.life) q.g.visible = false;
  }
};
function liveSay(e, f) {
  if (e.k === 'slab') return slabUp(e);
  if (e.k === 'grab') {
    const mine = !e.i;
    call(mine ? 'Got them' : 'You are caught', mine ? 'Lean where you want them thrown' : duo() ? '' : 'Grab back to break it', 900, true);
    view.ring(e.x, 8, 8, bt.cfg.specs[e.i].colors[2], 0.3, 0, 0.16);
    sfx.play('grip');
    return;
  }
  if (e.k === 'toss') {
    shout('big', e.i, 'Throw', bt.cfg.specs[e.i].name);
    view.burst(e.x, 9, 26, bt.cfg.specs[e.i].colors[2], 0.8);
    sfx.tone(300, 60, 0.3, 0.5, 'sawtooth');
    sfx.play('dash');
    return;
  }
  if (e.k === 'unhand') {
    call(e.i ? 'They break the grab' : 'You break the grab', '', 700, true);
    view.ring(e.x, 8, 9, '#ffffff', 0.25, 0, 0.16);
    sfx.play('parry');
    return;
  }
  if (e.k === 'hook') {
    const a = f.p[e.i].x,
      b = e.x;
    for (let i = 0; i < 9; i++) view.burst(a + ((b - a) * i) / 8, 6, 3, bt.cfg.specs[e.i].colors[2], 0.25);
    view.ring(b, 6, 9, '#ffffff', 0.25, 0, 0.14);
    sfx.play('grip');
    sfx.tone(520, 180, 0.16, 0.3, 'sawtooth');
    return;
  }
  if (e.k === 'swap') {
    for (const q of f.p) {
      view.ring(q.x, 6, 16, bt.cfg.specs[q.i].colors[2], 0.3, 0, 0.12);
      view.burst(q.x, 6, 18, '#ffffff', 0.6);
    }
    view.white = Math.max(view.white, 0.3);
    sfx.play('dash');
    sfx.tone(1500, 300, 0.18, 0.3, 'sine');
    return;
  }
  if (e.k === 'drawn') {
    call(e.i ? 'The Gyre drags them back' : 'The Gyre pulls you in', e.i ? '' : 'Stop running', 1000, true);
    sfx.tone(70, 130, 0.6, 0.4, 'sine');
    view.ring(e.x, 1, 14, '#8b4dff', 0.5, 1, 0.2);
    return;
  }
  if (e.k === 'pin') {
    if (e.n > 0) {
      sfx.tone(240, 90, 0.12, 0.5, 'square');
      if (e.left === 1) call(e.i ? 'Last pin' : 'Your last pin', e.i ? 'Heavy to burst them' : 'Perfect guard puts one back', 1100, true);
    } else {
      sfx.tone(700, 1400, 0.09, 0.3, 'square');
      call(e.i ? 'They lock a pin' : 'Pin back in', '', 700, true);
    }
    return;
  }
  if (e.k === 'strike') {
    shout('max', e.i, 'Burst Strike', bt.cfg.specs[e.i].name);
    view.white = 1;
    view.pop = 0.6;
    view.shake = Math.max(view.shake, 1.4);
    view.lines(500, '#ffe14a');
    view.ring(e.i ? f.p[0].x : f.p[1].x, 7, 40, '#ffffff', 0.5, 0, 0.08);
    sfx.play('crush');
    sfx.tone(1800, 60, 0.7, 0.5, 'sawtooth');
    return;
  }
  if (e.k === 'bside') {
    call('Guard your last pin', '', 700, true);
    return;
  }
  if (e.k === 'slot') {
    shout(
      'hit',
      1 - e.i,
      'Slot broken',
      e.i ? (e.last ? 'Stunned, one left' : 'They are stunned') : e.last ? 'Stunned, your last one' : 'You are stunned',
    );
    if (bt.sta && !bt.far) bt.sta.len = Math.max(bt.sta.len, bt.sta.t + DAZE + 30);
    /* time enough to use it */ {
      const w = bt.W[e.i],
        a = Math.atan2(w[1], w[0]) + (Math.random() - 0.5) * 0.5;
      const R = bt.ar.R * (0.6 + 0.35 * Math.random());
      dome.crack(Math.cos(a) * R, Math.sin(a) * R, 0.35);
    }
    view.white = 0.5;
    view.pop = 0.5;
    view.shake = Math.max(view.shake, 1.2);
    view.ring(e.x, 7, 34, e.i ? '#ffc52e' : '#ff3b2f', 0.5, 0, 0.08);
    view.burst(e.x, 7, 46, '#ffffff', 1);
    sfx.play('crush');
    sfx.tone(90, 28, 0.5, 0.8, 'triangle');
    cheer(e.i);
    return;
  }
  if (e.k === 'bank') {
    view.ring(e.x, 7, 12 + e.n * 5, '#8fe6ff', 0.3, 0, 0.14);
    sfx.tone(300 + e.n * 140, 420 + e.n * 160, 0.14, 0.25, 'triangle');
    if (e.i === 0 && e.n === 3) call('Fully stored', 'Heavy lets it go', 800, true);
    return;
  }
  // shots: a near miss, one that comes down, one that breaks on a wall
  if (e.k === 'graze') {
    view.shells?.pop(e.p, 3.2, '#ffffff');
    if (!e.i || duo()) {
      const n = f.p[e.i].grazed % 8;
      sfx.tone(1500 + n * 130, 1900 + n * 130, 0.05, 0.1, 'square');
    }
    return;
  }
  if (e.k === 'chip') {
    view.shells?.pop(e.p, 2.2, '#d8c8a8');
    return;
  }
  if (e.k === 'shoot') {
    sfx.play('swing');
    sfx.tone(900, 340, 0.1, 0.16, 'square');
    return;
  }
  if (e.k === 'keen') {
    view.ring(e.x, 7, 18, '#ff4b8a', 0.25, 0, 0.12);
    sfx.tone(1500, 700, 0.08, 0.2, 'sawtooth');
    return;
  }
  if (e.k === 'slip') {
    view.ring(e.x, 7, 20, '#9fe8ff', 0.35, 0, 0.1);
    sfx.play('dash');
    return;
  }
  if (e.k === 'charge') {
    view.ring(e.x, 7, 7 + e.n * 4, ['#ffd23c', '#ff9d1e', '#ff3b2f'][e.n - 1], 0.25, 0, 0.16);
    view.burst(e.x, 7, 8 + e.n * 6, ['#ffd23c', '#ff9d1e', '#ff3b2f'][e.n - 1], 0.5);
    sfx.tone(260 * 1.35 ** e.n, 300 * 1.35 ** e.n, 0.12, 0.22, 'square');
    return;
  }
  if (e.k === 'flurry') {
    call(e.i ? 'They slip it' : 'Perfect dodge', e.i ? '' : 'Free swings', 900, true);
    view.pop = 0.35;
    view.ring(e.x, 7, 30, '#9fe8ff', 0.5, 0, 0.08);
    sfx.play('parry');
    sfx.tone(1400, 200, 0.5, 0.3, 'sine');
    return;
  }
  if (e.k === 'dash') {
    const q = f.p[e.i],
      c = bt.cfg.specs[e.i].colors[2];
    view.ring(q.x, 0.3, 10, c, 0.26, 1, 0.16);
    return sfx.play('dash');
  }
  if (e.k === 'over') return;
  if (e.k === 'whiff') {
    view.burst(e.x, 1.5, e.big ? 16 : 7, '#cfc8dc', 0.5);
    sfx.noise(520, 0.5, e.big ? 0.26 : 0.14, 0.3, 'lowpass', 0, 160);
    return;
  }
  if (e.k === 'dizzy') {
    view.burst(e.x, 15, 5, '#ffe04a', 0.35);
    sfx.tone(1180, 1420, 0.05, 0.05, 'sine');
    return;
  }
  if (e.k === 'edge') {
    view.burst(e.x, 1, 26, '#ffffff', 0.7);
    sfx.play('crush');
    return;
  }
  hush = ['parry', 'crush', 'special', 'ko', 'split', 'qend'].includes(e.k) ? 0 : 1;
  fightEvent(e, f);
  hush = 0;
  if (e.k === 'hit' && bt.sta) thump(e, f);
  if (e.k === 'hit' && bt.sta) {
    bt.sta.hit = [bt.sta.hit?.[0] || 0, bt.sta.hit?.[1] || 0];
    bt.sta.hit[e.i] = 1;
    const F = Math.hypot(...bt.brawl.force[e.i]);
    sfx.tone(320 + Math.min(1, F / 2.4) * 900, 260, 0.12, 0.16, 'triangle');
  }
  if (e.k === 'hit' && e.big) stage.shake = Math.max(stage.shake, e.big > 1 ? 0.8 : 0.35);
  if (e.k === 'ko') {
    shout('big', 1 - e.i, 'Spin broken', bt.cfg.specs[1 - e.i].name);
    bt.slow = 0.35;
  }
  if (e.k === 'up') call(e.i ? 'They are back up' : 'Back up', '', 700, true);
}
// knocked into the wall: how hard depends on the wall, but only straight after a blow
function wallSlam(e) {
  const f = bt.f,
    i = bt.pl.bodies[e.a]?.owner;
  if (i == null || e.a > 1 || e.peak < 60 || !(e.t - (bt.hitBy?.[i] ?? -9) < 0.4)) return;
  bt.hitBy[i] = -9;
  if (!bt.far && !f.slam(i, clamp(e.peak / 22, 3, 9), 30)) return;
  stage.shake = 1;
  stage.sparks.emit(e.p, [0, 0, 0.4], 70, 2, 2700, 0.6, 0.3);
  view.men[i].fl = 1;
  sfx.play('quake');
  call('Wall slam', '', 600, true);
}
function liveEnd() {
  const o = bt.pl.over,
    f = bt.f,
    k = finishOf(o, bt.ar),
    L = 1 - o.winner;
  bt.endT = 0.001;
  bt.fin_ = k;
  f.q = null;
  f.stop = 0;
  bt.sta = null;
  view.ice = null;
  document.body.classList.remove('stasis');
  if (o.winner >= 0) {
    f.go(f.p[L], 'ko');
    f.go(f.p[o.winner], 'idle');
  }
  $('#pad')?.classList.add('off');
  hudQte(null);
  stage.shake = 1;
  if (!k) {
    finishCard('Draw', 0, -1);
    return;
  }
  const [name, pts] = FINISH[k];
  bt.live.s[o.winner] += pts;
  if (k === 'burst' && o.winner === 0) bt.live.bursts = (bt.live.bursts || 0) + 1;
  if (k === 'xtreme') {
    dome.smash(o.p ? Math.atan2(o.p[1], o.p[0]) : -Math.PI / 2);
    sfx.noise(5200, 0.9, 0.7, 0.7, 'highpass');
    sfx.tone(2300, 300, 0.5, 0.3, 'triangle');
    stage.shake = 1;
  }
  finishCard(name, pts, o.winner, k);
  sfx.play(o.winner ? 'no' : 'get');
  sfx.play('ko');
  view.lines(700);
}
// ---------- the replay: anything that ends with a top off the ring or in pieces is shown again, twice, for seven seconds. Out of the recording, so it is exactly what happened ----------
const REPLAY = 7000,
  SHOT = 2900;
function replay() {
  const pl = bt.pl,
    o = pl.over,
    p = o.p || [0, -0.2, 0],
    a = Math.max(0, bt.thaw || 0, o.t - 2.1),
    b = Math.max(a + 0.3, Math.min(pl.len, o.t + 1.05));
  bt.rep = { at: performance.now(), a, b, o, k: bt.fin_, ang: Math.atan2(p[1], p[0]), shot: 0, t: a };
  clearTag();
  clearGoo();
  view.fx.clear();
  $('#finish')?.remove();
  document.body.classList.add('replay');
  const d = document.createElement('div');
  d.id = 'rep';
  d.innerHTML = `<i></i><b>Replay</b><span>${FINISH[bt.fin_][0]}</span><small>${pads.show ? 'Any button' : document.body.classList.contains('touch') ? 'Tap' : 'Any key'} to skip</small><i></i>`;
  hud.append(d);
  sfx.tone(1500, 160, 0.3, 0.25, 'sawtooth');
  sfx.noise(3200, 0.25, 0.3, 0.5, 'highpass');
  repCue(a);
}
const repCue = (t) => {
  const pl = bt.pl;
  pl.seek(t);
  bt.rep.boom = 0;
  dome.whole();
  stage.shake = 0;
  bt.prev = {};
};
const repOver = () => {
  document.body.classList.remove('replay');
  $('#rep')?.remove();
  bt.rep = null;
  finish();
};
for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    (e) => {
      if (bt?.rep && !e.repeat && !setup.shown && performance.now() - bt.rep.at > 350) {
        e.preventDefault();
        e.stopPropagation();
        repOver();
      }
    },
    true,
  );
function replayTick(dt) {
  const R = bt.rep,
    pl = bt.pl,
    o = R.o,
    ar = bt.ar,
    B = pl.bodies,
    ms = performance.now() - R.at;
  if (ms > REPLAY) return repOver();
  if (!R.shot && ms > SHOT) {
    R.shot = 1;
    R.from = Math.max(R.a, o.t - 0.72);
    repCue(R.from);
    const e = $('#rep');
    if (e) {
      e.classList.remove('cut');
      void e.offsetWidth;
      e.classList.add('cut');
    }
  }
  // first the run of play, then the moment itself, slowly
  const u = R.shot ? (ms - SHOT) / (REPLAY - SHOT) : ms / SHOT,
    was = pl.t,
    mid = o.t + 0.1;
  pl.t = Math.min(
    pl.len,
    R.shot
      ? u < 0.58
        ? R.from + (mid - R.from) * (u / 0.58)
        : mid + (R.b - mid) * ((u - 0.58) / 0.42)
      : R.a + (Math.min(R.b, o.t + 0.5) - R.a) * u,
  );
  const sim = Math.max(0, pl.t - was),
    sp = sim / Math.max(dt, 1e-3);
  pl.sample();
  if (B.length < 2) return repOver();
  while (pl.evi < pl.ev.length && pl.ev[pl.evi].t <= pl.t) {
    const e = pl.ev[pl.evi++];
    if (e.type === 'hit' && e.b >= 0 && e.peak > 40) {
      stage.sparks.emit(e.p, [0, 0, 0.4], Math.min(120, Math.round(e.peak / 6)), Math.min(3, 0.6 + e.peak / 380), 2600, 0.6, 0.3);
      if (e.peak > 90) {
        stage.hit(e, '#ffe2b0');
        stage.shake = Math.min(0.6, stage.shake + e.peak / 1400);
      }
    } else if (e.type === 'shatter') {
      stage.shards.shatter(e, pl.cfg.specs[e.a], pl.defs[e.a]);
      sound.shatter(pl.cfg.specs[e.a].blade.metal, 0);
    }
  }
  if (!R.boom && pl.t >= o.t) {
    R.boom = 1;
    stage.shake = 0.7;
    if (R.k === 'xtreme') dome.smash(R.ang);
    sfx.play(R.shot ? 'ko' : 'quake');
  }
  sound.feed(pl, sim > 0 ? sp : 0, sim > 0, pan);
  // the camera: across the ring looking the way it went, then out where it lands looking back in
  const L = B[1 - o.winner] || B[0],
    tall = stage.W / stage.H < 1,
    fit = tall ? 1.5 : 1,
    rr = ar.R * 100,
    far = Math.hypot(L.s[0], L.s[1]) * 100,
    h = Math.min(1, (rr * 1.35) / Math.max(1, far)),
    tx = L.s[0] * 100 * h,
    ty = L.s[1] * 100 * h,
    k = R.set === R.shot ? 1 - Math.exp(-dt * 5) : 1;
  R.set = R.shot;
  const [az, el, di, bias] = R.shot
    ? [R.ang + 0.5 - 0.22 * u, 0.34 + 0.06 * u, rr * (R.k === 'burst' ? 1.35 : 1.75) * fit, 0.85]
    : [R.ang + Math.PI + 0.55 - 0.25 * u, 0.46, rr * 2.7 * fit, 0.45];
  cam.az = az;
  cam.el = el;
  cam.dist = di;
  cam.tx += (tx * bias - cam.tx) * k;
  cam.ty += (ty * bias - cam.ty) * k;
  cam.tz = Math.max(-2, 1.2 + (L.s[2] < 0 ? L.s[2] * 40 : 0));
  view.zoom = null;
  stage.shake = Math.min(1, stage.shake);
  camPlace(ar);
  if (stage.placeU) stage.placeU.t.value += dt;
  energy.step(dt, B, [0.7, 0.7], 0, null);
  dome.step(dt);
  lipPose();
  show_?.step(dt, pl.t, false, () => {});
  stage.over = (src) => {
    dome.draw(stage.r, src, stage.cam, stage.scene);
    return src;
  };
  stage.fadeStep(dt);
  stage.shapes(pl);
  stage.marks(pl, pl.cfg.specs);
  stage.ripple(pl);
  stage.slide(pl.table);
  stage.lidPose(pl);
  stage.frame(pl, { shutter: (Math.max(sp, 0.02) / 60) * 0.55, dt, simDt: sim });
}
function finishCard(name, pts, w, k = '') {
  const d = document.createElement('div');
  d.id = 'finish';
  d.className = `${k} ${w === 0 ? 'mine' : w === 1 ? 'theirs' : ''}`;
  d.innerHTML = `<b>${name}</b><span>${w < 0 ? 'No points. Go again.' : `${pts} point${pts > 1 ? 's' : ''} to ${esc(bt.cfg.specs[w].name)}`}</span>`;
  hud.append(d);
  if (w >= 0) {
    d.classList.add('told');
    shout(k === 'xtreme' ? 'max' : 'big', w, name, d.lastChild.textContent, { ms: 2100 });
  }
  score_();
}
const pips = (n, to) => Array.from({ length: to }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
const scoreHtml = (m) =>
    `<span class="l">${pips(m.s[0], m.to)}</span><b>${m.s[0]}<em>:</em>${m.s[1]}</b><span class="r">${pips(m.s[1], m.to)}</span><small>Round ${m.r}, first to ${m.to}</small>`,
  score_ = () => {
    const e = $('#match');
    if (e) e.innerHTML = scoreHtml(bt.live);
  };
function liveHud() {
  const sg = (i) => {
      const K = KITS[bt.F[i].avatar].sig;
      return `<div class="sg${K.pips ? ' pips' : ''}" style="--n:${K.pips || 1}"><em>${K.name}</em><i><u></u></i></div>`;
    },
    card = (i) =>
      `<div class="card live ${i ? 'r' : 'l'}" id="c${i}" style="--c:${LANE[i]}"><b>${esc(bt.cfg.specs[i].name)}</b><div class="bar spin" data-l="Spin" style="--s:${i && foe.type === 'boss' ? 4 : 3}"><u></u><i class="safe"></i></div><div class="pins" aria-label="Lock pins"><i></i><i></i><i></i></div><div class="bar sm sup" data-l="Special" style="--c:#ffd12e"><u></u></div><small></small>${sg(i)}</div>`;
  hud.innerHTML =
    card(0) +
    card(1) +
    `<div id="match"></div>${duo() ? '<div class="who p1">P1</div><div class="who p2">P2</div>' : ''}<div id="qte" hidden></div><div id="combo" class="a"></div><div id="combo" class="b"></div><div id="abs" class="live"></div><div id="ice" hidden><i></i><b></b></div><div id="you">You</div><div id="keys" class="live"></div>` +
    PAD.replace('id="pad"', `id="pad" class="live${bt.f.p[0].M.sk ? '' : ' noskill'}"`).replace(
      '</div>',
      '<div id="stick"><i></i></div><button data-k="f" class="freeze">Freeze</button></div>',
    );
  keysHud();
  score_();
  abHud();
  document.body.classList.toggle('duo', duo());
  $('#pad')
    .querySelectorAll('button')
    .forEach((b) => {
      if ('lhdu'.includes(b.dataset.k)) b.insertAdjacentHTML('beforeend', `<i class="cost" data-c="${b.dataset.k}"></i>`);
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        press(b.dataset.k);
      };
      b.onpointerup = b.onpointercancel = () => lift(b.dataset.k);
    });
  {
    const k = $('#stick'),
      n = k.firstElementChild,
      mv = (e) => {
        const r = k.getBoundingClientRect(),
          x = (e.clientX - r.left - r.width / 2) / (r.width * 0.38),
          y = -(e.clientY - r.top - r.height / 2) / (r.height * 0.38),
          l = Math.max(1, Math.hypot(x, y));
        bt.stick = [x / l, y / l];
        n.style.transform = `translate(${(x / l) * 34}px,${(-y / l) * 34}px)`;
      },
      off = () => {
        if (bt) bt.stick = null;
        n.style.transform = '';
      };
    k.onpointerdown = (e) => {
      e.preventDefault();
      k.setPointerCapture(e.pointerId);
      mv(e);
    };
    k.onpointermove = (e) => {
      if (k.hasPointerCapture(e.pointerId)) mv(e);
    };
    k.onpointerup = k.onpointercancel = off;
  }
}
// what the bit is up to, in a word or two
function bitSay(i) {
  const w = bt.brawl,
    b = w.bit[i];
  return !b.plan
    ? ''
    : b.wait
      ? w.wait[i]
        ? `${b.plan} ×${w.wait[i]}`
        : b.plan
      : b.rail
        ? w.free[i]
          ? 'Free swings!'
          : w.rail[i] > 0
            ? 'Rail charged'
            : b.plan
        : b.riposte
          ? w.rip[i]
            ? 'Counter ready!'
            : b.plan
          : b.plan;
}
// only what can be pressed right now: the fight while time is stopped, the freeze and the abilities while it runs
function keysHud() {
  const e = $('#keys');
  if (!e || !bt) return;
  const two = duo(),
    d1 = two ? (pads.count > 1 ? 'pad' : 'kb') : '',
    K = (k, t, c, dev = d1, p = 0) =>
      `<span class="${c || ''}"><kbd${dev ? ` data-dev="${dev}"` : ''}${p ? ' data-p="1"' : ''}>${k}</kbd>${t}${'lhdu'.includes(c) && c ? `<i class="cost" data-c="${c}"></i>` : ''}</span>`;
  e.innerHTML = bt.sta
    ? K('W A S D', 'Move') +
      K('Space', 'Dash', 'd') +
      K('J', 'Light', 'l') +
      K('K', 'Heavy', 'h') +
      K('L', 'Guard') +
      K('O', 'Grab') +
      (bt.f.p[0].M.sk ? K('U', 'Skill', 'u') : '') +
      K('I', 'Special')
    : K('F', 'Freeze time', 'f');
  const q2 = (k, t) => K(k, t, '', 'pad', 1);
  if (two && pads.count)
    e.insertAdjacentHTML(
      'beforeend',
      `<div class="for2">${bt.sta ? q2('W A S D', 'Move') + q2('Space', 'Dash') + q2('J', 'Light') + q2('K', 'Heavy') + q2('L', 'Guard') + q2('O', 'Grab') + q2('U', 'Skill') + q2('I', 'Special') : q2('F', 'Freeze time')}</div>`,
    );
  if (two && !pads.count)
    e.insertAdjacentHTML(
      'beforeend',
      `<div class="for2">${bt.sta ? K('Arrows', 'Move') + K('0', 'Dash') + K('1', 'Light') + K('2', 'Heavy') + K('3', 'Guard') + K('3 + 1', 'Grab') + K('.', 'Skill') + K('5', 'Special') : K('Enter', 'Freeze time')}</div>`,
    );
}
function hudLive() {
  const W = bt.brawl;
  if (!bt.endT)
    for (const k of ['l', 'h', 'd', 'u']) {
      const c = W.cost(0, k),
        short = c > 0 && !W.can(0, k);
      for (const e of document.querySelectorAll(`.cost[data-c=${k}]`)) {
        const t = c > 0 ? Math.round(c * 100) + '%' : '';
        if (e.textContent !== t) e.textContent = t;
        e.classList.toggle('short', short);
      }
    }
  {
    const w = bt.sta && bt.f.p[0].dcd > 0;
    for (const e of document.querySelectorAll('#keys .d,#pad [data-k=d]'))
      if (e.w_ !== w) {
        e.w_ = w;
        e.style.opacity = w ? 0.4 : '';
      }
  }
  const ok = mayFreeze();
  for (const e of document.querySelectorAll('#keys .f,#pad .freeze')) e.classList.toggle('ready', ok);
  const pl = bt.pl,
    s = pl.stat(pl.t),
    f = bt.f;
  if (!s || !$('#c0')) return;
  hudQte(bt.endT ? null : f.q);
  const m = (bt.max ||= []);
  f.p.forEach((q, i) => {
    const c = $('#c' + i),
      G = c.querySelector('.sg'),
      N = KITS[q.o.avatar].sig.pips,
      w = N ? Math.floor(q.sig) / N : q.sig / 100,
      sp = Math.abs(s[i].spin);
    m[i] = Math.max(m[i] || 1, pl.t < 0.3 ? sp : 0);
    const have = (bt.brawl.spin[i] = sp / m[i]),
      now = bt.sta ? bt.brawl.left(i) : have;
    set(c.querySelector('.spin u'), 0, Math.min(1, now));
    const S = c.querySelector('.spin'),
      last = now * q.slots <= 1.001;
    S.classList.toggle('low', last);
    S.classList.toggle('shut', !!bt.sta && !!q.shut);
    S.querySelector('.safe').style.width = (bt.sta ? clamp((q.floor || 0) / q.o.max, 0, 1) * 100 : 0) + '%';
    set(c.querySelector('.sup u'), 0, q.meter / 100);
    c.querySelector('.sup').classList.toggle('full', q.meter >= 100);
    G.querySelector('u').style.width = Math.min(1, w) * 100 + '%';
    G.classList.toggle('hot', w >= 0.99 || !!q.high || !!q.lit);
    c.classList.toggle('dead', !s[i].alive);
    const k = bt.sta ? bt.brawl.pins[i] : Math.round(s[i].lock * 3),
      Pn = c.querySelector('.pins');
    if (Pn.k !== k) {
      Pn.k = k;
      Pn.className = 'pins p' + k;
      [...Pn.children].forEach((e, n) => e.classList.toggle('out', n >= 3 - k));
    }
    c.querySelector('small').textContent = (
      bt.sta
        ? [
            q.daze > 0 ? 'Stunned' : now * q.slots <= 1.001 ? 'Last slot' : styleSay(q) || bitSay(i),
            i ? '' : q.meter >= 100 ? 'Special ready' : '',
          ]
        : []
    )
      .filter(Boolean)
      .join(' · ');
  });
}
// what floats over the arena: a marker on your fighter, and the clock while time is stopped
const scr = (p) => {
  const v = new THREE.Vector3(p[0] * 100, p[1] * 100, p[2] * 100).project(stage.cam);
  return [clamp(((v.x + 1) / 2) * innerWidth, 40, innerWidth - 40), clamp(((1 - v.y) / 2) * innerHeight, 60, innerHeight - 60)];
};
// the lips follow the same clock as the physics, so they are right whatever has been rewound. A lip blinks before it moves
const lipPose = () =>
  (stage.lips || []).forEach((q, i) => {
    const up = (q.up = lipAt(i, bt.pl.t, bt.ar.cfg.seq));
    q.B.scale.z = q.low + (1 - q.low) * up;
    q.B.visible = up > 0.02;
    q.m.emissiveIntensity = 0.18;
    if (q.decal) q.decal.opacity = 0.22 + 0.75 * (1 - up);
  });
function lipHud(dt) {
  abTick();
  saveHud();
  if (bt.thin && bt.pl.t > bt.thin[1] + 0.5) bt.thin = null;
  stage.thin = bt.thin ? 1 << bt.thin[0] : 0;
  const pl = bt.pl,
    L = stage.lips || [];
  bt.ar.shut = L.map((_, i) => lipAt(i, pl.t, bt.ar.cfg.seq) > 0.4);
  let hit = null;
  for (const v of pl.ev) if (v.type === 'gim' && v.k === 'bump' && v.t <= pl.t && v.t > (bt.bumpT ?? -9)) hit = v;
  if (hit) {
    bt.bumpT = hit.t;
    if (L[hit.n]) L[hit.n].hit = 1;
    sfx.tone(190, 520, 0.16, 0.5, 'square');
    sfx.tone(95, 60, 0.3, 0.6, 'sine');
    stage.shake = Math.max(stage.shake, 0.5);
  }
  L.forEach((q, i) => {
    const up = lipAt(i, pl.t, bt.ar.cfg.seq),
      soon = Math.abs(lipAt(i, pl.t + 0.55, bt.ar.cfg.seq) - up) > 0.5,
      was = q.up;
    q.up = up;
    q.hit *= Math.exp(-dt * 8);
    q.B.scale.z = q.low + (1 - q.low) * up + Math.sin(q.hit * 9) * q.hit * 0.06;
    q.B.visible = up > 0.02;
    q.m.emissiveIntensity = 0.18 + q.hit * 1.4 + (soon && !bt.sta && (pl.t * 9) % 1 < 0.5 ? 0.9 : 0);
    if (q.decal) q.decal.opacity = 0.22 + 0.75 * (1 - up);
    if (was > 0.5 !== up > 0.5 && pl.t > 1) {
      const open = up <= 0.5;
      sfx.tone(open ? 520 : 260, open ? 180 : 420, 0.16, 0.22, 'square');
      if (open) {
        ring([Math.cos(q.mid) * q.r, Math.sin(q.mid) * q.r, 0.02], i ? '#ff8a12' : '#ff1f2e', 0);
        if (!i) call('Xtreme open', '', 700, true);
      }
    }
  });
}
function overHud() {
  if (duo())
    document.querySelectorAll('#hud .who').forEach((q, i) => {
      const S = bt.sta,
        P = bt.pl.bodies[i],
        w = S ? bt.W[i] : P.s,
        [a, b] = scr([w[0], w[1], S ? bt.Hz[i] + 12.5 / STASIS.size : P.s[2] + 0.035]);
      q.style.transform = `translate(${a}px,${b}px) translate(-50%,-100%)`;
      q.hidden = !!bt.endT || !!bt.brink;
    });
  const y = $('#you'),
    P = bt.pl.bodies[0],
    S = bt.sta,
    e = $('#ice');
  if (!y) return;
  const w = S ? bt.W[0] : P.s,
    [a, b] = scr([w[0], w[1], S ? bt.Hz[0] + 12.5 / STASIS.size : P.s[2] + 0.035]);
  y.style.transform = `translate(${a}px,${b}px) translate(-50%,-100%)`;
  y.hidden = !!bt.endT || !!S || !!bt.brink;
  e.hidden = !S;
  if (S) {
    const k = clamp(1 - S.t / S.len, 0, 1);
    e.querySelector('i').style.transform = `scaleX(${k})`;
    e.classList.toggle('lo', k < 0.3);
    const F = bt.brawl.launch(1, S.ko === 1),
      to =
        F > 0.3
          ? linedUp(
              bt.ar,
              stage.fades?.map((F) => F.v),
              bt.pl.bodies[1].s,
              bt.brawl.way(1),
            )
          : null,
      t = to === 'gate' ? 'Door is shut!' : to === 'xtreme' ? 'Xtreme zone!' : to ? (stage.fades ? 'At a gap!' : 'At a pocket!') : '';
    e.classList.toggle('aimed', !!to);
    if (e.t !== t) {
      e.t = t;
      e.querySelector('b').textContent = t;
    }
  }
}
// one fixed seat, with the whole ring in frame and its wide exit toward you. Only a hard blow shakes it
function liveCam(dt) {
  const ar = bt.ar,
    R = ar.R * 100 * (ar.cfg.shape === 'oval' ? 1.12 : 1),
    asp = stage.W / stage.H,
    tall = asp < 1,
    low = !tall && innerHeight <= 520;
  view.zoom = null;
  view.punch = 0;
  cam.az = -Math.PI / 2;
  cam.el = tall ? 0.92 : 0.6;
  cam.tx = 0;
  cam.ty = tall ? 1 : -0.5;
  cam.tz = tall ? -2 : 4.6;
  cam.dist = Math.max(
    ((2 * R * Math.sin(cam.el) + 9 * Math.cos(cam.el)) / 0.573) * (low ? 1.12 : 1.2),
    (2 * R * (tall ? 1.0 : 1.1)) / (0.573 * asp),
  );
  if (tall && innerHeight < 780 && !document.body.classList.contains('touch'))
    cam.ty += ((38 / innerHeight) * cam.dist * 0.573) / Math.sin(cam.el);
  /* a short upright window: clear of the score */ stage.shake = Math.min(1, Math.max(stage.shake, view.shake));
  view.shake *= Math.exp(-dt * 8);
  camPlace(ar);
  // still on its way in from the tunnel: the seat is where the camera is going, not where it is
  if (bt.fly?.cam) {
    const c = stage.cam,
      f0 = FOV0,
      C = bt.fly.cam(bt.pl.bodies, { p: c.position.toArray(), l: [cam.tx, cam.ty, cam.tz], fov: f0 }, tall);
    if (!C) {
      bt.fly = null;
      c.fov = f0;
      c.updateProjectionMatrix();
    } else {
      c.position.set(...C.p);
      c.fov = C.fov;
      c.near = 0.5 + 3.5 * C.w;
      c.updateProjectionMatrix();
      c.lookAt(...C.l);
      stage.focus = c.position.distanceTo(new THREE.Vector3(...C.l));
    }
  }
}
// the moment it touches down, and the clock starts
function landed() {
  const B = bt.pl.bodies;
  bt.scale = LIVE_PACE;
  film('drop', false);
  stage.shake = 0.8;
  sfx.play('quake');
  sfx.tone(120, 32, 0.6, 0.7, 'triangle');
  for (let i = 0; i < 2; i++) {
    const s = B[i]?.s;
    if (!s) continue;
    const p = [s[0], s[1], s[2]],
      C = bt.cfg.specs[i].colors;
    stage.sparks.emit(p, [s[3] * 0.5, s[4] * 0.5, 0.55], 110, 1.7, 2900, 0.7, 0.35);
    ring(p, C[2], 0);
    ring(p, '#ffffff', 70);
    dome.hit(p[0], p[1], 0.5);
  }
  shout('big', 0, score > 0.93 ? 'Perfect launch' : 'Launch', bt.cfg.specs[0].name);
}
function liveDraw(dt) {
  const f = bt.f,
    pl = bt.pl,
    B = pl.bodies;
  if (B.length < 2) return;
  let gone = 0;
  for (let i = 0; i < 2; i++) if (B[i].s[2] < -0.035 || !isFinite(B[i].s[0])) gone |= 1 << i;
  if (pl.over && pl.t > pl.over.t && pl.over.how !== 'Spin out' && pl.over.how !== 'Time' && pl.over.winner >= 0 && bt.endT > 0.5)
    gone |= 1 << (1 - pl.over.winner);
  {
    if (!bt.sta && !bt.endT) f.stand(gapOf(), flipOf());
    if (bt.endT) f.stand(gapOf());
  }
  const S = bt.sta,
    W = bt.brawl;
  view.live(dt, f, B, bt.ar, {
    on: !!S,
    k: f.q ? { special: 0.3, brace: 0.3, lock: 0.5, chain: 1, burst: 0.08 }[f.q.role] : f.stop > 0 ? 0.08 : 1,
    gone,
    W: bt.W,
    H: bt.Hz,
    show: bt.show,
    ice: S && { ang: [W.way(0), W.way(1)], f: [0, 1].map((i) => W.launch(i, S.ko === i) / 3.4), left: 1 - S.t / S.len },
  });
  slabStep(bt.sta && f.stop <= 0 ? dt : 0);
  view.pop = Math.max(0, (view.pop || 0) - dt * 7.5);
  overHud();
  lipHud(dt);
  if (stage.placeU) stage.placeU.t.value += dt;
  show_?.step(dt, pl.t, !!S, showSays);
  {
    const s = pl.stat(pl.t),
      m = bt.max || [];
    energy.step(
      dt,
      B,
      [0, 1].map((i) => (S ? W.left(i) : s ? Math.abs(s[i].spin) / (m[i] || 1) : 1)),
      gone,
      S ? [W.launch(0, S.ko === 0) / 3.4, W.launch(1, S.ko === 1) / 3.4] : null,
    );
    dome.step(dt);
    const over = stage.over;
    stage.over = (src) => {
      const E = over(src);
      dome.draw(stage.r, E, stage.cam, stage.scene);
      return E;
    };
  }
}
// between rounds the launch panel comes back: change your stance or launcher, not your parts
function roundOver() {
  const m = bt.live,
    pl = bt.pl,
    o = pl.over,
    max = Math.max(...m.s);
  m.spirit = bt.f.p.map((q) => Math.round(q.meter * 0.4));
  m.n = (m.n || 0) + bt.n;
  m.best = Math.max(m.best || 0, bt.best);
  m.time = (m.time || 0) + o.t;
  m.shattered ||= bt.shattered;
  if (max >= m.to) return false;
  m.used[0].push(run.d.me);
  m.used[1].push(foe.on || 0);
  m.last = o.winner;
  m.r++;
  for (const q of foe.team)
    if (o.winner === 0 && !foe.versus && q.build?.gm?.includes('stage') && Math.random() < 0.5)
      q.build.stage = stageOf(q.build) === 'low' ? 'high' : 'low';
  const w = pl.state?.[0];
  if (w && !foe.versus) run.d.worn = w;
  phys({ fn: 'stop' });
  if (foe.net) net.mine = null;
  sound.feed(pl, 0, false);
  bt.fin = true;
  bt = null;
  stage.over = null;
  energy.end();
  arenaKey = '';
  clearTag();
  save();
  hud.innerHTML = '';
  prep();
  return true;
}
// ---------- the clash ----------
const key = { mv: 0, l: 0, h: 0, s: 0, g: 0, d: 0 },
  down = new Set(),
  KB = {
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
let hit = {};
for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    (e) => {
      if (bt?.tun > 0.35 && !foe.net && !e.repeat && !setup.shown) bt.tun = Math.max(bt.tun, TUNNEL * OUT);
    },
    true,
  );
const press = (k) => {
    down.add(k);
    if ('lhsduft'.includes(k)) hit[k] = 1;
    if (k === 'g') hit.gp = 1;
  },
  lift = (k) => down.delete(k);
addEventListener('keydown', (e) => {
  if (setup.shown) return;
  if ((e.code === 'Space' || e.code === 'KeyJ') && mode === 'prep' && !$('.dialog')) {
    e.preventDefault();
    if (!e.repeat) lg ? lg.tap() : acts.rip();
    return;
  }
  if (mode === 'prep' && lg2 && /^(Enter|NumpadEnter|Numpad0|ArrowUp)$/.test(e.code)) {
    e.preventDefault();
    if (!e.repeat) lg2.tap();
    return;
  }
  if (mode === 'battle' && duo() && KB2[e.code]) {
    e.preventDefault();
    if (!e.repeat) press2(KB2[e.code]);
    return;
  }
  if (mode === 'battle' && (e.code === 'Digit1' || e.code === 'Digit2')) {
    if (!e.repeat) acts.ab(e.code === 'Digit1' ? 0 : 1);
    return;
  }
  if (mode === 'battle' && bt?.brink && !bt.brink.i && ['Space', 'KeyF', 'KeyJ', 'KeyK', 'Enter'].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) acts.save();
    return;
  }
  if (mode === 'battle' && bt?.f && KB[e.code] && !e.target.closest?.('button')) {
    e.preventDefault();
    if (!e.repeat) press(KB[e.code]);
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
  },
  down2 = new Set(),
  H2 = { hit: {}, stick: null };
const press2 = (k) => {
    if (bt?.brink?.i === 1) return acts.save(1);
    if (k[0] === 'a') return able2(+k[1]);
    down2.add(k);
    if ('lhsduft'.includes(k)) H2.hit[k] = 1;
    if (k === 'g') H2.hit.gp = 1;
  },
  lift2 = (k) => down2.delete(k);
// guard and light together is a grab, on every kind of control
const grip = (r) => {
  if (r.g && r.l) {
    r.t = 1;
    r.l = 0;
  }
  return r;
};
const input2 = (first = true) => {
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
const able2 = (k) => {
  const id = foe.build.items?.[k];
  if (!id || !bt?.pl || bt.sta || bt.veil > 0 || bt.pl.t < (bt.at2?.[k] ?? 0.5)) return sfx.play('no');
  (bt.at2 ||= [0.5, 0.5])[k] = bt.pl.t + coolOf(id, foe.build.tip);
  worker.postMessage({ fn: 'use', id: bt.id, i: 1, ab: id, t: bt.pl.t, lead: 0.12 * Math.max(1, bt.scale) + 0.04 });
  abTick();
};
const input = () => {
  const r = { ...NONE, ...hit, mv: (down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0), g: down.has('g') ? 1 : 0, hh: down.has('h') ? 1 : 0 };
  hit = {};
  return grip(r);
};
const PAD =
  '<div id="pad"><button data-k="L" style="left:14px;bottom:20px" aria-label="Move left">Left</button><button data-k="R" style="left:98px;bottom:20px" aria-label="Move right">Right</button><button data-k="d" style="left:14px;bottom:104px">Dash</button><button data-k="g" style="left:98px;bottom:104px">Guard</button><button data-k="l" class="big" style="right:102px;bottom:18px">Light</button><button data-k="h" class="big" style="right:10px;bottom:56px">Heavy</button><button data-k="s" class="sp" style="right:104px;bottom:116px">Special</button><button data-k="u" style="right:14px;bottom:154px">Skill</button><button data-k="t" style="right:190px;bottom:182px">Grab</button></div>';
// ---- quick time events: the prompt on screen. The rules are in qte.js ----
const KEYS0 = document.body.classList.contains('touch')
  ? { l: 'Light', h: 'Heavy', g: 'Guard', d: 'Dash' }
  : { l: 'J', h: 'K', g: 'L', d: 'Space' };
function hudQte(Q) {
  if (Q?.i && foe.net) {
    if (bt.theirQ !== Q) {
      bt.theirQ = Q;
      call('They line up a Burst Strike', '', 800, true);
    }
    Q = null;
  }
  const el = $('#qte');
  if (!el) return;
  if (!Q) {
    if (!el.hidden) {
      el.hidden = true;
      el.Q = null;
      document.querySelectorAll('#pad .ask').forEach((b) => b.classList.remove('ask'));
    }
    return;
  }
  if (el.Q !== Q) {
    el.Q = Q;
    el.hidden = false;
    const KEYS =
        duo() && Q.i
          ? pads.count
            ? Object.fromEntries(['l', 'h', 'g', 'd'].map((k, n) => [k, pads.word('XYBA'[n], 1)]))
            : { l: '1', h: '2', g: '3', d: '0' }
          : pads.show
            ? Object.fromEntries(['l', 'h', 'g', 'd'].map((k, n) => [k, pads.word('XYBA'[n], 0)]))
            : KEYS0,
      asPad = duo() && Q.i ? pads.count : pads.show,
      key = (k) =>
        `<kbd data-dev="${asPad ? 'pad' : 'kb'}" data-pad="${{ l: 'X', h: 'Y', g: 'B', d: 'A' }[k]}"${duo() && Q.i ? ' data-p="1"' : ''}>${KEYS[k]}</kbd>`,
      how = {
        mash: `Mash ${KEYS[Q.key]}`,
        alt: `${KEYS.l} and ${KEYS.h}, in turn`,
        seq: 'Press them in order',
        hold: `Hold ${KEYS.h}, let go in the gold`,
        time: `${KEYS[Q.key]} as the ring closes`,
      }[Q.kind];
    el.className = Q.kind + ' ' + Q.role + (duo() ? (Q.i ? ' p2' : ' p1') : '');
    el.innerHTML = `<b>${duo() ? `Player ${Q.i + 1}, ` : ''}${esc(Q.say)}</b><div class="q">${Q.kind === 'seq' ? Q.keys.map(key).join('') : Q.kind === 'alt' ? key('l') + key('h') : `<span>${key(Q.key)}${Q.kind === 'time' ? '<i></i>' : ''}</span>`}</div>${Q.kind === 'time' ? (Q.beats.length > 1 ? `<div class="dots">${Q.beats.map(() => '<s></s>').join('')}</div>` : '') : `<div class="fill">${Q.kind === 'hold' ? `<em style="left:${Q.band[0] * 100}%;width:${(Q.band[1] - Q.band[0]) * 100}%"></em>` : ''}<u></u></div>`}<small>${how}</small>`;
  }
  const u = el.querySelector('.fill u'),
    left = 1 - Q.f / Q.len;
  let next = Q.key;
  if (Q.kind === 'time') {
    const b = Q.beats[Q.at],
      r = el.querySelector('i'),
      d = b == null ? 0 : (b - Q.f) / 26;
    r.style.transform = `scale(${Math.max(0.8, 1 + d * 0.95)})`;
    r.style.opacity = b == null || d > 1.15 ? 0 : 1;
    r.classList.toggle('now', Math.abs(b - Q.f) <= Q.win);
    el.querySelectorAll('.dots s').forEach(
      (s, i) => (s.className = i < Q.at ? (Q.marks[i] === 1 ? 'hit' : Q.marks[i] ? 'ok' : 'miss') : ''),
    );
  }
  if (Q.kind === 'seq') {
    next = Q.keys[Q.at];
    el.querySelectorAll('kbd').forEach((k, i) => (k.className = i < Q.at ? (Q.marks[i] ? 'hit' : 'miss') : i === Q.at ? 'on' : ''));
    u.style.width = left * 100 + '%';
  }
  if (Q.kind === 'mash') u.style.width = (Q.at / Q.need) * 100 + '%';
  if (Q.kind === 'hold') u.style.width = Math.min(1, Q.fill) * 100 + '%';
  if (Q.kind === 'alt') {
    next = Q.last === 'l' ? 'h' : 'l';
    u.style.width = (Q.at / Q.need) * 100 + '%';
    el.querySelectorAll('kbd').forEach((k, i) => (k.className = ['l', 'h'][i] === next ? 'on' : ''));
  }
  document.querySelectorAll('#pad [data-k]').forEach((b) => b.classList.toggle('ask', b.dataset.k === next));
}
function qteSaid(e) {
  const s = e.score,
    w = { burst: s > 0.9 ? '' : 'Mistimed' }[e.role];
  if (w) call(w, '', 600, true);
  sfx.play(s > 0.55 ? 'parry' : 'no');
}
const SIGSAY = {
    stoke: 'Horns alight',
    blaze: '',
    release: 'Force returned',
    recall: 'Feathers torn loose',
    ambush: 'Ambush',
    vent: 'Vented',
    overheat: 'Overheated',
    bloom: 'Full bloom',
    drag: 'Come here',
    mad: 'Grudge',
    graves: 'Open graves',
    whistle: 'Express coming',
  },
  SIGSFX = {
    stoke: 'fire',
    blaze: 'fire',
    vent: 'fire',
    overheat: 'fire',
    graves: 'fire',
    recall: 'gust',
    release: 'quake',
    store: 'block',
    drag: 'grip',
    whistle: 'whistle',
    bloom: 'gust',
    drink: 'splash',
    soak: 'splash',
    ambush: 'swing',
    petal: 'ui',
    mad: 'crush',
  };
function fightEvent(e, f) {
  if (e.k === 'stale') {
    if (e.i === 0) call('Shrugged off', 'Mix it up', 800, true);
    sfx.play('block');
    return;
  }
  if (e.k === 'tell') {
    view.burst(e.x, 9, 30, '#ffd23f', 0.55);
    view.ring(e.x, 7, 9, '#ffd23f', 0.3);
    sfx.play('tick');
    return;
  }
  view.event(e, f);
  if (e.k === 'beat') sfx.play(e.n === 'miss' ? 'no' : e.n === 'tap' ? 'tick' : 'ui');
  if (e.k === 'qend') qteSaid(e);
  if (e.k === 'sig') {
    if (SIGSAY[e.sig]) call(SIGSAY[e.sig], '', 600, true);
    if (SIGSFX[e.sig]) sfx.play(SIGSFX[e.sig]);
  }
  if (e.k === 'erupt') sfx.play(e.el === 'fire' ? 'fire' : 'zap');
  if (e.k === 'zap') sfx.play('zap');
  if (e.k === 'lock') {
    sfx.play('clash');
    call('Blade lock', '', 700, true);
  }
  if (e.k === 'special') {
    const x = { fire: 'fire', ember: 'fire', jade: 'fire', water: 'splash', tide: 'splash', wind: 'gust', petal: 'gust', storm: 'zap' }[
      KITS[f.p[e.i].spk].el
    ];
    if (x) sfx.play(x);
  }
  const S = {
    skill: 'special',
    mend: 'get',
    hit: 'hit',
    swing: 'swing',
    block: 'block',
    wall: 'block',
    parry: 'parry',
    burst: 'parry',
    crush: 'crush',
    special: 'special',
    quake: 'quake',
    grip: 'grip',
    ko: 'ko',
    dash: 'dash',
    split: 'parry',
  }[e.k];
  if (S) sfx.play(S, e.big || (e.m === 'h' ? 1 : 0));
  const w = (i) => (i ? 'b' : 'a');
  if (e.k === 'hit' && e.combo > 1) {
    const c = $('#combo.' + w(1 - e.i));
    if (c) {
      c.textContent = `${e.combo} hits`;
      c.classList.add('on');
      clearTimeout(c.t);
      c.t = setTimeout(() => c.classList.remove('on'), 800);
    }
  }
  if (e.k === 'parry') call('Parry', '', 500, true);
  if (e.k === 'burst') call('Burst', '', 600, true);
  if (e.k === 'crush') call('Guard broken', '', 700, true);
  if (e.k === 'special' && f.p[e.i].spk === 'vorhelm') sfx.play('breath');
  if (e.k === 'special') shout('big', e.i, AVATARS[f.p[e.i].spk].special);
  if (e.k === 'skill') call(MOVE_LIST[e.id].name, '', 550, true);
  if (e.k === 'split') call('Not done yet', '', 800, true);
  if (e.k === 'hit' && e.ctr && e.big) call('Counter', '', 500, true);
  if (e.k === 'hit' && e.pun) {
    call(e.i ? 'Punish' : 'Caught open', '', 650, true);
    view.ring(e.x, 7, 22, e.i ? '#ffe04a' : '#ff3b2f', 0.3, 0, 0.1);
  }
}
function finish() {
  clearGoo();
  if (bt.fin) return;
  const M = bt.live;
  if (M && roundOver()) return;
  if (M && foe.versus) return versusEnd(M);
  if (M) {
    delete foe.match;
    stage.over = null;
  }
  bt.fin = true;
  clearTag();
  const pl = bt.pl,
    win = M ? M.s[0] >= M.to : pl.over.winner === 0,
    worn = pl.state?.[0] || null;
  worker.postMessage({ fn: 'stop' });
  sound.feed(pl, 0, false);
  const res = run.settle(foe, win, worn, {
    theirs: M?.s[1],
    bursts: M?.bursts,
    clashes: M ? M.n : bt.n,
    best: M ? M.best : bt.best,
    time: M ? M.time : pl.over.t,
    shattered: bt.shattered,
  });
  sfx.play(win ? 'win' : 'lose');
  const how =
    {
      'Spin out': 'outspun',
      Burst: 'burst',
      Shattered: 'shattered',
      'Ring out': 'knocked out of the ring',
      'Fly out': 'sent flying',
      Time: 'beaten on spin',
    }[pl.over.how] || 'beaten';
  if (M) run.d.score = `${M.s[0]} to ${M.s[1]}`;
  mode = 'menu';
  hud.innerHTML = '';
  arenaKey = '';
  energy.end();
  dome.on = false;
  beside();
  if (foe.spar) {
    pend('dojo');
    ST.dojo(win ? 'beaten' : 'won');
    return;
  }
  run.d.last = {
    scrap: res.scrap,
    how,
    notes: res.notes,
    bet: res.bet,
    lifted: res.lifted,
    boss: foe.type === 'boss',
    tough: ['elite', 'mini', 'legend', 'boss'].includes(foe.type) || !!foe.bet,
  };
  if (win) {
    const [a, b] = pairOf(run.d.build.colors);
    fan('max', {
      word: foe.type === 'boss' ? 'Boss down' : 'You win',
      sub: run.d.score || '',
      side: 0,
      a,
      b,
      face: run.d.build.avatar,
      ms: 1700,
      y: wide() ? 0.78 : 0.26,
    });
    run.d.offer = run.offers(foe);
    {
      const q = run.loot(foe);
      if (q) run.d.last.ring = q.id;
    }
    pend('reward');
    reward();
    return;
  }
  if (res.dead) {
    over(false);
    return;
  }
  if (foe.type === 'boss') {
    pend('prep');
  } else pend(null);
  const p = $('#ui');
  p.innerHTML =
    bar() +
    `<div class="panel short"><h2>You were ${how}</h2><p class="lead">${run.d.score ? `You lose the match ${run.d.score}. ` : ''}${res.spared ? 'The Widow’s ring goes cold, and it costs you no life. It will not do that again in this act.' : run.d.lives === 1 ? 'One life left. The collectors have your name.' : `${run.d.lives} lives left. A man in a grey coat writes something down.`} ${foe.type === 'boss' ? `${esc(foe.rival)} is waiting for another go.` : 'No reward, but the way ahead is open.'}</p>${paid(run.d.last)}${voice(run.d.build.avatar, TALK[run.d.build.avatar]?.[run.d.lives === 1 ? 'last' : 'lose'])}${run.wearPct() > 12 ? '<p class="sub">Your top is getting battered. Brandt’s bench can fix that.</p>' : ''}<div class="row end">${foe.type === 'boss' ? '<button class="go" data-a="again">Go again</button>' : '<button class="go" data-a="map">Back to the map</button>'}<button data-a="bench">Workshop</button></div></div>`;
}
acts.again = () => prep();
// what your rings, a bet and a curse had to do with it
const paid = (L) => {
  const N = [
    ...(L.bet ? [L.bet.ok ? `<b>Juno pays up:</b> ${L.bet.pay} scrap.` : '<b>Juno keeps your 20.</b>'] : []),
    ...(L.notes || []).map(([id, n]) => `<b>${BANDS[id].name}:</b> ${n} scrap.`),
    ...(L.lifted ? [`<b>${CURSES[L.lifted].name}</b> has lifted.`] : []),
  ];
  return N.length ? `<p class="sub">${N.join(' ')}</p>` : '';
};
function reward() {
  mode = 'menu';
  beside();
  const d = run.d,
    L = d.last,
    two = L.tough && run.ring('signet'),
    rg = L.ring && BANDS[L.ring];
  ui.innerHTML =
    bar() +
    `<div class="panel"><h2>${L.boss ? 'Boss down' : 'You win'}</h2>${L.took ? '<p class="lead">The signet opens doors. Take one more.</p>' : `<p class="lead">${esc((foe || d.foe).rival)} was ${L.how}${d.score ? `. You take the match ${d.score}` : ''}. Its spinnergy goes to your top, not to the Patron. You pick up ${L.scrap} scrap and ${two ? 'two' : 'one'} of these.</p>`}${paid(L)}${rg ? `<div class="made2">${icon('ring', L.ring)}<p><b>${rg.name}, from their hand.</b>${rg.note}${d.hand.includes(L.ring) ? '' : ' Your hand is full, so it waits in your pocket. Swap rings in the workshop.'}</p></div>` : ''}${L.took ? '' : voice(d.build.avatar, TALK[d.build.avatar]?.win)}<div class="cards">${d.offer.map((q, i) => card(q, `data-a="claim:${i}"`)).join('')}</div><div class="row end">${run.ring('again') && !d.again ? '<button data-a="again2">See others</button>' : ''}<button class="quiet" data-a="claim:x">${L.took ? 'That will do' : 'Take 12 scrap instead'}</button></div></div>`;
}
acts.again2 = () => {
  if (!run.ring('again') || run.d.again || run.d.pend?.k !== 'reward') return;
  run.again(foe || run.d.foe);
  sfx.tone(300, 900, 0.2, 0.3, 'triangle');
  save();
  reward();
};
acts.claim = (i) => {
  let to = null;
  const got = run.d.offer[+i]?.k;
  if (run.d.pend?.k !== 'reward') return;
  const L = run.d.last;
  if (i === 'x') {
    if (!L.took) run.d.scrap += 12;
  } else {
    const q = run.d.offer[+i];
    if (!q) return;
    to = run.take(q);
    sfx.play('get');
    if (L.tough && run.ring('signet') && !L.took && run.d.offer.length > 1) {
      L.took = 1;
      run.d.offer.splice(+i, 1);
      save();
      reward();
      return;
    }
  }
  if (run.d.last.boss) {
    pend('act');
    return actEnd();
  }
  pend(null);
  if (to === 'move') {
    look = -1;
    part = 'fight';
    back = map;
    bench();
  } else if (to === 'avatar') {
    look = -1;
    part = 'build';
    bslot = 'avatar';
    back = map;
    bench();
  } else if (to === 'bag') {
    look = run.d.bag.length - 1;
    slot = 0;
    back = map;
    bench();
  } else map();
};
function actEnd() {
  if (run.d.act >= 2) return over(true);
  mode = 'menu';
  beside();
  const n = ACTS[run.d.act + 1];
  ui.innerHTML =
    bar() +
    `<div class="panel short"><h2>On to ${n.name}</h2><p class="lead">You are through to the next round. Your top has room for one more gimmick now, and you find a spare life on the way out.</p><p class="sub">${['', 'Toothed rails that sling geared tips, and rivals who have found some moving parts of their own.', 'Craters, turning floors, prize metals. Nobody here is new to this.'][run.d.act + 1]}</p><div class="row end"><button class="go" data-a="next">Go</button></div></div>`;
}
acts.next = () => {
  run.nextAct();
  arenaKey = '';
  shown = '';
  save();
  const k = run.d.act;
  heard('act' + k) ? map() : story(ACT_STORY[k], map);
};
let ended = 0;
function over(win) {
  if (win && !ended) {
    ended = 1;
    return story(ENDING(esc(run.boss.rival)), () => over(true));
  }
  ended = 0;
  mode = 'menu';
  beside();
  const d = run.d;
  store.set('run', null);
  const b = store.get('best') || { wins: 0, runs: 0 };
  b.runs++;
  if (win) b.wins++;
  store.set('best', b);
  sfx.play(win ? 'win' : 'lose');
  ui.innerHTML = `${win ? '' : spot('patron') + npc('patron', d.wins + d.act)}<div class="panel${win ? '' : ' met'}"><h2>${win ? 'The Crown is yours' : 'Out of tops'}</h2><p class="lead">${win ? `${esc(run.boss.rival)}${/s$/.test(run.boss.rival) ? '’' : '’s'} top rattles to a stop. Yours is still going, louder than ever.` : `You made it to ${ACTS[Math.min(2, d.act)].name}, act ${Math.min(3, d.act + 1)}.`}</p><div class="nums"><div><b>${d.wins}</b>battles won</div><div><b>${d.clashes}</b>blows landed</div><div><b>${d.best.toFixed(0)}</b>newtons, hardest hit</div></div>${bars(run.spec, d.build)}<div class="tags">${[['blade', d.build.blade], ['metal', d.build.metal], ['core', d.build.core], ['tip', d.build.tip], ...d.build.gm.map((g) => ['gimmick', g]), ...d.build.techs.map((g) => ['tech', g]), ...d.build.charms.map((g) => ['charm', g])].map(([k, id]) => `<span><b>${info({ k, id }).name}</b></span>`).join('')}</div><div class="row end"><button class="go" data-a="fresh">New run</button><button data-a="title">Title</button></div></div>`;
}

// ---------- two on one screen ----------
// Each side calls three, turn about. Any mix will do: two pads, one pad and the keyboard, or both of you on one keyboard
let vs = null;
acts.versus = () => {
  vs = { L: [[], []], won: vs?.won || [0, 0], map: vs?.map || mapSaved() };
  versusPick();
};
// ---- which map: a place to stand the ring in, and which ring. Either can be left to chance ----
const mapOk = (m) => ({ place: PLACES[m?.place] ? m.place : '', ring: ringsFor().includes(m?.ring) ? m.ring : '' }),
  mapSaved = () => mapOk(store.get('map')),
  anyOf = (L) => L[Math.floor(Math.random() * L.length)],
  mapNow = () => (net?.stage === 'pick' ? net.map : vs?.map);
// two wishes for one ring: the same is easy, a lone one counts, and two different ones are drawn
const drawn = (a, b, L) => (a && b ? anyOf([a, b]) : a || b || anyOf(L)),
  mapDraw = (a, b = {}) => ({ place: drawn(a.place, b.place, Object.keys(PLACES)), arena: drawn(a.ring, b.ring, ringsFor()) });
const mapName = (m) => `${m.place ? PLACES[m.place].name : 'Any place'}, ${m.ring ? ARENA_PRESETS[m.ring].name : 'any ring'}`,
  mapPic = (k) => `<img alt="" loading="lazy" src="${new URL(`./arenas/${k}.webp`, import.meta.url).href}">`;
const mapRow = (m, off = false, note = '') =>
  `<button class="mapbtn" data-a="maps" ${off ? 'disabled' : ''}>${m.place ? mapPic(m.place) : '<i>?</i>'}<span><small>Map</small><b>${esc(mapName(m))}</b>${note ? `<small>${esc(note)}</small>` : ''}</span></button>`;
acts.maps = () => {
  if (!mapNow() || $('#maps')) return;
  const d = document.createElement('div');
  d.className = 'dialog';
  d.id = 'maps';
  ui.append(d);
  mapShow();
  d.querySelector('[aria-pressed=true]')?.focus();
};
function mapShow() {
  const d = $('#maps'),
    m = mapNow();
  if (!d || !m) return;
  const at = d.querySelector('.mapgrid')?.scrollTop || 0,
    cell = (k, v, on, pic, n) => `<button data-a="mapset:${k}:${v}" aria-pressed="${on}">${pic}<small>${n}</small></button>`;
  d.innerHTML = `<h2>Pick a map</h2><div class="mapgrid"><h3>Place</h3><div class="maps">${cell('place', '', !m.place, '<i>?</i>', 'Any place')}${Object.keys(
    PLACES,
  )
    .map((k) => cell('place', k, m.place === k, mapPic(k), PLACES[k].name))
    .join('')}</div><h3>Ring</h3><div class="maps rings">${cell('ring', '', !m.ring, '<i>?</i>', 'Any ring')}${ringsFor()
    .map((k) => cell('ring', k, m.ring === k, plan(k), ARENA_PRESETS[k].name))
    .join(
      '',
    )}</div></div><p class="mapnote">${m.ring ? ARENA_PRESETS[m.ring].note : net?.stage === 'pick' ? 'If the two of you pick differently, one of your picks is drawn.' : 'Leave either on Any and it is drawn for you.'}</p><div class="row"><button class="go" data-a="mapdone">Done</button></div>`;
  d.querySelector('.mapgrid').scrollTop = at;
}
acts.mapset = (k, v = '') => {
  const m = mapNow();
  if (!m || net?.sent) return;
  m[k] = v;
  Object.assign(m, mapOk(m));
  store.set('map', { place: m.place, ring: m.ring });
  mapShow();
  $(`#maps [data-a="mapset:${k}:${v}"]`)?.focus();
};
acts.mapdone = () => {
  $('#maps')?.remove();
  if (net?.stage === 'pick') netPick();
  else if ($('.versus')) versusPick();
  $('.mapbtn')?.focus();
};
// how many matches each of you has won against the other
const tally = (w) => (w[0] + w[1] ? `<div class="mid"><em>vs</em><b>${w[0]} : ${w[1]}</b><small>matches won</small></div>` : '<em>vs</em>');
function versusPick() {
  mode = 'menu';
  endReel();
  run = null;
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
  ],
  ringsFor = () => Object.keys(ARENA_PRESETS).filter((k) => k[0] === 'x');
// L: three names each. me: which of the two is sitting here. If both call the same fighter, the second one's wears its colours the other way about
function bout(L, { seed, arena, theme, place = null, me = 0, rival = 'Player 2', net: on = 0 }) {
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
  run = S[me];
  run.d.versus = true;
  run.d.items = [...run.d.build.items];
  const o = S[1 - me],
    f = run.foe({ y: 2, x: 0, type: 'fight', arena });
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
  run.d.foe = f;
  run.d.at = null;
  met = null;
  prep();
}
acts.vgo = () => {
  bout(vs.L, {
    seed: 1 + Math.floor(Math.random() * 1e6),
    ...mapDraw(vs.map),
    theme: vs.L[(Math.random() * 2) | 0][(Math.random() * 3) | 0],
  });
};
function versusEnd(M) {
  if (foe.net) return netEnd(M);
  bt.fin = true;
  clearTag();
  worker.postMessage({ fn: 'stop' });
  sound.feed(bt.pl, 0, false);
  const w = M.s[0] >= M.to ? 0 : 1,
    b = [run.d.build, foe.build][w];
  vs.won[w]++;
  bt = null;
  stage.over = null;
  energy.end();
  arenaKey = '';
  mode = 'menu';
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
  delete foe.match;
}
// ---------- two screens: a friend, by code ----------
// net.js holds the line and turns everything round, so on both screens you are number 0. The host runs the fight as if two people sat at its own screen;
// on the other screen nothing is worked out, only shown (bt.far). Rounds are numbered by netKey, so nothing late can land in the wrong one.
let net = null;
const myCode = () => {
    const c = myCode.c || store.get('code');
    if (c && goodCode(c)) return (myCode.c = c);
    store.set('code', (myCode.c = newCode()));
    return myCode.c;
  },
  pals = () => (store.get('pals') || []).filter((q) => goodCode(q?.code || '')).slice(0, 12),
  framed = self !== top;
const LINE_SAY = {
  lib: framed
    ? 'This preview is not allowed to go online. Play a friend from the live link.'
    : 'Could not load the online part. Check your connection and try again.',
  browser: 'This browser cannot connect to a friend. Try Chrome, Edge, Firefox or Safari.',
  server: framed
    ? 'This preview is not allowed to go online. Play a friend from the live link.'
    : 'Could not get online. Check your connection and try again.',
  twice: 'Your code is already open in another tab. Close that one and try again.',
  nobody: 'Nobody is there. They need to have this screen open.',
  blocked: 'Found them, but one of your networks blocks the connection. Try another Wi-Fi or mobile data.',
  noanswer: 'No answer.',
  no: 'They said not now.',
  busy: 'They are already playing.',
  old: 'You are on different versions. Both of you refresh the page.',
  left: 'They left.',
  lost: 'The connection was lost.',
};
acts.online = (to = '', note = '') => {
  const was = net;
  if (was) {
    net = null;
    was.link.close();
  }
  mode = 'menu';
  endReel();
  run = null;
  hud.innerHTML = '';
  ui.innerHTML = '';
  const n = (net = {
    to: goodCode(to) ? to : '',
    note,
    stage: 'lobby',
    ids: (store.get('trio') || []).filter((a) => STARTERS.some((q) => q.avatar === a)).slice(0, TEAM),
    theirs: {},
    set: {},
    n: 0,
    hold: [],
    map: mapSaved(),
    won: [0, 0],
  });
  const me = {
      code: myCode(),
      name: cleanName(store.get('name')) || 'Friend',
      touch: document.body.classList.contains('touch'),
      cores: navigator.hardwareConcurrency || 2,
    },
    on =
      (f) =>
      (...a) => {
        if (net === n) f(...a);
      };
  n.link = new Link(
    me,
    {
      ready: on(() => {
        if (n.stage !== 'lobby') return;
        if (n.to) {
          const c = n.to;
          n.to = '';
          return acts.ncall(c);
        }
        lobbySay(n.note || 'You are online. Give a friend your code, or type theirs.');
        n.note = '';
      }),
      ring: on(netRing),
      open: on(netOpen),
      data: on(netHear),
      gone: on((why, w) => netGone(why, w)),
      fail: on((k) => {
        $('#nring')?.remove();
        n.calling = false;
        lobbySay(LINE_SAY[k] || LINE_SAY.lost, true, ['lib', 'server', 'twice'].includes(k));
      }),
    },
    store.get('broker'),
  );
  lobby();
  lobbySay(note || 'Getting online');
  setTimeout(
    () => {
      if (net === n) n.link.open();
    },
    was ? 600 : 0,
  );
};
// told once, plainly: what connecting to somebody shows them
function lobby() {
  const L = pals();
  ui.innerHTML = `<div class="versus net"><h2>Play a friend</h2><p class="lead" id="nsay" role="status"></p><div class="codes"><section><b>Your friend code</b><output>${showCode(myCode())}</output><div class="row"><button data-a="ncopy">Copy code</button>${framed ? '' : '<button data-a="ncopy:link">Copy link</button>'}</div><label>Your name<input id="nname" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Friend" value="${esc(cleanName(store.get('name')))}"></label></section><section><b>Their friend code</b><input id="ncode" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" aria-label="Their friend code"><button class="go" data-a="ncall">Play</button>${L.length ? `<div class="pals"><small>Played before</small>${L.map((q) => `<button data-a="ncall:${q.code}">${esc(cleanName(q.name))}${q.w || q.l ? ` <b>${q.w | 0} : ${q.l | 0}</b>` : ''}</button>`).join('')}</div>` : '<small>Both of you need this screen open.</small>'}</section></div><p class="fine">You connect straight to each other, so only swap codes with people you trust: a direct connection lets each side see the other’s internet address.</p><div class="row end"><button class="quiet" data-a="title">Menu</button></div></div>`;
  $('#nname').onchange = (e) => {
    const v = cleanName(e.target.value);
    e.target.value = v;
    store.set('name', v);
    if (net) net.link.me.name = v || 'Friend';
  };
  const c = $('#ncode');
  c.oninput = () => {
    const v = readCode(c.value);
    c.value = showCode(v);
  };
  c.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      acts.ncall();
    }
  };
  if (!document.body.classList.contains('touch') && !pads.on) c.focus();
}
const lobbySay = (t, bad = false, again = false) => {
  const e = $('#nsay');
  if (!e) return;
  e.classList.toggle('bad', bad);
  e.innerHTML =
    esc(t) + (again ? ' <button data-a="online">Try again</button>' : net?.calling ? ' <button data-a="nstop">Stop</button>' : '');
  for (const b of document.querySelectorAll('.net .codes [data-a^=ncall]')) b.disabled = !net?.link?.up || !!net.calling;
  if (bad) sfx.play('no');
};
acts.ncopy = async (what) => {
  const t = what === 'link' ? location.href.split('#')[0] + '#friend=' + myCode() : showCode(myCode());
  let ok = true;
  try {
    await navigator.clipboard.writeText(t);
  } catch {
    ok = false;
  }
  lobbySay(
    ok
      ? what === 'link'
        ? 'Link copied. Send it to your friend, and stay on this screen.'
        : 'Code copied. Stay on this screen so they can reach you.'
      : what === 'link'
        ? t
        : 'Could not copy. Read it out instead.',
  );
};
acts.ncall = (c) => {
  if (!net || net.stage !== 'lobby' || net.calling) return;
  const code = readCode(c || $('#ncode')?.value || '');
  if (!goodCode(code)) return lobbySay('A friend code is eight letters and numbers.', true);
  if (code === myCode()) return lobbySay('That is your own code.', true);
  if (!net.link.up) {
    net.to = code;
    return;
  }
  net.calling = true;
  const p = pals().find((q) => q.code === code);
  lobbySay(`Calling ${p ? cleanName(p.name) : showCode(code)}`);
  net.link.call(code);
};
acts.nstop = () => acts.online('', 'Stopped. You can still be reached.');
function netRing(w) {
  const d = document.createElement('div');
  d.className = 'dialog';
  d.id = 'nring';
  d.innerHTML = `<h2>${esc(w.name)} wants to play</h2><p class="lead">Their code is ${showCode(w.code)}.</p><div class="row"><button class="go" data-a="nanswer:1">Play</button><button class="quiet" data-a="nanswer">Not now</button></div>`;
  ui.append(d);
  d.querySelector('.go').focus();
  sfx.play('get');
}
acts.nanswer = (ok) => {
  $('#nring')?.remove();
  net?.link.answer(!!ok);
};
function netOpen(w, host) {
  net.them = w;
  net.host = host;
  net.calling = false;
  $('#nring')?.remove();
  const was = pals().find((q) => q.code === w.code);
  net.won = [was?.w | 0, was?.l | 0];
  netKeep();
  net.link.send({ k: 'tally', w: net.won });
  sfx.play('win');
  netPick();
}
// the score between the two of you is kept with their code, on both computers. If one has lost count, the longer memory wins
const netKeep = () => {
  const w = net.them;
  store.set(
    'pals',
    [{ code: w.code, name: w.name, w: net.won[0], l: net.won[1] }, ...pals().filter((q) => q.code !== w.code)].slice(0, 12),
  );
};
// ---- three each, in secret ----
function netPick() {
  net.stage = 'pick';
  mode = 'menu';
  endReel();
  run = null;
  hud.innerHTML = '';
  const L = net.ids,
    full = L.length === TEAM,
    w = esc(net.them.name),
    go = net.sent,
    open = $('#maps');
  ui.innerHTML = `<div class="versus net"><h2>You vs ${w}</h2><div class="sides"><div class="mine${go ? '' : ' turn'}"><b>You</b>${[0, 1, 2].map((k) => (L[k] ? icon('avatar', L[k]) : '<i></i>')).join('')}<small>${go ? 'Ready' : 'Choosing'}</small></div>${tally(net.won)}<div class="mine${net.their ? ' turn' : ''}"><b>${w}</b><i>?</i><i>?</i><i>?</i><small>${net.their ? 'Ready' : 'Choosing'}</small></div></div><p class="lead" role="status">${go ? `Waiting for ${w}.` : full ? 'Press Ready, or tap one to swap it.' : `Call ${['three fighters', 'two more', 'one more'][L.length]}.`}</p><div class="faces">${STARTERS.map(
    (q) => q.avatar,
  )
    .map(
      (a) =>
        `<button data-a="nface:${a}" aria-pressed="${L.includes(a)}" ${go || (full && !L.includes(a)) ? 'disabled' : ''}>${icon('avatar', a)}<small>${AVATARS[a].name}</small></button>`,
    )
    .join(
      '',
    )}</div>${mapRow(net.map, go, net.theirMap && (net.theirMap.place || net.theirMap.ring) ? `${net.them.name} picked ${mapName(net.theirMap)}` : '')}<div class="row end"><button class="go" data-a="nready" ${full && !go ? '' : 'disabled'}>Ready</button><button class="quiet" data-a="online">Leave</button></div></div>`;
  if (open && !go) {
    ui.append(open);
    return;
  }
  if (pads.on) (full && !go ? $('.versus .go') : $('.versus .faces button:not(:disabled)'))?.focus();
}
acts.nface = (a) => {
  if (net?.stage !== 'pick' || net.sent) return;
  const L = net.ids,
    i = L.indexOf(a);
  if (i >= 0) L.splice(i, 1);
  else if (L.length < TEAM && STARTERS.some((q) => q.avatar === a)) {
    L.push(a);
    readyFace(a);
  }
  sfx.tone(300 + L.length * 90, 700 + L.length * 90, 0.1, 0.2, 'square');
  netPick();
};
acts.nready = () => {
  if (net?.stage !== 'pick' || net.sent || net.ids.length !== TEAM) return;
  net.sent = true;
  store.set('trio', net.ids);
  net.link.send({ k: 'team', ids: net.ids, map: net.map });
  netPick();
  netMeet();
};
acts.nagain = () => {
  if (net?.stage !== 'end') return;
  netPick();
};
const trioOk = (L) =>
  Array.isArray(L) && L.length === TEAM && new Set(L).size === TEAM && L.every((a) => STARTERS.some((q) => q.avatar === a));
// both ready: the host says which ring, and off you go
function netMeet() {
  if (!net.host || !net.sent || !net.their || net.stage !== 'pick') return;
  const teams = [net.ids, net.their],
    m = {
      k: 'match',
      n: net.n + 1,
      teams,
      seed: 1 + Math.floor(Math.random() * 1e6),
      ...mapDraw(net.map, net.theirMap || {}),
      theme: teams[(Math.random() * 2) | 0][(Math.random() * 3) | 0],
    };
  net.link.send(m);
  netBegin(m);
}
function netBegin(m) {
  net.n = m.n;
  net.stage = 'match';
  net.sent = false;
  net.their = net.theirMap = net.mine = net.go = null;
  net.theirs = {};
  net.set = {};
  net.hold = [];
  if (aim) aim.a = net.host ? Math.PI : 0;
  chose = false;
  bout(m.teams, { seed: m.seed, arena: m.arena, theme: m.theme, place: m.place, me: net.host ? 0 : 1, rival: net.them.name, net: 1 });
  if (aim) aim.a = net.host ? Math.PI : 0;
  else net.a0 = net.host ? Math.PI : 0;
}
const netKey = () => net.n * 100 + foe.match.r;
// ---- the launch: each on their own screen, then the ring waits for the slower hand ----
function netRip(box) {
  if (net.mine) return;
  lg = launchGame(run.d.launcher, box, {
    sfx,
    key: pads.show ? 'Any face button' : 'Space',
    hit: () => {
      stage.shake = 0.3;
    },
    done: (v) => {
      if (mode !== 'prep' || !net) return;
      score = v;
      sfx.play('rip');
      sfx.tone(120, 30, 0.7, 0.55, 'triangle');
      sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
      call(v > 0.9 ? 'Perfect launch' : v > 0.55 ? 'Good launch' : 'Sloppy launch', '', 800);
      net.mine = { k: 'launch', r: netKey(), me: run.d.me, stance, a: aim?.a ?? 0, score: v };
      net.link.send(net.mine);
      if (!net.theirs[net.mine.r])
        box.innerHTML = `<div class="nwait"><b>Launched</b><p>Waiting for ${esc(net.them.name)} to launch.</p></div>`;
      netFire();
    },
  });
}
function netFire(go = null) {
  if (!net.mine || mode !== 'prep') return;
  const r = net.mine.r,
    T = net.theirs[r];
  if (!T || net.go?.r === r) return;
  const M = foe.match;
  if (net.host) net.link.send((go = { k: 'go', r, seed: 1 + Math.floor(Math.random() * 1e6), s: [...M.s] }));
  else if (go?.r !== r) return;
  else if (Array.isArray(go.s)) M.s = [other(0), other(1)].map((i) => clamp(go.s[i] | 0, 0, 20));
  net.go = go;
  const left = freshOf(M.used[1], foe.team.length);
  Run.send(foe, left.includes(T.me) ? T.me : left[0]);
  score2 = T.score;
  const n = net;
  setTimeout(() => {
    if (net === n && mode === 'prep') battle();
  }, 420);
}
// both pulls, and never two tops dropped on the same spot
function netPulls(cfg) {
  const p = (q) => ({ stance: q.stance, angle: q.a, power: launchPower(run.d.launcher, q.score), shaky: 1 - q.score }),
    a = p(net.mine),
    b = p(net.theirs[net.mine.r]),
    d = wrap(b.angle - a.angle);
  if (Math.abs(d) < 1.6) b.angle = a.angle + (d < 0 ? -1.6 : 1.6);
  cfg.pulls = [a, b];
  cfg.seed = net.go.seed;
  cfg.worn = [null, null];
}
// the fight is set up here: whatever came early goes in now
function netBout() {
  if (!bt.far) {
    bt.at2 = [0.5, 0.5];
    bt.f.p[1].parry += Math.min(6, Math.round(net.link.rtt / 33));
    down2.clear();
    H2.hit = {};
    H2.stick = null;
  }
  const L = net.hold;
  net.hold = [];
  for (const m of L) if (m.r >= bt.r) netHear(m);
}
// the curtain goes up on both screens at once
const netSet = () => {
  if (!foe.net || !net) return true;
  if (net.set.me !== bt.r) {
    net.set.me = bt.r;
    net.link.send({ k: 'set', r: bt.r });
  }
  return net.set.them === bt.r;
};
// host: what the physics worked out goes across as it comes
function passOn(m) {
  const r = bt.r,
    L = net?.link;
  if (!L) return;
  if ('used' in m) {
    if (m.i && !m.ok && bt.at2) bt.at2[foe.build.items.indexOf(m.used)] = 0;
    L.send({ k: 'used', r, id: m.used, i: other(m.i || 0), ok: m.ok, cut: m.cut });
  } else if ('cut' in m) L.send({ k: 'cut', r, cut: m.cut });
  else if (m.err) L.send({ k: 'oops', r });
  else if (m.chunk) L.sendBig({ k: 'b', r, c: slim(m.chunk, L.full < 3e5) });
}
const bothHear = (e, f) => {
  if (bt.mir && !bt.far) bt.out.push(turnSay(e));
  liveSay(e, f);
};
function netSnap(must = false) {
  const now = performance.now(),
    L = net?.link;
  if (!L) return;
  if (!must && !bt.out.length) {
    if (now - bt.snapAt < (bt.sta ? 13 : 30) || L.full > 2e5) return;
  }
  bt.snapAt = now;
  const S = bt.sta,
    o = bt.mir.take(bt.f, bt.brawl);
  o.t = bt.pl.t;
  o.k = S ? 0 : bt.scale;
  if (S) o.z = [S.t, S.len, other(S.by), other(S.ko)];
  if (bt.endT) o.e = 1;
  L.send({ k: 's', r: bt.r, l: bt.out.splice(0), s: o });
}
const isNum = (v) => typeof v === 'number' && isFinite(v),
  FIGHTING = new Set(['b', 'cut', 'used', 's', 'oops']),
  HITS = 'lhsduftG';
function netHear(m) {
  if (m.k === 'team') {
    net.their = trioOk(m.ids) ? m.ids : null;
    net.theirMap = net.their ? mapOk(m.map) : null;
    if (net.stage === 'pick') {
      netPick();
      netMeet();
    } else if (net.stage === 'end') $('#nend')?.replaceChildren(`${net.them.name} wants to play again.`);
    return;
  }
  if (m.k === 'tally') {
    const v = Array.isArray(m.w) ? [m.w[1], m.w[0]].map((x) => clamp(x | 0, 0, 9999)) : [0, 0];
    if (net.stage === 'pick' && !net.n && v[0] + v[1] > net.won[0] + net.won[1]) {
      net.won = v;
      netKeep();
      netPick();
    }
    return;
  }
  if (m.k === 'match') {
    if (
      net.host ||
      net.stage !== 'pick' ||
      !net.sent ||
      !Array.isArray(m.teams) ||
      !m.teams.every(trioOk) ||
      !ARENA_PRESETS[m.arena] ||
      !PLACES[m.place] ||
      !THEMES[m.theme] ||
      !isNum(m.seed) ||
      !isNum(m.n)
    )
      return;
    return netBegin(m);
  }
  if (m.k === 'launch') {
    if (!isNum(m.r) || !isNum(m.a) || !isNum(m.score) || !STANCES[m.stance]) return;
    net.theirs[m.r] = { me: m.me | 0, stance: m.stance, a: m.a, score: clamp(m.score, 0, 1) };
    if (mode === 'prep' && !net.mine && m.r === netKey()) call(`${net.them.name} has launched`, 'Your turn', 1400, true);
    return netFire();
  }
  if (m.k === 'go') {
    if (!net.host && isNum(m.seed)) netFire(m);
    return;
  }
  if (m.k === 'set') {
    net.set.them = m.r;
    return;
  }
  if (FIGHTING.has(m.k)) {
    // guest
    if (net.host) return;
    if (!bt || bt.r !== m.r) {
      if (isNum(m.r) && m.r > (bt?.r || 0) && net.hold.length < 4000) net.hold.push(m);
      return;
    }
    net.at = performance.now();
    if (bt.rep || bt.fin) return;
    if (m.k === 'b') bt.pl.push(fat(m.c));
    else if (m.k === 'cut') bt.pl.cut(m.cut);
    else if (m.k === 'used') {
      if (m.cut != null) bt.pl.cut(m.cut);
      if (!m.i) used(m.id, m.ok, m.cut);
    } else if (m.k === 'oops') bt.err = 'host';
    else {
      m.at = net.at;
      bt.host = { t: m.s.t, k: m.s.k, at: net.at };
      bt.far.push(m);
    }
    return;
  }
  // host: what the other player is doing
  if (!net.host || !bt || bt.r !== m.r || bt.far) return;
  if (m.k === 'i') {
    if (Array.isArray(m.s) && m.s.every(isNum)) {
      const l = Math.max(1, Math.hypot(m.s[0], m.s[1]));
      H2.stick = [m.s[0] / l, m.s[1] / l];
    }
    down2.clear();
    for (const c of String(m.d || '')) if ('ghl'.includes(c)) down2.add(c);
    for (const c of String(m.h || '')) if (HITS.includes(c)) H2.hit[c === 'G' ? 'gp' : c] = 1;
    if (isNum(m.q) && bt.f?.q?.i === 1) bt.f.q.lag = clamp(bt.f.q.f - m.q, 0, 24);
    return;
  }
  if (m.k === 'use') {
    const k = foe.build.items.indexOf(m.id);
    if (k < 0 || bt.sta || bt.endT || bt.veil > 0 || bt.pl.t < bt.at2[k])
      return net.link.send({ k: 'used', r: bt.r, id: m.id, i: 0, ok: false, cut: null });
    bt.at2[k] = bt.pl.t + coolOf(m.id, foe.build.tip);
    worker.postMessage({ fn: 'use', id: bt.id, i: 1, ab: m.id, t: bt.pl.t, lead: 0.12 * Math.max(1, bt.scale) + 0.04 });
    return;
  }
  if (m.k === 'save') {
    const Q = bt.brink;
    if (!Q || Q.i !== 1 || Q.tried || Q.id !== m.id || bt.endT || !isNum(m.t)) return;
    Q.tried = 2;
    worker.postMessage({ fn: 'use', id: bt.id, i: 1, ab: Q.id, t: clamp(m.t, bt.pl.t - 0.08, bt.pl.t), lead: 0.035 });
  }
}
// ---- guest: the fight as it is told. Everything waits for its own moment on the tops' clock ----
function farRate(lead) {
  const H = bt.host;
  if (bt.loose || bt.endT) return liveRate(lead);
  if (!H) return 0;
  const err = H.t + H.k * Math.min(0.1, (performance.now() - H.at) / 1000) - bt.pl.t;
  if (!H.k) return err > 0 ? Math.max(0.35, err * 10) : 0;
  return Math.abs(err) < 0.014 ? H.k : clamp(H.k + err * 5, H.k * 0.3, 3);
}
function netPlay(m) {
  const f = bt.f,
    s = m.s,
    L = Array.isArray(m.l) ? m.l : [];
  for (const e of L)
    if (e.z === 'w') {
      if (bt.sta) thaw();
    } else if ('z' in e) {
      if (bt.sta) thaw();
      if (bt.pl.t > s.t) {
        bt.pl.t = s.t;
        bt.pl.sample();
      }
      freeze(e.z);
    }
  if (!s.z && bt.sta) thaw();
  Mirror.give(f, bt.brawl, s);
  if (s.z && bt.sta) [bt.sta.t, bt.sta.len, bt.sta.by, bt.sta.ko] = s.z;
  bt.acc = 1;
  bt.P0 = null;
  for (const e of L)
    if (e.k) {
      if (e.k === 'hit' && e.i === 1) bt.n++;
      try {
        liveSay(e, f);
      } catch (x) {
        console.error(x);
      }
    }
  if (s.e) bt.loose = true;
}
function farFight(dt) {
  const f = bt.f,
    pl = bt.pl,
    Q = bt.far,
    now = performance.now(),
    I = input();
  if (!pl.bodies.length) return;
  while (Q.length && (Q[0].s.t <= pl.t + 0.003 || now - Q[0].at > 160 || Q.length > 24)) {
    const m = Q.shift();
    if (m.s.t > pl.t) {
      pl.t = Math.min(pl.len, m.s.t);
      pl.sample();
    }
    netPlay(m);
  }
  if (pl.over && pl.t >= pl.over.t - 0.01 && !bt.sta && (bt.endT || bt.loose || pl.t > pl.over.t + 0.5)) {
    if (!bt.endT) liveEnd();
    bt.endT += dt;
    f.p.forEach((q) => q.f++);
    return;
  }
  {
    const s = bt.stick || [(down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0), (down.has('W') ? 1 : 0) - (down.has('X') ? 1 : 0)],
      v = s.map((x) => Math.round(x * 50) / 50),
      d = (down.has('g') ? 'g' : '') + (down.has('h') ? 'h' : '') + (down.has('l') ? 'l' : ''),
      h = [...'lhsduft'].filter((k) => I[k]).join('') + (I.gp ? 'G' : ''),
      k = v + d;
    if (h || k !== bt.said) {
      bt.said = k;
      net.link.send({ k: 'i', r: bt.r, s: v, d, h, ...(f.q && !f.q.i ? { q: f.q.f } : null) });
    }
    if (I.f && !bt.sta && !mayFreeze()) {
      sfx.play('no');
      if (bt.froze && apart() >= STASIS.reach) call('Too far apart', '', 500, true);
    }
  }
  if (pl.t >= 0.5) bt.began = 1;
  const S = bt.sta;
  if (!S) {
    bt.since += dt;
    f.ev.length = 0;
    f.stand(gapOf(), flipOf());
    return;
  }
  const left = (S.len - S.t) / 60;
  if (left > 0 && S.t >= S.tk) {
    S.tk = S.t + Math.max(5, Math.round(6 + left * 9));
    sfx.tone(left < 1 ? 1500 : 1050, 900, 0.05, left < 1 ? 0.2 : 0.11, 'square');
  }
}
// ---- the end of a match, and of a connection ----
function dropFight() {
  lg?.stop();
  lg2?.stop();
  lg = lg2 = null;
  if (bt) {
    bt.fin = true;
    phys({ fn: 'stop' });
    sound.feed(bt.pl, 0, false);
  }
  bt = null;
  seatFov();
  shotEnd();
  for (const c of ['cine', 'wind', 'go', 'arrive', 'setup', 'drop']) film(c, false);
  document.body.classList.remove('stasis', 'replay', 'duo');
  clearTag();
  clearGoo();
  clearSlabs();
  view.fx.clear();
  view.ice = null;
  stage.ice = 0;
  stage.thin = 0;
  stage.over = null;
  energy.end();
  dome.on = false;
  arenaKey = '';
  ringFor = null;
  aim?.show(false);
  hud.innerHTML = '';
  mode = 'menu';
}
function netEnd(M) {
  const w = M.s[0] >= M.to ? 0 : 1,
    b = [run.d.build, foe.build][w],
    s = `${M.s[0]} to ${M.s[1]}`,
    name = foe.rival;
  net.won[w]++;
  netKeep();
  dropFight();
  net.stage = 'end';
  net.sent = false;
  net.mine = null;
  sfx.play(w ? 'lose' : 'win');
  show([{ spec: assemble(b), avatar: b.avatar }], { solo: 1 });
  const [x, y] = pairOf(b.colors);
  fan('max', { word: w ? `${name} wins` : 'You win', sub: s, side: w, a: x, b: y, face: b.avatar, ms: 1900, y: wide() ? 0.78 : 0.26 });
  ui.innerHTML = `<div class="panel short"><h2>${w ? `${esc(name)} wins` : 'You win'}</h2><p class="lead">${s}, with ${esc(b.name)} last in the ring.</p><p class="lead">Matches won: you ${net.won[0]}, ${esc(name)} ${net.won[1]}.</p><p class="lead" id="nend" role="status">${net.their ? `${esc(name)} wants to play again.` : ''}</p><div class="row end"><button class="go" data-a="nagain">Play again</button><button class="quiet" data-a="online">Leave</button></div></div>`;
  delete foe.match;
}
function netGone(why, w) {
  if (mode !== 'menu') dropFight();
  acts.online('', why === 'left' ? `${w.name} left.` : `The connection to ${w.name} was lost.`);
}
function netLeave() {
  if (!net) return;
  const n = net;
  net = null;
  $('#nhold')?.remove();
  n.link.close();
  if (mode !== 'menu') dropFight();
}
// a word on screen when the other side has gone quiet: they may have put the game in the background
function netTick() {
  const now = performance.now(),
    quiet =
      net.them &&
      mode === 'battle' &&
      bt &&
      (bt.veil > 0
        ? bt.veil === 1 && net.set.me === bt.r && net.set.them !== bt.r
        : bt.far && !bt.rep && !bt.endT && now - (net.at || now) > 1500);
  let e = $('#nhold');
  if (!quiet) {
    e?.remove();
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'nhold';
    e.setAttribute('role', 'status');
    e.textContent = `Waiting for ${net.them.name}`;
    document.body.append(e);
  }
}
addEventListener('pagehide', () => {
  if (net?.link) net.link.close();
});
addEventListener('blur', () => {
  if (bt?.far) hit = {};
});
// somebody sent you a link with their code in it
const knock = () => {
  const m = /^#friend=([0-9A-Za-z-]{8,9})$/.exec(location.hash);
  if (!m) return false;
  history.replaceState(null, '', location.href.split('#')[0]);
  acts.online(readCode(m[1]));
  return true;
};
addEventListener('hashchange', () => {
  if ($('#title') || net?.stage === 'lobby') knock();
}); // the link opened in a tab that already has the game
// ---------- controllers ----------
const pads = new Pads();
pads.count = 0;
let padAt = 0;
const padTurn = {};
pads.watch(document.body);
for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    () => {
      if (pads.on) pads.label(false);
    },
    true,
  );
addEventListener('gamepadconnected', () => {
  if (mode === 'menu') call('Controller ready', '', 1100, true);
  pads.read();
  pads.label();
  if ($('.versus:not(.net)')) versusPick();
});
addEventListener('gamepaddisconnected', () => {
  if ($('.versus:not(.net)')) versusPick();
});
const held = [new Set(), new Set()],
  hold = (n, k, on, dn, up) => {
    if (on && !held[n].has(k)) {
      held[n].add(k);
      dn(k);
    } else if (!on && held[n].has(k)) {
      held[n].delete(k);
      up(k);
    }
  };
// along the bottom of every screen that is not a fight: what each button does here. A fight has its own row
let barAt = 0;
function padBar(now) {
  if (now - barAt < 120) return;
  barAt = now;
  let e = $('#padbar');
  const L =
    !pads.show || !setup.v.keys || (document.body.classList.contains('touch') && !pads.on)
      ? null
      : setup.shown || $('.dialog')
        ? [
            ['A', 'Choose'],
            ['B', 'Close'],
            ['RS', 'Scroll'],
          ]
        : mode === 'battle' || mode === 'load'
          ? null
          : $('#story')
            ? [
                ['A', 'Next'],
                ['B', 'Skip'],
              ]
            : mode === 'prep'
              ? lg
                ? null
                : [
                    ['Y', 'Launch'],
                    ['A', 'Choose'],
                    ['LB RB', 'Change top'],
                    ['LT RT', 'Move the start'],
                    ['MENU', 'Settings'],
                  ]
              : $('.sheet') || $('.book')
                ? [
                    ['A', 'Choose'],
                    ['B', 'Back'],
                    ['LB RB', 'Next page'],
                    ['RS', 'Scroll'],
                    ['MENU', 'Settings'],
                  ]
                : $('#title')
                  ? [
                      ['M', 'Move'],
                      ['A', 'Choose'],
                      ['MENU', 'Settings'],
                    ]
                  : [
                      ['M', 'Move'],
                      ['A', 'Choose'],
                      ['B', 'Back'],
                      ['MENU', 'Settings'],
                    ];
  if (!L) {
    e?.remove();
    return;
  }
  const k = JSON.stringify(L) + pads.kind();
  if (e?.k_ === k) return;
  if (!e) {
    e = document.createElement('div');
    e.id = 'padbar';
    e.setAttribute('aria-hidden', 'true');
    document.body.append(e);
  }
  e.k_ = k;
  e.innerHTML = L.map(([b, t]) => `<span><kbd data-pad="${b}" data-dev="pad"></kbd>${t}</span>`).join('');
  pads.label();
}
function padStep(now) {
  const L = pads.read();
  if (pads.count !== L.length) {
    pads.count = L.length;
    if (foe?.versus && bt) keysHud();
  }
  padBar(now);
  if (!L.length) {
    if (pads.on) pads.label(false);
    return;
  }
  if (!pads.on && L.some((p) => p.live)) {
    pads.label(true);
    unlock();
  }
  if (!pads.on) return;
  L.forEach((p, k) => {
    const H = p.hit,
      n = duo() && mode !== 'menu' ? (L.length > 1 ? Math.min(1, k) : 1) : 0;
    if (H.has('START')) {
      setup.show(!setup.shown);
      return;
    }
    if (mode === 'battle' && !setup.shown && bt) {
      if (bt.rep) {
        if (H.size && performance.now() - bt.rep.at > 350) repOver();
        return;
      }
      if (bt.tun != null) {
        if (H.size && bt.tun > 0.35 && !foe.net) bt.tun = Math.max(bt.tun, TUNNEL * OUT);
        return;
      }
      if (bt.brink && bt.brink.i === n) {
        if ([...H].some((q) => 'ABXY'.includes(q) || q === 'LB' || q === 'RB')) acts.save(n);
        return;
      }
      const dn = n ? press2 : press,
        up = n ? lift2 : lift,
        s = p.x || p.y ? [p.x, -p.y] : null;
      if (n) H2.stick = s;
      else if (s || bt.padS) {
        bt.stick = s;
        bt.padS = !!s;
      }
      if (bt.sta) {
        hold(n, 'h', p.held.has('Y'), dn, up);
        const q = bt.f.q && bt.f.q.i === n;
        /* a quick-time event asks for the four face buttons, so there B is the guard */ hold(
          n,
          'g',
          p.held.has('LT') || p.held.has('LB') || (q && p.held.has('B')),
          dn,
          up,
        );
        if (H.has('B') && !q) {
          dn('t');
          up('t');
        }
        hold(n, 'l', p.held.has('X'), dn, up);
        if (H.has('A')) {
          dn('d');
          up('d');
        }
        if (H.has('RB')) {
          dn('u');
          up('u');
        }
        if (H.has('RT')) {
          dn('s');
          up('s');
        }
      } else {
        for (const q of ['h', 'g', 'l']) hold(n, q, false, dn, up);
        if (H.has('A')) {
          dn('f');
          up('f');
        }
        if (H.has('LB')) n ? able2(0) : acts.ab(0);
        if (H.has('RB')) n ? able2(1) : acts.ab(1);
      }
      return;
    }
    if (mode === 'load') return;
    if (mode === 'prep' && lg) {
      if ([...H].some((q) => 'ABXY'.includes(q))) ((n && lg2) || lg).tap();
      return;
    }
    if (mode === 'prep' && !setup.shown && !$('.dialog') && !document.body.classList.contains('setup')) {
      if (H.has('Y')) {
        acts.rip();
        return;
      }
      const t = (p.held.has('LT') ? 1 : 0) - (p.held.has('RT') ? 1 : 0) - p.rx;
      if (n === 0 && Math.abs(t) > 0.1 && now - (p.i in padTurn ? padTurn[p.i] : 0) > 45) {
        padTurn[p.i] = now;
        swing(t * 0.06);
      }
    }
    if (Math.abs(p.ry) > 0.1) padScroll(p.ry * 17);
    if (mode === 'prep' && !setup.shown && !$('.dialog') && (H.has('LB') || H.has('RB'))) {
      const M = foe.match,
        F = freshOf(M.used[n], n ? foe.team.length : TEAM),
        at = F.indexOf(n ? foe.on || 0 : run.d.me),
        to = F[(at + (H.has('RB') ? 1 : F.length - 1) + F.length) % F.length];
      if (F.length > 1) n ? acts.send2(to) : acts.send(to);
      return;
    }
    if ((H.has('LB') || H.has('RB')) && tabs(H.has('RB') ? 1 : -1)) return;
    const d = pads.dir(p, now);
    if (d) moveFocus(d);
    if (H.has('A') || H.has('X')) {
      const a = document.activeElement;
      if (a && a !== document.body && spots().includes(a)) {
        a.matches('g') ? a.dispatchEvent(new MouseEvent('click', { bubbles: true })) : a.click();
      } else firstSpot()?.focus();
    }
    if (H.has('B')) {
      if (setup.shown) setup.show(false);
      else goBack();
    }
  });
}
// ---------- mute and settings ----------
const setup = new Settings(store, {
  apply(k, v, all) {
    if (k === 'mute') {
      muted = v;
      if (v) sound.on = false;
      else if (navigator.userActivation?.hasBeenActive ?? true) sound.start();
    }
    if (k === 'fx') {
      sound.setVol(v);
      sfx.setVol(v * 1.25);
    }
    if (k === 'music') {
      music.on = v > 0;
      music.setVol(v * 1.25);
    }
    if (k === 'song') music.pick = v;
    if (k === 'shake' && view) view.shakeK = v;
    if (k === 'pic' && v !== 'auto') {
      stage.setQuality(v === 'low' ? 'low' : 'desk');
      stage.eyeLv = v === 'low' ? 3 : 0;
    }
    if (k === 'keys') document.body.classList.toggle('nokeys', !v);
    if (k === 'ctl') {
      pads.want = v;
      pads.label();
    }
  },
  open(on) {
    const live = mode === 'battle' || mode === 'load';
    setup.busy = live;
    setup.canQuit = (mode === 'menu' && !$('#title') && !!run) || !!net?.them;
    if (on) {
      down.clear();
      if (bt) bt.stick = null;
    }
  },
  how: () => {
    if (!$('.dialog')) acts.how();
  },
  quit: () => title(),
});
acts.settings = () => setup.show(true);
const gui = new Gui();
// ---------- the launch screen: the ring you are about to fight in, seen from all over it, with the two of you either side ----------
let tour = { t: 0, f: null };
function tourTick(dt, o) {
  if (tour.f !== foe) tour = { t: 0, f: foe };
  if (document.body.classList.contains('setup')) {
    if (!carved() || performance.now() < Math.max(card_.wait, cardAt + (foe.match?.r > 1 ? 700 : 1900))) tour.t = 0;
    else if (tour.t > 0.12) film('setup', false);
  }
  tour.t += dt;
  const ar = stage.ar,
    R = ar.R * 100,
    tall = stage.W < stage.H,
    T = REDUCED ? 0 : tour.t,
    q = { az: -1.57 + T * 0.13, el: 0.4 + 0.05 * Math.sin(T * 0.21), z: 1 },
    c = stage.cam,
    d = 3.5 * R * (tall ? 1.7 : 1.3),
    ty = 0,
    dock = $('#launch'),
    top = dock ? clamp((innerHeight - dock.offsetHeight - 14) / innerHeight, 0.4, 1) : 1;
  if (dock && tour.dk !== dock.offsetHeight) ui.style.setProperty('--dock', (tour.dk = dock.offsetHeight) + 'px');
  c.position.set(Math.cos(q.az) * Math.cos(q.el) * d, ty + Math.sin(q.az) * Math.cos(q.el) * d, q.z + Math.sin(q.el) * d);
  c.up.set(0, 0, 1);
  c.near = 2;
  c.lookAt(0, ty, q.z);
  c.setViewOffset(stage.W, stage.H, 0, stage.H * (0.5 - (top + (tall ? 0.16 : 0.17)) / 2 + 0.035), stage.W, stage.H);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  for (const T of stage.tops) T.main.visible = T.spare.visible = false;
  if (stage.placeU) stage.placeU.t.value += dt;
  show_?.step(dt, 2 + (tour.t % 40), false, () => {});
  six?.step(dt, panels(), {
    on: [run.d.me, ...(duo() ? [3 + (foe.on || 0)] : [])],
    spent: [...foe.match.used[0], ...foe.match.used[1].map((q) => q + 3)],
    two: duo(),
  });
  if (dome.ar !== ar) dome.fit(ar, stage.pal, foe.match?.cracks);
  dome.step(dt);
  stage.over = (src) => {
    dome.draw(stage.r, src, c, stage.scene);
    view.frame(dt, null, { ...o, shift: [0, 0], safe: null, under: src, six });
    return null;
  };
  if (aim) {
    aim.show(!lg);
    aim.step(dt);
    aim.seen(c);
  }
  try {
    stage.frame({ bodies: [], t: tour.t, g: 9.81 }, { shutter: 0.004, dt, simDt: 0 });
  } finally {
    aim?.show(false);
    stage.over = null;
    c.clearViewOffset();
    c.near = 4;
    c.updateProjectionMatrix();
  }
}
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
  ],
  gait = { n: null, sum: 0, k: 0, good: 0, last: 0, rest: 0, fell: {} };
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
    mode === 'load' ||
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
    if (ms < 17.5 && mode === 'battle' && ++gait.good > 20 && gait.n > (small ? 2 : 0) && (gait.fell[gait.n - 1] || 0) < 2)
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
  stage.hot = mode === 'battle' || mode === 'load';
  padStep(now);
  if (document.body.dataset.m !== mode) {
    document.body.dataset.m = mode;
    if (mode !== 'prep') film('setup', false);
  }
  gui.tint(run?.d.build.avatar || null);
  if (setup.shown && setup.busy && !net?.them) return;
  const pace = net?.them ? 1 : setup.v.speed;
  if (net) netTick(); // nobody can stop the clock or slow it down for the other one
  if ((mode === 'menu' || mode === 'prep') && !lg && board.queue.length && !(tick.n = ((tick.n || 0) + 1) & 1)) board.work();
  music.song(
    foe?.versus && mode !== 'menu'
      ? (foe.song ||= Object.keys(SONGS)[(Math.random() * 4) | 0])
      : run?.d.map
        ? songOf(regionOf(run.d.act, run.d.at?.[0] || 0))
        : '',
  );
  music.step(
    mode === 'battle'
      ? !bt?.f || bt.tun != null
        ? 'prep'
        : bt.sta
          ? bt.sta.t < 36
            ? 'freeze'
            : 'fight'
          : bt.endT || bt.brink
            ? 'freeze'
            : 'spin'
      : mode === 'prep' || mode === 'load'
        ? 'prep'
        : 'menu',
    !!(bt?.f && mode === 'battle' && !bt.endT && bt.brawl.left(0) < (music.hot ? 0.4 : 0.34)),
  );
  try {
    if (mode === 'battle') battleTick(dt * pace);
    else if (mode === 'load') shotFrame(dt);
    else if (!boardTick(dt)) {
      board.show(false);
      arrTick();
      if (mode === 'prep' && document.body.classList.contains('setup') && (ringUp.busy || ringFor !== foe)) return;
      /* the curtain is down: leave the graphics card to the arena */ const o = {
        calm: 1,
        ...portrait,
        ...(portrait.solo ? seat : null),
        ...(portrait.safe?.call ? { safe: portrait.safe() } : null),
        turn: turned(dt),
      };
      mode === 'prep' && ringFor === foe && !ringUp.busy && !document.body.classList.contains('arrive')
        ? tourTick(dt, o)
        : view.frame(dt, null, o);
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
      now = () => AVATARS[cur || run?.d.build.avatar]?.look;
    const next = async () => {
      while (left.length) {
        const i = Math.max(0, left.indexOf(now())),
          L = left.splice(i, 1)[0];
        try {
          await fetchSculpt(L, new URL('./models/' + L + '.glb', import.meta.url).href, m.GLTFLoader);
          if ($('#who') && now() === L) acts.book();
          else if (mode === 'menu' && !cur && onStage && view.men.some((m) => m.look === L && !m.rig)) {
            shown = '';
            view.key = null;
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
  view = new FightView(stage);
  setup.start();
  if (!knock()) title();
  requestAnimationFrame(tick);
  setTimeout(() => {
    if (mode === 'menu') warmUp();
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
    return [ringFor === foe, ringUp.busy, tour.t];
  },
  tourOn: () => tour.f === foe && tour.t > 0.2,
  tourAt: (t) => {
    tour.t = t;
  },
  dome,
  energy,
  PLACES,
  replace(id) {
    const k = arenaKey;
    arenaKey = '';
    arena(foe.arena, foe.theme, id);
  },
  get show() {
    return show_;
  },
  get mode() {
    return mode;
  },
  get run() {
    return run;
  },
  get bt() {
    return bt;
  },
  acts,
  stage,
  get worker() {
    return worker;
  },
  get view() {
    return view;
  },
  press,
  lift,
  sound,
  get net() {
    return net;
  },
  netEnd,
};
