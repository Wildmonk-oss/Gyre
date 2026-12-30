// Set up controller, from Settings: what the browser can see of the pad, and, for one whose buttons come in some order of its own, a turn round all of them: press each once.
import { TEACH, moved, restOf } from '../pad.js';
import { esc, sfx, store } from './core.js';
import { pads } from './pads.js';

const ASK = {
  START: 'Options (Menu on Xbox)',
  U: 'up on the cross',
  D: 'down on the cross',
  L: 'left on the cross',
  R: 'right on the cross',
  x: 'the left stick to the right',
  y: 'the left stick down',
  rx: 'the right stick to the right',
  ry: 'the right stick down',
};
const plainName = (id) =>
  id
    .replace(/\s*\(.*$/, '')
    .replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '')
    .trim() || 'Controller';

export const teach = {
  on: false,
  open() {
    this.e?.remove();
    const e = (this.e = document.createElement('div'));
    e.id = 'teach';
    e.innerHTML =
      '<div class="setbox" role="dialog" aria-label="Set up controller"><h2>Set up controller</h2><div class="say" role="status"></div><div class="row"></div></div>';
    e.onclick = (c) => {
      const k = c.target.closest('[data-t]')?.dataset.t;
      if (k === 'shut') this.shut();
      if (k === 'go') this.begin();
      if (k === 'skip') this.next(null);
      if (k === 'forget') {
        delete pads.maps[this.id];
        this.keep();
        this.drawn = '';
      }
    };
    document.body.append(e);
    this.on = true;
    this.M = null;
    this.drawn = '';
    this.step();
    e.querySelector('button')?.focus();
  },
  shut() {
    this.on = false;
    this.e?.remove();
    this.e = null;
    pads.label();
  },
  keep: () => store.set('pads', pads.maps),
  begin() {
    const g = this.pick();
    if (!g) return;
    this.id = g.id;
    this.at = g.index;
    this.M = {};
    this.n = 0;
    this.rest = this.base = this.was = null;
    this.since = performance.now();
    this.drawn = '';
  },
  next(m) {
    if (!this.M) return;
    if (m) this.M[TEACH[this.n]] = m;
    this.n++;
    this.rest = null;
    this.drawn = '';
    if (this.n < TEACH.length) return;
    if (this.M.A) pads.maps[this.id] = this.M;
    this.keep();
    this.M = null;
    this.done = true;
    sfx.play('get');
  },
  // the pad being talked about: the one that was pressed last, or the first
  pick() {
    const L = pads.raw() || [],
      live = L.find((g) => g.buttons.some((b) => b.pressed));
    if (live) this.at = live.index;
    return L.find((g) => g.index === this.at) || L[0];
  },
  step() {
    const L = pads.raw();
    let head,
      row = '<button class="go" data-t="shut">Done</button>',
      sig;
    if (!L) {
      head = '<p>The browser does not let a page inside another page use controllers. Open the live link instead.</p>';
      sig = 'no';
    } else if (this.M) {
      const g = L.find((q) => q.index === this.at),
        k = TEACH[this.n],
        stick = k === k.toLowerCase();
      if (g) {
        const now = restOf(g);
        // wait until everything is let go, then for one thing to move
        if (!this.rest) {
          // still, and where it was before it was touched: a trigger held down is still too. Some only say where they rest once they have been moved, so after a good while anywhere will do
          const calm = this.was && now.a.every((v, i) => Math.abs(v - this.was.a[i]) < 0.05) && !now.b.some(Boolean),
            t = performance.now();
          this.was = now;
          this.base ||= now.a;
          if (!calm) this.since = t;
          else if (t - this.since > (now.a.every((v, i) => Math.abs(v - this.base[i]) < 0.3) ? 150 : 2500)) {
            this.rest = now;
            this.base = now.a;
            this.since = t;
          }
        } else {
          const m = moved(g, this.rest, stick),
            same = m && JSON.stringify([m.b, m.a, m.s]) === this.sawn;
          this.sawn = m && JSON.stringify([m.b, m.a, m.s]);
          this.held = same ? this.held + 1 : 0;
          if (this.held > 4) {
            this.held = 0;
            sfx.tone(600 + this.n * 30, 900 + this.n * 30, 0.08, 0.25, 'square');
            this.next(moved(g, this.rest, stick));
            return;
          }
        }
      }
      head = g
        ? `<p class="ask">${stick ? 'Push' : 'Press'} <b>${ASK[k] || `<kbd data-pad="${k}" data-dev="pad"></kbd>`}</b></p><p>${this.n + 1} of ${TEACH.length}. Let go after each one.</p>`
        : '<p>The controller went away. Turn it on again.</p>';
      row = '<button data-t="skip">It has none</button><button class="quiet" data-t="shut">Stop</button>';
      sig = `m${this.n}${!!g}`;
    } else if (!L.length) {
      head =
        '<p class="ask">No controller yet</p><p><b>Press any button on it.</b> Browsers keep a controller hidden until you do.</p><p>Still nothing? Check that it is connected in your computer’s Bluetooth settings. For a PS5 controller, hold Create and the PS button until the light flashes fast, then pair it again. After pairing, close the browser completely and open it again.</p>';
      sig = 'none';
    } else {
      const g = this.pick(),
        press = g.buttons.flatMap((b, i) => (b.pressed || b.value > 0.4 ? [i] : [])),
        sticks = g.axes.slice(0, 4).map((v) => Math.round(v * 10) / 10);
      this.id = g.id;
      this.at = g.index;
      head = `<p class="ask">${esc(plainName(g.id))}</p><p>${pads.maps[g.id] ? 'Using the buttons you set.' : g.mapping === 'standard' ? 'The browser knows this one.' : 'The browser does not know this one’s buttons, so set them here.'}${this.done ? ' <b>Saved.</b>' : ''}</p><p>Pressed now: <b>${press.length ? press.map((i) => i + 1).join(', ') : 'nothing'}</b>. Sticks: ${sticks.join(', ')}.</p>${L.length > 1 ? `<p>${L.length} controllers are listed. If you only have one, that is Steam or a cable adding a copy, and the game uses the one you press.</p>` : ''}`;
      row += `<button data-t="go">Set the buttons</button>${pads.maps[g.id] ? '<button class="quiet" data-t="forget">Forget them</button>' : ''}`;
      sig = head;
    }
    if (sig === this.drawn) return;
    this.drawn = sig;
    this.e.querySelector('.say').innerHTML = head;
    const r = this.e.querySelector('.row');
    if (r.now_ !== row) r.innerHTML = r.now_ = row;
    pads.label();
  },
};
addEventListener(
  'keydown',
  (e) => {
    if (!teach.on || e.code !== 'Escape') return;
    e.stopImmediatePropagation();
    e.preventDefault();
    teach.shut();
  },
  true,
);
