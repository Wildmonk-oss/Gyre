// The Collection: everything there is, to leaf through (book.js).
import { styleOf } from '../styles.js';
import * as BK from '../book.js';
import { ARMOUR, POSE } from '../avatar.js';
import { clamp } from '../run.js';
import { BOSSES } from '../data.js';
import { THEMES } from '../stadiums.js';
import { emblemTexture } from '../art.js';
import { acts, game, show, store, ui } from './core.js';
import { place, still } from './panel.js';
import { person } from './title.js';
import { tools } from './arrange.js';
import { board } from './drawing.js';

const isBoss = (id) => BOSSES.find((b) => b.id === id);
export const faced = () => store.get('faced') || [];

acts.book = (what, v = '') => {
  game.mode = 'menu';
  game.run = null;
  if (what === 'part') {
    const [k, id] = v.split('.');
    if (k === 'who') {
      BK.go('tab', 'who');
      BK.go('id', id);
    } else {
      BK.go('tab', 'parts');
      BK.go('kind', k);
      BK.go('id', id);
    }
  } else if (what) BK.go(what, v);
  const q = BK.now;
  const suit = () => {
    const m = game.view.men[0],
      R = ui.querySelector('.suit'),
      on = m?.rig?.parts ? m.worn : null;
    if (!R) return;
    R.hidden = !on;
    if (on)
      for (const b of R.children) {
        const k = b.dataset.a.split(':')[2];
        b.setAttribute('aria-pressed', k ? on.has(k) : !on.size);
      }
  }; // armour, a piece at a time
  if (what === 'suit') {
    const m = game.view.men[0],
      on = new Set(m?.worn);
    if (v) on.has(v) ? on.delete(v) : on.add(v);
    else if (on.size) on.clear();
    else ARMOUR.forEach((k) => on.add(k));
    m?.armour([...on]);
    suit();
    return;
  }
  if (what === 'pose' && game.view.men[0]) {
    game.view.men[0].show = POSE[q.pose];
    for (const b of ui.querySelectorAll('.poses [data-a]')) b.setAttribute('aria-pressed', b.dataset.a === 'book:pose:' + q.pose);
    return;
  }
  const keep = ui.querySelector('.cells')?.scrollTop || 0,
    same = ui.querySelector('.book') && !['tab', 'kind', 'part'].includes(what);
  document.body.classList.toggle('shade', q.tab === 'who' && !tools && !!isBoss(q.who) && !faced().includes(q.who));
  if (q.tab !== 'parts') board.oneOff();
  ui.innerHTML = BK.page(board, {
    style: styleOf,
    home: (a) => THEMES[a].name,
    shut: (id) => !tools && isBoss(id) && !faced().includes(id),
  });
  {
    const c = ui.querySelector('.cells'),
      on = c.querySelector('[aria-pressed=true]');
    if (same) c.scrollTop = keep;
    if (on && (on.offsetTop < c.scrollTop || on.offsetTop + on.offsetHeight > c.scrollTop + c.clientHeight))
      c.scrollTop = on.offsetTop - c.offsetTop - 8;
    const k = ui.querySelector('.kinds [aria-pressed=true]');
    if (k) k.parentElement.scrollLeft = k.offsetLeft - 40;
  }
  board.queue = board.queue.filter((w) => [...ui.querySelectorAll('.p3w')].some((e) => e.dataset.p === w.key)); // what is on the page gets drawn, not what was on the one before
  if (q.tab === 'who') {
    const p = person(q.who);
    if (what !== 'pose') q.pose = '';
    still();
    game.shown = '';
    game.view.key = null;
    show([p], { solo: 1 });
    game.cur = p.avatar;
    game.view.home(p.avatar, THEMES[p.avatar].pal, emblemTexture(p.avatar));
    game.view.bg.a.value.set(THEMES[p.avatar].pal.sky).multiplyScalar(0.7);
    for (const b of ui.querySelectorAll('.poses [data-a]')) b.setAttribute('aria-pressed', b.dataset.a === 'book:pose:');
    place();
    suit();
  }
  if (q.tab === 'parts' && ui.querySelector('#one')) {
    const id = q.id[q.kind] ?? ui.querySelector('.cells [aria-pressed=true]')?.dataset.a.split(':')[2];
    q.kind === 'top' ? board.one('all', id, BK.topOf(id)) : board.one(q.kind, id, BK.BASE);
  }
};

{
  let d = null;
  ui.addEventListener('pointerdown', (e) => {
    if (e.target.id === 'one') {
      d = [e.clientX, e.clientY];
      board.drag = true;
    }
  });
  addEventListener('pointermove', (e) => {
    if (!d) return;
    board.oaz += (e.clientX - d[0]) * 0.012;
    board.el = clamp(board.el + (e.clientY - d[1]) * 0.008, -1.35, 1.35);
    d = [e.clientX, e.clientY];
  });
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, () => {
      if (d) {
        d = null;
        board.drag = false;
      }
    });
}
