// What every screen leans on: the page, the store, the stage, the sounds, what is going on right now (`game`), and `acts`, which every button calls by name.
import { VERSION } from '../version.js';
import { ARENA_PRESETS, makeArena } from '../../physics.js';
import { Stage } from '../../render.js';
import { Sound } from '../../audio.js';
import { SEAM, THEMES } from '../stadiums.js';
import { Music } from '../music.js';
import { ACTS } from '../data.js';
import { Sfx } from '../sfx.js';
import { decorate } from '../art.js';
import { ArenaShow } from '../arenashow.js';
import { placeOf, placePal, setPlace } from '../places.js';

export const $ = (s) => document.querySelector(s);
export const ui = $('#ui');
export const hud = $('#hud');
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// which version this is, in the corner of the title and of the screen where friends meet
export const versionTag = () => `<small class="ver">Version ${VERSION}</small>`;

export const store = {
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

// What is going on right now. Anything that more than one file changes lives here; everything else stays in the file it belongs to.
export const game = {
  mode: 'menu', // menu, prep (choosing how to launch), load (the tunnel) or battle
  run: null, // the run you are on (run.js). What gets saved is run.d
  foe: null, // who you are up against. foe.match is the score of the match, foe.versus a friend on this screen, foe.net one on another
  bt: null, // the battle being played: bt.pl plays the recording back, bt.f is the fight over the tops, bt.sta is there while time is stopped
  net: null, // the line to a friend (net.js)
  view: null, // draws the fighters (view.js). Made at the very end of game.js
  muted: !!store.get('mute'),
  hush: 0, // 1 while a blow is shown that needs no words
  // the title: who is in front, a count that goes up with every cut, and the timer to the next
  cur: null,
  cut: 0,
  reelT: 0,
  shown: '', // who the stage was last set for, and which ring. Empty means set it up again
  arenaKey: '',
  ringFor: null, // the rival the ring behind the launch screen was built for
  warming: null, // getting the graphics card ready; anything else in here calls it off
  // the workshop: which tab, which place on the drawing, which spare (-1 for none), which of a fighter's slots, and where Done goes
  part: 'build',
  bslot: 'blade',
  look: -1,
  slot: 0,
  back: null,
  // the launch: the launcher being worked by each of you, how well it went (0 to 1), whether you picked how to let go, and which rival has made their entrance
  lg: null,
  lg2: null,
  score: 0.5,
  score2: 0.5,
  chose: false,
  met: null,
  hit: {}, // fighting keys pressed since they were last read
  asked: [], // looks to fetch before the rest: whoever is about to be shown
  worker: null, // works the battles out (worker.js)
};
export const small = matchMedia('(max-width:820px)').matches || matchMedia('(pointer:coarse)').matches;
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
const musicOn = () => store.get('music') ?? true;
export const stage = new Stage($('#gl'), small ? 'phone' : 'desk');
export const sound = new Sound();
export const sfx = new Sfx(sound);
stage.chunky = store.get('chunky') ?? false;
document.body.classList.toggle('pixels', stage.chunky);
export let portrait = {};

export const save = () => {
  if (game.run && !game.run.d.versus) {
    game.run.sync();
    store.set('run', game.run.d);
    self.claude?.hot?.snapshot?.(() => ({ run: game.run.d }));
  }
};

sound.setVol(0.16); // the arena only: tops, walls and floor. Clash and menu sounds have their own level in sfx.js. The sandbox plays at .8
export const music = new Music(sound, musicOn());
let callT = 0;

export const call = (a, b = '', ms = 900, lo = false) => {
  if (game.hush) return;
  const c = $('#call');
  c.className = lo ? 'lo' : '';
  c.innerHTML = a + (b ? `<small>${b}</small>` : '');
  void c.offsetWidth;
  c.className = (lo ? 'lo ' : '') + 'on';
  clearTimeout(callT);
  callT = setTimeout(() => (c.className = lo ? 'lo' : ''), ms);
};

export const pal = () => ACTS[game.run ? Math.min(game.run.d.act, 2) : 0].pal;
export const tint = (p) => {
  document.documentElement.style.setProperty('--sky', p.sky);
};
export let show_ = null;

export const arena = (id, theme, place = 'lot') => {
  const k = id + theme + place;
  const ar = makeArena(ARENA_PRESETS[id]);
  if (k !== game.arenaKey) {
    game.arenaKey = k;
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
export const whereAt = (f) =>
  (f.place ||= placeOf(
    f,
    game.run.d.act,
    (game.run.d.seed || 0) + (game.run.d.at?.[0] || 0) * 5 + (game.run.d.at?.[1] || 0) * 3 + game.run.d.act,
    game.run.d.at ? (game.run.d.at[0] < SEAM ? 0 : 1) : null,
  ));

export const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;
export let onStage = null;

export const show = (L, o = {}, reel = 0) => {
  onStage = L;
  if (!reel) endReel();
  const k =
    L.map((q) => q.avatar + JSON.stringify(q.spec.blade) + q.spec.colors + q.spec.tip + q.spec.core + (q.spec.look?.up || '')).join('|') +
    (game.run?.d.act || 0);
  if (k !== game.shown) {
    game.shown = k;
    game.view.load(L, pal());
  }
  portrait = o;
};

export const TURN = 0.0105;
export const wide = () => innerWidth > innerHeight;
export const mine = () => ({ spec: game.run.spec, avatar: game.run.d.build.avatar });
export const beside = () => show([mine()], { solo: 1 });

// ---------- actions: every button carries data-a="name:arg" ----------
export const acts = {};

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
export const unlock = () => {
  if (!game.muted && !sound.on) sound.start();
};
addEventListener('keydown', unlock, { once: true });
addEventListener('pointerdown', unlock, { once: true });

// ---------- title and choosing a top ----------
// Someone alone in the ring, filmed. Each cut goes through black, which hides the work of building them, and waits for the real model.
const film0 = document.createElement('div');

film0.id = 'dip';
film0.setAttribute('aria-hidden', 'true');
$('#gl').after(film0);
export const dip = (on) => film0.classList.toggle('on', on);

export const endReel = () => {
  game.cut++;
  clearTimeout(game.reelT);
  game.cur = null;
  dip(false);
  document.body.classList.remove('shade');
  if (game.view) game.view.cine = null;
};
