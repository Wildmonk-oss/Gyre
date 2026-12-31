// The drawing board: the top taken apart on a sheet of paper. The opening picks and the workshop both use it.
import { Board, PARTS } from '../blueprint.js';
import { Run, clamp } from '../run.js';
import { coreOf, OWN_RATCHET } from '../xparts.js';
import { ASSISTS, AVATARS, BLADES, BUILT, LINES, isCustom, GIMMICKS, STARTERS } from '../data.js';
import { icon, info, setArt } from '../icons.js';
import { mates } from '../team.js';
import { $, acts, esc, game, sfx, stage, ui, wide } from './core.js';
import { bench } from './workshop.js';
import { draft } from './opening.js';

export const board = new Board(stage);
let stock = null;
const baseOf = () => game.run?.d.build || (stock?.k === 0 ? stock.b : (stock = { k: 0, b: Run.begin(STARTERS[0].id, 7).d.build }).b);
setArt((k, id, stand) => board.tag(k, id, baseOf(), stand));
export const SLOT = {
  avatar: 'Avatar core',
  blade: 'Blade',
  assist: 'Assist',
  gimmick: 'Gimmick',
  core: 'Ratchet',
  tip: 'Bit',
};

export const nameOf = (b, k) =>
  k === 'avatar'
    ? AVATARS[b.avatar].name
    : k === 'gimmick'
      ? b.gm.map((id) => GIMMICKS[id].name).join(' + ') || 'Empty'
      : k === 'assist'
        ? ASSISTS[b.assist]?.name || (isCustom(b.blade) ? 'None' : 'Custom blades only')
        : k === 'core' && OWN_RATCHET[b.blade]
          ? 'Built in'
          : info({ k, id: k === 'core' ? coreOf(b) : b[k] }).name.replace(/ bit$/, '');

// the workshop's page: your three across the top of the drawing, the top itself under them with its parts beside it, and one panel of notes.
// z: how much bigger to draw it on a big screen, so the buttons keep pace with the window
const bigger = () =>
  clamp(wide() ? Math.min(innerWidth / 1400, innerHeight / 840) : Math.min(innerWidth / 480, innerHeight / 900), 1, 1.6).toFixed(2);

const slotRow = (b, k, spare) => {
  const none = k === 'gimmick' ? !b.gm.length : !b[k];
  return `<button class="callout${none ? ' empty' : ''}${k === 'core' && OWN_RATCHET[b.blade] ? ' locked' : ''}" data-k="${k}" data-a="slotk:${k}" aria-pressed="${k === game.bslot}">${none ? '<i class="none"></i>' : icon(k, k === 'gimmick' ? b.gm[0] : k === 'core' ? coreOf(b) : b[k])}<span><small>${SLOT[k]}</small><b>${esc(nameOf(b, k))}</b>${k === 'blade' ? `<i><u class="ln" style="--l:${LINES[BLADES[b.blade].line].band}">${LINES[BLADES[b.blade].line].name}</u>${BUILT[b.blade] ? ` ${GIMMICKS[BUILT[b.blade].id].name} built in` : ''}</i>` : ''}</span>${spare[k] ? `<em>+${spare[k]}<i> spare</i></em>` : ''}</button>`;
};

export const paper = (b, title, head, side, spare = {}) => {
  document.documentElement.style.setProperty('--z', bigger());
  return `<div class="sheet"><header><h2>${title}</h2>${head}</header><div class="board" id="board"><svg class="leads" aria-hidden="true"></svg>${game.run?.d.team ? mates(game.run.d) : ''}<div class="slots">${PARTS.filter(
    (k) => k !== 'avatar',
  )
    .map((k) => slotRow(b, k, spare))
    .join('')}</div></div><div class="notes">${side}</div></div>`;
};

// lines from each piece to its name
function leads(at) {
  const box = $('#board'),
    S = box?.querySelector('.leads');
  if (!S) return;
  const R = box.getBoundingClientRect();
  let d = '';
  for (const e of box.querySelectorAll('.callout')) {
    const p = at[e.dataset.k];
    if (!p || e.classList.contains('empty')) continue;
    const q = e.getBoundingClientRect(),
      y = q.top + q.height / 2 - R.top,
      x2 = q.left - R.left,
      x1 = p[0] - R.left,
      y1 = p[1] - R.top;
    d += `<path class="${e.getAttribute('aria-pressed') === 'true' ? 'on' : ''}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${Math.max(x1 + 6, x2 - 22).toFixed(1)} ${y.toFixed(1)}H${(x2 + 4).toFixed(1)}"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="3"/>`;
  }
  if (S.d !== d) {
    S.d = d;
    S.innerHTML = d;
  }
}

export function boardTick(dt) {
  const O = $('#one');
  if (O) {
    const q = O.getBoundingClientRect();
    board.frameOne(dt, [q.left, q.top, q.width, q.height]);
    return true;
  }
  if (board.oneP) board.oneOff();
  const e = $('#board');
  if (!e) return false;
  board.show(true);
  board.sel = game.bslot;
  board.bare = e.classList.contains('bare');
  const q = e.getBoundingClientRect(),
    w = board.bare ? 1 : innerWidth > innerHeight ? 0.62 : 0.56,
    m = e.querySelector('.mates')?.offsetHeight || 0;
  leads(board.frame(dt, [q.left, q.top + m, q.width * w, q.height - m]));
  return true;
}

acts.slotk = (k) => {
  game.bslot = k;
  game.look = -1;
  game.slot = 0;
  sfx.tone(700, 900, 0.05, 0.12, 'square');
  if (game.run?.d.draft) draft();
  else {
    game.part = 'build';
    bench();
  }
};

{
  let d = null;
  ui.addEventListener('pointerdown', (e) => {
    if (e.target.closest?.('#board') && !e.target.closest('button')) {
      d = e.clientX;
      board.drag = true;
    }
  });
  addEventListener('pointermove', (e) => {
    if (d == null) return;
    board.az += (e.clientX - d) * 0.012;
    d = e.clientX;
  });
  addEventListener('pointerup', () => {
    d = null;
    board.drag = false;
  });
}
