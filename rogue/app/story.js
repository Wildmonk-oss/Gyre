// The story, a line at a time.
import { $, acts, game, hud, store, ui } from './core.js';
import { pose } from './title.js';

export const heard = (k) => {
  const L = store.get('told') || [];
  if (L.includes(k)) return true;
  store.set('told', [...L, k]);
  return false;
};

export function story(beats, done) {
  game.mode = 'menu';
  hud.innerHTML = '';
  ui.innerHTML =
    '<div id="story" role="dialog" aria-label="Story"><p aria-live="polite"></p><div class="row"><button class="quiet" data-a="hush">Skip</button><button data-a="beat">Next</button></div></div>';
  let i = -1;
  const p = $('#story p');
  const fin = () => {
      acts.beat = acts.hush = null;
      removeEventListener('keydown', key);
      done();
    },
    next = () => {
      if (++i >= beats.length) return fin();
      const q = beats[i];
      p.classList.remove('on');
      setTimeout(() => {
        if (!p.isConnected) return;
        p.textContent = q.t;
        p.classList.add('on');
      }, 420);
      if (i === beats.length - 1) $('#story [data-a=beat]').textContent = 'Go on';
      pose(q.who, q.shot, { dark: q.dark, host: q.host, sx: 0, sy: -0.06, dur: 8 });
    };
  const key = (e) => {
    if (!p.isConnected) return removeEventListener('keydown', key);
    if (e.repeat) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      fin();
    } else if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') && !e.target.closest?.('button')) {
      e.preventDefault();
      next();
    }
  };
  acts.beat = next;
  acts.hush = fin;
  addEventListener('keydown', key);
  next();
}
