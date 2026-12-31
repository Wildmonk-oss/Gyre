// Mute and settings.
import { Settings } from '../settings.js';
import { Kit as Gui } from '../gui.js';
import { $, acts, game, music, sfx, sound, stage, store } from './core.js';
import { title } from './title.js';
import { down } from './input.js';
import { pads } from './pads.js';
import { teach } from './teach.js';

export const setup = new Settings(store, {
  apply(k, v, all) {
    if (k === 'mute') {
      game.muted = v;
      if (v) sound.on = false;
      else if (navigator.userActivation?.hasBeenActive ?? true) sound.start();
    }
    if (k === 'fx') {
      sound.setVol(v);
      sfx.setVol(v * 1.25);
    }
    if (k === 'music') {
      music.on = v > 0;
      music.setVol(v * 1.25);
    }
    if (k === 'song') music.pick = v;
    if (k === 'shake' && game.view) game.view.shakeK = v;
    if (k === 'pic' && v !== 'auto') {
      stage.setQuality(v === 'low' ? 'low' : 'desk');
      stage.eyeLv = v === 'low' ? 3 : 0;
    }
    if (k === 'keys') document.body.classList.toggle('nokeys', !v);
    if (k === 'ctl') {
      pads.want = v === 'ps' ? 'pad' : v;
      pads.as = { ps: 'sony', pad: 'xbox' }[v] || null;
      pads.label();
    }
  },
  open(on) {
    const live = game.mode === 'battle' || game.mode === 'load';
    setup.busy = live;
    setup.canQuit = (game.mode === 'menu' && !$('#title') && !!game.run) || !!game.net?.them;
    if (on) {
      down.clear();
      if (game.bt) game.bt.stick = null;
    }
  },
  how: () => {
    if (!$('.dialog')) acts.how();
  },
  quit: () => title(),
  teach: () => teach.open(),
});

acts.settings = () => setup.show(true);
export const gui = new Gui();
