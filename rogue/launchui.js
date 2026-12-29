// The three launch minigames. Each draws itself into `el`, takes taps, and calls done(score) exactly once.
// Timing runs on the wall clock, not on frames, so a slow machine plays the same game.
import { LAUNCHERS } from './launch.js';
// First the wind: hold to load the launcher, let go near the top. Past the end it slips, and the slip costs you.
const WIND = { up: 1.35, red: .86, over: 1.1 };
export function launchGame(id, el, o) {
  const L = LAUNCHERS[id], now = () => performance.now() / 1000, dot = (a, r) => `${(100 + Math.cos(a) * r).toFixed(1)} ${(96 + Math.sin(a) * r).toFixed(1)}`, ang = v => Math.PI * (1 + v), arc = (a, b, r) => `M${dot(ang(a), r)}A${r} ${r} 0 0 1 ${dot(ang(b), r)}`; let game = null, raf = 0, held = 0, v = 0, over = false, slip = 0, last = now(), dead = false; const born = last;
  el.innerHTML = `<div class="lg wind"><div class="row" style="justify-content:space-between"><h3>Wind it up</h3><span class="lgmsg" aria-live="polite"></span></div><svg class="dial" viewBox="0 0 200 108" aria-hidden="true"><path class="bg" d="${arc(0, 1, 82)}"/><path class="red" d="${arc(WIND.red, 1, 82)}"/><path class="on" d="${arc(0, .999, 82)}" pathLength="1"/>${Array.from({ length: 11 }, (_, i) => `<path class="tk" d="M${dot(ang(i / 10), 66)}L${dot(ang(i / 10), i % 5 ? 60 : 54)}"/>`).join('')}<g class="nd"><path d="M96 96L100 24L104 96z"/><circle cx="100" cy="96" r="9"/></g></svg><button class="go tap">Hold</button><p class="sub">Hold to wind. Let go in the red. Hold too long and it slips.${document.body.classList.contains('touch') ? '' : ' Space works too.'}</p></div>`;
  const on = el.querySelector('.on'), nd = el.querySelector('.nd'), msg = el.querySelector('.lgmsg'), btn = el.querySelector('.tap'), box = el.querySelector('.lg'); let click = 0;
  const lock = () => { if (over) return; over = true; cancelAnimationFrame(raf); const s = v >= WIND.red ? 1 : v / WIND.red, W = Math.max(0, s - slip * .35); msg.textContent = v >= WIND.red && !slip ? 'Fully wound' : `${Math.round(W * 100)}% wound`; o.sfx.tone(v >= WIND.red ? 700 : 380, v >= WIND.red ? 1400 : 300, .16, .3, 'square'); btn.disabled = true; setTimeout(() => { if (dead) return; game = skillGame(id, el, { ...o, done: g => o.done(Math.min(1, g * .7 + W * .3), g, W) }); }, 330); };
  const go = () => { if (over || dead) return; raf = requestAnimationFrame(go); const t = now(), dt = Math.min(.05, t - last); last = t; if (held) { v += dt / WIND.up * (.55 + .9 * v); if (Math.floor(v * 16) !== click) { click = Math.floor(v * 16); o.sfx.tone(180 + v * 520, 150 + v * 420, .035, .1 + v * .12, 'square'); if (click % 3 === 0) o.hit?.(); } } else if (!slip) v = Math.max(0, v - dt * .5);
    if (v >= WIND.over) { slip++; v = .42; held = slip > 1 ? 0 : held; msg.textContent = 'It slips!'; o.sfx.play('no'); o.sfx.noise(3000, .5, .2, .35, 'bandpass'); box.classList.remove('slip'); void box.offsetWidth; box.classList.add('slip'); if (slip > 1) return lock(); }
    const k = Math.min(1, v); on.style.strokeDashoffset = 1 - k; nd.style.transform = `rotate(${-90 + 180 * k + (v > .8 ? Math.sin(t * 90) * 1.6 : 0)}deg)`; box.classList.toggle('hot', v >= WIND.red); if (t - born > 12 && !held) lock(); }; go();
  const down = () => { if (game) return game.tap(); if (!over && !held) { held = 1; last = now(); } }, up = () => { if (held && !over && !game) { held = 0; if (v > .06) lock(); } };
  btn.onpointerdown = e => { e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch { } down(); }; btn.onpointerup = btn.onpointercancel = up;
  return { tap: down, up, stop: () => { dead = over = true; cancelAnimationFrame(raf); game?.stop(); }, get style() { return L.style; }, get winding() { return !game; } };
}
function skillGame(id, el, { sfx, wide, done, hit }) {
  const L = LAUNCHERS[id], now = () => performance.now() / 1000; let raf = 0, over = false, tap;
  el.innerHTML = `<div class="lg ${L.style}"><div class="row" style="justify-content:space-between"><h3>${L.name}</h3><span class="lgmsg" aria-live="polite"></span></div><div class="track"></div><button class="go tap">${L.style === 'mash' ? 'Mash' : 'Tap'}</button><p class="sub">${L.style === 'timing' ? `Tap when the needle is in the red${L.hits > 1 ? `, ${L.hits} times` : ''}.` : L.style === 'mash' ? 'Tap as fast as you can. The clock starts on your first tap.' : 'Tap as each dot reaches the ring.'}${document.body.classList.contains('touch') ? '' : ' Space works too.'}</p></div>`;
  const track = el.querySelector('.track'), msg = el.querySelector('.lgmsg'), btn = el.querySelector('.tap');
  const end = (s, text) => { if (over) return; over = true; cancelAnimationFrame(raf); msg.textContent = text; btn.disabled = true; setTimeout(() => done(Math.max(0, Math.min(1, s))), 520); };
  const loop = f => { const go = () => { if (over) return; f(now()); raf = requestAnimationFrame(go); }; go(); };
  if (L.style === 'timing') {
    const w = L.win * (wide ? 2 : 1), pc = v => (50 + v * 100).toFixed(1) + '%'; let n = 0, sum = 0, t0 = now(), v = .5;
    track.innerHTML = `<div class="meter" style="--p0:${pc(-.17)};--p1:${pc(-w)};--p2:${pc(w)};--p3:${pc(.17)}"><i></i></div>`; const needle = track.querySelector('i');
    loop(t => { v = .5 + .5 * Math.sin((t - t0) * L.speed * (1 + n * .22) - 1.57); needle.style.left = v * 100 + '%'; if (t - t0 > 9) end(sum / L.hits, 'Too slow'); });
    tap = () => { const d = Math.abs(v - .5), s = d < w ? 1 : d < .17 ? .62 : Math.max(0, .45 - d); sum += s; n++; sfx.play('tick'); msg.textContent = s === 1 ? 'Perfect' : s > .5 ? 'Good' : 'Off'; if (n >= L.hits) end(sum / n, sum / n > .9 ? 'Perfect launch' : sum / n > .55 ? 'Good launch' : 'Sloppy launch'); };
  } else if (L.style === 'mash') {
    const need = L.taps * (wide ? .85 : 1); let m = 0, peak = 0, t0 = 0, last = now(); const born = last;
    track.innerHTML = '<div class="fill"><u></u><b></b></div>'; const bar = track.querySelector('u'), left = track.querySelector('b');
    loop(t => { const dt = t - last; last = t; if (t0) m = Math.max(0, m - L.decay * dt * (.4 + m)); bar.style.width = m * 100 + '%'; left.textContent = t0 ? Math.max(0, L.secs - (t - t0)).toFixed(1) : ''; if (t0 && t - t0 >= L.secs) end(peak, peak > .97 ? 'Fully wound' : `${Math.round(peak * 100)}% wound`); if (!t0 && t - born > 8) end(0, 'No wind'); });
    tap = () => { t0 ||= now(); m = Math.min(1, m + 1 / need); peak = Math.max(peak, m); sfx.tone(240 + m * 900, 300 + m * 900, .05, .12, 'square'); };
  } else {
    const win = L.win * (wide ? 1.5 : 1), step = 60 / L.bpm, t0 = now() + 1.5, B = []; let t = t0; for (let i = 0; i < L.beats; i++) { B.push({ t, s: null }); t += step * (L.swing === 2 ? [1, .5, .5, 1][i % 4] : L.swing ? (i % 3 === 2 ? .5 : 1) : 1); }
    track.innerHTML = '<div class="lane"><em></em>' + B.map(() => '<i></i>').join('') + '</div>'; const dots = [...track.querySelectorAll('i')]; let extra = 0, ticked = 0;
    const score = () => B.reduce((a, b) => a + (b.s || 0), 0) / B.length - extra * .08;
    loop(t => { B.forEach((b, i) => { const x = 16 + (b.t - t) * 46; dots[i].style.left = x + '%'; dots[i].style.display = x > 102 || x < 0 ? 'none' : ''; if (b.s == null && t > b.t + win * 2) { b.s = 0; dots[i].className = 'miss'; } }); if (ticked < B.length && t >= B[ticked].t) { sfx.tone(900, 700, .06, .2, 'triangle'); ticked++; } if (t > B[B.length - 1].t + .45) { const s = score(); end(s, s > .9 ? 'Perfect launch' : s > .55 ? 'Good launch' : 'Off beat'); } });
    tap = () => { const t = now(); let best = null; for (const b of B) if (b.s == null && (!best || Math.abs(b.t - t) < Math.abs(best.t - t))) best = b; const d = best ? Math.abs(best.t - t) : 9; if (d > win * 2) { extra++; msg.textContent = 'Early'; return; } best.s = d < win ? 1 : .6; dots[B.indexOf(best)].className = d < win ? 'hit' : 'ok'; msg.textContent = d < win ? 'Perfect' : 'Good'; sfx.play('ui'); };
  }
  btn.onpointerdown = e => { e.preventDefault(); if (!over) { hit?.(); tap(); } };
  return { tap: () => { if (!over) { hit?.(); tap(); } }, stop: () => { over = true; cancelAnimationFrame(raf); }, style: L.style };
}
