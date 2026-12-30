// From rounds played (winrates.mjs) to a rarity for every part: what wins most is what you find least.
//   node tools/ranks.mjs FIGHTS.jsonl TOPS.jsonl PLAY.jsonl > rogue/ranks.js        (comma-join several files of one sort)
// Three questions, asked apart and then put together. What is a part worth to the bare metal (tops), what is it worth with time stopped (fights), and what of that is left in a
// real round (play)? The first two are played by the thousand and are the first guess; the real rounds decide how much each counts and move any part that does not behave as guessed.
import fs from 'node:fs'; import { STARTERS, BLADES, MATS, TIPS, TIPR, CORER, ASSISTS, GIMMICKS, CHARMS, TECHS } from '../rogue/data.js'; import { ABILITIES } from '../rogue/abilities.js'; import { MOVE_LIST } from '../rogue/moves.js';
const read = f => f.split(',').flatMap(n => fs.existsSync(n) ? fs.readFileSync(n, 'utf8').trim().split('\n') : []).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean), [fF, fT, fP] = process.argv.slice(2), METAL = new Set(['blade', 'metal', 'core', 'tip', 'assist', 'gimmick', 'item', 'charm']);
// how much of the round each side took, -1 to 1. Where it was not written down, a win is a win
const took = q => q.length > 10 ? q[10] : q[0] === 0 ? 1 : -1, diff = (q, ok) => { const m = new Map(); for (const [S, s] of [[q[6], 1], [q[7], -1]]) for (const k of S) if (ok(k)) m.set(k, (m.get(k) || 0) + s); const E = { attack: 'stamina', stamina: 'defense', defense: 'attack' }, e = (E[q[8]] === q[9] ? 1 : 0) - (E[q[9]] === q[8] ? 1 : 0); if (e) m.set('~edge', e); return m; };
// ridge regression by coordinate descent: took ~ sum of parts. pull: how many rounds' worth of doubt each part starts with; to: where it starts
function fit(L, ok, pull, to = {}) {
  const D = L.map(q => [diff(q, ok), took(q)]), W = {}, N = {}, at = {}; D.forEach(([m], i) => { for (const [k, v] of m) if (v) { (at[k] ||= []).push([i, v]); W[k] = to[k] || 0; N[k] = (N[k] || 0) + 1; } }); const R = D.map(([m, y]) => { let z = y; for (const [k, v] of m) z -= (W[k] || 0) * v; return z; });
  for (let it = 0; it < 60; it++) for (const k in at) { let a = pull * (to[k] || 0), b = pull; for (const [i, v] of at[k]) { a += v * (R[i] + W[k] * v); b += v * v; } const n = a / b, d = n - W[k]; if (Math.abs(d) > 1e-9) { for (const [i, v] of at[k]) R[i] -= d * v; W[k] = n; } }
  const s2 = R.reduce((a, r) => a + r * r, 0) / Math.max(1, R.length - Object.keys(at).length); return { W, N, se: Object.fromEntries(Object.keys(at).map(k => [k, Math.sqrt(s2 / (at[k].reduce((a, [, v]) => a + v * v, 0) + pull))])) };
}
const all = () => true, met = k => METAL.has(k.split(':')[0]);
function reckon(F_, T_, P_) {
  const F = fit(F_, k => !k.startsWith('item'), 8), T = fit(T_, met, 22);
  // how much the bare guesses count in a real round: two numbers, least squares
  let a11 = 1e-6, a12 = 0, a22 = 1e-6, b1 = 0, b2 = 0; for (const q of P_) { let t = 0, f = 0; for (const [k, v] of diff(q, all)) { t += (T.W[k] || 0) * v; f += (F.W[k] || 0) * v; } const y = took(q); a11 += t * t; a12 += t * f; a22 += f * f; b1 += t * y; b2 += f * y; } const det = a11 * a22 - a12 * a12; let kt = P_.length > 300 ? (b1 * a22 - b2 * a12) / det : .5, kf = P_.length > 300 ? (b2 * a11 - b1 * a12) / det : .5; kt = Math.min(1.2, Math.max(.2, kt)); kf = Math.min(1.2, Math.max(.2, kf));
  const guess = {}; for (const k of new Set([...Object.keys(T.W), ...Object.keys(F.W)])) guess[k] = kt * (T.W[k] || 0) + kf * (F.W[k] || 0); const Q = fit(P_, all, 40, guess); for (const k in guess) Q.W[k] ??= guess[k]; return { Q, F, T, kt, kf };
}
const F_ = read(fF), T_ = read(fT), P_ = read(fP), { Q, F, T, kt, kf } = reckon(F_, T_, P_);
// the same sums on each half of the rounds. Where the halves disagree about a part, the number is luck, and it is pulled back to the middle by as much
const HALF = [0, 1].map(h => reckon(...[F_, T_, P_].map(L => L.filter((_, i) => i % 2 === h))).Q.W);
const avg = L => L.reduce((a, q) => a + q, 0) / (L.length || 1), LAST = [];
// a chance to win with it on, all else being equal, against someone with an ordinary part in its place
const KIND = { blade: BLADES, metal: MATS, core: CORER, tip: TIPS, assist: ASSISTS, gimmick: GIMMICKS, charm: CHARMS, tech: TECHS, item: ABILITIES, move: MOVE_LIST }, plain = new Set([...STARTERS.flatMap(s => ['blade:' + s.blade, 'metal:' + s.metal, 'core:' + s.core, 'tip:' + s.tip]), 'move:jab', 'move:smash']), out = {}, sheet = [];
const rate = w => { let z = w * 1.55; return 100 / (1 + Math.exp(-2 * z)); };
for (const kind in KIND) {
  const groups = kind === 'move' ? ['light', 'heavy', 'skill'].map(s => Object.keys(MOVE_LIST).filter(i => MOVE_LIST[i].slot === s)) : [Object.keys(KIND[kind])]; out[kind] = {};
  for (const G of groups) {
    const L = G.filter(i => `${kind}:${i}` in Q.W).map(i => ({ i, w: Q.W[`${kind}:${i}`] })), mid = avg(L.map(q => q.w)), d = L.map(q => HALF[0][`${kind}:${q.i}`] - HALF[1][`${kind}:${q.i}`]).filter(q => q === q), md = avg(d), noise = avg(d.map(q => (q - md) ** 2)) / 4, real = Math.max(0, avg(L.map(q => (q.w - mid) ** 2)) - noise), sure = real / (real + noise || 1);
    // what it was drawn up as counts too: how much better a rare one does than a common one, and never less than a hair, so that ties fall where they were meant to
    const was = i => (kind === 'core' ? CORER[i] : kind === 'tip' ? TIPR[i]?.rarity : KIND[kind][i].rarity) ?? 1, mr = avg(L.map(q => was(q.i))), vr = avg(L.map(q => (was(q.i) - mr) ** 2)), tier = Math.max(.006, vr ? avg(L.map(q => (was(q.i) - mr) * (q.w - mid))) / vr : 0); for (const q of L) { const p = (was(q.i) - mr) * tier; q.w = mid + p + sure * (q.w - mid - p); }
    LAST.push(`${kind} ${Math.round(sure * 100)}% sure, a tier is worth ${(rate(tier) - 50).toFixed(1)}`); L.sort((a, b) => b.w - a.w); const n = L.length, top = Math.max(1, Math.round(n * .22)), next = Math.max(1, Math.round(n * .36));
    // the best fifth are prizes, the next third or so rare, the rest common. What everyone starts with is common whatever it does: it is lying in every box in the shop
    L.forEach((q, r) => { const k = `${kind}:${q.i}`, free = plain.has(k), rar = free ? (MOVE_LIST[q.i] && kind === 'move' ? 0 : 1) : kind === 'assist' && r >= top ? 2 : r < top ? 3 : r < top + next ? 2 : 1, win = +rate(['charm', 'tech', 'gimmick', 'item', 'assist'].includes(kind) ? q.w : q.w - mid).toFixed(1); out[kind][q.i] = [rar, win]; sheet.push({ kind, id: q.i, name: kind === 'core' ? q.i : KIND[kind][q.i].name, rar, win, tops: T.W[k], fights: F.W[k], rounds: (T.N[k] || 0) + (Q.N[k] || 0), bouts: F.N[k] || 0 }); });
  }
}
console.error(LAST.join('\n')); console.error('fights', F_.length, 'tops', T_.length, 'full rounds', P_.length, 'metal counts', kt.toFixed(2), 'moves count', kf.toFixed(2), 'type edge', rate(Q.W['~edge'] || 0).toFixed(1) + '%');
fs.writeFileSync('/tmp/ranks.json', JSON.stringify(sheet, null, 1));
console.log(`// Made by tools/ranks.mjs from ${F_.length + T_.length + P_.length} played rounds. For every part: [rarity, how often it wins, in per cent, against an ordinary part in its place].\nexport const RANKS = {\n${Object.entries(out).map(([k, v]) => `  ${k}: { ${Object.entries(v).map(([i, q]) => `${/^[a-z_]\w*$/i.test(i) ? i : `'${i}'`}: [${q}]`).join(', ')} },`).join('\n')}\n};\nexport const rank = (k, id) => RANKS[k]?.[id] || null;`);
