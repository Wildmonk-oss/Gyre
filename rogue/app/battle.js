// The battle: the worker that works it out, the tunnel, the camera, and the clock that plays it back.
import * as THREE from 'three';
import { ARENA_PRESETS } from '../../physics.js';
import { Player } from '../../player.js';
import { BITS } from '../brawl.js';
import { pairOf } from '../gui.js';
import { Run, clamp, fighter } from '../run.js';
import { BEST } from '../bake.js';
import { AVATARS, STARTERS } from '../data.js';
import { LAUNCHERS, launchPower } from '../launch.js';
import { THEMES, pitOpen } from '../stadiums.js';
import { coolOf } from '../abilities.js';
import { emblemTexture } from '../art.js';
import { clearTag, fan, readyFace, tag } from '../tag.js';
import { TUNNEL } from '../tunnel.js';
import { Drop } from '../drop.js';
import { Mirror } from '../net.js';
import { $, REDUCED, arena, call, esc, game, hud, save, sfx, sound, stage, ui, whereAt, wide } from './core.js';
import { aim, film, newMatch, prep, pull, stance, traced } from './prep.js';
import { battleHud, hudBattle, used } from './spinhud.js';
import { cheer, clearGoo, dome, energy, events, pan, rings, shout } from './events.js';
import { LEAVE, LIVE_PACE, feet, liveFight, liveRate, liveSet, sight } from './stasis.js';
import { clearSlabs } from './blows.js';
import { replay, replayTick } from './replay.js';
import { landed, liveCam, liveDraw } from './fightview.js';
import { finish } from './result.js';
import { netKey } from './online.js';
import { farFight, farRate, netBout, netPulls, netSet, netSnap, passOn } from './netfight.js';

export const LANE = ['#2f8fff', '#f0442c'];
let jid = 0;
const LC = LANE.map((c) => new THREE.Color(c));
export const cam = { az: -1.4, el: 0.7, dist: 62, tx: 0, ty: 0, tz: 1 };

// the physics, if it is this browser that runs it (two screens: only one of them does)
export const phys = (m) => {
  if (!game.bt?.far) game.worker?.postMessage(m);
};

export const duo = () => !!game.foe?.versus && !game.foe.net; // duo: two players on this one screen
// two people, on one screen or two: who is P1 and who is P2. Online the one who was called is P1, so both screens say the same
export const people = () => !!game.foe?.versus;
export const seatOf = (i) => (game.foe.net && !game.net?.host ? 1 - i : i);
export const badge = (i, more = '') => (people() ? `<i class="pn p${seatOf(i) + 1}">P${seatOf(i) + 1}${more}</i>` : '');

// The round has been called and scored. An ability pressed in its last moment may still come back from the worker with another ending: that one no longer counts, on either screen.
function tooLate(m) {
  if (!game.bt.endT || m.err) return false;
  if ('used' in m) {
    game.bt.deaf ||= m.cut != null;
    const no = { used: m.used, i: m.i, ok: false, cut: null };
    if (game.bt.mir) passOn(no);
    if (!m.i) used(m.used, false);
    return true;
  }
  if ('cut' in m) game.bt.deaf = true;
  return !!game.bt.deaf;
}

export const mkWorker = () => {
  const w = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' });
  w.onmessage = (e) => {
    const m = e.data;
    if ('path' in m) return traced(m);
    if (!game.bt || m.id !== game.bt.id || tooLate(m)) return;
    if (game.bt.mir && !game.bt.far) passOn(m);
    if ('used' in m) {
      if (m.cut != null) {
        game.bt.pl.cut(m.cut);
        game.bt.slow = Math.max(game.bt.slow, 0.45);
      }
      if (!m.i) used(m.used, m.ok, m.cut);
      return;
    }
    if ('cut' in m) {
      game.bt.pl.cut(m.cut);
      if (m.tag && game.bt.place) game.bt.place.at = m.cut;
      return;
    }
    if (m.err) {
      console.error(m.err);
      game.bt.err = m.err;
      return;
    }
    game.bt.pl.push(m.chunk);
  };
  w.onerror = (e) => {
    console.error('worker', e.message || e);
    if (game.bt) game.bt.err = 'worker';
  };
  return w;
};

// The loading screen: both fighters, live, floating in front of a split screen (FightView.duo). The heavy work is done beforehand or in slivers, so they
// keep moving. The arena's first few frames are drawn underneath and painted over, and then it cuts across.
// It stays up until the worker has the whole stretch up to the next clash (or the end), and comes back after every clash for the one after.
const VEIL = { min: 2600, again: 1600, most: 15000, at: 0 }; // shortest time on screen before the first stretch and before later ones, and the longest wait for a stretch that will not end, in ms

export async function warmUp() {
  const me = (game.warming = {}),
    stop = () => game.warming !== me || game.mode === 'load' || game.mode === 'battle';
  try {
    stage.setTops([STARTERS[0], STARTERS[3]].map((q) => Run.start(q.id, 7).spec));
    stage.cam.position.set(10, -50, 45);
    stage.cam.lookAt(0, 0, 1);
    stage.cam.updateMatrixWorld();
    await stage.prime();
    if (!stop()) await game.view.prime();
    // not while five fighters are stepping out of the circle: that wants every frame it can get
    const later = async () => {
      while (!stop() && $('.ritual')) await new Promise((q) => setTimeout(q, 200));
      return stop();
    };
    if (!(await later())) await stage.warm(later);
  } catch (x) {
    console.error(x);
  }
  if (game.warming === me) game.warming = null;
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
  const [a, b] = pairOf(game.foe.build.colors);
  clearTag();
  fan('max', {
    word: AVATARS[game.foe.build.avatar].name,
    sub: `${game.foe.rival} sends`,
    side: 1,
    a,
    b,
    face: game.foe.build.avatar,
    ms: 1500,
    y: wide() ? 0.8 : 0.8,
  });
  $('#tag')?.classList.add('reveal');
};

export const shotEnd = () => {
  shot = null;
  film('tun', false);
  film('dark', false);
};

export function shotFrame(dt) {
  if (!shot || REDUCED || !game.view.men[0] || !game.view.tops[0]) return;
  const H = TUNNEL * 0.8;
  shot.t += shot.t < TUNNEL * 0.5 ? dt : (H - shot.t) * (1 - Math.exp(-dt * 0.9));
  if (shot.t > 0.12) sent();
  game.view.frame(dt, null, { duo: 1, tun: shot.t });
}

export async function battle() {
  clearGoo();
  clearSlabs();
  game.lg = game.lg2 = null;
  game.view.still();
  for (const c of ['cine', 'wind', 'go', 'arrive']) film(c, false);
  game.mode = 'load';
  game.warming = null;
  ui.innerHTML = '';
  hud.innerHTML = '';
  game.bt = null;
  seatFov();
  film('drop', false);
  const gear = LAUNCHERS[game.run.d.launcher],
    look = THEMES[game.foe.theme].pal,
    cfg = {
      ...game.run.battle(game.foe, { ...pull(), power: launchPower(game.run.d.launcher, game.score), shaky: (1 - game.score) * gear.aim }),
      live: true,
      versus: !!game.foe.versus,
    };
  if (game.foe.versus)
    cfg.pulls = [game.score, game.score2].map((v, i) => ({
      stance: i ? BEST[BITS[game.foe.build.tip].type] : stance,
      angle: i ? undefined : aim?.a,
      power: launchPower(game.run.d.launcher, v),
      shaky: 1 - v,
    }));
  if (game.foe.net) netPulls(cfg);
  game.view.load(
    cfg.specs.map((s, i) => ({ spec: s, avatar: [game.run.d.build, game.foe.build][i].avatar })),
    look,
  );
  game.view.home(game.foe.theme, look, emblemTexture(game.foe.theme));
  game.shown = 'battle';
  for (const q of [game.run.d.build, game.foe.build]) readyFace(q.avatar);
  shotStart();
  await new Promise((q) => setTimeout(q, 30));
  call('Coil release', esc(cfg.specs[0].name), 1100, true);
  tag(
    'Coil release',
    cfg.specs[0].name,
    ...pairOf(cfg.specs[0].colors),
  ); /* unseen: the browser gets the lettering and the graffiti ready */
  if (REDUCED) sent();
  game.ringFor = null;
  const ar = arena(game.foe.arena, game.foe.theme, whereAt(game.foe)),
    F = [
      game.foe.versus ? fighter(game.run.d.build, cfg.specs[0]) : game.run.me(cfg.specs[0]),
      fighter(game.foe.build, cfg.specs[1], { pow: game.foe.pow, hp: game.foe.hp }),
    ];
  save();
  game.worker ||= mkWorker();
  game.bt = {
    id: ++jid,
    cfg,
    ar,
    pl: new Player(cfg, ar),
    F,
    hp: F.map((f) => f.max),
    meter: [game.score > 0.9 ? gear.spirit : 0, game.foe.versus && game.score2 > 0.9 ? gear.spirit : 0],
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
    ab: game.run.d.build.items.map((id) => ({ id, at: 0.5, cd: coolOf(id, game.run.d.build.tip) })),
    ...(game.foe.net ? { r: netKey(), mir: new Mirror(), out: [], far: game.net.host ? null : [], snapAt: 0 } : null),
  };
  liveSet();
  if (game.foe.net) netBout();
  stage.fadeReset();
  stage.over = null;
  energy.begin([game.run.d.build.avatar, game.foe.build.avatar]);
  dome.fit(ar, look, ((game.foe.match ||= newMatch()).cracks ||= []));
  const me = game.bt;
  phys({ fn: 'bake', id: me.id, cfg });
  rings();
  stage.setTops(cfg.specs, true);
  if (game.run.d.worn) stage.age(0, { n: game.run.d.wins + game.run.d.losses, w: game.run.d.worn, m: [] });
  stage.trail.clear();
  for (const k of ['sparks', 'debris', 'dust', 'shards']) stage[k].clear();
  stage.mk = null;
  sound.setup(cfg.specs, ARENA_PRESETS[game.foe.arena]);
  sound.lid(!!ar.lid);
  Object.assign(cam, { az: -1.4, el: 0.8, dist: stage.W < stage.H ? 112 : 74, tx: 0, ty: 0, tz: 1 });
  await Promise.race([
    stage
      .prime()
      .then(() => stage.warm(() => me !== game.bt))
      .then(() => game.view.chill(() => me !== game.bt))
      .catch((x) => console.error(x)),
    new Promise((q) => setTimeout(q, 15000)),
  ]);
  if (me !== game.bt) return;
  clearTag();
  game.mode = 'battle';
  battleHud();
  cheer(0);
  cheer(1);
}

function battleCam(dt) {
  const pl = game.bt.pl,
    ar = game.bt.ar,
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
  game.bt.q = (game.bt.q || 0) + ((P ? 1 : 0) - (game.bt.q || 0)) * (1 - Math.exp(-dt * (P ? 7 : 1.6)));
  if (P) game.bt.P = P;
  const q = game.bt.q * 0.5,
    H = game.bt.P || [0, 0];
  const tall = stage.W < stage.H,
    low = !tall && innerHeight < 520,
    m = tall ? 0.94 : 0.88,
    z = low ? 1.22 : 1,
    qq = tall ? q * 0.4 : q;
  const gx = x * m * (1 - qq) + H[0] * S * qq,
    gy = y * m * (1 - qq) + H[1] * S * qq,
    gd = clamp((sp * (tall ? 2.8 : 2.6) + 22) * fit, 29 * fit, 68 * fit) * (1 - (tall ? 0.08 : 0.26) * game.bt.q) * z,
    a = 1 - Math.exp(-(2.2 + 3 * game.bt.q) * dt);
  cam.tx += (gx - cam.tx) * a;
  cam.ty += (gy - cam.ty) * a;
  cam.dist += (gd - cam.dist) * a;
  cam.el += (0.52 + sp * 0.008 - cam.el) * a;
  cam.az += dt * 0.07;
  cam.tz = 1;
  camPlace(ar);
}

export function camPlace(ar) {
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
  const j = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : stage.shake * (game.bt?.f ? 0.36 : 0.16),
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
const PACE = 0.45;

const BRACE = 0.24;
export const FOV0 = stage.cam.fov;
export const seatFov = () => {
  stage.cam.fov = FOV0;
  stage.cam.updateProjectionMatrix();
};

export function battleTick(dt) {
  // the shot down the tunnel. Any key or a tap cuts it short
  if (game.bt.tun != null) {
    game.bt.tun += dt;
    if (game.bt.tun > 0.12) sent();
    if (game.bt.tun < TUNNEL) return game.view.frame(dt, null, { duo: 1, tun: game.bt.tun });
    game.bt.tun = null;
    document.body.classList.remove('tun');
    clearTag();
    game.view.white = 0.85;
    game.view.fx.clear();
    sfx.noise(5200, 0.6, 0.95, 0.5, 'bandpass', 0, 420);
    sfx.tone(420, 90, 0.9, 0.3, 'sawtooth');
    film('drop', true);
    game.view.lines(620, game.bt.cfg.specs[0].colors[0]);
    game.bt.fly = 'new';
  }
  if (game.bt.fly?.t != null && !game.bt.fly.done) {
    game.bt.fly.t += dt;
    if (game.bt.fly.done) landed();
  } else if (game.bt.fly?.t != null) game.bt.fly.t += dt;
  const air = game.bt.fly === 'new' || (game.bt.fly && !game.bt.fly.done);
  if (air) game.bt.scale = 0;
  if (game.bt.rep) return replayTick(dt);
  if (game.bt.sta) game.bt.thaw = game.bt.pl.t;
  const pl = game.bt.pl;
  if (game.bt.err) {
    shotEnd();
    call('The simulator tripped', 'Replaying this battle', 1800, true);
    game.bt = null;
    game.worker?.terminate();
    game.worker = null;
    game.arenaKey = '';
    setTimeout(prep, 1500);
    game.mode = 'load';
    return;
  }
  if (!pl.ch.length) return;
  const lead = pl.len - pl.t;
  let sim = 0;
  const hid = game.bt.veil > 0,
    ready = pl.done,
    up = performance.now() - VEIL.at;
  if (game.bt.wait && (ready || (game.bt.f ? lead > 0.05 : hid ? up > VEIL.most && lead > 4 : lead > 0.12))) game.bt.wait = false;
  else if (!game.bt.wait && lead < 0.02 && !ready) game.bt.wait = true;
  // behind the loading screen the clock stands still while the first few frames are drawn
  if (hid && (game.bt.veil > 1 || (!game.bt.wait && up > (game.bt.n ? VEIL.again : 950) && netSet()))) {
    game.bt.veil--;
  }
  if (game.bt.f && !hid) {
    game.bt.far ? farFight(dt) : liveFight(dt);
    if (game.bt.mir && !game.bt.far) netSnap();
  }
  if (game.bt.f && !hid && !air && !game.bt.sta) sight(dt);
  const want = air
    ? 0
    : game.bt.far && !hid
      ? farRate(lead)
      : game.bt.f
        ? liveRate(lead)
        : game.bt.slow > 0
          ? 0.3
          : pl.over && pl.t > pl.over.t - 0.15 && pl.t < pl.over.t + 0.4
            ? 0.3
            : game.bt.x === 1 && brace(pl)
              ? BRACE
              : Math.min(PACE * game.bt.x, ready ? 9 : clamp(lead * 3, 0.15, 2));
  game.bt.scale +=
    (want - game.bt.scale) * Math.min(1, dt * (game.bt.f ? (want < game.bt.scale ? 60 : 22) : want < game.bt.scale ? 24 : 5));
  if (!hid) game.bt.slow -= dt;
  if (hid) pl.sample();
  else if (!game.bt.wait) {
    const t0 = pl.t;
    pl.t = Math.min(
      pl.len,
      pl.t + dt * game.bt.scale,
      game.bt.far && game.bt.host && !game.bt.host.k && !game.bt.loose ? Math.max(t0, game.bt.host.t) : 1e9,
    );
    sim = pl.t - t0;
    pl.sample();
    if (game.bt.fly === 'new' && pl.bodies.length > 1)
      game.bt.fly = new Drop(
        pl.bodies,
        game.bt.ar,
        [0, 1].map((i) => game.bt.cfg.pulls[i].stance),
        LIVE_PACE,
        (stage.room || 92) / 100,
      );
    if (air && game.bt.fly.pose) game.bt.fly.pose(pl.bodies);
    events(pl.t);
    const p = game.bt.ar.cfg.pit;
    stage.pit(!!p && pitOpen(p, pl.t));
  }
  if (hid && game.bt.veil === 1 && game.bt.under) return shotFrame(dt);
  if (hid && game.bt.veil === 1) game.bt.under = 1;
  sound.feed(pl, sim > 0 ? game.bt.scale : 0, sim > 0, pan);
  if (sim > 0)
    for (const b of pl.bodies) {
      const q = game.bt.prev[b.id],
        s = b.s;
      if (b.piece == null && b.active && s[2] < 0.06 && q && Math.hypot(s[0] - q[0], s[1] - q[1]) < 0.03) {
        const l = LC[b.owner];
        stage.trail.line(q[0], q[1], s[0], s[1], 0.07, { r: l.r * 0.3, g: l.g * 0.3, b: l.b * 0.3 }, 0.02);
      }
      game.bt.prev[b.id] = [s[0], s[1]];
    }
  if (game.bt.f && !hid && pl.bodies.length) feet(dt);
  game.bt.f && !hid ? liveCam(dt) : battleCam(hid ? 0 : dt);
  stage.fadeStep(dt);
  if (game.bt.f && !hid) liveDraw(dt);
  stage.shapes(pl);
  stage.marks(pl, pl.cfg.specs);
  stage.ripple(pl);
  stage.slide(pl.table);
  stage.lidPose(pl);
  stage.frame(pl, { shutter: (Math.max(air ? LIVE_PACE : game.bt.scale, 0.0008) / 60) * 0.55, dt, simDt: sim });
  hudBattle();
  if (hid && game.bt.veil) shotFrame(dt);
  if (hid && !game.bt.veil) {
    if (game.bt.f && !REDUCED && !game.bt.shot) {
      game.bt.shot = 1;
      game.bt.tun = shot?.t || 0;
      shot = null;
      clearTag();
      return game.view.frame(0, null, { duo: 1, tun: game.bt.tun });
    }
    shotEnd();
    if (game.bt.n) {
      game.bt.scale = 0.1;
      stage.shake = 1;
    } else if (!game.bt.shot) shout('big', 0, game.score > 0.93 ? 'Perfect launch' : 'Launch', game.bt.cfg.specs[0].name);
  }
  // three seconds after it is decided, whatever is still rolling about, we are gone. By the clock on the wall, so a slow machine waits no longer than a fast one
  if (pl.over && pl.t >= pl.over.t - 0.01) {
    game.bt.cut ??= performance.now();
    const been = performance.now() - game.bt.cut,
      again = game.bt.f && ['xtreme', 'over', 'burst'].includes(game.bt.fin_);
    if (
      again
        ? been > 1900 && (pl.done || been > LEAVE)
        : been > LEAVE || (pl.done && (game.bt.f ? game.bt.endT > 2.4 : pl.t >= Math.min(pl.len, pl.over.t + 1.9) - 1e-6))
    )
      again ? replay() : finish();
  }
}
