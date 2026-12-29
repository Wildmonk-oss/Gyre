// The kit every screen is built from: panels, buttons and cards with cut corners, a thin line, solid tabs on the edges and a stray tick or cross.
// Each piece is one small drawing, stretched by border-image so its corners never do. A look is only colours and a headline face; look 3 takes its colour from the avatar you run.
import { STARTERS } from './data.js';
export const LOOKS_ = [null,
  { name: 'Gold and gothic', panel: '#140e20', up: '#21183a', line: '#b98a2c', acc: '#ffc21a', hot: '#c8141b', goT: '#fff1a8', on: '#5a1420', text: '#fff6e0', dim: '#bfb3d2', font: 'rune' },
  { name: 'Voltage', panel: '#0f0a2b', up: '#1b1347', line: '#35cfd0', acc: '#3ff5e6', hot: '#e8207c', goT: '#ffffff', on: '#123f58', text: '#f3f0ff', dim: '#aaa3dc', font: 'kanit' },
  { name: 'Your avatar', panel: '#111118', up: '#1d1d28', tint: 1, text: '#ffffff', dim: '#a9a9ba', font: 'kanit' }];
const url = (w, h, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}")`;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), str = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join(''), mix = (a, b, k) => { const x = hex(a), y = hex(b); return str(x.map((v, i) => v + (y[i] - v) * k)); }, lum = c => { const [r, g, b] = hex(c); return (r * .3 + g * .59 + b * .11) / 255; };
const cross = (x, y, r, c, w = 1.8) => `<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="${c}" stroke-width="${w}"/>`;
// a big panel: 160 square, 64 to a corner. Only the rim is painted; the middle is the element's own background
const panel = q => url(160, 160, `<path fill-rule="evenodd" fill="${q.panel}" d="M22 6H154V138L138 154H6V22zM14 14V146H146V14z"/><path d="M22 6H154V138L138 154H6V22z" fill="none" stroke="${q.line}" stroke-width="2"/><path d="M99 153L104 146H120L115 153zM121 153L126 146H136L131 153z" fill="${q.acc}"/><path d="M155 104H160V130L155 134z" fill="${q.acc}"/><path d="M0 40H12" stroke="${q.text}" stroke-width="3"/><path d="M28 10H58" stroke="${mix(q.panel, q.acc, .5)}" stroke-width="3"/>${cross(154, 30, 5, q.text)}`);
// a button: 64 by 48, 20 to a corner
const btn = (q, fill, line, tab, lit) => url(64, 48, `<path d="M11 2H62V37L53 46H2V11z" fill="${fill}" stroke="${line}" stroke-width="2"/>${lit ? `<path d="M26 3H34L30 45H22z" fill="#fff" opacity=".13"/><path d="M37 3H39L35 45H33z" fill="#fff" opacity=".13"/>` : ''}<path d="M2 ${46 - 16}V46H16L13 42H6V${46 - 14}z" fill="${tab}"/>`);
// a card: 120 by 100, 40 to a corner; rar: the colour of its edge
const card = (q, fill, line, rar, on) => url(120, 100, `<path d="M14 3H116V84L103 97H4V13z" fill="${fill}" stroke="${line}" stroke-width="${on ? 3 : 2}"/><path d="M112 14H120V36L112 40z" fill="${rar}"/>${on ? `<path d="M82 97L87 90H101L96 97z" fill="${line}"/>${cross(4, 80, 4, q.text)}` : ''}`);
export class Kit {
  constructor(store) { this.store = store; this.n = 3; this.av = null; new MutationObserver(() => this.heads()).observe(document.body, { childList: true, subtree: true }); this.set(this.n); }
  tint(av) { if (av === this.av) return; this.av = av; if (LOOKS_[this.n]?.tint) this.set(this.n); }
  // the avatar's own colour, the strongest of its three, lifted until it reads on black
  hue() { const C = STARTERS.find(s => s.avatar === this.av)?.colors || ['#ff3b2f']; let best = C[0], d = -1; for (const c of C) { const v = hex(c), hi = Math.max(...v), s = hi ? (hi - Math.min(...v)) / hi * (hi / 255) : 0; if (s > d + .12) { d = s; best = c; } } while (lum(best) < .47) best = mix(best, '#ffffff', .1); return best; }
  set(n) {
    this.n = n; const B = document.body, q = LOOKS_[n] && { ...LOOKS_[n] }; B.classList.toggle('kit', !!q); B.dataset.look = n; if (!q) return; if (q.tint) { const c = this.hue(); Object.assign(q, { line: mix(c, '#111118', .22), acc: c, hot: mix(c, '#000000', lum(c) > .6 ? 0 : .12), on: mix('#15151e', c, .34) }); q.goT = lum(q.hot) > .55 ? '#0b0b10' : '#ffffff'; }
    const S = B.style, v = (k, x) => S.setProperty('--' + k, x), dimL = mix(q.up, q.line, .55), R = [dimL, dimL, '#4d9bff', '#ffc21a'];
    for (const k of ['panel', 'up', 'line', 'acc', 'hot', 'goT', 'on', 'text', 'dim']) v('k-' + k, q[k]); v('k-font', q.font === 'rune' ? 'var(--rune)' : '"Kanit","Arial Black",sans-serif'); v('k-glow', q.acc + '66');
    v('f-panel', panel(q)); v('f-btn', btn(q, q.up, dimL, q.line)); v('f-btn-h', btn(q, mix(q.up, q.acc, .16), q.acc, q.acc)); v('f-btn-on', btn(q, q.on, q.acc, q.acc)); v('f-go', btn(q, q.hot, mix(q.hot, '#ffffff', .35), mix(q.hot, '#ffffff', .75), 1)); v('f-go-h', btn(q, mix(q.hot, '#ffffff', .16), '#ffffff', '#ffffff', 1));
    for (const r of [1, 2, 3]) { v(`f-card${r}`, card(q, q.up, dimL, R[r])); v(`f-card${r}-h`, card(q, mix(q.up, q.acc, .1), mix(dimL, '#ffffff', .4), R[r])); v(`f-card${r}-on`, card(q, q.on, q.acc, r > 1 ? R[r] : q.acc, 1)); }
  }
  // headlines in two tones: the first word takes the colour
  heads() { for (const h of document.querySelectorAll('h2:not([data-two]),#cap b:not([data-two])')) { h.dataset.two = 1; if (h.children.length) continue; const t = h.textContent, i = t.indexOf(' '); h.innerHTML = ''; const e = document.createElement('i'); e.className = 'one'; e.textContent = i < 0 ? t : t.slice(0, i); h.append(e); if (i > 0) h.append(t.slice(i)); } }
}
