// What the tops do to each other, as light, sound and words.
import * as THREE from 'three';
import { hear } from './lesson.js';
import { BITS } from '../brawl.js';
import { pairOf } from '../gui.js';
import { clamp } from '../run.js';
import { GIMMICKS, METALS } from '../data.js';
import { INSTINCT } from '../instinct.js';
import { ABILITIES } from '../abilities.js';
import { fan, tag } from '../tag.js';
import { Energy } from '../energy.js';
import { Dome } from '../dome.js';
import { SHOW } from '../arenashow.js';
import { $, REDUCED, call, esc, game, sfx, show_, sound, stage } from './core.js';
import { wallSlam } from './blows.js';

export const pan = (b) => {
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
  slam: (e) => ({ magnet: 'Reeled in!', anchor: 'Bounced off!', ghost: 'Out of nowhere!' })[e.id] || 'Slam!',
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
};

const NAMED = { bump: 'Xtreme gate', wake: 'Sleeper wakes' };

// the big ones: the word on a band from its own side, with the avatar cut into it
export const shout = (kind, i, word, sub = '', o = {}) => {
  if (game.hush || !game.bt) return;
  const [a, b] = pairOf(game.bt.cfg.specs[i].colors);
  fan(kind, { word, sub, side: i, a, b, face: game.bt.F?.[i]?.avatar, ...o });
};

// what the arena has to say for itself: a warning first, then what it did
export function showSays(what, at) {
  const q = SHOW[show_.kind];
  if (!game.bt || game.bt.sta || game.bt.endT) return;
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
    sp = game.bt.cfg.specs[e.a];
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
    game.bt.W && (game.bt.W[e.a] = [e.p[0], e.p[1]]);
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

export const energy = new Energy(stage);
export const dome = new Dome();
energy.calm = REDUCED;

// how hard a meeting was, 0 to 1
const might = (e) => clamp((e.peak - 40) / 620, 0, 1);

export const cheer = (i) =>
  $('#c' + i)?.animate(
    [
      { filter: 'brightness(3)', scale: 1.12 },
      { filter: 'none', scale: 1 },
    ],
    500,
  );

function fanfare(e, sp) {
  if (e.k === 'split' && e.a < 2) (game.bt.apart ||= [0, 0])[e.a] = 1;
  const name = GIMMICKS[e.k]?.name || NAMED[e.k];
  if (!name || (e.k === 'barrier' && !e.on)) return;
  const key = e.a + e.k,
    seen = (game.bt.seen ||= {}),
    big = ['coil', 'split', 'twist', 'barrier'].includes(e.k);
  if (e.t - (seen[key] ?? -9) < (big ? 1.2 : 4)) return;
  seen[key] = e.t;
  tag(name, DID[e.k] || sp.name, ...pairOf(sp.colors), big, e.a ? 1 : 0);
  blast(e.p, sp, big);
  if (big) game.bt.slow = Math.max(game.bt.slow, 0.35);
  sfx.play('get');
  cheer(e.a ? 1 : 0);
}

// a fountain straight up, eight jets fanned round it, then a second volley a moment later
function blast(p, sp, big) {
  const run_ = game.bt,
    volley = (k) => {
      if (game.bt !== run_ || game.mode !== 'battle') return;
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

export function rings() {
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

export function ring(p, color, delay) {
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
    if (k >= 1 || game.mode !== 'battle') {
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

export const clearGoo = () => {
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
      x = e.at[0] + (P.getX(i) / 100) * w,
      y = e.at[1] + (P.getY(i) / 100) * w;
    game.bt.ar.floor(x, y, o);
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

export function events(to) {
  goo = goo.filter((q) => {
    if (to <= q.until) return true;
    stage.scene.remove(q.m);
    return false;
  });
  const pl = game.bt.pl,
    sp = pl.cfg.specs,
    own = (i) => pl.bodies[i]?.owner ?? 0;
  while (pl.evi < pl.ev.length && pl.ev[pl.evi].t <= to) {
    const e = pl.ev[pl.evi++];
    if (e.type === 'hit' && e.b >= 0) {
      if (e.t <= (pl.over?.t ?? 1e9)) game.bt.best = Math.max(game.bt.best, e.peak);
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
        if (e.t - (game.bt.wavT ?? -9) > 0.05) {
          game.bt.wavT = e.t;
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
      if (game.bt.f) wallSlam(e);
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
      if (e.a === 0) game.bt.shattered = true;
    } else if (e.type === 'gim' && e.k === 'arena') showUsed(e);
    else if (e.type === 'gim' && ['brink', 'saved', 'relock', 'solid', 'own'].includes(e.k)) lateSay(e);
    else if (e.type === 'click' && game.bt.f) lateSay(e);
    else if (e.type === 'gim') {
      if (e.id === 'ghost') game.bt.thin = [e.a, e.t + e.dur];
      if (e.k === 'ab' && e.id === 'slime') puddle(e);
      if (e.k === 'ab' && !e.a) hear(e);
      if (e.k === 'slam') {
        if (game.bt.f && !game.bt.far && e.a < 2)
          game.bt.f.slam(1 - e.a, 8, 34) && (game.bt.f.p[e.a].meter = Math.min(100, game.bt.f.p[e.a].meter + 20));
        stage.shake = 1;
        stage.sparks.emit(e.p, [0, 0, 0.5], 110, 2.4, 2800, 0.6, 0.3);
      }
      if (e.k === 'ab' || e.k === 'slam') {
        const q = sp[e.a];
        tag(GIMSAY[e.k](e), q.name, ...pairOf(q.colors), false, e.a ? 1 : 0);
        blast(e.p, q, false);
      } else if (e.k === 'dash') {
        if (!game.bt.far) game.bt.brawl?.dashed(e.a);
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
    } else if (e.type === 'pit') {
      const mine = !e.a;
      call(
        e.back ? (mine ? 'You climb back out' : 'They climb back out') : mine ? 'You are in the pocket' : 'They are in the pocket',
        '',
        e.back ? 1100 : 800,
        true,
      );
      if (e.back) {
        cheer(e.a);
        sfx.play('get');
        ring(e.p, sp[e.a].colors[2], 0);
      } else sfx.tone(300, 120, 0.25, 0.4, 'triangle');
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
  const q = game.bt.cfg.specs[e.a],
    mine = !e.a;
  if (e.k === 'solid') {
    game.bt.thin = null;
    return;
  }
  if (e.k === 'own') {
    energy.puff(e.a, e.p, 12, 14, 0.5, 1.5);
    sfx.tone(mine ? 620 : 420, mine ? 1100 : 760, 0.08, 0.16, 'square');
    if (mine) call(INSTINCT[e.id].name, '', 750, true);
    return;
  }
  if (e.k === 'brink') {
    game.bt.brink = { i: e.a, id: e.id, t: e.t, tried: 0 };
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
    const a = game.bt.ab.find((v) => mine && v.id === e.id);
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
    energy.puff(e.a, game.bt.pl.bodies[e.a].s, 8, 16, 0.5, 1.6);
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
