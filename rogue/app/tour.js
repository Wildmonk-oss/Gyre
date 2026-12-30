// The launch screen: the ring you are about to fight in, seen from all over it, with the two of you either side.
import { clamp } from '../run.js';
import { $, REDUCED, game, show_, stage, ui } from './core.js';
import { aim, cardAt, card_, carved, film, panels, six } from './prep.js';
import { duo } from './battle.js';
import { dome } from './events.js';

export let tour = { t: 0, f: null };

export function tourTick(dt, o) {
  if (tour.f !== game.foe) tour = { t: 0, f: game.foe };
  if (document.body.classList.contains('setup')) {
    if (!carved() || performance.now() < Math.max(card_.wait, cardAt + (game.foe.match?.r > 1 ? 700 : 1900))) tour.t = 0;
    else if (tour.t > 0.12) film('setup', false);
  }
  tour.t += dt;
  const ar = stage.ar,
    R = ar.R * 100,
    tall = stage.W < stage.H,
    T = REDUCED ? 0 : tour.t,
    q = { az: -1.57 + T * 0.13, el: 0.4 + 0.05 * Math.sin(T * 0.21), z: 1 },
    c = stage.cam,
    d = 3.5 * R * (tall ? 1.7 : 1.3),
    ty = 0,
    dock = $('#launch'),
    top = dock ? clamp((innerHeight - dock.offsetHeight - 14) / innerHeight, 0.4, 1) : 1;
  if (dock && tour.dk !== dock.offsetHeight) ui.style.setProperty('--dock', (tour.dk = dock.offsetHeight) + 'px');
  c.position.set(Math.cos(q.az) * Math.cos(q.el) * d, ty + Math.sin(q.az) * Math.cos(q.el) * d, q.z + Math.sin(q.el) * d);
  c.up.set(0, 0, 1);
  c.near = 2;
  c.lookAt(0, ty, q.z);
  c.setViewOffset(stage.W, stage.H, 0, stage.H * (0.5 - (top + (tall ? 0.16 : 0.17)) / 2 + 0.035), stage.W, stage.H);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  for (const T of stage.tops) T.main.visible = T.spare.visible = false;
  if (stage.placeU) stage.placeU.t.value += dt;
  show_?.step(dt, 2 + (tour.t % 40), false, () => {});
  six?.step(dt, panels(), {
    on: [game.run.d.me, ...(duo() ? [3 + (game.foe.on || 0)] : [])],
    spent: [...game.foe.match.used[0], ...game.foe.match.used[1].map((q) => q + 3)],
    two: duo(),
  });
  if (dome.ar !== ar) dome.fit(ar, stage.pal, game.foe.match?.cracks);
  dome.step(dt);
  stage.over = (src) => {
    dome.draw(stage.r, src, c, stage.scene);
    game.view.frame(dt, null, { ...o, shift: [0, 0], safe: null, under: src, six });
    return null;
  };
  if (aim) {
    aim.show(!game.lg);
    aim.step(dt);
    aim.seen(c);
  }
  try {
    stage.frame({ bodies: [], t: tour.t, g: 9.81 }, { shutter: 0.004, dt, simDt: 0 });
  } finally {
    aim?.show(false);
    stage.over = null;
    c.clearViewOffset();
    c.near = 4;
    c.updateProjectionMatrix();
  }
}
