// The panel a screen is written on: where it sits, how it folds on a phone, and the room it leaves for whoever stands beside it.
import { statsOf } from '../../random.js';
import { clamp, fighter } from '../run.js';
import { STATS } from '../plain.js';
import { CURSES } from '../trade.js';
import { teamBar } from '../team.js';
import { $, TURN, acts, game, ui, wide } from './core.js';

// A lone fighter always stands in the middle of whatever the panel leaves free. Upright screens get the panel as a sheet along the bottom: its handle
// folds it away with a tap, and drags it to any of three heights.
export let seat = {};

let sheet = { key: '', at: '', part: '', top: 0 };

export function place() {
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
  if ($('.world')) reT = setTimeout(() => $('.world') && !$('.dialog') && acts.map(), 180);
});

// On an upright screen the notes beside the names fold down to their titles, so the rival can be seen. A tap opens one.
ui.addEventListener('click', (e) => {
  const t = e.target.closest?.('.side .tip');
  if (t) t.classList.toggle('open');
});

// The part of the screen the two of them have before a fight: above the launch panel, and between the notes at the sides when there is room. With no room at all they stand behind it.
export const ringside = () => {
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
const spin = { a: 0, v: 0, hold: 0, from: null };

const canSpin = () => game.mode === 'menu' && !!$('#who') && !$('.dialog');
export const still = () => {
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

export const turned = (dt) => {
  if (!canSpin()) {
    if (spin.a || spin.from) {
      const m = game.view?.men[0];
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

// full: say under each one what it does
export const bars = (s, o, w, full) => {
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
        grd: [(f.grd - 0.6) / 1.4, Math.round(f.grd * 100), '%'],
        dash: [(1 / f.make.again - 0.6) / 1.2, Math.round(100 / f.make.again), '%'],
        swing: [f.make.swing - 0.5, Math.round(f.make.swing * 100), '%'],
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
      return `<div title="${what}"><span>${name}</span><i style="--v:${at(v)}%${z ? `;--w:${at(z[0])}%` : ''}"></i><b>${z ? z[1] : n}${u}${d ? `<u class="${d > 0 !== (k === 'swing') ? 'up' : 'dn'}">${d > 0 ? '+' : '\u2212'}${Math.abs(d)}</u>` : ''}</b>${full ? `<small>${what}</small>` : ''}</div>`;
    })
    .join('')}</div>`;
};

const HEART =
  '<svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="M-14-3H14L9 4H3L0 13-3 4H-9z" fill="#e8402a" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6-3L-4-10H4L6-3z" fill="#ffd12e" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const BOLT =
  '<svg viewBox="-16 -16 32 32" aria-hidden="true"><path d="M-7-13H7L13 0 7 13H-7L-13 0z" fill="#c9ccd1" stroke="#17181c" stroke-width="2.5" stroke-linejoin="round"/><circle r="5" fill="#17181c"/></svg>';
export const bar = (extra = '') =>
  `<div id="bar"><span title="Lives" aria-label="${game.run.d.lives} lives">${HEART}${game.run.d.lives}</span><span title="Scrap" aria-label="${game.run.d.scrap} scrap">${BOLT}${game.run.d.scrap}</span>${game.run.d.curse ? `<span class="curse" title="${CURSES[game.run.d.curse.id].note}">${CURSES[game.run.d.curse.id].name}<b>${game.run.d.curse.left}</b></span>` : ''}${extra}${teamBar(game.run.d)}</div>`;
