// The two buttons that are always on screen, mute and settings, and the panel the second one opens. Opening it in a fight stops the fight.
// Everything set here is remembered on this device. The game passes in what to do with each value (apply) and hears when the panel opens or shuts.
import { SONGS } from './music.js';
import { LAYOUT } from './pad.js';
const DEFAULT = { mute: false, fx: 0.8, music: 0.8, shake: 1, pic: 'auto', speed: 1, keys: true, song: 'auto', ctl: 'auto' };
const ICON = {
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/>',
  less: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/>',
  on: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.6 6a8.6 8.6 0 010 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  off: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  gear: '<path d="M12 2l1.4 2.6 2.9-.6.6 2.9L19.5 8.400l-1.200 2.700L20 13.500l-2.400 1.700.1 3-2.900.3L13.400 21 12 19.400 10.600 21l-1.400-2.500-2.900-.3.1-3L4 13.500l1.700-2.400L4.500 8.400l2.600-1.500.6-2.900 2.900.6z" fill="currentColor"/><circle cx="12" cy="11.800" r="3.400" fill="#16100e"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
// Full screen: a button wherever the browser allows it. An iPhone only does it for a page saved to the Home Screen, so there the panel says so.
const D = document,
  inFull = () => D.fullscreenElement || D.webkitFullscreenElement,
  CAN = !!(D.fullscreenEnabled || D.webkitFullscreenEnabled),
  alone = () => matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone,
  IOS = /iPhone|iPod/.test(navigator.userAgent);
const full = async () => {
  try {
    if (inFull()) await (D.exitFullscreen || D.webkitExitFullscreen).call(D);
    else {
      const e = D.documentElement;
      await (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' });
    }
  } catch {}
};
export class Settings {
  constructor(store, { apply, open, how, quit, teach }) {
    this.store = store;
    this.do = { apply, open, how, quit, teach };
    this.v = {
      ...DEFAULT,
      ...(store.get('settings') || { mute: !!store.get('mute'), ...(store.get('music') === false ? { music: 0 } : {}) }),
    };
    this.shown = false;
    const t = (this.tools = document.createElement('div'));
    t.id = 'tools';
    t.innerHTML = `${CAN ? `<button data-s="full" aria-label="Full screen" title="Full screen">${svg('full')}</button>` : ''}<button data-s="mute"></button><button data-s="open" aria-label="Settings" title="Settings">${svg('gear')}</button>`;
    document.body.append(t);
    const p = (this.box = document.createElement('div'));
    p.id = 'sets';
    p.hidden = true;
    document.body.append(p);
    const on = (e) => {
      const b = e.target.closest('[data-s]');
      if (b) this.act(...b.dataset.s.split(':'));
      else if (e.target === p) this.show(false);
    };
    t.onclick = on;
    p.onclick = on;
    p.oninput = (e) => {
      const k = e.target.dataset.k;
      if (!k) return;
      this.set(k, +e.target.value / 100, true);
      e.target.style.setProperty('--v', e.target.value + '%');
      e.target.parentElement.querySelector('output').textContent = e.target.value;
    };
    addEventListener('keydown', (e) => {
      if (e.repeat || (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.code !== 'Escape')) return;
      if (e.code === 'KeyM') this.act('mute');
      else if (e.code === 'Escape' && !document.querySelector('#story')) {
        e.preventDefault();
        if (this.shown || !document.querySelector('#launch.live')) this.show(!this.shown);
      }
    });
    for (const n of ['fullscreenchange', 'webkitfullscreenchange'])
      addEventListener(
        n,
        () => {
          const b = t.querySelector('[data-s=full]');
          if (b) {
            b.innerHTML = svg(inFull() ? 'less' : 'full');
            b.setAttribute('aria-label', inFull() ? 'Leave full screen' : 'Full screen');
          }
        },
        true,
      );
    this.paint();
  }
  start() {
    for (const k of Object.keys(this.v)) this.do.apply(k, this.v[k], this.v);
  }
  set(k, v, quiet) {
    this.v[k] = v;
    this.store.set('settings', this.v);
    this.do.apply(k, v, this.v);
    if (k === 'fx' || k === 'music') {
      if (v > 0 && this.v.mute) this.set('mute', false, true);
    }
    this.paint(quiet);
  }
  act(k, a) {
    if (k === 'full') return full();
    if (k === 'mute') return this.set('mute', !this.v.mute);
    if (k === 'open') return this.show(true);
    if (k === 'shut') return this.show(false);
    if (k === 'how') {
      this.show(false);
      return this.do.how();
    }
    if (k === 'teach') return this.do.teach();
    if (k === 'quit') {
      this.show(false);
      return this.do.quit();
    }
    this.set(k, k === 'pic' || k === 'song' || k === 'ctl' ? a : k === 'keys' ? a === '1' : +a);
  }
  show(on) {
    if (on === this.shown) return;
    this.shown = on;
    this.box.hidden = !on;
    this.do.open(on);
    if (on) {
      this.paint();
      this.box.querySelector('[data-s=shut]').focus({ preventScroll: true });
    }
  }
  paint(quiet) {
    const V = this.v,
      m = this.tools.querySelector('[data-s=mute]'),
      say = V.mute ? 'Turn sound on' : 'Mute';
    m.innerHTML = svg(V.mute ? 'off' : 'on');
    m.setAttribute('aria-label', say);
    m.title = say + ' (M)';
    m.classList.toggle('off', V.mute);
    if (!this.shown || quiet) {
      const b = this.box.querySelector('[data-s=mute]');
      if (b) {
        b.setAttribute('aria-pressed', V.mute);
        b.textContent = V.mute ? 'Muted' : 'Mute all';
      }
      return;
    }
    const slide = (k, n) =>
        `<label><span>${n}</span><input type="range" min="0" max="100" step="5" data-k="${k}" value="${Math.round(V[k] * 100)}" style="--v:${Math.round(V[k] * 100)}%"><output>${Math.round(V[k] * 100)}</output></label>`,
      pick = (k, n, L, note = '') =>
        `<div class="line"><span>${n}${note ? `<small>${note}</small>` : ''}</span><div class="seg">${L.map(([a, t]) => `<button data-s="${k}:${a}" aria-pressed="${String(k === 'keys' ? +V[k] : V[k]) === String(a)}">${t}</button>`).join('')}</div></div>`,
      at = document.activeElement?.dataset?.s,
      top = this.box.firstElementChild?.scrollTop || 0;
    this.box.innerHTML = `<div class="setbox" role="dialog" aria-label="Settings"><header><h2>Settings</h2><button data-s="mute" aria-pressed="${V.mute}">${V.mute ? 'Muted' : 'Mute all'}</button></header>${slide('music', 'Music')}${slide('fx', 'Sound effects')}${pick('song', 'Song', [['auto', 'By place'], ...Object.entries(SONGS).map(([k, q]) => [k, q[0]])])}${pick(
      'shake',
      'Screen shake',
      [
        [1, 'Full'],
        [0.4, 'Soft'],
        [0, 'Off'],
      ],
    )}${pick(
      'speed',
      'Fight speed',
      [
        [1, 'Normal'],
        [0.8, 'Slower'],
        [0.6, 'Slowest'],
      ],
      'Gives you longer to react',
    )}${pick(
      'pic',
      'Picture',
      [
        ['auto', 'Auto'],
        ['low', 'Fast'],
        ['high', 'Sharp'],
      ],
      'Fast helps if it stutters',
    )}${
      document.body.classList.contains('touch')
        ? ''
        : pick(
            'ctl',
            'Controls',
            [
              ['auto', 'Auto'],
              ['keys', 'Keys'],
              ['ps', 'PS5'],
              ['pad', 'Xbox'],
            ],
            'Auto shows whichever you are using',
          ) +
          `<div class="line"><span>Controller<small>Not working, or the buttons are mixed up?</small></span><div class="seg"><button data-s="teach">Set up controller</button></div></div>` +
          pick(
            'keys',
            'Button prompts',
            [
              [1, 'Show'],
              [0, 'Hide'],
            ],
            'On screen in every fight',
          ) +
          (V.ctl === 'pad' || V.ctl === 'ps' || (V.ctl === 'auto' && document.body.classList.contains('pad'))
            ? `<div class="padmap">${LAYOUT.map(([h, L]) => `<section><h4>${h}</h4>${L.map(([b, t]) => `<div><kbd data-pad="${b}" data-dev="pad"></kbd><span>${t}</span></div>`).join('')}</section>`).join('')}</div>`
            : '')
    }${IOS && !alone() ? '<p class="sub">For full screen on iPhone, tap Share, then Add to Home Screen, and open the game from there.</p>' : ''}<div class="row"><button class="go" data-s="shut">${this.busy ? 'Back to the fight' : 'Done'}</button>${this.busy ? '' : '<button data-s="how">How to play</button>'}${this.canQuit ? '<button class="quiet" data-s="quit">Quit to title</button>' : ''}</div></div>`;
    this.box.firstElementChild.scrollTop = top;
    if (at) this.box.querySelector(`[data-s="${at}"]`)?.focus({ preventScroll: true });
  }
}
