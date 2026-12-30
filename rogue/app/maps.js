// Which map: a place to stand the ring in, and which ring. Either can be left to chance.
import { ARENA_PRESETS } from '../../physics.js';
import { PLACES } from '../places.js';
import { $, acts, esc, game, store, ui } from './core.js';
import { plan } from './prep.js';
import { ringsFor, versusPick, vs } from './versus.js';
import { netPick } from './online.js';

// ---- which map: a place to stand the ring in, and which ring. Either can be left to chance ----
export const mapOk = (m) => ({ place: PLACES[m?.place] ? m.place : '', ring: ringsFor().includes(m?.ring) ? m.ring : '' });

export const mapSaved = () => mapOk(store.get('map'));
const anyOf = (L) => L[Math.floor(Math.random() * L.length)];
const mapNow = () => (game.net?.stage === 'pick' ? game.net.map : vs?.map);

// two wishes for one ring: the same is easy, a lone one counts, and two different ones are drawn
const drawn = (a, b, L) => (a && b ? anyOf([a, b]) : a || b || anyOf(L));

export const mapDraw = (a, b = {}) => ({ place: drawn(a.place, b.place, Object.keys(PLACES)), arena: drawn(a.ring, b.ring, ringsFor()) });
export const mapName = (m) => `${m.place ? PLACES[m.place].name : 'Any place'}, ${m.ring ? ARENA_PRESETS[m.ring].name : 'any ring'}`;
const mapPic = (k) => `<img alt="" loading="lazy" src="${new URL(`../arenas/${k}.webp`, import.meta.url).href}">`;
export const mapRow = (m, off = false, note = '') =>
  `<button class="mapbtn" data-a="maps" ${off ? 'disabled' : ''}>${m.place ? mapPic(m.place) : '<i>?</i>'}<span><small>Map</small><b>${esc(mapName(m))}</b>${note ? `<small>${esc(note)}</small>` : ''}</span></button>`;

acts.maps = () => {
  if (!mapNow() || $('#maps')) return;
  const d = document.createElement('div');
  d.className = 'dialog';
  d.id = 'maps';
  ui.append(d);
  mapShow();
  d.querySelector('[aria-pressed=true]')?.focus();
};

function mapShow() {
  const d = $('#maps'),
    m = mapNow();
  if (!d || !m) return;
  const at = d.querySelector('.mapgrid')?.scrollTop || 0,
    cell = (k, v, on, pic, n) => `<button data-a="mapset:${k}:${v}" aria-pressed="${on}">${pic}<small>${n}</small></button>`;
  d.innerHTML = `<h2>Pick a map</h2><div class="mapgrid"><h3>Place</h3><div class="maps">${cell('place', '', !m.place, '<i>?</i>', 'Any place')}${Object.keys(
    PLACES,
  )
    .map((k) => cell('place', k, m.place === k, mapPic(k), PLACES[k].name))
    .join('')}</div><h3>Ring</h3><div class="maps rings">${cell('ring', '', !m.ring, '<i>?</i>', 'Any ring')}${ringsFor()
    .map((k) => cell('ring', k, m.ring === k, plan(k), ARENA_PRESETS[k].name))
    .join(
      '',
    )}</div></div><p class="mapnote">${m.ring ? ARENA_PRESETS[m.ring].note : game.net?.stage === 'pick' ? 'If the two of you pick differently, one of your picks is drawn.' : 'Leave either on Any and it is drawn for you.'}</p><div class="row"><button class="go" data-a="mapdone">Done</button></div>`;
  d.querySelector('.mapgrid').scrollTop = at;
}

acts.mapset = (k, v = '') => {
  const m = mapNow();
  if (!m || game.net?.sent) return;
  m[k] = v;
  Object.assign(m, mapOk(m));
  store.set('map', { place: m.place, ring: m.ring });
  mapShow();
  $(`#maps [data-a="mapset:${k}:${v}"]`)?.focus();
};

acts.mapdone = () => {
  $('#maps')?.remove();
  if (game.net?.stage === 'pick') netPick();
  else if ($('.versus')) versusPick();
  $('.mapbtn')?.focus();
};
