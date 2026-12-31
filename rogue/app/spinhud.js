// What is on screen while the tops spin: spin, abilities, the last-second save.
import { clamp } from '../run.js';
import { icon } from '../icons.js';
import { ABILITIES, PRICE, broke, coolOf, synergy } from '../abilities.js';
import { BRINK } from '../gimmicks.js';
import { $, acts, call, esc, game, hud, sfx } from './core.js';
import { LANE, duo, phys } from './battle.js';
import { hudLive, liveHud } from './fighthud.js';
import { scr } from './fightview.js';
import { pads } from './pads.js';

const side = (i, extra = '') =>
  `<div class="card ${i ? 'r' : 'l'}" id="c${i}" style="--c:${LANE[i]}"><b>${esc(game.bt.cfg.specs[i].name)}</b><div class="bar" data-l="Spin"><s></s><u></u></div><div class="bar sm" data-l="Spirit" style="--c:#9be0c1"><u></u></div><small></small>${extra}</div>`;

// ability buttons: J and K, or 1 and 2, or tap
export function abHud() {
  const box = $('#abs');
  if (!box || !game.bt) return;
  box.innerHTML = game.bt.ab
    .map((a, k) => {
      const syn = synergy(a.id, game.run.d.build.tip);
      return `<button data-a="ab:${k}" class="${syn ? 'syn' : ''}">${icon('item', a.id)}<span><kbd data-pad="${['LB', 'RB'][k]}">${'JK'[k]}</kbd>${ABILITIES[a.id].name}<small></small></span><i class="cd"></i></button>`;
    })
    .join('');
  if (duo()) {
    let e = $('#abs2');
    if (!e) {
      e = document.createElement('div');
      e.id = 'abs2';
      box.after(e);
    }
    e.innerHTML = (game.foe.build.items || [])
      .map(
        (id, k) =>
          `<div><span><b>${ABILITIES[id].name}</b><small>${pads.count ? pads.word(['LB', 'RB'][k], 1) : ['7', '9'][k]}</small></span>${icon('item', id)}<i class="cd"></i></div>`,
      )
      .join('');
  }
  abTick();
}

// how much spin a top has left, as a share of what it launched with
export const spinOf = (i) => {
  const s = game.bt.pl.stat(game.bt.pl.t),
    m = game.bt.max?.[i];
  return s && m ? Math.abs(s[i].spin) / m : 1;
};

// the cooldown: a shade that drains off the button, in the top's own time, so it stands still while a freeze lasts
export function abTick() {
  if (duo() && game.bt?.pl) {
    const E = $('#abs2')?.children;
    if (E)
      for (let k = 0; k < E.length; k++) {
        const id = game.foe.build.items[k],
          u = Math.max(0, (game.bt.at2?.[k] ?? 0.5) - game.bt.pl.t) / coolOf(id, game.foe.build.tip);
        E[k].style.setProperty('--cd', Math.min(1, u));
        E[k].classList.toggle('on', u <= 0 && !broke(id, spinOf(1)));
      }
  }
  const B = $('#abs')?.children;
  if (!B || !game.bt?.pl) return;
  game.bt.ab.forEach((a, k) => {
    const b = B[k];
    if (!b) return;
    const left = Math.max(0, a.at - game.bt.pl.t),
      poor = broke(a.id, spinOf(0)),
      on = left <= 0 && !a.wait && !poor;
    b.disabled = !on;
    b.style.setProperty('--cd', a.wait ? 1 : Math.min(1, left / a.cd));
    const t =
      left > 0
        ? left.toFixed(1) + ' s'
        : poor
          ? 'Too slow'
          : on
            ? PRICE[a.id]
              ? `\u2212${Math.round(PRICE[a.id] * 100)}% spin`
              : 'Ready'
            : '';
    if (a.say !== t) {
      a.say = t;
      b.querySelector('small').textContent = t;
    } else if (!b.querySelector('small').textContent) b.querySelector('small').textContent = t;
    if (on && a.on === false && game.bt.pl.t > 1) {
      b.classList.add('ping');
      setTimeout(() => b.classList.remove('ping'), 450);
      sfx.tone(880, 1320, 0.08, 0.12, 'square');
    }
    a.on = on;
  });
}

export function used(id, ok, cut) {
  const a = game.bt.ab.find((q) => q.id === id);
  if (!a) return;
  a.wait = false;
  if (ok) a.at = (cut ?? game.bt.pl.t) + a.cd;
  else sfx.play('no');
  abTick();
}

acts.ab = (k) => {
  if (game.bt?.brink && !game.bt.brink.i) return acts.save();
  const a = game.bt?.ab[+k];
  if (game.mode !== 'battle' || game.bt.veil > 0 || game.bt.sta || !a || a.wait || game.bt.pl.t < a.at || broke(a.id, spinOf(0))) return;
  a.wait = true;
  if (game.bt.far) return (game.net.link.send({ k: 'use', r: game.bt.r, id: a.id }), abTick());
  game.worker.postMessage({ fn: 'use', id: game.bt.id, ab: a.id, t: game.bt.pl.t, lead: 0.12 * Math.max(1, game.bt.scale) + 0.04 });
  abTick();
};

// knocked out with spin to spare: the ring closes on the ability that can still bring you back, and it has to be pressed in the gold. One try.
acts.save = (i = 0) => {
  const Q = game.bt?.brink;
  if (!Q || Q.i !== +i || Q.tried) return;
  const u = (game.bt.pl.t - Q.t) / BRINK.len,
    ok = u >= BRINK.band[0] && u <= BRINK.band[1];
  Q.tried = ok ? 2 : 1;
  $('#save')?.classList.add(ok ? 'hit' : 'miss');
  if (ok) {
    if (game.bt.far) game.net.link.send({ k: 'save', r: game.bt.r, id: Q.id, t: game.bt.pl.t });
    phys({ fn: 'use', id: game.bt.id, i: Q.i, ab: Q.id, t: game.bt.pl.t, lead: 0.035 });
    sfx.play('parry');
    sfx.tone(600, 1900, 0.3, 0.3, 'square');
    game.view.white = Math.max(game.view.white, 0.5);
  } else {
    sfx.play('no');
    call(u < BRINK.band[0] ? 'Too early' : 'Too late', '', 700, true);
  }
};

export function saveHud() {
  const Q = game.bt.brink,
    el = $('#save');
  if (Q && (game.bt.pl.t > Q.t + BRINK.len + 0.03 || game.bt.endT)) game.bt.brink = null;
  if (!game.bt.brink || (game.bt.brink.i && !duo())) {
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
  const u = (game.bt.pl.t - Q.t) / BRINK.len,
    p = game.bt.pl.bodies[Q.i].s,
    [x, y] = scr([p[0], p[1], p[2]]);
  e.style.left = clamp(x, 110, innerWidth - 110) + 'px';
  e.style.top = clamp(y, 150, innerHeight - 150) + 'px';
  e.style.setProperty('--u', 2.5 - 1.7 * u);
  e.classList.toggle('now', u >= BRINK.band[0] && u <= BRINK.band[1]);
}

export function battleHud() {
  if (game.bt.f) return liveHud();
  hud.innerHTML =
    side(0) +
    side(1) +
    `<div id="abs"></div><output id="time" class="sm"></output><button id="ff" data-a="ff">${game.bt.x > 1 ? 'Normal speed' : 'Double speed'}</button>`;
  abHud();
}

acts.ff = () => {
  if (!game.bt) return;
  game.bt.x = game.bt.x > 1 ? 1 : 2;
  $('#ff').textContent = game.bt.x > 1 ? 'Normal speed' : 'Double speed';
};

export const set = (el, p, v) => {
  if (el) el.style.transform = `scaleX(${clamp(v, 0, 1)})`;
};

export function hudBattle() {
  if (game.bt.f) return hudLive();
  const pl = game.bt.pl,
    s = pl.stat(pl.t);
  if (!s) return;
  $('#time').textContent = pl.t.toFixed(1);
  for (let i = 0; i < 2; i++) {
    const c = $('#c' + i);
    if (!c) return;
    const m = (game.bt.max ||= []);
    m[i] = Math.max(m[i] || 1, i in m ? m[i] : Math.abs(s[i].spin), pl.t < 0.3 ? Math.abs(s[i].spin) : 0);
    set(c.querySelector('.bar u'), 0, Math.abs(s[i].spin) / m[i]);
    set(c.querySelector('.bar s'), 0, Math.abs(s[i].spin) / m[i]);
    set(c.querySelector('.bar.sm u'), 0, game.bt.hp[i] / game.bt.F[i].max);
    const k = Math.round(s[i].lock * 3);
    c.querySelector('small').textContent =
      `${(Math.round(Math.abs(s[i].spin) * 0.95493) * 10).toLocaleString('en-US')} rpm${k ? `, lock slipped ${k} of 3` : ''}`;
    c.classList.toggle('dead', !s[i].alive);
  }
}
