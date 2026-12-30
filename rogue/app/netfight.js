// A match across two screens. The host runs the fight as if two people sat at its own screen; on the other screen nothing is worked out, only shown (bt.far).
// Rounds are numbered by netKey, so nothing late can land in the wrong one.
import { ARENA_PRESETS } from '../../physics.js';
import { STASIS } from '../brawl.js';
import { pairOf } from '../gui.js';
import { Run, assemble, clamp, freshOf } from '../run.js';
import { STANCES } from '../bake.js';
import { launchPower } from '../launch.js';
import { launchGame } from '../launchui.js';
import { THEMES } from '../stadiums.js';
import { coolOf } from '../abilities.js';
import { clearTag, fan } from '../tag.js';
import { PLACES } from '../places.js';
import { Mirror, fat, other, readCode, slim, turnSay } from '../net.js';
import { $, acts, call, esc, game, hud, sfx, show, sound, stage, ui, wide } from './core.js';
import { aim, film, stance } from './prep.js';
import { battle, phys, seatFov, shotEnd } from './battle.js';
import { used } from './spinhud.js';
import { clearGoo, dome, energy } from './events.js';
import { apart, flipOf, freeze, gapOf, liveEnd, liveRate, mayFreeze, thaw, wrap } from './stasis.js';
import { clearSlabs, liveSay } from './blows.js';
import { H2, down, down2, input } from './input.js';
import { mapOk } from './maps.js';
import { netBegin, netKeep, netKey, netMeet, netPick, trioOk } from './online.js';
import { pads } from './pads.js';

// ---- the launch: each on their own screen, then the ring waits for the slower hand ----
export function netRip(box) {
  if (game.net.mine) return;
  game.lg = launchGame(game.run.d.launcher, box, {
    sfx,
    key: pads.show ? 'Any face button' : 'Space',
    hit: () => {
      stage.shake = 0.3;
    },
    done: (v) => {
      if (game.mode !== 'prep' || !game.net) return;
      game.score = v;
      sfx.play('rip');
      sfx.tone(120, 30, 0.7, 0.55, 'triangle');
      sfx.noise(500, 0.8, 0.55, 0.3, 'bandpass', 0, 5200);
      call(v > 0.9 ? 'Perfect launch' : v > 0.55 ? 'Good launch' : 'Sloppy launch', '', 800);
      game.net.mine = { k: 'launch', r: netKey(), me: game.run.d.me, stance, a: aim?.a ?? 0, score: v };
      game.net.link.send(game.net.mine);
      if (!game.net.theirs[game.net.mine.r])
        box.innerHTML = `<div class="nwait"><b>Launched</b><p>Waiting for ${esc(game.net.them.name)} to launch.</p></div>`;
      netFire();
    },
  });
}

function netFire(go = null) {
  if (!game.net.mine || game.mode !== 'prep') return;
  const r = game.net.mine.r,
    T = game.net.theirs[r];
  if (!T || game.net.go?.r === r) return;
  const M = game.foe.match;
  if (game.net.host) game.net.link.send((go = { k: 'go', r, seed: 1 + Math.floor(Math.random() * 1e6), s: [...M.s] }));
  else if (go?.r !== r) return;
  else if (Array.isArray(go.s)) M.s = [other(0), other(1)].map((i) => clamp(go.s[i] | 0, 0, 20));
  game.net.go = go;
  const left = freshOf(M.used[1], game.foe.team.length);
  Run.send(game.foe, left.includes(T.me) ? T.me : left[0]);
  game.score2 = T.score;
  const n = game.net;
  setTimeout(() => {
    if (game.net === n && game.mode === 'prep') battle();
  }, 420);
}

// both pulls, and never two tops dropped on the same spot
export function netPulls(cfg) {
  const p = (q) => ({ stance: q.stance, angle: q.a, power: launchPower(game.run.d.launcher, q.score), shaky: 1 - q.score }),
    a = p(game.net.mine),
    b = p(game.net.theirs[game.net.mine.r]),
    d = wrap(b.angle - a.angle);
  if (Math.abs(d) < 1.6) b.angle = a.angle + (d < 0 ? -1.6 : 1.6);
  cfg.pulls = [a, b];
  cfg.seed = game.net.go.seed;
  cfg.worn = [null, null];
}

// the fight is set up here: whatever came early goes in now
export function netBout() {
  if (!game.bt.far) {
    game.bt.at2 = [0.5, 0.5];
    game.bt.f.p[1].parry += Math.min(6, Math.round(game.net.link.rtt / 33));
    down2.clear();
    H2.hit = {};
    H2.stick = null;
  }
  const L = game.net.hold;
  game.net.hold = [];
  for (const m of L) if (m.r >= game.bt.r) netHear(m);
}

// the curtain goes up on both screens at once
export const netSet = () => {
  if (!game.foe.net || !game.net) return true;
  if (game.net.set.me !== game.bt.r) {
    game.net.set.me = game.bt.r;
    game.net.link.send({ k: 'set', r: game.bt.r });
  }
  return game.net.set.them === game.bt.r;
};

// host: what the physics worked out goes across as it comes
export function passOn(m) {
  const r = game.bt.r,
    L = game.net?.link;
  if (!L) return;
  if ('used' in m) {
    if (m.i && !m.ok && game.bt.at2) game.bt.at2[game.foe.build.items.indexOf(m.used)] = 0;
    L.send({ k: 'used', r, id: m.used, i: other(m.i || 0), ok: m.ok, cut: m.cut });
  } else if ('cut' in m) L.send({ k: 'cut', r, cut: m.cut });
  else if (m.err) L.send({ k: 'oops', r });
  else if (m.chunk) L.sendBig({ k: 'b', r, c: slim(m.chunk, L.full < 3e5) });
}

export const bothHear = (e, f) => {
  if (game.bt.mir && !game.bt.far) game.bt.out.push(turnSay(e));
  liveSay(e, f);
};

export function netSnap(must = false) {
  const now = performance.now(),
    L = game.net?.link;
  if (!L) return;
  if (!must && !game.bt.out.length) {
    if (now - game.bt.snapAt < (game.bt.sta ? 13 : 30) || L.full > 2e5) return;
  }
  game.bt.snapAt = now;
  const S = game.bt.sta,
    o = game.bt.mir.take(game.bt.f, game.bt.brawl);
  o.t = game.bt.pl.t;
  o.k = S ? 0 : game.bt.scale;
  if (S) o.z = [S.t, S.len, other(S.by), other(S.ko)];
  if (game.bt.endT) o.e = 1;
  L.send({ k: 's', r: game.bt.r, l: game.bt.out.splice(0), s: o });
}

const isNum = (v) => typeof v === 'number' && isFinite(v);
const FIGHTING = new Set(['b', 'cut', 'used', 's', 'oops']);
const HITS = 'lhsduftG';

export function netHear(m) {
  if (m.k === 'team') {
    game.net.their = trioOk(m.ids) ? m.ids : null;
    game.net.theirMap = game.net.their ? mapOk(m.map) : null;
    if (game.net.stage === 'pick') {
      netPick();
      netMeet();
    } else if (game.net.stage === 'end') $('#nend')?.replaceChildren(`${game.net.them.name} wants to play again.`);
    return;
  }
  if (m.k === 'tally') {
    const v = Array.isArray(m.w) ? [m.w[1], m.w[0]].map((x) => clamp(x | 0, 0, 9999)) : [0, 0];
    if (game.net.stage === 'pick' && !game.net.n && v[0] + v[1] > game.net.won[0] + game.net.won[1]) {
      game.net.won = v;
      netKeep();
      netPick();
    }
    return;
  }
  if (m.k === 'match') {
    if (
      game.net.host ||
      game.net.stage !== 'pick' ||
      !game.net.sent ||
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
    game.net.theirs[m.r] = { me: m.me | 0, stance: m.stance, a: m.a, score: clamp(m.score, 0, 1) };
    if (game.mode === 'prep' && !game.net.mine && m.r === netKey()) call(`${game.net.them.name} has launched`, 'Your turn', 1400, true);
    return netFire();
  }
  if (m.k === 'go') {
    if (!game.net.host && isNum(m.seed)) netFire(m);
    return;
  }
  if (m.k === 'set') {
    game.net.set.them = m.r;
    return;
  }
  if (FIGHTING.has(m.k)) {
    // guest
    if (game.net.host) return;
    if (!game.bt || game.bt.r !== m.r) {
      if (isNum(m.r) && m.r > (game.bt?.r || 0) && game.net.hold.length < 4000) game.net.hold.push(m);
      return;
    }
    game.net.at = performance.now();
    if (game.bt.rep || game.bt.fin) return;
    if (m.k === 'b') game.bt.pl.push(fat(m.c));
    else if (m.k === 'cut') game.bt.pl.cut(m.cut);
    else if (m.k === 'used') {
      if (m.cut != null) game.bt.pl.cut(m.cut);
      if (!m.i) used(m.id, m.ok, m.cut);
    } else if (m.k === 'oops') game.bt.err = 'host';
    else {
      m.at = game.net.at;
      game.bt.host = { t: m.s.t, k: m.s.k, at: game.net.at };
      game.bt.far.push(m);
    }
    return;
  }
  // host: what the other player is doing
  if (!game.net.host || !game.bt || game.bt.r !== m.r || game.bt.far) return;
  if (m.k === 'i') {
    if (Array.isArray(m.s) && m.s.every(isNum)) {
      const l = Math.max(1, Math.hypot(m.s[0], m.s[1]));
      H2.stick = [m.s[0] / l, m.s[1] / l];
    }
    down2.clear();
    for (const c of String(m.d || '')) if ('ghl'.includes(c)) down2.add(c);
    for (const c of String(m.h || '')) if (HITS.includes(c)) H2.hit[c === 'G' ? 'gp' : c] = 1;
    if (isNum(m.q) && game.bt.f?.q?.i === 1) game.bt.f.q.lag = clamp(game.bt.f.q.f - m.q, 0, 24);
    return;
  }
  if (m.k === 'use') {
    const k = game.foe.build.items.indexOf(m.id);
    if (k < 0 || game.bt.sta || game.bt.endT || game.bt.veil > 0 || game.bt.pl.t < game.bt.at2[k])
      return game.net.link.send({ k: 'used', r: game.bt.r, id: m.id, i: 0, ok: false, cut: null });
    game.bt.at2[k] = game.bt.pl.t + coolOf(m.id, game.foe.build.tip);
    game.worker.postMessage({ fn: 'use', id: game.bt.id, i: 1, ab: m.id, t: game.bt.pl.t, lead: 0.12 * Math.max(1, game.bt.scale) + 0.04 });
    return;
  }
  if (m.k === 'save') {
    const Q = game.bt.brink;
    if (!Q || Q.i !== 1 || Q.tried || Q.id !== m.id || game.bt.endT || !isNum(m.t)) return;
    Q.tried = 2;
    game.worker.postMessage({ fn: 'use', id: game.bt.id, i: 1, ab: Q.id, t: clamp(m.t, game.bt.pl.t - 0.08, game.bt.pl.t), lead: 0.035 });
  }
}

// ---- guest: the fight as it is told. Everything waits for its own moment on the tops' clock ----
export function farRate(lead) {
  const H = game.bt.host;
  if (game.bt.loose || game.bt.endT) return liveRate(lead);
  if (!H) return 0;
  const err = H.t + H.k * Math.min(0.1, (performance.now() - H.at) / 1000) - game.bt.pl.t;
  if (!H.k) return err > 0 ? Math.max(0.35, err * 10) : 0;
  return Math.abs(err) < 0.014 ? H.k : clamp(H.k + err * 5, H.k * 0.3, 3);
}

function netPlay(m) {
  const f = game.bt.f,
    s = m.s,
    L = Array.isArray(m.l) ? m.l : [];
  for (const e of L)
    if (e.z === 'w') {
      if (game.bt.sta) thaw();
    } else if ('z' in e) {
      if (game.bt.sta) thaw();
      if (game.bt.pl.t > s.t) {
        game.bt.pl.t = s.t;
        game.bt.pl.sample();
      }
      freeze(e.z);
    }
  if (!s.z && game.bt.sta) thaw();
  Mirror.give(f, game.bt.brawl, s);
  if (s.z && game.bt.sta) [game.bt.sta.t, game.bt.sta.len, game.bt.sta.by, game.bt.sta.ko] = s.z;
  game.bt.acc = 1;
  game.bt.P0 = null;
  for (const e of L)
    if (e.k) {
      if (e.k === 'hit' && e.i === 1) game.bt.n++;
      try {
        liveSay(e, f);
      } catch (x) {
        console.error(x);
      }
    }
  if (s.e) game.bt.loose = true;
}

export function farFight(dt) {
  const f = game.bt.f,
    pl = game.bt.pl,
    Q = game.bt.far,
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
  if (pl.over && pl.t >= pl.over.t - 0.01 && !game.bt.sta && (game.bt.endT || game.bt.loose || pl.t > pl.over.t + 0.5)) {
    if (!game.bt.endT) liveEnd();
    game.bt.endT += dt;
    f.p.forEach((q) => q.f++);
    return;
  }
  {
    const s = game.bt.stick || [(down.has('R') ? 1 : 0) - (down.has('L') ? 1 : 0), (down.has('W') ? 1 : 0) - (down.has('X') ? 1 : 0)],
      v = s.map((x) => Math.round(x * 50) / 50),
      d = (down.has('g') ? 'g' : '') + (down.has('h') ? 'h' : '') + (down.has('l') ? 'l' : ''),
      h = [...'lhsduft'].filter((k) => I[k]).join('') + (I.gp ? 'G' : ''),
      k = v + d;
    if (h || k !== game.bt.said) {
      game.bt.said = k;
      game.net.link.send({ k: 'i', r: game.bt.r, s: v, d, h, ...(f.q && !f.q.i ? { q: f.q.f } : null) });
    }
    if (I.f && !game.bt.sta && !mayFreeze()) {
      sfx.play('no');
      if (game.bt.froze && apart() >= STASIS.reach) call('Too far apart', '', 500, true);
    }
  }
  if (pl.t >= 0.5) game.bt.began = 1;
  const S = game.bt.sta;
  if (!S) {
    game.bt.since += dt;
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
  game.lg?.stop();
  game.lg2?.stop();
  game.lg = game.lg2 = null;
  if (game.bt) {
    game.bt.fin = true;
    phys({ fn: 'stop' });
    sound.feed(game.bt.pl, 0, false);
  }
  game.bt = null;
  seatFov();
  shotEnd();
  for (const c of ['cine', 'wind', 'go', 'arrive', 'setup', 'drop']) film(c, false);
  document.body.classList.remove('stasis', 'replay', 'duo');
  clearTag();
  clearGoo();
  clearSlabs();
  game.view.fx.clear();
  game.view.ice = null;
  stage.ice = 0;
  stage.thin = 0;
  stage.over = null;
  energy.end();
  dome.on = false;
  game.arenaKey = '';
  game.ringFor = null;
  aim?.show(false);
  hud.innerHTML = '';
  game.mode = 'menu';
}

export function netEnd(M) {
  const w = M.s[0] >= M.to ? 0 : 1,
    b = [game.run.d.build, game.foe.build][w],
    s = `${M.s[0]} to ${M.s[1]}`,
    name = game.foe.rival;
  game.net.won[w]++;
  netKeep();
  dropFight();
  game.net.stage = 'end';
  game.net.sent = false;
  game.net.mine = null;
  sfx.play(w ? 'lose' : 'win');
  show([{ spec: assemble(b), avatar: b.avatar }], { solo: 1 });
  const [x, y] = pairOf(b.colors);
  fan('max', { word: w ? `${name} wins` : 'You win', sub: s, side: w, a: x, b: y, face: b.avatar, ms: 1900, y: wide() ? 0.78 : 0.26 });
  ui.innerHTML = `<div class="panel short"><h2>${w ? `${esc(name)} wins` : 'You win'}</h2><p class="lead">${s}, with ${esc(b.name)} last in the ring.</p><p class="lead">Matches won: you ${game.net.won[0]}, ${esc(name)} ${game.net.won[1]}.</p><p class="lead" id="nend" role="status">${game.net.their ? `${esc(name)} wants to play again.` : ''}</p><div class="row end"><button class="go" data-a="nagain">Play again</button><button class="quiet" data-a="online">Leave</button></div></div>`;
  delete game.foe.match;
}

export function netGone(why, w) {
  if (game.mode !== 'menu') dropFight();
  acts.online('', why === 'left' ? `${w.name} left.` : `The connection to ${w.name} was lost.`);
}

export function netLeave() {
  if (!game.net) return;
  const n = game.net;
  game.net = null;
  $('#nhold')?.remove();
  n.link.close();
  if (game.mode !== 'menu') dropFight();
}

// a word on screen when the other side has gone quiet: they may have put the game in the background
export function netTick() {
  const now = performance.now(),
    quiet =
      game.net.them &&
      game.mode === 'battle' &&
      game.bt &&
      (game.bt.veil > 0
        ? game.bt.veil === 1 && game.net.set.me === game.bt.r && game.net.set.them !== game.bt.r
        : game.bt.far && !game.bt.rep && !game.bt.endT && now - (game.net.at || now) > 1500);
  let e = $('#nhold');
  if (!quiet) {
    e?.remove();
    return;
  }
  if (!e) {
    e = document.createElement('div');
    e.id = 'nhold';
    e.setAttribute('role', 'status');
    e.textContent = `Waiting for ${game.net.them.name}`;
    document.body.append(e);
  }
}

addEventListener('pagehide', () => {
  if (game.net?.link) game.net.link.close();
});
addEventListener('blur', () => {
  if (game.bt?.far) game.hit = {};
});

// somebody sent you a link with their code in it
export const knock = () => {
  const m = /^#friend=([0-9A-Za-z-]{8,9})$/.exec(location.hash);
  if (!m) return false;
  history.replaceState(null, '', location.href.split('#')[0]);
  acts.online(readCode(m[1]));
  return true;
};

addEventListener('hashchange', () => {
  if ($('#title') || game.net?.stage === 'lobby') knock();
}); // the link opened in a tab that already has the game
