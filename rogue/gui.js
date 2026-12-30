// The kit every screen is built from: panels, buttons and cards with cut corners, a thin line, solid tabs on the edges and a stray tick or cross.
// Each piece is one small drawing, stretched by border-image so its corners never do. The colour comes from the avatar you run, and the main button takes the loudest other colour that avatar has.
import { STARTERS } from './data.js';
const LOOK = { panel: '#111118', up: '#1d1d28', text: '#ffffff', dim: '#a9a9ba' };
const url = (w, h, s) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}")`;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  str = (a) =>
    '#' +
    a
      .map((v) =>
        Math.round(Math.max(0, Math.min(255, v)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join(''),
  mix = (a, b, k) => {
    const x = hex(a),
      y = hex(b);
    return str(x.map((v, i) => v + (y[i] - v) * k));
  },
  lum = (c) => {
    const [r, g, b] = hex(c);
    return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  };
const cross = (x, y, r, c, w = 1.8) =>
  `<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="${c}" stroke-width="${w}"/>`;
// a big panel: 160 square, 64 to a corner. Only the rim is painted; the middle is the element's own background
const panel = (q) =>
  url(
    160,
    160,
    `<path fill-rule="evenodd" fill="${q.panel}" d="M22 6H154V138L138 154H6V22zM14 14V146H146V14z"/><path d="M22 6H154V138L138 154H6V22z" fill="none" stroke="${q.line}" stroke-width="2"/><path d="M99 153L104 146H120L115 153zM121 153L126 146H136L131 153z" fill="${q.acc}"/><path d="M155 104H160V130L155 134z" fill="${q.acc}"/><path d="M28 10H58" stroke="${mix(q.panel, q.acc, 0.5)}" stroke-width="3"/>`,
  );
// a button: 64 by 48, 20 to a corner
const btn = (q, fill, line, tab, lit) =>
  url(
    64,
    48,
    `<path d="M11 2H62V37L53 46H2V11z" fill="${fill}" stroke="${line}" stroke-width="2"/>${lit ? `<path d="M26 3H34L30 45H22z" fill="#fff" opacity=".13"/><path d="M37 3H39L35 45H33z" fill="#fff" opacity=".13"/>` : ''}<path d="M2 ${46 - 16}V46H16L13 42H6V${46 - 14}z" fill="${tab}"/>`,
  );
// a card: 120 by 100, 40 to a corner; rar: the colour of its edge
const card = (q, fill, line, rar, on) =>
  url(
    120,
    100,
    `<path d="M14 3H116V84L103 97H4V13z" fill="${fill}" stroke="${line}" stroke-width="${on ? 3 : 2}"/><path d="M112 14H120V36L112 40z" fill="${rar}"/>${on ? `<path d="M82 97L87 90H101L96 97z" fill="${line}"/>${cross(4, 80, 4, q.text)}` : ''}`,
  );
// two colours out of any three: the strongest, lifted until it reads on black, and the loudest one that is far from it
export function pairOf(C) {
  C ||= ['#ff3b2f', '#ffc21a'];
  const sat = (c) => {
    const v = hex(c),
      hi = Math.max(...v);
    return hi ? ((hi - Math.min(...v)) / hi) * (hi / 255) : 0;
  };
  let best = C[0],
    d = -1;
  for (const c of C) {
    const s = sat(c);
    if (s > d + 0.12) {
      d = s;
      best = c;
    }
  }
  let hot = null,
    far = 90;
  for (const c of C) {
    if (c === best || sat(c) < 0.42) continue;
    const a = hex(c),
      b = hex(best),
      q = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (q > far) {
      far = q;
      hot = c;
    }
  }
  const lift = (c, k) => {
    while (lum(c) < k) c = mix(c, '#ffffff', 0.1);
    return c;
  };
  best = lift(best, 0.47);
  if (!hot) {
    const [r, g, b] = hex(best);
    hot = r > g && r > b ? '#ffc21a' : '#ff3d7a';
  }
  return [best, lift(hot, 0.42)];
}
export class Kit {
  constructor() {
    this.av = undefined;
    this.memo = new Map();
    this.todo = 0;
    new MutationObserver(() => {
      if (!this.todo)
        this.todo = requestAnimationFrame(() => {
          this.todo = 0;
          this.heads();
        });
    }).observe(document.getElementById('ui') || document.body, { childList: true, subtree: true });
    this.tint(null);
  }
  tint(av) {
    if (av === this.av) return;
    this.av = av;
    let V = this.memo.get(av);
    if (!V) this.memo.set(av, (V = this.vars()));
    for (const k in V) document.body.style.setProperty(k, V[k]);
    document.body.classList.add('kit');
  }
  vars() {
    const [c, h] = pairOf(STARTERS.find((s) => s.avatar === this.av)?.colors),
      q = {
        ...LOOK,
        line: mix(c, '#111118', 0.22),
        acc: c,
        hot: h,
        on: mix('#15151e', c, 0.34),
        goT: lum(h) > 0.5 ? '#0b0b10' : '#ffffff',
      },
      O = {},
      v = (k, x) => {
        O['--' + k] = x;
      },
      dimL = mix(q.up, q.line, 0.55),
      R = [dimL, dimL, '#4d9bff', '#ffc21a'];
    for (const k of ['panel', 'up', 'line', 'acc', 'hot', 'goT', 'on', 'text', 'dim']) v('k-' + k, q[k]);
    v('k-font', '"Kanit","Arial Black",sans-serif');
    v('k-glow', q.acc + '66');
    v('f-panel', panel(q));
    v('f-btn', btn(q, q.up, dimL, q.line));
    v('f-btn-h', btn(q, mix(q.up, q.acc, 0.16), q.acc, q.acc));
    v('f-btn-on', btn(q, q.on, q.acc, q.acc));
    v('f-go', btn(q, q.hot, mix(q.hot, '#ffffff', 0.35), mix(q.hot, '#ffffff', 0.75), 1));
    v('f-go-h', btn(q, mix(q.hot, '#ffffff', 0.16), '#ffffff', '#ffffff', 1));
    for (const r of [1, 2, 3]) {
      v(`f-card${r}`, card(q, q.up, dimL, R[r]));
      v(`f-card${r}-h`, card(q, mix(q.up, q.acc, 0.1), mix(dimL, '#ffffff', 0.4), R[r]));
      v(`f-card${r}-on`, card(q, q.on, q.acc, r > 1 ? R[r] : q.acc, 1));
    }
    return O;
  }
  // headlines in two tones: the first word takes the colour
  heads() {
    for (const h of document.querySelectorAll('h2:not([data-two]),#cap b:not([data-two])')) {
      h.dataset.two = 1;
      if (h.children.length) continue;
      const t = h.textContent,
        i = t.indexOf(' ');
      h.innerHTML = '';
      const e = document.createElement('i');
      e.className = 'one';
      e.textContent = i < 0 ? t : t.slice(0, i);
      h.append(e);
      if (i > 0) h.append(t.slice(i));
    }
  }
}
