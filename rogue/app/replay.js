// The replay: anything that ends with a top off the ring or in pieces is shown again, twice. Out of the recording, so it is exactly what happened.
import { FINISH } from '../stadiums.js';
import { clearTag } from '../tag.js';
import { $, esc, game, hud, sfx, show_, sound, stage } from './core.js';
import { cam, camPlace } from './battle.js';
import { clearGoo, dome, energy, pan, shout } from './events.js';
import { score_ } from './fighthud.js';
import { lipPose } from './fightview.js';
import { finish } from './result.js';
import { pads } from './pads.js';
import { setup } from './options.js';

const REPLAY = 7000;
const SHOT = 2900;

export function replay() {
  const pl = game.bt.pl,
    o = pl.over,
    p = o.p || [0, -0.2, 0],
    a = Math.max(0, game.bt.thaw || 0, o.t - 2.1),
    b = Math.max(a + 0.3, Math.min(pl.len, o.t + 1.05));
  game.bt.rep = { at: performance.now(), a, b, o, k: game.bt.fin_, ang: Math.atan2(p[1], p[0]), shot: 0, t: a };
  clearTag();
  clearGoo();
  game.view.fx.clear();
  $('#finish')?.remove();
  document.body.classList.add('replay');
  const d = document.createElement('div');
  d.id = 'rep';
  d.innerHTML = `<i></i><b>Replay</b><span>${FINISH[game.bt.fin_][0]}</span><small>${pads.show ? 'Any button' : document.body.classList.contains('touch') ? 'Tap' : 'Any key'} to skip</small><i></i>`;
  hud.append(d);
  sfx.tone(1500, 160, 0.3, 0.25, 'sawtooth');
  sfx.noise(3200, 0.25, 0.3, 0.5, 'highpass');
  repCue(a);
}

const repCue = (t) => {
  const pl = game.bt.pl;
  pl.seek(t);
  game.bt.rep.boom = 0;
  dome.whole();
  dome.close(true);
  stage.shake = 0;
  game.bt.prev = {};
};

export const repOver = () => {
  document.body.classList.remove('replay');
  $('#rep')?.remove();
  game.bt.rep = null;
  finish();
};

for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    (e) => {
      if (game.bt?.rep && !e.repeat && !setup.shown && performance.now() - game.bt.rep.at > 350) {
        e.preventDefault();
        e.stopPropagation();
        repOver();
      }
    },
    true,
  );

export function replayTick(dt) {
  const R = game.bt.rep,
    pl = game.bt.pl,
    o = R.o,
    ar = game.bt.ar,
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
  game.view.zoom = null;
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

export function finishCard(name, pts, w, k = '') {
  const d = document.createElement('div');
  d.id = 'finish';
  d.className = `${k} ${w === 0 ? 'mine' : w === 1 ? 'theirs' : ''}`;
  d.innerHTML = `<b>${name}</b><span>${w < 0 ? 'No points. Go again.' : `${pts} point${pts > 1 ? 's' : ''} to ${esc(game.bt.cfg.specs[w].name)}`}</span>`;
  hud.append(d);
  if (w >= 0) {
    d.classList.add('told');
    shout(k === 'xtreme' ? 'max' : 'big', w, name, d.lastChild.textContent, { ms: 2100 });
  }
  score_();
}
