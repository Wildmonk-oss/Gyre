// The camera and the drawing of a live fight.
import * as THREE from 'three';
import { lipAt } from '../stadiums.js';
import { clamp } from '../run.js';
import { game, sfx, show_, stage } from './core.js';
import { film } from './prep.js';
import { FOV0, cam, camPlace, seatOf } from './battle.js';
import { dome, energy, ring, shout, showSays } from './events.js';
import { LIVE_PACE, flipOf, gapOf } from './stasis.js';
import { slabStep } from './blows.js';
import { lipHud, overHud } from './fighthud.js';

// what floats over the arena: a marker on your fighter, and the clock while time is stopped
export const scr = (p) => {
  const v = new THREE.Vector3(p[0] * 100, p[1] * 100, p[2] * 100).project(stage.cam);
  return [clamp(((v.x + 1) / 2) * innerWidth, 40, innerWidth - 40), clamp(((1 - v.y) / 2) * innerHeight, 60, innerHeight - 60)];
};

// the lips follow the same clock as the physics, so they are right whatever has been rewound. A lip blinks before it moves
export const lipPose = () =>
  (stage.lips || []).forEach((q, i) => {
    const up = (q.up = lipAt(i, game.bt.pl.t, game.bt.ar.cfg.seq));
    q.B.scale.z = q.low + (1 - q.low) * up;
    q.B.visible = up > 0.02;
    q.m.emissiveIntensity = 0.18;
    if (q.decal) q.decal.opacity = 0.22 + 0.75 * (1 - up);
  });

// The tightest seat a wide screen allows: the ring and its side pockets reach from edge to edge, so there is nothing but arena beside it. A wider
// screen sits lower, because the ring has to stay between the bars above and the bottom of the picture
const seats = {};
export function seat(ar, asp, low) {
  const key = [ar.cfg.name, asp.toFixed(3), low].join();
  if (seats[key]) return seats[key];
  const side = [],
    at = (a, r, z) => [Math.cos(a) * r * 100, Math.sin(a) * r * 100, z];
  for (let i = 0; i < 72; i++)
    side.push(at((i / 72) * Math.PI * 2, ar.polar((i / 72) * Math.PI * 2, ar.R) + 0.004, (ar.wall?.top || 0) * 100));
  if (ar.tub)
    for (const [a, w] of ar.gap) for (let i = 0; i <= 6; i++) side.push(at(a + (w * i) / 6, ar.polar(a + (w * i) / 6, ar.tub.back), 0));
  const T = 0.2867,
    ring = side.slice(0, 72),
    top = low ? 0.62 : 0.74,
    foot = low ? -0.72 : -0.62;
  let best = null;
  // from the highest seat down: how much of the width each can fill. A lower one is only taken for being clearly fuller
  for (let el = 0.66; el >= 0.36; el -= 0.02) {
    const c = Math.cos(el),
      s = Math.sin(el),
      deep = (p, d, ty) => d + (p[1] - ty) * c - (p[2] - 4) * s,
      y = (p, d, ty) => ((p[1] - ty) * s + (p[2] - 4) * c) / (deep(p, d, ty) * T);
    for (let d = 28; d < 130; d += 0.5) {
      // where to look, so that the front of the ring sits on its line
      let lo = -30,
        hi = 25;
      const low = (ty) => Math.min(...ring.map((p) => (deep(p, d, ty) > 12 ? y(p, d, ty) : -9)));
      for (let k = 0; k < 18; k++) {
        const m = (lo + hi) / 2;
        if (low(m) > foot) lo = m;
        else hi = m;
      }
      const wide = Math.max(...side.map((p) => (deep(p, d, lo) > 12 ? Math.abs(p[0]) / (deep(p, d, lo) * T * asp) : 9)));
      if (wide > 0.99 || ring.some((p) => y(p, d, lo) > top)) continue;
      if (!best || wide > best.wide + 0.03) best = { el, dist: d, tx: 0, ty: lo, tz: 4, wide };
      break;
    }
  }
  return (seats[key] = best || { el: 0.6, dist: 66, tx: 0, ty: -0.5, tz: 4.6 });
}

// one fixed seat, with the whole ring in frame and its wide exit toward you. Only a hard blow shakes it
export function liveCam(dt) {
  const ar = game.bt.ar,
    R = ar.R * 100 * (ar.cfg.shape === 'oval' ? 1.12 : 1),
    asp = stage.W / stage.H,
    tall = asp < 1,
    low = !tall && innerHeight <= 520;
  game.view.zoom = null;
  game.view.punch = 0;
  cam.az = -Math.PI / 2;
  cam.el = tall ? 0.92 : 0.6;
  cam.tx = 0;
  cam.ty = tall ? 1 : -0.5;
  cam.tz = tall ? -2 : 4.6;
  if (tall) cam.dist = Math.max(((2 * R * Math.sin(cam.el) + 9 * Math.cos(cam.el)) / 0.573) * 1.2, (2 * R) / (0.573 * asp));
  else Object.assign(cam, seat(ar, asp, low));
  if (tall && innerHeight < 780 && !document.body.classList.contains('touch'))
    cam.ty += ((38 / innerHeight) * cam.dist * 0.573) / Math.sin(cam.el);
  /* a short upright window: clear of the score */ stage.shake = Math.min(1, Math.max(stage.shake, game.view.shake));
  game.view.shake *= Math.exp(-dt * 8);
  camPlace(ar);
  // still on its way in from the tunnel: the seat is where the camera is going, not where it is
  if (game.bt.fly?.cam) {
    const c = stage.cam,
      f0 = FOV0,
      C = game.bt.fly.cam(game.bt.pl.bodies, { p: c.position.toArray(), l: [cam.tx, cam.ty, cam.tz], fov: f0 }, tall);
    if (!C) {
      game.bt.fly = null;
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
export function landed() {
  const B = game.bt.pl.bodies;
  game.bt.scale = LIVE_PACE;
  film('drop', false);
  stage.shake = 0.8;
  dome.close();
  sfx.play('quake');
  sfx.tone(120, 32, 0.6, 0.7, 'triangle');
  for (let i = 0; i < 2; i++) {
    const s = B[i]?.s;
    if (!s) continue;
    const p = [s[0], s[1], s[2]],
      C = game.bt.cfg.specs[i].colors;
    stage.sparks.emit(p, [s[3] * 0.5, s[4] * 0.5, 0.55], 110, 1.7, 2900, 0.7, 0.35);
    ring(p, C[2], 0);
    ring(p, '#ffffff', 70);
    dome.hit(p[0], p[1], 0.5);
  }
  shout('big', 0, game.score > 0.93 ? 'Perfect launch' : 'Launch', game.bt.cfg.specs[0].name);
}

export function liveDraw(dt) {
  const f = game.bt.f,
    pl = game.bt.pl,
    B = pl.bodies;
  if (B.length < 2) return;
  let gone = 0;
  for (let i = 0; i < 2; i++) if (B[i].s[2] < -0.035 || !isFinite(B[i].s[0])) gone |= 1 << i;
  if (pl.over && pl.t > pl.over.t && pl.over.how !== 'Spin out' && pl.over.how !== 'Time' && pl.over.winner >= 0 && game.bt.endT > 0.5)
    gone |= 1 << (1 - pl.over.winner);
  {
    if (!game.bt.sta && !game.bt.endT) f.stand(gapOf(), flipOf());
    if (game.bt.endT) f.stand(gapOf());
  }
  const S = game.bt.sta,
    W = game.bt.brawl;
  game.view.toneOf = (q) => f.tone(q);
  game.view.seat = (i) => (game.foe.versus ? seatOf(i) : i);
  game.view.live(dt, f, B, game.bt.ar, {
    on: !!S,
    k: f.q ? { special: 0.3, brace: 0.3, lock: 0.5, chain: 1, burst: 0.08 }[f.q.role] : f.stop > 0 ? 0.08 : 1,
    gone,
    W: game.bt.W,
    H: game.bt.Hz,
    show: game.bt.show,
    ice: S && { ang: [W.way(0), W.way(1)], f: [0, 1].map((i) => W.launch(i, S.ko === i) / 3.4), left: 1 - S.t / S.len },
  });
  slabStep(game.bt.sta && f.stop <= 0 ? dt : 0);
  game.view.pop = Math.max(0, (game.view.pop || 0) - dt * 7.5);
  overHud();
  lipHud(dt);
  if (stage.placeU) stage.placeU.t.value += dt;
  show_?.step(dt, pl.t, !!S, showSays);
  {
    const s = pl.stat(pl.t),
      m = game.bt.max || [];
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
