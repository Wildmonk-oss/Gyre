// Quick time events inside a clash. The fight stands still while one runs, so the ten seconds are never spent on it. Pure rules, no drawing.
// l light, h heavy, g guard, d dash. A press arrives as I.l, I.h, I.gp, I.d; I.hh says heavy is held down.
export const QK = ['l', 'h', 'g', 'd'], GRACE = 9;
const press = I => { const o = []; if (I.l) o.push('l'); if (I.h) o.push('h'); if (I.gp) o.push('g'); if (I.d) o.push('d'); return o; };
export function makeQte(role, i, spec, rnd, ease = 1) {
  const q = { role, i, f: 0, done: 0, score: 0, marks: [], ...spec }; q.win = (spec.win || 5) * ease;
  if (q.kind === 'time') q.len = q.beats.at(-1) + 14; if (q.kind === 'seq') { q.keys = []; for (let n = 0; n < q.n; n++) { let k; do k = QK[Math.floor(rnd() * 4) % 4]; while (k === q.keys[n - 1]); q.keys.push(k); } q.len = Math.round(q.len * ease); } if (q.kind === 'mash' || q.kind === 'alt') q.need = Math.max(4, Math.round(q.n / ease)); if (q.kind === 'hold') q.fill = 0; q.at = 0; return q;
}
// one frame. Returns the beat just judged ('perfect', 'good', 'miss'), if any; sets q.done and q.score at the end
export function stepQte(q, I) {
  q.f++; const P = q.f > GRACE ? press(I) : []; let out = null; const end = s => { q.done = 1; q.score = Math.max(0, Math.min(1, s)); };
  if (q.kind === 'mash') { if (P.includes(q.key)) { q.at++; out = 'tap'; } if (q.at >= q.need) end(1); else if (q.f >= q.len) end(q.at / q.need); }
  else if (q.kind === 'alt') { const k = P.find(k => k !== q.last && (k === 'l' || k === 'h')); if (k) { q.last = k; q.at++; out = 'tap'; } if (q.at >= q.need) end(1); else if (q.f >= q.len) end(q.at / q.need); }
  else if (q.kind === 'seq') { if (P.length) { const ok = P.includes(q.keys[q.at]); q.marks.push(ok ? 1 : 0); q.at++; out = ok ? 'perfect' : 'miss'; } if (q.at >= q.keys.length || q.f >= q.len) end(q.marks.reduce((a, b) => a + b, 0) / q.keys.length); }
  else if (q.kind === 'hold') { if (I.hh && q.f > GRACE) { q.on = true; q.fill = Math.min(1.05, q.fill + .017); } if ((q.on && !I.hh) || q.fill >= 1.05 || q.f >= q.len) { const [a, b] = q.band, v = q.fill, s = v >= a && v <= b ? 1 : v > b ? .35 : v / a * .7; out = s === 1 ? 'perfect' : s > .5 ? 'good' : 'miss'; end(s); } }
  else { const b = q.beats[q.at], d = q.f - b; let s = null; if (P.includes(q.key) && d > -24) s = Math.abs(d) <= q.win ? 1 : Math.abs(d) <= q.win * 2 ? .6 : 0; else if (d > q.win * 2) s = 0; if (s != null) { q.marks.push(s); q.at++; out = s === 1 ? 'perfect' : s ? 'good' : 'miss'; } if (q.at >= q.beats.length) end(q.marks.reduce((a, b) => a + b, 0) / q.beats.length); }
  return out;
}
// a machine's hands on one, for the test bots: skill 0 to 1
export function botQte(q, skill, rnd) {
  const I = {}, put = k => { I[k === 'g' ? 'gp' : k] = 1; }; if (q.kind === 'mash') { if (rnd() < .06 + .14 * skill) put(q.key); } else if (q.kind === 'alt') { if (rnd() < .06 + .14 * skill) put(q.last === 'l' ? 'h' : 'l'); } else if (q.kind === 'seq') { if (rnd() < .03 + .08 * skill) put(rnd() < .6 + .4 * skill ? q.keys[q.at] : QK[Math.floor(rnd() * 4)]); } else if (q.kind === 'hold') I.hh = q.fill < (q.aim ??= .8 + (rnd() - .5) * (1.1 - skill)) ? 1 : 0; else { if (q.off?.[0] !== q.at) q.off = [q.at, (rnd() - .5) * 26 * (1.1 - skill)]; if (q.f >= q.beats[q.at] + q.off[1]) put(q.key); } return I;
}
