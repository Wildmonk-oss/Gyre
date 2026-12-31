// What is on screen during a match: the score, the keys, the prompts.
import { STASIS, linedUp } from '../brawl.js';
import { lipAt } from '../stadiums.js';
import { styleSay } from '../styles.js';
import { clamp } from '../run.js';
import { KITS } from '../kits.js';
import { $, call, esc, game, hud, sfx, stage } from './core.js';
import { LANE, badge, duo, people, seatOf } from './battle.js';
import { abHud, abTick, saveHud, set } from './spinhud.js';
import { ring } from './events.js';
import { scr } from './fightview.js';
import { PAD, lift, press } from './input.js';
import { pads } from './pads.js';

const pips = (n, to) => Array.from({ length: to }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
export const scoreHtml = (m) =>
  `<span class="l">${pips(m.s[0], m.to)}</span><b>${m.s[0]}<em>:</em>${m.s[1]}</b><span class="r">${pips(m.s[1], m.to)}</span><small>Round ${m.r}, first to ${m.to}</small>`;
export const score_ = () => {
  const e = $('#match');
  if (e) e.innerHTML = scoreHtml(game.bt.live);
};

export function liveHud() {
  const sg = (i) => {
      const K = KITS[game.bt.F[i].avatar].sig;
      return `<div class="sg${K.pips ? ' pips' : ''}" style="--n:${K.pips || 1}"><em>${K.name}</em><i><u></u></i></div>`;
    },
    card = (i) =>
      `<div class="card live ${i ? 'r' : 'l'}" id="c${i}" style="--c:${LANE[i]}"><b>${badge(i)}${esc(game.bt.cfg.specs[i].name)}</b><div class="bar spin" data-l="Spin" style="--s:${i && game.foe.type === 'boss' ? 4 : 3}"><u></u><i class="safe"></i></div><div class="pins" aria-label="Lock pins"><i></i><i></i><i></i></div><div class="bar sm sup" data-l="Special" style="--c:#ffd12e"><u></u></div><small></small>${sg(i)}</div>`;
  hud.innerHTML =
    card(0) +
    card(1) +
    `<div id="match"></div>${[0, 1]
      .map(
        (i) =>
          `<div class="over"><div class="deny" hidden></div><div class="stun" hidden><svg viewBox="0 0 40 40" aria-hidden="true"><circle r="15" cx="20" cy="20"/><circle class="t" r="15" cx="20" cy="20" pathLength="100"/></svg><span><b></b><i></i></span><em aria-hidden="true">★</em><em aria-hidden="true">★</em><em aria-hidden="true">★</em></div>${people() ? `<div class="who p${seatOf(i) + 1}">P${seatOf(i) + 1}${game.foe.net && !i ? ' You' : ''}</div>` : ''}</div>`,
      )
      .join(
        '',
      )}<div id="qte" hidden></div><div id="combo" class="a"></div><div id="combo" class="b"></div><div id="abs" class="live"></div><div id="ice" hidden><i></i><b></b></div><div id="you">You</div><div id="next"><i></i><b></b></div><div id="keys" class="live"></div>` +
    PAD.replace('id="pad"', `id="pad" class="live${game.bt.f.p[0].M.sk ? '' : ' noskill'}"`).replace(
      '</div>',
      '<div id="stick"><i></i></div></div>',
    );
  keysHud();
  score_();
  abHud();
  document.body.classList.toggle('duo', duo());
  document.body.classList.toggle('people', people());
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
        game.bt.stick = [x / l, y / l];
        n.style.transform = `translate(${(x / l) * 34}px,${(-y / l) * 34}px)`;
      },
      off = () => {
        if (game.bt) game.bt.stick = null;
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
  const w = game.bt.brawl,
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
export function keysHud() {
  const e = $('#keys');
  if (!e || !game.bt) return;
  game.bt.up = undefined; // new buttons: light them afresh
  const two = duo(),
    d1 = two ? (pads.count > 1 ? 'pad' : 'kb') : '',
    K = (k, t, c, dev = d1, p = 0) =>
      `<span class="${c || ''}"><kbd${dev ? ` data-dev="${dev}"` : ''}${p ? ' data-p="1"' : ''}>${k}</kbd>${t}${'lhdu'.includes(c) && c ? `<i class="cost" data-c="${c}"></i>` : ''}</span>`;
  e.innerHTML = game.bt.sta
    ? K('W A S D', 'Move') +
      K('Space', 'Dash', 'd') +
      K('J', 'Light', 'l') +
      K('K', 'Heavy', 'h') +
      K('L', 'Shield', 'g') +
      K('O', 'Grab') +
      (game.bt.f.p[0].M.sk ? K('U', 'Skill', 'u') : '') +
      K('I', 'Special')
    : '';
  const q2 = (k, t) => K(k, t, '', 'pad', 1);
  if (two && pads.count)
    e.insertAdjacentHTML(
      'beforeend',
      `<div class="for2">${game.bt.sta ? q2('W A S D', 'Move') + q2('Space', 'Dash') + q2('J', 'Light') + q2('K', 'Heavy') + q2('L', 'Shield') + q2('O', 'Grab') + q2('U', 'Skill') + q2('I', 'Special') : ''}</div>`,
    );
  if (two && !pads.count)
    e.insertAdjacentHTML(
      'beforeend',
      `<div class="for2">${game.bt.sta ? K('Arrows', 'Move') + K('0', 'Dash') + K('1', 'Light') + K('2', 'Heavy') + K('3', 'Shield') + K('3 + 1', 'Grab') + K('.', 'Skill') + K('5', 'Special') : ''}</div>`,
    );
}

export function hudLive() {
  const W = game.bt.brawl;
  if (!game.bt.endT)
    for (const k of ['l', 'h', 'd', 'u']) {
      const c = W.cost(0, k),
        short = c > 0 && !W.can(0, k);
      for (const e of document.querySelectorAll(`.cost[data-c=${k}]`)) {
        const t = short ? 'Low spin' : '';
        if (e.textContent !== t) e.textContent = t;
        e.classList.toggle('short', short);
      }
    }
  {
    const q = game.bt.f.p[0],
      up = game.bt.sta ? q.boost : null;
    if (game.bt.up !== up) {
      game.bt.up = up;
      for (const [k, on] of [
        ['l', 'swing'],
        ['h', 'swing'],
        ['d', 'dash'],
        ['g', 'guard'],
      ])
        for (const e of document.querySelectorAll(`#keys .${k},#pad [data-k=${k}]`)) e.classList.toggle('up', up === on);
    }
    const w = game.bt.sta && q.dcd > 0;
    for (const e of document.querySelectorAll('#keys .d,#pad [data-k=d]'))
      if (e.w_ !== w) {
        e.w_ = w;
        e.style.opacity = w ? 0.4 : '';
      }
  }
  // when the next fight comes: the tops start it themselves, by hitting each other
  {
    const e = $('#next'),
      k = !game.bt.froze ? 1 : clamp(game.bt.since / STASIS.auto, 0, 1);
    e.hidden = !!game.bt.sta || !!game.bt.endT || !!game.bt.brink || !game.bt.began;
    e.firstElementChild.style.transform = `scaleX(${k})`;
    if (e.k !== k >= 1) {
      e.k = k >= 1;
      e.classList.toggle('on', e.k);
      e.lastElementChild.textContent = e.k ? 'Next clash starts a fight' : 'Next fight';
    }
  }
  const pl = game.bt.pl,
    s = pl.stat(pl.t),
    f = game.bt.f;
  if (!s || !$('#c0')) return;
  hudQte(game.bt.endT ? null : f.q);
  const m = (game.bt.max ||= []);
  f.p.forEach((q, i) => {
    const c = $('#c' + i),
      G = c.querySelector('.sg'),
      N = KITS[q.o.avatar].sig.pips,
      w = N ? Math.floor(q.sig) / N : q.sig / 100,
      sp = Math.abs(s[i].spin);
    m[i] = Math.max(m[i] || 1, pl.t < 0.3 ? sp : 0);
    const have = (game.bt.brawl.spin[i] = sp / m[i]),
      now = game.bt.sta ? game.bt.brawl.left(i) : have;
    set(c.querySelector('.spin u'), 0, Math.min(1, now));
    const S = c.querySelector('.spin'),
      last = now * q.slots <= 1.001;
    S.classList.toggle('low', last);
    S.classList.toggle('shut', !!game.bt.sta && !!q.shut);
    S.querySelector('.safe').style.width = (game.bt.sta ? clamp((q.floor || 0) / q.o.max, 0, 1) * 100 : 0) + '%';
    set(c.querySelector('.sup u'), 0, q.meter / 100);
    c.querySelector('.sup').classList.toggle('full', q.meter >= 100);
    G.querySelector('u').style.width = Math.min(1, w) * 100 + '%';
    G.classList.toggle('hot', w >= 0.99 || !!q.high || !!q.lit);
    c.classList.toggle('dead', !s[i].alive);
    const k = game.bt.sta ? game.bt.brawl.pins[i] : Math.round(s[i].lock * 3),
      Pn = c.querySelector('.pins');
    if (Pn.k !== k) {
      Pn.k = k;
      Pn.className = 'pins p' + k;
      [...Pn.children].forEach((e, n) => e.classList.toggle('out', n >= 3 - k));
    }
    c.querySelector('small').textContent = (
      game.bt.sta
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

export function lipHud(dt) {
  abTick();
  saveHud();
  if (game.bt.thin && game.bt.pl.t > game.bt.thin[1] + 0.5) game.bt.thin = null;
  stage.thin = game.bt.thin ? 1 << game.bt.thin[0] : 0;
  const pl = game.bt.pl,
    L = stage.lips || [];
  game.bt.ar.shut = L.map((_, i) => lipAt(i, pl.t, game.bt.ar.cfg.seq) > 0.4);
  let hit = null;
  for (const v of pl.ev) if (v.type === 'gim' && v.k === 'bump' && v.t <= pl.t && v.t > (game.bt.bumpT ?? -9)) hit = v;
  if (hit) {
    game.bt.bumpT = hit.t;
    if (L[hit.n]) L[hit.n].hit = 1;
    sfx.tone(190, 520, 0.16, 0.5, 'square');
    sfx.tone(95, 60, 0.3, 0.6, 'sine');
    stage.shake = Math.max(stage.shake, 0.5);
  }
  L.forEach((q, i) => {
    const up = lipAt(i, pl.t, game.bt.ar.cfg.seq),
      soon = Math.abs(lipAt(i, pl.t + 0.55, game.bt.ar.cfg.seq) - up) > 0.5,
      was = q.up;
    q.up = up;
    q.hit *= Math.exp(-dt * 8);
    q.B.scale.z = q.low + (1 - q.low) * up + Math.sin(q.hit * 9) * q.hit * 0.06;
    q.B.visible = up > 0.02;
    q.m.emissiveIntensity = 0.18 + q.hit * 1.4 + (soon && !game.bt.sta && (pl.t * 9) % 1 < 0.5 ? 0.9 : 0);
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

// over each fighter's head: who they are, how long they are stopped for, and why a press did nothing
const STOPPED = { crush: 'Shield broken', ko: 'Down', stun: 'Stunned' };
let boxes = [];

export function denied(e) {
  if (e.i && !duo()) return;
  const q = boxes[e.i]?.querySelector('.deny');
  if (!q) return;
  q.textContent = e.why;
  q.hidden = false;
  q.style.animation = 'none';
  void q.offsetWidth;
  q.style.animation = '';
  clearTimeout(q.t);
  q.t = setTimeout(() => (q.hidden = true), 1000);
  if (e.i === 0 || duo()) sfx.play('no');
}

export function overHud() {
  const S = game.bt.sta;
  if (!boxes[0]?.isConnected) boxes = [...document.querySelectorAll('#hud .over')];
  boxes.forEach((e, i) => {
    const P = game.bt.pl.bodies[i],
      w = S ? game.bt.W[i] : P.s,
      [a, b] = scr([w[0], w[1], S ? game.bt.Hz[i] + 13.5 / STASIS.size : P.s[2] + 0.035]);
    e.style.transform = `translate(${a}px,${Math.max(b, 150)}px) translate(-50%,-100%)`;
    e.hidden = !!game.bt.endT || !!game.bt.brink;
    if (!S) e.firstElementChild.hidden = true;
    const f = game.bt.f,
      q = f.p[i],
      s = e.children[1],
      left = S && STOPPED[q.st] ? f.stuck(q) : 0;
    if (left > 0 && s.from !== q.st + q.cause) {
      s.from = q.st + q.cause;
      s.all = 0;
    }
    s.all = Math.max(s.all || 0, left);
    const on = left > 0 && s.all >= 20;
    if (s.hidden === on) s.hidden = !on;
    if (!left) s.from = '';
    if (!on) return;
    s.querySelector('.t').style.strokeDashoffset = 100 - (100 * left) / s.all;
    const t = STOPPED[q.st];
    if (s.t !== t) s.querySelector('b').textContent = s.t = t;
    s.querySelector('i').textContent = (Math.ceil(left / 6) / 10).toFixed(1);
  });
  const y = $('#you'),
    P = game.bt.pl.bodies[0],
    e = $('#ice');
  if (!y) return;
  const w = S ? game.bt.W[0] : P.s,
    [a, b] = scr([w[0], w[1], S ? game.bt.Hz[0] + 12.5 / STASIS.size : P.s[2] + 0.035]);
  y.style.transform = `translate(${a}px,${b}px) translate(-50%,-100%)`;
  y.hidden = !!game.bt.endT || !!S || !!game.bt.brink;
  e.hidden = !S;
  if (S) {
    const k = clamp(1 - S.t / S.len, 0, 1);
    e.querySelector('i').style.transform = `scaleX(${k})`;
    e.classList.toggle('lo', k < 0.3);
    const F = game.bt.brawl.launch(1, S.ko === 1),
      to =
        F > 0.3
          ? linedUp(
              game.bt.ar,
              stage.fades?.map((F) => F.v),
              game.bt.pl.bodies[1].s,
              game.bt.brawl.way(1),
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

// ---- quick time events: the prompt on screen. The rules are in qte.js ----
const KEYS0 = document.body.classList.contains('touch')
  ? { l: 'Light', h: 'Heavy', g: 'Guard', d: 'Dash' }
  : { l: 'J', h: 'K', g: 'L', d: 'Space' };

export function hudQte(Q) {
  if (Q?.i && game.foe.net) {
    if (game.bt.theirQ !== Q) {
      game.bt.theirQ = Q;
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

export function qteSaid(e) {
  const s = e.score,
    w = { burst: s > 0.9 ? '' : 'Mistimed' }[e.role];
  if (w) call(w, '', 600, true);
  sfx.play(s > 0.55 ? 'parry' : 'no');
}
