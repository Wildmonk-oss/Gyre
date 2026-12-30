// Arrange mode: put the crowd where you want it. A tool for whoever is making the game: on the public site it only shows with #arrange on the address.
import * as THREE from 'three';
import { pack } from '../host.js';
import { clamp } from '../run.js';
import { AVATARS } from '../data.js';
import { $, acts, call, game, hud, portrait, store, ui } from './core.js';
import { crowd, pose, title } from './title.js';

export const tools = !/github\.io$/.test(location.hostname) || location.hash === '#arrange';
let arr = null;
const NAMES = () => Object.fromEntries(Object.values(AVATARS).map((a) => [a.look, a.name]));

acts.arrange = (kind = 'wedge') => {
  game.mode = 'menu';
  game.run = null;
  hud.innerHTML = '';
  arr = { kind, sel: null, undo: [], drag: null };
  ui.innerHTML = `<div id="arr"><div class="box"><div class="row head"><h2>Arrange spirits</h2><button data-a="arrdone">Done</button></div><div class="seg"><button data-a="arrange:wedge" aria-pressed="${kind === 'wedge'}">Menu crowd</button><button data-a="arrange:line" aria-pressed="${kind === 'line'}">Prologue line</button></div><div id="one"></div><div class="row"><button data-a="arradd">Add one</button><button data-a="arrundo">Undo</button><button data-a="arrreset">Start over</button><button data-a="arrcopy">Copy layout</button></div><div id="out" hidden><p class="sub">Paste this to whoever builds the game to make it the default for everyone.</p><textarea readonly rows="4" aria-label="Layout"></textarea></div></div></div>`;
  arrOne();
  const set = () => {
    if (!arr || !game.view.host) return;
    game.view.cine = null;
    portrait.az ??= 0;
    game.view.host.t = 99;
  };
  pose(kind === 'line' ? 'tidecoil' : 'cinderhorn', kind === 'line' ? 'back' : 'face', {
    host: kind,
    ...(kind === 'line' ? { sx: 0, sy: -0.06 } : {}),
    on: set,
  });
};

const arrKeep = () => {
  arr.undo.push(JSON.stringify(pack(game.view.host.slots)));
  if (arr.undo.length > 60) arr.undo.shift();
};
const arrSave = () => {
  store.set('host.' + arr.kind, pack(game.view.host.slots));
  $('#out').hidden = true;
};

const arrLoad = (L) => {
  game.view.gather(arr.kind, crowd(), AVATARS[game.cur].look, game.view.bg.a.value, L);
  game.view.host.t = 99;
  arr.sel = null;
  arrOne();
};

function arrOne() {
  const q = arr.sel,
    el = $('#one');
  if (!el) return;
  if (!q) {
    el.innerHTML = `<p class="sub">${document.body.classList.contains('touch') ? 'Tap' : 'Click'} a spirit to pick it. Drag it sideways to move it, up to send it further back, down to bring it closer.</p>`;
    return;
  }
  const R = (k, n, a, b, v, st) =>
    `<label><span>${n}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
  el.innerHTML = `<label><span>Who</span><select data-k="look">${Object.entries(NAMES())
    .filter(([k]) => k !== AVATARS[game.cur].look)
    .map(([k, n]) => `<option value="${k}" ${k === q.look ? 'selected' : ''}>${n}</option>`)
    .join(
      '',
    )}</select></label>${R('s', 'Size', 0.3, 3, q.s, 0.02)}${R('z', 'Height', -8, 20, q.z, 0.1)}${R('y', 'Distance', -8, 110, q.y, 0.5)}${R('b', 'Blur', 0, 1, q.b ?? Math.min(1, Math.max(0, q.y) / 90), 0.01)}<div class="row"><button data-a="arrflip">Mirror</button><button data-a="arrdup">Copy</button><button data-a="arrdel">Remove</button></div>`;
}

ui.addEventListener('pointerdown', (e) => {
  if (arr && e.target.matches?.('#one input')) arrKeep();
});

ui.addEventListener('input', (e) => {
  const k = e.target.dataset?.k,
    q = arr?.sel;
  if (!q || !k || !$('#arr')) return;
  if (k === 'look') {
    arrKeep();
    game.view.host.drop(q);
    q.look = e.target.value;
    game.view.host.put(q);
  } else q[k] = +e.target.value;
  arrSave();
});

acts.arrflip = () => {
  arrKeep();
  arr.sel.flip = arr.sel.flip ? 0 : 1;
  arrSave();
};

acts.arrdel = () => {
  arrKeep();
  game.view.host.drop(arr.sel);
  arr.sel = null;
  arrSave();
  arrOne();
};

acts.arrdup = () => {
  arrKeep();
  const { o, ...q } = arr.sel;
  arr.sel = game.view.host.put({ ...q, x: q.x + 7 });
  arrSave();
  arrOne();
};

acts.arradd = () => {
  arrKeep();
  const L = crowd()
      .map((c) => c.look)
      .filter((l) => l !== AVATARS[game.cur].look),
    n = game.view.host.slots;
  arr.sel = game.view.host.put({
    look: L.find((l) => !n.some((q) => q.look === l)) || L[n.length % L.length],
    x: 9,
    y: 12,
    z: 0,
    s: 1,
    b: null,
    flip: 0,
  });
  arrSave();
  arrOne();
};

acts.arrundo = () => {
  const L = arr.undo.pop();
  if (!L) return;
  arrLoad(JSON.parse(L));
  arrSave();
};

acts.arrreset = () => {
  arrKeep();
  store.set('host.' + arr.kind, null);
  arrLoad(null);
};

acts.arrcopy = () => {
  if (!arr || !game.view.host) return;
  const o = $('#out'),
    t = o.querySelector('textarea');
  t.value = `${arr.kind}: ${JSON.stringify(pack(game.view.host.slots))}`;
  o.hidden = false;
  t.focus();
  t.select();
  try {
    navigator.clipboard
      ?.writeText(t.value)
      .then(() => call('Copied', '', 700, true))
      .catch(() => {});
  } catch {}
};

acts.arrdone = () => {
  arr = null;
  mark.visible = false;
  title();
};

const mark = new THREE.Mesh(
  new THREE.RingGeometry(3.1, 3.7, 40),
  new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.95, depthTest: false }),
);
mark.visible = false;
mark.renderOrder = 20;

{
  const G = $('#gl'),
    ray = new THREE.Raycaster(),
    v2 = new THREE.Vector2(),
    v3 = new THREE.Vector3(),
    at = (e) => {
      const r = G.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
    },
    live = () => arr && $('#arr') && game.view.host?.root.visible;
  G.addEventListener('pointerdown', (e) => {
    if (!live()) return;
    const [x, y] = at(e);
    ray.setFromCamera(v2.set(x, y), game.view.cam);
    const q = game.view.host.pick(ray);
    if (q !== arr.sel) {
      arr.sel = q;
      arrOne();
    }
    if (!q) return;
    v3.set(q.x, q.y, 0).project(game.view.cam);
    arr.drag = { id: e.pointerId, dx: v3.x - x, dy: v3.y - y, kept: 0 };
    try {
      G.setPointerCapture(e.pointerId);
    } catch {}
  });
  // the feet follow the pointer along the floor: higher up the picture is further back
  G.addEventListener('pointermove', (e) => {
    const D = live() && arr.drag;
    if (!D || D.id !== e.pointerId) return;
    const [x, y] = at(e);
    ray.setFromCamera(v2.set(x + D.dx, y + D.dy), game.view.cam);
    const o = ray.ray.origin,
      d = ray.ray.direction,
      k = d.z < -0.02 ? Math.min(170, -o.z / d.z) : 170;
    if (!D.kept) {
      D.kept = 1;
      arrKeep();
    }
    arr.sel.x = clamp(o.x + d.x * k, -120, 120);
    arr.sel.y = clamp(o.y + d.y * k, -8, 110);
  });
  for (const n of ['pointerup', 'pointercancel'])
    G.addEventListener(n, (e) => {
      if (!arr?.drag || arr.drag.id !== e.pointerId) return;
      const k = arr.drag.kept;
      arr.drag = null;
      if (k) {
        arrSave();
        arrOne();
      }
    });
  G.addEventListener(
    'wheel',
    (e) => {
      if (!live() || !arr.sel) return;
      e.preventDefault();
      if (!arr.wh) {
        arrKeep();
        arr.wh = 1;
      }
      clearTimeout(arr.wt);
      arr.wt = setTimeout(() => {
        if (arr) {
          arr.wh = 0;
          arrSave();
          arrOne();
        }
      }, 250);
      arr.sel.s = clamp(arr.sel.s * Math.exp(-e.deltaY * 0.0012), 0.3, 3);
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (!live() || !arr.sel || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const m = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] }[e.code];
    if (m) {
      e.preventDefault();
      arrKeep();
      arr.sel[m[0]] += m[1] * (e.shiftKey ? 4 : 1);
      arrSave();
      arrOne();
    } else if (e.code === 'Delete' || e.code === 'Backspace') {
      e.preventDefault();
      acts.arrdel();
    }
  });
}

export const arrTick = () => {
  const q = arr?.sel;
  if (!q || !$('#arr')) {
    mark.visible = false;
    return;
  }
  if (mark.parent !== game.view.scene) game.view.scene.add(mark);
  mark.visible = true;
  mark.position.set(q.x, q.y, 0.15);
  mark.scale.setScalar(q.s);
};
