// The live fight: when time may stop, stopping it, the fight over the frozen tops, and letting it all go again.
import { Brawl, STASIS, exitFrom } from '../brawl.js';
import { FINISH, finishOf } from '../stadiums.js';
import { Brain, Fight, NONE } from '../fight.js';
import { clamp } from '../run.js';
import { other } from '../net.js';
import { $, call, game, music, sfx, stage } from './core.js';
import { habit, newMatch } from './prep.js';
import { duo, phys } from './battle.js';
import { dome, energy, ring, shout } from './events.js';
import { clearSlabs } from './blows.js';
import { finishCard } from './replay.js';
import { hudQte, keysHud } from './fighthud.js';
import { H2, down, down2, input, input2 } from './input.js';
import { bothHear, netSnap } from './netfight.js';

// Real seconds against the tops' own: a little slower than life, so a blow can be read, quicker for a moment after a big one so the knock flies.
export const LIVE_PACE = 0.95;

export const LEAVE = 3000;

export function liveSet() {
  const m = (game.foe.match ||= newMatch()),
    F = game.bt.F.map((f, i) => ({ ...f, meter: Math.min(100, game.bt.meter[i] + (m.spirit?.[i] || 0)) }));
  F[1].twist = game.foe.twist;
  F[1].style = habit() ? game.foe.build.style : null;
  game.bt.live = m;
  game.bt.f = new Fight(F[0], F[1], {
    live: 1,
    human: 0,
    both: !!game.foe.versus,
    slots: [3, game.foe.type === 'boss' ? 4 : 3],
    lvl: game.foe.ai,
    ease: (1.3 - 0.15 * Math.min(2, game.run.d.act)) * (document.body.classList.contains('touch') ? 1.15 : 1),
  });
  game.bt.W = null;
  game.bt.stick = null;
  game.bt.show = 0;
  game.bt.brain = new Brain(game.foe.ai, Math.random, F[1].style);
  game.bt.brawl = new Brawl(
    game.bt.f,
    game.bt.cfg.specs.map((s) => s.tip),
    game.bt.cfg.specs.map((s) => s.rule),
  );
  game.bt.brawl.steal = [
    (game.bt.F[0].avatar === 'tidecoil' ? 1.4 : 1) * (game.run.has('leech') ? 2 : 1),
    game.bt.F[1].avatar === 'tidecoil' ? 1.4 : 1,
  ];
  game.bt.sta = null;
  game.bt.since = 0;
  game.bt.fly = 0;
  game.bt.acc = 0;
  game.bt.endT = 0;
  game.bt.froze = 0;
  game.view.ice = null;
  stage.ice = 0;
  game.hit = {};
  down.clear();
  game.view.zoom = null;
}

export const gapOf = () =>
  game.bt.W ? Math.hypot(game.bt.W[1][0] - game.bt.W[0][0], game.bt.W[1][1] - game.bt.W[0][1]) * STASIS.size : 10;
export const apart = () => {
  const [a, b] = game.bt.pl.bodies;
  return Math.hypot(b.s[0] - a.s[0], b.s[1] - a.s[1]);
};

// is the camera behind them? Then left and right swap, with some slack so it does not flutter
export const flipOf = () => {
  const [a, b] = game.bt.W || [
      [0, 0],
      [1, 0],
    ],
    e = stage.cam.matrixWorld.elements,
    x = b[0] - a[0],
    y = b[1] - a[1],
    k = (e[0] * x + e[1] * y) / (Math.hypot(x, y) + 1e-6);
  return k < -0.22 ? true : k > 0.22 ? false : !!game.bt.f.flip;
};

export const liveRate = (lead) => {
  const pl = game.bt.pl;
  if (game.bt.sta) return 0;
  if (game.bt.brink)
    return Math.min(
      game.bt.brink.tried === 2 || (game.bt.brink.i && !game.foe.versus) ? 0.5 : document.body.classList.contains('touch') ? 0.22 : 0.26,
      clamp(lead * 20, 0.02, 2),
    );
  let k = LIVE_PACE * game.bt.x;
  if (pl.over && pl.t > pl.over.t - 0.02) k = game.bt.endT < 1 ? 0.16 : 0.6;
  else if (game.bt.snap > 0) k = 0.02;
  else if (game.bt.slow > 0) k = 0.35;
  return Math.min(k, clamp(lead * 20, 0.02, 2));
};

const up = (i) => {
  const b = game.bt.pl.bodies[i];
  return (b.active || game.bt.apart?.[i]) && b.s[2] > -0.02;
};
export const wrap = (a) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;

// asked for too soon: say how long, instead of doing nothing
function waitSay() {
  const s = STASIS.again - game.bt.since;
  if (s <= 0 || game.bt.endT) return false;
  call(`Freeze in ${Math.ceil(s)}`, '', 500, true);
  return true;
}

// may time be stopped right now?
export const mayFreeze = () =>
  !game.bt.brink &&
  !game.bt.thin &&
  game.bt.began &&
  !game.bt.sta &&
  !game.bt.endT &&
  game.bt.froze &&
  game.bt.since > STASIS.again &&
  apart() < STASIS.reach &&
  up(0) &&
  up(1);

// ---- stasis: time stops, and the fighters come out of the metal ----
function burstOut(i, out) {
  const B = game.bt.pl.bodies[i].s,
    c = game.bt.cfg.specs[i].colors,
    p = [B[0], B[1], B[2] + 0.01];
  stage.sparks.emit(p, [0, 0, 1.1], out ? 130 : 60, out ? 2 : 1.2, 3000, 0.8, 0.4);
  ring(p, c[2], 0);
  if (out) ring(p, c[0], 90);
  energy.column(i, [B[0], B[1], B[2]], out);
}

export function freeze(by) {
  music.grab();
  if (game.bt.mir && !game.bt.far) {
    game.bt.out.push({ z: other(by) });
    game.bt.mir.fresh();
  }
  const f = game.bt.f,
    w = game.bt.brawl,
    Z = STASIS.size,
    B = game.bt.pl.bodies,
    o = [0, 0, 0, 0];
  game.bt.froze++;
  w.open();
  {
    const s = game.bt.pl.stat(game.bt.pl.t);
    f.shells = [];
    w.pins = [0, 1].map((i) => Math.min(2, Math.round((s?.[i].lock || 0) * 3)));
  }
  game.bt.W = [0, 1].map((i) => [B[i].s[0], B[i].s[1]]);
  f.stand(gapOf(), false);
  for (const q of f.p) {
    q.vel = null;
    q.v = 0;
    q.buf = null;
    q.dv = null;
    if (q.st === 'ko') q.guard = 100;
    f.go(q, 'idle');
  }
  f.P = game.bt.W.map((p) => [p[0] * Z, p[1] * Z]);
  game.bt.P0 = null;
  f.slabs = [];
  for (const q of f.p) q.run = 0;
  f.out = (i) =>
    exitFrom(
      game.bt.ar,
      stage.fades?.map((F) => F.v),
      game.bt.pl.bodies[i].s,
    );
  w.T = f.P.map((p) => [...p]);
  f.wall = (p) => {
    game.bt.ar.rho(p[0] / Z, p[1] / Z, o);
    const m = game.bt.ar.R * 0.82;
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
  game.bt.sta = { t: 0, len: STASIS.len + (game.run.has('bell') ? 60 : 0), by, ko: -1, tk: 0, u: 0 };
  game.bt.scale = 0;
  game.bt.acc = 0;
  game.hit = {};
  game.bt.brain.wait = 14;
  game.bt.sta.want = exitFrom(
    game.bt.ar,
    stage.fades?.map((F) => F.v),
    B[0].s,
  );
  burstOut(0, 1);
  burstOut(1, 1);
  game.view.white = 0.5;
  game.view.shake = Math.max(game.view.shake, 0.6);
  sfx.tone(1900, 240, 0.5, 0.3, 'sine');
  sfx.tone(950, 118, 0.6, 0.25, 'triangle');
  sfx.noise(5200, 1.2, 0.5, 0.22, 'bandpass', 0, 300);
  by < 0
    ? call('Clash', '', 650, true)
    : shout(
        'hit',
        by,
        'Freeze',
        by ? (duo() ? 'Player 2' : game.foe.net ? game.foe.rival : game.foe.rival.split(' ')[0]) : duo() ? 'Player 1' : 'Your move',
      );
  document.body.classList.add('stasis');
  keysHud();
}

export function thaw() {
  if (game.bt.mir && !game.bt.far) {
    netSnap(true);
    game.bt.out.push({ z: 'w' });
    game.bt.mir.fresh();
  }
  const S = game.bt.sta,
    w = game.bt.brawl,
    f = game.bt.f,
    list = [],
    B = game.bt.pl.bodies;
  let top = 0;
  w.settle();
  if (game.run.has('quartz') && w.lost[1] > w.lost[0]) w.win(0, 0.05);
  game.bt.F.forEach((q, i) => {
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
      game.bt.hitBy ||= {};
      game.bt.hitBy[i] = game.bt.pl.t + 0.25;
    }
    if (v > 0.3) {
      const c = game.bt.cfg.specs[1 - i].colors[2],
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
  if (list.length) phys({ fn: 'shove', id: game.bt.id, t: game.bt.pl.t, list });
  w.shut();
  f.shells = [];
  f.slabs = [];
  clearSlabs();
  game.view.fx.clear();
  for (const q of f.p) if (q.st !== 'ko') f.go(q, 'idle');
  f.P = null;
  game.bt.sta = null;
  game.bt.since = 0;
  game.bt.snap = top > 0.3 ? 0.12 : 0.04;
  document.body.classList.remove('stasis');
  down.clear();
  down2.clear();
  H2.hit = {};
  game.bt.stick = null;
  game.hit = {};
  keysHud();
  game.view.mp = game.view.fx.map = null;
  if (top > 0.3) {
    game.view.white = Math.min(0.9, 0.25 + top * 0.2);
    stage.shake = Math.min(1.2, 0.3 + top * 0.3);
    sfx.tone(140 + top * 20, 28, 0.5 + top * 0.1, 0.8, 'triangle');
    sfx.noise(900, 0.5, 0.35 + top * 0.06, 0.6, 'bandpass', 0, 160);
    if (top > 1.4) {
      game.view.lines(420, '#ffe14a');
      sfx.play('quake');
      const L = list.reduce((a, q) => (q.v > (a?.v || 0) ? q : a), null);
      if (L) shout(top > 2.7 ? 'big' : 'hit', 1 - L.i, top > 2.7 ? 'Full force' : 'Launched');
    }
  }
}

// the rival does not swing on an empty chest, or not often
function breathe(i, I, lvl) {
  const w = game.bt.brawl;
  const low = w.left(i);
  for (const k of ['h', 'l', 'u'])
    if (I[k] && (!w.can(i, k) || (low < 0.3 && Math.random() < 0.35 * lvl))) {
      I[k] = 0;
      if (Math.random() < 0.5) I.g = 1;
    }
  return I;
}

// where each fighter is in the arena while time is stopped, and what is under its feet: the floor, or the back of a top
export function feet(dt) {
  const B = game.bt.pl.bodies,
    f = game.bt.f,
    Z = STASIS.size,
    o = [0, 0, 0],
    on = !!game.bt.sta;
  game.bt.show = clamp((game.bt.show || 0) + (on ? dt / 0.22 : -dt / 0.13), 0, 1);
  game.bt.W ||= [0, 1].map((i) => [B[i].s[0], B[i].s[1]]);
  game.bt.Hz ||= [0, 0];
  if (!on && !game.bt.show) return;
  for (let i = 0; i < 2; i++) {
    const w = game.bt.W[i],
      ride = (game.view.men[i].lift || 0) / 122;
    if (f.P && game.bt.far) {
      const k = 1 - Math.exp(-dt * 38),
        c = f.P[i];
      w[0] += (c[0] / Z - w[0]) * k;
      w[1] += (c[1] / Z - w[1]) * k;
    } else if (f.P) {
      const k = clamp(game.bt.acc * 60, 0, 1),
        a = game.bt.P0?.[i] || f.P[i],
        c = f.P[i];
      w[0] = (a[0] + (c[0] - a[0]) * k) / Z;
      w[1] = (a[1] + (c[1] - a[1]) * k) / Z;
    } else {
      const k = 1 - Math.exp(-dt * 22);
      w[0] += (B[i].s[0] - w[0]) * k;
      w[1] += (B[i].s[1] - w[1]) * k;
    }
    game.bt.ar.floor(w[0], w[1], o);
    let h = Math.max(-0.02, o[0]) + 0.002,
      best = 0;
    const g = h;
    for (let j = 0; j < 2; j++) {
      const s = B[j].s,
        r = Math.hypot(w[0] - s[0], w[1] - s[1]),
        t = 1 - clamp((r - 0.019) / 0.008, 0, 1);
      if (t > best) {
        best = t;
        h = g + (s[2] - (game.view.tops[j]?.userData.def.zc || 0) + ride - g) * t;
      }
    }
    game.bt.Hz[i] += (h - game.bt.Hz[i]) * (game.bt.show < 0.3 ? 1 : 1 - Math.exp(-dt * 18));
  }
}

export function liveFight(dt) {
  const f = game.bt.f,
    pl = game.bt.pl,
    w = game.bt.brawl;
  if (!pl.bodies.length) return;
  game.worker.postMessage({ fn: 'at', id: game.bt.id, t: pl.t }); // tells the worker how far the picture has got
  if (pl.over && pl.t >= pl.over.t - 0.01) {
    if (!game.bt.endT) liveEnd();
    game.bt.endT += dt;
    f.p.forEach((q) => q.f++);
    return;
  }
  if (pl.t < 0.5) {
    f.stand(gapOf(), flipOf());
    return;
  }
  if (!game.bt.began) {
    game.bt.began = 1;
    game.hit = {};
    game.bt.sawT = pl.t;
  }
  game.bt.snap = Math.max(0, (game.bt.snap || 0) - dt);
  const I = input();
  game.bt.acc = Math.min(0.06, game.bt.acc + dt);
  const S = game.bt.sta;
  if (S && S.u < 0.22) {
    S.u += dt;
    game.bt.acc = 0;
    return;
  }
  if (!S) {
    game.bt.since += dt;
    f.stand(gapOf(), flipOf());
    while (game.bt.acc >= 1 / 60) {
      game.bt.acc -= 1 / 60;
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
      game.worker.postMessage({ fn: 'shove', id: game.bt.id, t: pl.t, list });
    }
    let clash = 0;
    for (let k = pl.ev.length - 1; k >= 0; k--) {
      const e = pl.ev[k];
      if (e.t > pl.t) continue;
      if (e.t <= game.bt.sawT) break;
      if (e.type === 'hit' && e.b >= 0 && e.a < 2 && e.b < 2 && e.peak > 40) clash = Math.max(clash, e.peak);
    }
    game.bt.sawT = pl.t;
    if (
      clash &&
      up(0) &&
      up(1) &&
      (game.bt.since > STASIS.auto || (clash > STASIS.huge && game.bt.since > STASIS.soon) || (!game.bt.froze && pl.t > 0.65))
    )
      return freeze(-1);
    if (I.f) {
      if (mayFreeze()) return freeze(0);
      sfx.play('no');
      if (game.bt.froze && !waitSay() && apart() >= STASIS.reach) call('Too far apart', '', 500, true);
    }
    if (game.foe.versus) {
      const J = input2();
      if (J.f) {
        if (mayFreeze()) return freeze(1);
        if (!game.foe.net) {
          sfx.play('no');
          waitSay();
        }
      }
      return;
    }
    // the rival calls it when your top is lined up with a way out
    if (mayFreeze() && Math.random() < dt * game.foe.ai * 1.5) {
      const [a, b] = pl.bodies,
        x = exitFrom(
          game.bt.ar,
          stage.fades?.map((F) => F.v),
          a.s,
        ),
        ok = x != null && Math.abs(wrap(x - Math.atan2(a.s[1] - b.s[1], a.s[0] - b.s[0]))) < 0.8;
      if (ok || Math.random() < 0.12) return freeze(1);
    }
    return;
  }
  {
    const s = game.bt.stick;
    I.ix = s ? s[0] : (down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0);
    I.iy = s ? s[1] : (down.has('W') ? 1 : 0) - (down.has('X') ? 1 : 0);
  }
  let first = true;
  while (game.bt.acc >= 1 / 60 && game.bt.sta) {
    game.bt.acc -= 1 / 60;
    const A = first ? I : { ...NONE, ix: I.ix, iy: I.iy, g: I.g, hh: I.hh };
    f.flip = false;
    game.bt.P0 = f.P.map((p) => [...p]);
    if (game.foe.net && f.q?.i === 1) f.q.lag ??= clamp(Math.round(game.net.link.rtt / 16.7), 0, 18);
    f.roam(
      { ...A },
      game.foe.versus
        ? input2(first)
        : f.q
          ? { ...NONE }
          : w.steer(1, breathe(1, { ...game.bt.brain.think(f, 1) }, game.foe.ai), S.want, game.foe.ai),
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
      if (e.k === 'hit' && e.i === 1) game.bt.n++;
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

export function liveEnd() {
  const o = game.bt.pl.over,
    f = game.bt.f,
    k = finishOf(o, game.bt.ar),
    L = 1 - o.winner;
  game.bt.endT = 0.001;
  game.bt.fin_ = k;
  f.q = null;
  f.stop = 0;
  game.bt.sta = null;
  game.view.ice = null;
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
  game.bt.live.s[o.winner] += pts;
  if (k === 'burst' && o.winner === 0) game.bt.live.bursts = (game.bt.live.bursts || 0) + 1;
  if (k === 'xtreme') {
    dome.smash(o.p ? Math.atan2(o.p[1], o.p[0]) : -Math.PI / 2);
    sfx.noise(5200, 0.9, 0.7, 0.7, 'highpass');
    sfx.tone(2300, 300, 0.5, 0.3, 'triangle');
    stage.shake = 1;
  }
  finishCard(name, pts, o.winner, k);
  sfx.play(o.winner ? 'no' : 'get');
  sfx.play('ko');
  game.view.lines(700);
}
