// The three launch minigames. Each draws itself into `el`, takes taps, and calls done(score) exactly once.
// Timing runs on the wall clock, not on frames, so a slow machine plays the same game.
import { LAUNCHERS } from './launch.js';
export function launchGame(id, el, { sfx, wide, done, hit, key = 'Space' }) {
  const L = LAUNCHERS[id],
    now = () => performance.now() / 1000;
  let raf = 0,
    over = false,
    tap;
  el.innerHTML = `<div class="lg ${L.style}"><div class="row" style="justify-content:space-between"><h3>${L.name}</h3><span class="lgmsg" aria-live="polite"></span></div><div class="track"></div><button class="go tap">${L.style === 'mash' ? 'Mash' : 'Tap'}</button><p class="sub">${L.style === 'timing' ? `Tap when the needle is in the red${L.hits > 1 ? `, ${L.hits} times` : ''}.` : L.style === 'mash' ? 'Tap as fast as you can. The clock starts on your first tap.' : 'Tap as each dot reaches the ring.'}${document.body.classList.contains('touch') ? '' : ` ${key} works too.`}</p></div>`;
  const track = el.querySelector('.track'),
    msg = el.querySelector('.lgmsg'),
    btn = el.querySelector('.tap');
  const end = (s, text) => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    msg.textContent = text;
    btn.disabled = true;
    setTimeout(() => done(Math.max(0, Math.min(1, s))), 520);
  };
  const loop = (f) => {
    const go = () => {
      if (over) return;
      f(now());
      raf = requestAnimationFrame(go);
    };
    go();
  };
  if (L.style === 'timing') {
    const w = L.win * (wide ? 2 : 1),
      pc = (v) => (50 + v * 100).toFixed(1) + '%';
    let n = 0,
      sum = 0,
      t0 = now(),
      v = 0.5;
    track.innerHTML = `<div class="meter" style="--p0:${pc(-0.17)};--p1:${pc(-w)};--p2:${pc(w)};--p3:${pc(0.17)}"><i></i></div>`;
    const needle = track.querySelector('i');
    loop((t) => {
      v = 0.5 + 0.5 * Math.sin((t - t0) * L.speed * (1 + n * 0.22) - 1.57);
      needle.style.left = v * 100 + '%';
      if (t - t0 > 9) end(sum / L.hits, 'Too slow');
    });
    tap = () => {
      const d = Math.abs(v - 0.5),
        s = d < w ? 1 : d < 0.17 ? 0.62 : Math.max(0, 0.45 - d);
      sum += s;
      n++;
      sfx.play('tick');
      msg.textContent = s === 1 ? 'Perfect' : s > 0.5 ? 'Good' : 'Off';
      if (n >= L.hits) end(sum / n, sum / n > 0.9 ? 'Perfect launch' : sum / n > 0.55 ? 'Good launch' : 'Sloppy launch');
    };
  } else if (L.style === 'mash') {
    const need = L.taps * (wide ? 0.85 : 1);
    let m = 0,
      peak = 0,
      t0 = 0,
      last = now();
    const born = last;
    track.innerHTML = '<div class="fill"><u></u><b></b></div>';
    const bar = track.querySelector('u'),
      left = track.querySelector('b');
    loop((t) => {
      const dt = t - last;
      last = t;
      if (t0) m = Math.max(0, m - L.decay * dt * (0.4 + m));
      bar.style.width = m * 100 + '%';
      left.textContent = t0 ? Math.max(0, L.secs - (t - t0)).toFixed(1) : '';
      if (t0 && t - t0 >= L.secs) end(peak, peak > 0.97 ? 'Fully wound' : `${Math.round(peak * 100)}% wound`);
      if (!t0 && t - born > 8) end(0, 'No wind');
    });
    tap = () => {
      t0 ||= now();
      m = Math.min(1, m + 1 / need);
      peak = Math.max(peak, m);
      sfx.tone(240 + m * 900, 300 + m * 900, 0.05, 0.12, 'square');
    };
  } else {
    const win = L.win * (wide ? 1.5 : 1),
      step = 60 / L.bpm,
      t0 = now() + 1.5,
      B = [];
    let t = t0;
    for (let i = 0; i < L.beats; i++) {
      B.push({ t, s: null });
      t += step * (L.swing === 2 ? [1, 0.5, 0.5, 1][i % 4] : L.swing ? (i % 3 === 2 ? 0.5 : 1) : 1);
    }
    track.innerHTML = '<div class="lane"><em></em>' + B.map(() => '<i></i>').join('') + '</div>';
    const dots = [...track.querySelectorAll('i')];
    let extra = 0,
      ticked = 0;
    const score = () => B.reduce((a, b) => a + (b.s || 0), 0) / B.length - extra * 0.08;
    loop((t) => {
      B.forEach((b, i) => {
        const x = 16 + (b.t - t) * 46;
        dots[i].style.left = x + '%';
        dots[i].style.display = x > 102 || x < 0 ? 'none' : '';
        if (b.s == null && t > b.t + win * 2) {
          b.s = 0;
          dots[i].className = 'miss';
        }
      });
      if (ticked < B.length && t >= B[ticked].t) {
        sfx.tone(900, 700, 0.06, 0.2, 'triangle');
        ticked++;
      }
      if (t > B[B.length - 1].t + 0.45) {
        const s = score();
        end(s, s > 0.9 ? 'Perfect launch' : s > 0.55 ? 'Good launch' : 'Off beat');
      }
    });
    tap = () => {
      const t = now();
      let best = null;
      for (const b of B) if (b.s == null && (!best || Math.abs(b.t - t) < Math.abs(best.t - t))) best = b;
      const d = best ? Math.abs(best.t - t) : 9;
      if (d > win * 2) {
        extra++;
        msg.textContent = 'Early';
        return;
      }
      best.s = d < win ? 1 : 0.6;
      dots[B.indexOf(best)].className = d < win ? 'hit' : 'ok';
      msg.textContent = d < win ? 'Perfect' : 'Good';
      sfx.play('ui');
    };
  }
  btn.onpointerdown = (e) => {
    e.preventDefault();
    if (!over) {
      hit?.();
      tap();
    }
  };
  return {
    tap: () => {
      if (!over) {
        hit?.();
        tap();
      }
    },
    stop: () => {
      over = true;
      cancelAnimationFrame(raf);
    },
    style: L.style,
  };
}
