// Controllers. Any pad the browser lists in the standard layout works; what is printed on its buttons goes by who made it.
const STD = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, LS: 10, U: 12, D: 13, L: 14, R: 15, PAD: 17 };
// over Bluetooth some of them only say “Wireless Controller”; an Xbox one says “Xbox Wireless Controller”
const SONY = /sony|dualse|dualsh|054c|playstation|(^|[0-9a-f]{4}-)wireless controller/i;
// Firefox can hand over a PlayStation pad as it comes off the wire: □ first, the triggers among the axes, and the cross as a single dial.
// This puts it in the standard order. The dial goes round from up, an eighth of a turn at a time, and rests outside -1 to 1
export function wired(g) {
  if (g.mapping === 'standard' || !SONY.test(g.id) || g.axes.length < 6) return g;
  // Linux: ✕ first, △ before □, the triggers as buttons too, and the cross as two axes at the end
  if (g.axes.length === 8) {
    const b = [0, 1, 3, 2, 4, 5, 6, 7, 8, 9, 11, 12].map((n) => g.buttons[n]),
      to = (v) => ({ pressed: v, value: v ? 1 : 0 }),
      [x, y] = [g.axes[6], g.axes[7]];
    b.push(to(y < -0.5), to(y > 0.5), to(x < -0.5), to(x > 0.5), g.buttons[10], g.buttons[13]);
    return { index: g.index, id: g.id, connected: g.connected, axes: [g.axes[0], g.axes[1], g.axes[3], g.axes[4]], buttons: b };
  }
  const at = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    buttons = at.map((n) => g.buttons[n]),
    turn = ((g.axes[9] ?? 9) + 1) * 3.5,
    n = Math.round(turn),
    on = n >= 0 && n < 8 && Math.abs(turn - n) < 0.2 ? n : -1,
    way = (...L) => ({ pressed: L.includes(on), value: L.includes(on) ? 1 : 0 });
  buttons.push(way(7, 0, 1), way(3, 4, 5), way(5, 6, 7), way(1, 2, 3), g.buttons[12], g.buttons[13]);
  return { index: g.index, id: g.id, connected: g.connected, axes: [g.axes[0], g.axes[1], g.axes[2], g.axes[5]], buttons };
}
// ---- a pad somebody taught us, button by button (Set up controller in Settings) ----
// A button is { b: which }, or { a: axis, v: where it goes, r: where it rests } for triggers and dials that come in among the axes. A stick is { a, s: which way is plus }
export const TEACH = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'START', 'U', 'D', 'L', 'R', 'x', 'y', 'rx', 'ry'];
const STICKS = ['x', 'y', 'rx', 'ry'];
// what has moved since it was at rest: the one thing being pressed, or null
export function moved(g, rest, stick) {
  if (!stick) {
    const b = g.buttons.findIndex((q, i) => (q.pressed || q.value > 0.5) && !rest.b[i]);
    if (b >= 0) return { b };
  }
  let a = -1,
    far = stick ? 0.6 : 0.45;
  g.axes.forEach((v, i) => {
    const d = Math.abs(v - rest.a[i]);
    if (d > far) {
      far = d;
      a = i;
    }
  });
  if (a < 0) return null;
  return stick
    ? { a, s: Math.sign(g.axes[a] - rest.a[a]) }
    : { a, v: Math.round(g.axes[a] * 1000) / 1000, r: Math.round(rest.a[a] * 1000) / 1000 };
}
export const restOf = (g) => ({ b: g.buttons.map((q) => q.pressed || q.value > 0.5), a: [...g.axes] });
export function taught(g, M) {
  const buttons = [],
    put = (k, on) => (buttons[STD[k]] = { pressed: on, value: on ? 1 : 0 });
  for (const k in STD) {
    const m = M[k];
    if (!m) put(k, false);
    else if ('b' in m) buttons[STD[k]] = g.buttons[m.b] || { pressed: false, value: 0 };
    else {
      const v = g.axes[m.a] ?? m.r;
      // a dial that rests outside -1 to 1 is a cross: next door to a direction is half way to the next, so both count, and it goes round
      put(
        k,
        Math.abs(m.r) > 1.01
          ? Math.abs(v) <= 1.01 && [m.v, m.v - 16 / 7, m.v + 16 / 7].some((q) => Math.abs(v - q) < 0.3)
          : (v - m.r) / (m.v - m.r || 1) > 0.45,
      );
    }
  }
  return {
    index: g.index,
    id: g.id,
    connected: g.connected,
    buttons,
    axes: STICKS.map((k) => (M[k] ? (g.axes[M[k].a] || 0) * M[k].s : 0)),
  };
}
const WORDS = {
  xbox: { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', M: 'Stick', BACK: 'View' },
  sony: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', M: 'Stick', BACK: 'Create' },
  nin: { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', LT: 'ZL', RT: 'ZR', M: 'Stick', BACK: '−' },
};
// which button stands in for which key
const FOR = {
  'W A S D': 'M',
  Space: 'A',
  J: 'X',
  K: 'Y',
  L: 'LT',
  O: 'B',
  U: 'RB',
  I: 'RT',
  'U I': 'RB RT',
  'J K': 'LB RB',
  1: 'LB',
  2: 'RB',
};
// the layout, as it is listed in Settings. In a fight and out of it
export const LAYOUT = [
  [
    'While the tops spin',
    [
      ['LB', 'First ability'],
      ['RB', 'Second ability'],
    ],
  ],
  [
    'While time is stopped',
    [
      ['M', 'Move'],
      ['A', 'Dash'],
      ['X', 'Light'],
      ['Y', 'Heavy, hold to wind up'],
      ['B', 'Grab'],
      ['LT', 'Shield, just in time to parry'],
      ['RB', 'Skill'],
      ['RT', 'Special, or your skill until it is full'],
    ],
  ],
  [
    'Launch screen',
    [
      ['Y', 'Launch'],
      ['LB RB', 'Change top'],
      ['LT RT', 'Move where you let go'],
    ],
  ],
  [
    'Menus',
    [
      ['A', 'Choose'],
      ['B', 'Back'],
      ['LB RB', 'Next page'],
      ['RS', 'Scroll'],
      ['MENU', 'Settings, and pause'],
      ['BACK', 'Mute'],
    ],
  ],
];
const STICK = (c) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#15131c" stroke="#fff" stroke-width="2"/><path d="M12 3.200l2.600 3h-5.200zM12 20.800l2.600-3h-5.200zM3.200 12l3-2.600v5.200zM20.800 12l-3-2.600v5.200z" fill="#fff"/><text x="12" y="15.600" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="inherit">${c}</text></svg>`;
// the four PlayStation shapes, drawn, since most fonts have them at four different sizes
const SHAPE = Object.fromEntries(
  Object.entries({
    A: 'M6 6l12 12M18 6L6 18',
    B: 'M12 5a7 7 0 100 14 7 7 0 100-14z',
    X: 'M6 6h12v12H6z',
    Y: 'M12 4.500l7.500 13h-15z',
  }).map(([k, d]) => [
    k,
    `<svg viewBox="0 0 24 24" width="1.250em" height="1.250em" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/></svg>`,
  ]),
);
const MENU =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#15131c" stroke="#fff" stroke-width="2"/><path d="M7 8.500h10M7 12h10M7 15.500h10" stroke="#fff" stroke-width="2"/></svg>';
export class Pads {
  // on: a pad is what is being used right now. show: the prompts on screen are for a pad. want: what Settings says, 'auto', 'pad' or 'keys'
  constructor() {
    this.was = {};
    this.on = false;
    this.show = false;
    this.want = 'auto';
    this.as = null; // whose buttons to draw, when Settings says so: Steam and others pass a PlayStation pad off as an Xbox one
    this.kinds = [];
    this.rep = {};
    this.maps = {}; // pads that were taught, by what they call themselves
    this.hand = null; // the one being used, when one person is playing
    this.pairs = {}; // pads that always press the same thing at the same moment are one pad, listed twice
    this.last = {};
  }
  raw() {
    try {
      return [...(navigator.getGamepads?.() || [])].filter((g) => g?.connected);
    } catch {
      return null; // not allowed in here
    }
  }
  // Steam and others put a pretend Xbox pad beside the real one, and a pad on its cable and on Bluetooth can be there twice.
  // Which of these is only a copy? Every press of one is matched with the other's
  copies(out, now) {
    for (const p of out)
      if (p.hit.size) {
        for (const q of out) {
          if (q === p) continue;
          const key = [p.i, q.i].sort().join(),
            w = (this.pairs[key] ||= { same: 0, alone: 0 }),
            k = [...p.hit][0],
            t = this.last[q.i];
          if (q.hit.has(k) ? p.i < q.i : t?.k === k && now - t.at < 70) {
            w.same++;
            w.alone = Math.max(0, w.alone - 1);
          } else if (!q.hit.has(k)) w.alone++;
        }
        this.last[p.i] = { k: [...p.hit][0], at: now };
      }
    return new Set(
      Object.entries(this.pairs)
        .filter(([, w]) => w.same >= 3 && w.same > w.alone * 1.5)
        .map(([key]) => +key.split(',')[1]),
    );
  }
  // one player: only the pad in their hands. An idle one beside it must not let go of what the other holds
  one(out, now) {
    if (out.length < 2) return out;
    const live = out.filter((p) => p.live || p.held.size);
    if (!out.some((p) => p.i === this.hand)) this.hand = null;
    if (live.some((p) => p.i === this.hand)) this.handAt = now;
    else if (live.length && (this.hand === null || now - this.handAt > 250)) {
      this.hand = live[0].i;
      this.handAt = now;
    }
    return out.filter((p) => p.i === (this.hand ?? out[0].i));
  }
  // every pad this frame: { i, hit: just pressed, held, x, y, rx, ry }
  read() {
    const out = [];
    for (const raw of this.raw() || []) {
      const M = this.maps[raw.id];
      if (raw.buttons.length < 10 && !M) continue;
      const g = M ? taught(raw, M) : wired(raw);
      const w = (this.was[g.index] ||= {}),
        hit = new Set(),
        held = new Set();
      for (const [k, n] of Object.entries(STD)) {
        const b = g.buttons[n],
          on = !!b && (b.pressed || b.value > (w[k] ? 0.25 : 0.4));
        if (on) held.add(k);
        if (on && !w[k]) hit.add(k);
        w[k] = on;
      }
      // each stick has a dead middle, and reaches full tilt a little before its rim
      const st = (a, b) => {
          const x = g.axes[a] || 0,
            y = g.axes[b] || 0,
            l = Math.hypot(x, y);
          if (l < 0.22) return [0, 0];
          const s = Math.min(1, (l - 0.22) / 0.66) / l;
          return [x * s, y * s];
        },
        [x, y] = st(0, 1),
        [rx, ry] = st(2, 3);
      const kind = (this.kinds[out.length] = SONY.test(g.id)
        ? 'sony'
        : /nintendo|057e|pro controller|joy-con/i.test(g.id)
          ? 'nin'
          : 'xbox');
      out.push({ i: g.index, kind, hit, held, x, y, rx, ry, live: hit.size > 0 || !!x || !!y || !!rx || !!ry });
    }
    this.kinds.length = out.length;
    return out;
  }
  kind(i = 0) {
    return this.as || this.kinds[i] || this.kinds[0] || 'xbox';
  }
  word(k, i = 0) {
    return WORDS[this.kind(i)][k] || k;
  }
  // a button drawn as it looks on the pad: the four faces in their colours, bumpers and triggers in their shapes
  glyph(ks, i = 0) {
    const K = this.kind(i);
    return ks
      .split(' ')
      .map((k) =>
        k === 'M' || k === 'RS'
          ? `<i class="pb stick">${STICK(k === 'M' ? 'L' : 'R')}</i>`
          : k === 'MENU'
            ? `<i class="pb stick">${MENU}</i>`
            : `<i class="pb ${K} ${k.length > 1 ? (k[1] === 'B' || k === 'BACK' ? 'bump' : 'trig') : 'f' + k}">${(K === 'sony' && SHAPE[k]) || this.word(k, i)}</i>`,
      )
      .join('');
  }
  // the prompts on screen follow whatever is in your hands, or what Settings asks for. A prompt can insist on one or the other with data-dev
  label(on = this.on) {
    this.on = on;
    const show = (this.show = this.want === 'pad' || (this.want === 'auto' && on));
    document.body.classList.toggle('pad', on);
    document.body.classList.toggle('padhint', show);
    for (const e of document.querySelectorAll('kbd')) {
      const k = (e.dataset.k0 ??= e.textContent),
        b = e.dataset.pad || FOR[k],
        P = +(e.dataset.p || 0),
        use = b && (e.dataset.dev ? e.dataset.dev === 'pad' : show),
        t = use ? b + this.kind(P) : k;
      if (e.now_ === t) continue;
      e.now_ = t;
      e.classList.toggle('pbs', !!use);
      if (use) e.innerHTML = this.glyph(b, P);
      else if (e.textContent !== k) e.textContent = k;
    }
  }
  // new prompts are put right the moment they appear, not a blink later
  watch(root) {
    let due = false;
    new MutationObserver(() => {
      if (due) return;
      due = true;
      queueMicrotask(() => {
        due = false;
        if (this.show || document.querySelector('kbd[data-dev]')) this.label();
      });
    }).observe(root, { childList: true, subtree: true });
  }
  // a direction from the stick or the cross, with a repeat when it is held
  dir(p, now) {
    const h = p.held,
      d =
        h.has('U') || p.y < -0.6
          ? 'U'
          : h.has('D') || p.y > 0.6
            ? 'D'
            : h.has('L') || p.x < -0.6
              ? 'L'
              : h.has('R') || p.x > 0.6
                ? 'R'
                : null,
      r = (this.rep[p.i] ||= {});
    if (!d) {
      r.d = null;
      return null;
    }
    if (r.d !== d) {
      r.d = d;
      r.at = now + 340;
      return d;
    }
    if (now >= r.at) {
      r.at = now + 115;
      return d;
    }
    return null;
  }
}
const seen = (e) => {
  const r = e.getBoundingClientRect();
  if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight * 3) return null;
  const s = getComputedStyle(e);
  return s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 ? null : r;
};
const root = () => document.querySelector('#sets:not([hidden])') || document.querySelector('.dialog') || document;
export const spots = () =>
  [...root().querySelectorAll('button:not(:disabled),a.btn,summary,input,select,g[role=button],.npc figcaption')].filter(
    (e) => !e.closest('#pad') && !e.closest('#padbar') && !e.closest('#hud') && seen(e),
  );
export const start = () => {
  const L = spots();
  return (
    L.find((e) => e.matches('.go')) ||
    L.find((e) => e.matches('g[role=button]')) ||
    L.find((e) => !e.closest('#tools') && !e.closest('#bar')) ||
    L[0]
  );
};
// move the highlight to the nearest thing that way
export function step(d) {
  let a = document.activeElement;
  const L = spots();
  if (!a || a === document.body || !L.includes(a)) {
    const s = start();
    s?.focus();
    return s;
  }
  if (a.matches('input[type=range]') && (d === 'L' || d === 'R')) {
    const s = +a.step || 1;
    a.value = +a.value + (d === 'R' ? 1 : -1) * s * Math.max(1, Math.round((a.max - a.min) / s / 20));
    a.dispatchEvent(new Event('input', { bubbles: true }));
    return a;
  }
  const r = a.getBoundingClientRect(),
    x = r.left + r.width / 2,
    y = r.top + r.height / 2,
    V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d];
  let best = null,
    m = 1e9;
  for (const e of L) {
    if (e === a) continue;
    const q = e.getBoundingClientRect(),
      dx = Math.max(q.left - r.right, r.left - q.right, 0) * Math.sign(q.left - r.left || 1) || (q.left + q.width / 2 - x) * 0.5,
      dy = Math.max(q.top - r.bottom, r.top - q.bottom, 0) * Math.sign(q.top - r.top || 1) || (q.top + q.height / 2 - y) * 0.5,
      f = dx * V[0] + dy * V[1],
      s = Math.abs(dx * V[1]) + Math.abs(dy * V[0]);
    if (f <= 4 || s > f * 2.2 + 8) continue;
    const c = f + s * 2.4;
    if (c < m) {
      m = c;
      best = e;
    }
  }
  if (best) {
    best.focus({ preventScroll: true });
    best.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  return best;
}
export const back = () => {
  const L = spots(),
    f = (s) => L.find((e) => e.matches(s));
  (
    f('#sets [data-s=shut]') ||
    f('.dialog .quiet') ||
    f('.sheet .done') ||
    f('.panel .end .quiet') ||
    f('.versus .end .quiet') ||
    f('.book header [data-a=title]') ||
    f('[data-a=leave]') ||
    f('#launch .quiet') ||
    f('.wayfoot .quiet') ||
    f('[data-a=hush]')
  )?.click();
};
export const tabs = (n) => {
  const L = [...document.querySelectorAll('.sheet nav button,.book header nav button')],
    i = L.findIndex((e) => e.getAttribute('aria-pressed') === 'true');
  if (L.length) {
    L[(i + n + L.length) % L.length].click();
    return true;
  }
  return false;
};

// the right stick scrolls whatever long thing the highlight is in, or the one on the page
export function scroll(v) {
  const can = (e) => e.scrollHeight > e.clientHeight + 6 && /auto|scroll/.test(getComputedStyle(e).overflowY);
  let e = document.activeElement;
  while (e && e !== document.body && !can(e)) e = e.parentElement;
  if (!e || e === document.body)
    e = [...root().querySelectorAll('.setbox,.dialog,.panel,.sheet *,.book *,.world')].find((q) => q.clientHeight > 120 && can(q));
  if (e) e.scrollTop += v;
}
