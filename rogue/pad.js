// Controllers. Any pad the browser lists in the standard layout works; what is printed on its buttons goes by who made it.
const STD = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, LS: 10, U: 12, D: 13, L: 14, R: 15 };
const WORDS = { xbox: { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', M: 'Stick' }, sony: { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', M: 'Stick' }, nin: { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', LT: 'ZL', RT: 'ZR', M: 'Stick' } };
// which button stands in for which key
const FOR = { 'W A S D': 'M', Space: 'A', J: 'X', K: 'Y', L: 'B', U: 'RB', I: 'RT', F: 'A', 1: 'LB', 2: 'RB' };
export class Pads {
  constructor() { this.was = {}; this.on = false; this.kinds = []; this.rep = {}; }
  // every pad this frame: { i, hit: just pressed, held, x, y }
  read() {
    const out = []; let L = []; try { L = navigator.getGamepads?.() || []; } catch { return out; }
    for (const g of L) { if (!g?.connected || g.buttons.length < 10) continue; const w = this.was[g.index] ||= {}, hit = new Set(), held = new Set(); for (const [k, n] of Object.entries(STD)) { const b = g.buttons[n], on = !!b && (b.pressed || b.value > .45); if (on) held.add(k); if (on && !w[k]) hit.add(k); w[k] = on; } let x = g.axes[0] || 0, y = g.axes[1] || 0; const l = Math.hypot(x, y); if (l < .24) x = y = 0; else { const s = Math.min(1, (l - .24) / .66) / l; x *= s; y *= s; } if (hit.size || x || y || !this.kinds[out.length]) { this.kinds[out.length] = /sony|dualse|dualsh|054c|playstation/i.test(g.id) ? 'sony' : /nintendo|057e|pro controller|joy-con/i.test(g.id) ? 'nin' : 'xbox'; } out.push({ i: g.index, hit, held, x, y, live: hit.size > 0 || !!x || !!y }); }
    return out;
  }
  word(k, i = 0) { return WORDS[this.kinds[i] || this.kinds[0] || 'xbox'][k] || k; }
  // the prompts on screen follow whatever is in your hands
  label(on) {
    this.on = on; document.body.classList.toggle('pad', on);
    for (const e of document.querySelectorAll('kbd')) { const k = e.dataset.k0 ??= e.textContent; if (!(k in FOR)) continue; const t = on ? this.word(FOR[k]) : k; if (e.textContent !== t) e.textContent = t; }
  }
  // a direction from the stick or the cross, with a repeat when it is held
  dir(p, now) {
    const h = p.held, d = h.has('U') || p.y < -.6 ? 'U' : h.has('D') || p.y > .6 ? 'D' : h.has('L') || p.x < -.6 ? 'L' : h.has('R') || p.x > .6 ? 'R' : null, r = this.rep[p.i] ||= {}; if (!d) { r.d = null; return null; } if (r.d !== d) { r.d = d; r.at = now + 340; return d; } if (now >= r.at) { r.at = now + 115; return d; } return null;
  }
}
const seen = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight * 3) return null; const s = getComputedStyle(e); return s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 ? null : r; };
const root = () => document.querySelector('#sets:not([hidden])') || document.querySelector('.dialog') || document;
export const spots = () => [...root().querySelectorAll('button:not(:disabled),a.btn,summary,input,select,g[role=button],.npc figcaption')].filter(e => !e.closest('#pad') && !e.closest('#hud') && seen(e));
export const start = () => { const L = spots(); return L.find(e => e.matches('.go')) || L.find(e => e.matches('g[role=button]')) || L.find(e => !e.closest('#tools') && !e.closest('#bar')) || L[0]; };
// move the highlight to the nearest thing that way
export function step(d) {
  let a = document.activeElement; const L = spots(); if (!a || a === document.body || !L.includes(a)) { const s = start(); s?.focus(); return s; }
  if (a.matches('input[type=range]') && (d === 'L' || d === 'R')) { const s = +a.step || 1; a.value = +a.value + (d === 'R' ? 1 : -1) * s * Math.max(1, Math.round((a.max - a.min) / s / 20)); a.dispatchEvent(new Event('input', { bubbles: true })); return a; }
  const r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, V = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d]; let best = null, m = 1e9;
  for (const e of L) { if (e === a) continue; const q = e.getBoundingClientRect(), dx = Math.max(q.left - r.right, r.left - q.right, 0) * Math.sign(q.left - r.left || 1) || (q.left + q.width / 2 - x) * .5, dy = Math.max(q.top - r.bottom, r.top - q.bottom, 0) * Math.sign(q.top - r.top || 1) || (q.top + q.height / 2 - y) * .5, f = dx * V[0] + dy * V[1], s = Math.abs(dx * V[1]) + Math.abs(dy * V[0]); if (f <= 4 || s > f * 2.2 + 8) continue; const c = f + s * 2.4; if (c < m) { m = c; best = e; } }
  if (best) { best.focus({ preventScroll: true }); best.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } return best;
}
export const back = () => { const L = spots(), f = s => L.find(e => e.matches(s)); (f('#sets [data-s=shut]') || f('.dialog .quiet') || f('.sheet .done') || f('.panel .end .quiet') || f('[data-a=leave]') || f('#launch .quiet') || f('.wayfoot .quiet') || f('[data-a=hush]'))?.click(); };
export const tabs = n => { const L = [...document.querySelectorAll('.sheet nav button')], i = L.findIndex(e => e.getAttribute('aria-pressed') === 'true'); if (L.length) { L[(i + n + L.length) % L.length].click(); return true; } return false; };
