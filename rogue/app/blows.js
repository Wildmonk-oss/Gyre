// What a blow looks and sounds like, and the walls that come up out of the floor.
import * as THREE from 'three';
import { STASIS } from '../brawl.js';
import { DAZE } from '../fight.js';
import { clamp } from '../run.js';
import { AVATARS } from '../data.js';
import { MOVE_LIST } from '../moves.js';
import { KITS } from '../kits.js';
import { $, call, game, sfx, stage } from './core.js';
import { duo } from './battle.js';
import { cheer, dome, shout } from './events.js';
import { qteSaid, denied } from './fighthud.js';

// the weight of a blow: a crack on top, a body under it, a flash, a shove of the picture, and gold running into the metal
function thump(e, f) {
  const b = e.big || 0,
    by = f.p[1 - e.i],
    n = Math.min(8, e.combo || 1),
    grown = by.st === 'h' ? (by.chg || 0) / 34 : 0;
  sfx.noise(3400, 0.5, 0.05 + b * 0.025, 0.5 + b * 0.18, 'highpass');
  sfx.tone(150 - b * 25, 32, 0.16 + b * 0.12, 0.7 + b * 0.12, 'sine');
  sfx.tone(300 * 2 ** (n / 12), 120, 0.07, 0.25, 'square');
  if (b > 1) {
    sfx.tone(62, 24, 0.5 + grown * 0.3, 0.9, 'triangle');
    sfx.noise(700, 0.5, 0.3, 0.5, 'lowpass');
  }
  game.view.pop = Math.max(game.view.pop || 0, [0, 0.1, 0.42][b] + grown * 0.25);
  game.view.shake = Math.max(game.view.shake, [0.12, 0.4, 1][b] + grown * 0.5);
  game.view.streak(e.i, [6, 14, 30][b], '#ffc52e');
  if (b > 1) game.view.ring(e.x, 0.2, 30, '#ffc52e', 0.45, 1, 0.16);
  if (e.i === 1 && navigator.vibrate) navigator.vibrate(b > 1 ? 40 : b ? 22 : 10);
}

// a wall of stone out of the floor, in the colours of whoever called it
let slabs = [];

export const clearSlabs = () => {
  for (const q of slabs) {
    stage.scene.remove(q.g);
    q.g.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose?.();
    });
  }
  slabs = [];
};

function slabUp(e) {
  const g = new THREE.Group(),
    Z = STASIS.size,
    x = e.p[0] / Z,
    y = e.p[1] / Z,
    c = game.bt.cfg.specs[e.i].colors,
    o = [0, 0, 0],
    k = 100 / Z,
    W = e.w * 2 * k;
  game.bt.ar.floor(x, y, o);
  for (let i = 0; i < 5; i++) {
    const w = W / 5,
      h = [3.2, 4.6, 5.6, 4.9, 3.5][i],
      m = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.94, 0.95, h),
        new THREE.MeshStandardMaterial({ color: i % 2 ? '#8b8594' : '#77717f', roughness: 0.85, flatShading: true }),
      ),
      t = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.96, 1.0, 0.38),
        new THREE.MeshStandardMaterial({ color: c[2], emissive: c[2], emissiveIntensity: 0.9, roughness: 0.4 }),
      );
    m.position.set((i - 2) * w, i % 2 ? 0.12 : -0.12, h / 2);
    t.position.set((i - 2) * w, i % 2 ? 0.12 : -0.12, h * 0.8);
    m.castShadow = true;
    g.add(m, t);
  }
  g.position.set(x * 100, y * 100, o[0] * 100);
  g.rotation.z = Math.atan2(e.n[1], e.n[0]) + Math.PI / 2;
  g.scale.z = 0.02;
  stage.scene.add(g);
  slabs.push({ g, t: 0, life: 185 / 60, z: o[0] * 100 });
  stage.shake = Math.max(stage.shake, 0.7);
  stage.sparks.emit([x, y, o[0] + 0.01], [0, 0, 0.7], 70, 1.6, 2300, 0.6, 0.3);
  sfx.play('quake');
}

export const slabStep = (dt) => {
  for (const q of slabs) {
    q.t += dt;
    const up = Math.min(1, q.t / 0.12),
      dn = clamp((q.life - q.t) / 0.25, 0, 1);
    q.g.scale.z = Math.max(0.02, (up < 1 ? up : 1) * dn);
    if (q.t > q.life) q.g.visible = false;
  }
};

export function liveSay(e, f) {
  if (e.k === 'slab') return slabUp(e);
  if (e.k === 'grab') {
    const mine = !e.i;
    call(mine ? 'Got them' : 'You are caught', mine ? 'Lean where you want them thrown' : duo() ? '' : 'Grab back to break it', 900, true);
    game.view.ring(e.x, 8, 8, game.bt.cfg.specs[e.i].colors[2], 0.3, 0, 0.16);
    sfx.play('grip');
    return;
  }
  if (e.k === 'toss') {
    shout('big', e.i, 'Throw', game.bt.cfg.specs[e.i].name);
    game.view.burst(e.x, 9, 26, game.bt.cfg.specs[e.i].colors[2], 0.8);
    sfx.tone(300, 60, 0.3, 0.5, 'sawtooth');
    sfx.play('dash');
    return;
  }
  if (e.k === 'unhand') {
    call(e.i ? 'They break the grab' : 'You break the grab', '', 700, true);
    game.view.ring(e.x, 8, 9, '#ffffff', 0.25, 0, 0.16);
    sfx.play('parry');
    return;
  }
  if (e.k === 'hook') {
    const a = f.p[e.i].x,
      b = e.x;
    for (let i = 0; i < 9; i++) game.view.burst(a + ((b - a) * i) / 8, 6, 3, game.bt.cfg.specs[e.i].colors[2], 0.25);
    game.view.ring(b, 6, 9, '#ffffff', 0.25, 0, 0.14);
    sfx.play('grip');
    sfx.tone(520, 180, 0.16, 0.3, 'sawtooth');
    return;
  }
  if (e.k === 'swap') {
    for (const q of f.p) {
      game.view.ring(q.x, 6, 16, game.bt.cfg.specs[q.i].colors[2], 0.3, 0, 0.12);
      game.view.burst(q.x, 6, 18, '#ffffff', 0.6);
    }
    game.view.white = Math.max(game.view.white, 0.3);
    sfx.play('dash');
    sfx.tone(1500, 300, 0.18, 0.3, 'sine');
    return;
  }
  if (e.k === 'drawn') {
    call(e.i ? 'The Gyre drags them back' : 'The Gyre pulls you in', e.i ? '' : 'Stop running', 1000, true);
    sfx.tone(70, 130, 0.6, 0.4, 'sine');
    game.view.ring(e.x, 1, 14, '#8b4dff', 0.5, 1, 0.2);
    return;
  }
  if (e.k === 'pin') {
    if (e.n > 0) {
      sfx.tone(240, 90, 0.12, 0.5, 'square');
      if (e.left === 1) call(e.i ? 'Last pin' : 'Your last pin', e.i ? 'Heavy to burst them' : 'Perfect guard puts one back', 1100, true);
    } else {
      sfx.tone(700, 1400, 0.09, 0.3, 'square');
      call(e.i ? 'They lock a pin' : 'Pin back in', '', 700, true);
    }
    return;
  }
  if (e.k === 'strike') {
    shout('max', e.i, 'Burst Strike', game.bt.cfg.specs[e.i].name);
    game.view.white = 1;
    game.view.pop = 0.6;
    game.view.shake = Math.max(game.view.shake, 1.4);
    game.view.lines(500, '#ffe14a');
    game.view.ring(e.i ? f.p[0].x : f.p[1].x, 7, 40, '#ffffff', 0.5, 0, 0.08);
    sfx.play('crush');
    sfx.tone(1800, 60, 0.7, 0.5, 'sawtooth');
    return;
  }
  if (e.k === 'bside') {
    call('Guard your last pin', '', 700, true);
    return;
  }
  if (e.k === 'slot') {
    shout(
      'hit',
      1 - e.i,
      'Slot broken',
      e.i ? (e.last ? 'Stunned, one left' : 'They are stunned') : e.last ? 'Stunned, your last one' : 'You are stunned',
    );
    if (game.bt.sta && !game.bt.far) game.bt.sta.len = Math.max(game.bt.sta.len, game.bt.sta.t + DAZE + 30);
    /* time enough to use it */ {
      const w = game.bt.W[e.i],
        a = Math.atan2(w[1], w[0]) + (Math.random() - 0.5) * 0.5;
      const R = game.bt.ar.R * (0.6 + 0.35 * Math.random());
      dome.crack(Math.cos(a) * R, Math.sin(a) * R, 0.35);
    }
    game.view.white = 0.5;
    game.view.pop = 0.5;
    game.view.shake = Math.max(game.view.shake, 1.2);
    game.view.ring(e.x, 7, 34, e.i ? '#ffc52e' : '#ff3b2f', 0.5, 0, 0.08);
    game.view.burst(e.x, 7, 46, '#ffffff', 1);
    sfx.play('crush');
    sfx.tone(90, 28, 0.5, 0.8, 'triangle');
    cheer(e.i);
    return;
  }
  if (e.k === 'bank') {
    game.view.ring(e.x, 7, 12 + e.n * 5, '#8fe6ff', 0.3, 0, 0.14);
    sfx.tone(300 + e.n * 140, 420 + e.n * 160, 0.14, 0.25, 'triangle');
    if (e.i === 0 && e.n === 3) call('Fully stored', 'Heavy lets it go', 800, true);
    return;
  }
  // shots: a near miss, one that comes down, one that breaks on a wall
  if (e.k === 'graze') {
    game.view.shells?.pop(e.p, 3.2, '#ffffff');
    if (!e.i || duo()) {
      const n = f.p[e.i].grazed % 8;
      sfx.tone(1500 + n * 130, 1900 + n * 130, 0.05, 0.1, 'square');
    }
    return;
  }
  if (e.k === 'chip') {
    game.view.shells?.pop(e.p, 2.2, '#d8c8a8');
    return;
  }
  if (e.k === 'shoot') {
    sfx.play('swing');
    sfx.tone(900, 340, 0.1, 0.16, 'square');
    return;
  }
  if (e.k === 'keen') {
    game.view.ring(e.x, 7, 18, '#ff4b8a', 0.25, 0, 0.12);
    sfx.tone(1500, 700, 0.08, 0.2, 'sawtooth');
    return;
  }
  if (e.k === 'slip') {
    game.view.ring(e.x, 7, 20, '#9fe8ff', 0.35, 0, 0.1);
    sfx.play('dash');
    return;
  }
  if (e.k === 'charge') {
    game.view.ring(e.x, 7, 7 + e.n * 4, ['#ffd23c', '#ff9d1e', '#ff3b2f'][e.n - 1], 0.25, 0, 0.16);
    game.view.burst(e.x, 7, 8 + e.n * 6, ['#ffd23c', '#ff9d1e', '#ff3b2f'][e.n - 1], 0.5);
    sfx.tone(260 * 1.35 ** e.n, 300 * 1.35 ** e.n, 0.12, 0.22, 'square');
    return;
  }
  if (e.k === 'flurry') {
    call(e.i ? 'They slip it' : 'Perfect dodge', e.i ? '' : 'Free swings', 900, true);
    game.view.pop = 0.35;
    game.view.ring(e.x, 7, 30, '#9fe8ff', 0.5, 0, 0.08);
    sfx.play('parry');
    sfx.tone(1400, 200, 0.5, 0.3, 'sine');
    return;
  }
  if (e.k === 'dash') {
    const q = f.p[e.i],
      c = game.bt.cfg.specs[e.i].colors[2];
    game.view.ring(q.x, 0.3, 10, c, 0.26, 1, 0.16);
    return sfx.play('dash');
  }
  if (e.k === 'over') return;
  if (e.k === 'whiff') {
    game.view.burst(e.x, 1.5, e.big ? 16 : 7, '#cfc8dc', 0.5);
    sfx.noise(520, 0.5, e.big ? 0.26 : 0.14, 0.3, 'lowpass', 0, 160);
    return;
  }
  if (e.k === 'dizzy') {
    game.view.burst(e.x, 15, 5, '#ffe04a', 0.35);
    sfx.tone(1180, 1420, 0.05, 0.05, 'sine');
    return;
  }
  if (e.k === 'edge') {
    game.view.burst(e.x, 1, 26, '#ffffff', 0.7);
    sfx.play('crush');
    return;
  }
  game.hush = ['parry', 'crush', 'special', 'ko', 'split', 'qend'].includes(e.k) ? 0 : 1;
  fightEvent(e, f);
  game.hush = 0;
  if (e.k === 'hit' && game.bt.sta) thump(e, f);
  if (e.k === 'hit' && game.bt.sta) {
    game.bt.sta.hit = [game.bt.sta.hit?.[0] || 0, game.bt.sta.hit?.[1] || 0];
    game.bt.sta.hit[e.i] = 1;
    const F = Math.hypot(...game.bt.brawl.force[e.i]);
    sfx.tone(320 + Math.min(1, F / 2.4) * 900, 260, 0.12, 0.16, 'triangle');
  }
  if (e.k === 'hit' && e.big) stage.shake = Math.max(stage.shake, e.big > 1 ? 0.8 : 0.35);
  if (e.k === 'ko') {
    shout('big', 1 - e.i, 'Spin broken', game.bt.cfg.specs[1 - e.i].name);
    game.bt.slow = 0.35;
  }
  if (e.k === 'up') call(e.i ? 'They are back up' : 'Back up', '', 700, true);
}

// knocked into the wall: how hard depends on the wall, but only straight after a blow
export function wallSlam(e) {
  const f = game.bt.f,
    i = game.bt.pl.bodies[e.a]?.owner;
  if (i == null || e.a > 1 || e.peak < 60 || !(e.t - (game.bt.hitBy?.[i] ?? -9) < 0.4)) return;
  game.bt.hitBy[i] = -9;
  if (!game.bt.far && !f.slam(i, clamp(e.peak / 22, 3, 9), 30)) return;
  stage.shake = 1;
  stage.sparks.emit(e.p, [0, 0, 0.4], 70, 2, 2700, 0.6, 0.3);
  game.view.men[i].fl = 1;
  sfx.play('quake');
  call('Wall slam', '', 600, true);
}

const SIGSAY = {
  stoke: 'Horns alight',
  blaze: '',
  release: 'Force returned',
  recall: 'Feathers torn loose',
  ambush: 'Ambush',
  vent: 'Vented',
  overheat: 'Overheated',
  bloom: 'Full bloom',
  drag: 'Come here',
  mad: 'Grudge',
  graves: 'Open graves',
  whistle: 'Express coming',
};

const SIGSFX = {
  stoke: 'fire',
  blaze: 'fire',
  vent: 'fire',
  overheat: 'fire',
  graves: 'fire',
  recall: 'gust',
  release: 'quake',
  store: 'block',
  drag: 'grip',
  whistle: 'whistle',
  bloom: 'gust',
  drink: 'splash',
  soak: 'splash',
  ambush: 'swing',
  petal: 'ui',
  mad: 'crush',
};

function fightEvent(e, f) {
  if (e.k === 'stale') {
    if (e.i === 0) call('Shrugged off', 'Mix it up', 800, true);
    sfx.play('block');
    return;
  }
  if (e.k === 'tell') {
    game.view.burst(e.x, 9, 30, '#ffd23f', 0.55);
    game.view.ring(e.x, 7, 9, '#ffd23f', 0.3);
    sfx.play('tick');
    return;
  }
  if (e.k === 'deny') return denied(e);
  if (e.k === 'clank') {
    sfx.play('clash');
    call('Bounced off', '', 500, true);
  }
  game.view.event(e, f);
  if (e.k === 'beat') sfx.play(e.n === 'miss' ? 'no' : e.n === 'tap' ? 'tick' : 'ui');
  if (e.k === 'qend') qteSaid(e);
  if (e.k === 'sig') {
    if (SIGSAY[e.sig]) call(SIGSAY[e.sig], '', 600, true);
    if (SIGSFX[e.sig]) sfx.play(SIGSFX[e.sig]);
  }
  if (e.k === 'erupt') sfx.play(e.el === 'fire' ? 'fire' : 'zap');
  if (e.k === 'zap') sfx.play('zap');
  if (e.k === 'lock') {
    sfx.play('clash');
    call('Blade lock', '', 700, true);
  }
  if (e.k === 'special') {
    const x = { fire: 'fire', ember: 'fire', jade: 'fire', water: 'splash', tide: 'splash', wind: 'gust', petal: 'gust', storm: 'zap' }[
      KITS[f.p[e.i].spk].el
    ];
    if (x) sfx.play(x);
  }
  const S = {
    skill: 'special',
    mend: 'get',
    hit: 'hit',
    swing: 'swing',
    block: 'block',
    wall: 'block',
    parry: 'parry',
    burst: 'parry',
    crush: 'crush',
    special: 'special',
    quake: 'quake',
    grip: 'grip',
    ko: 'ko',
    dash: 'dash',
    split: 'parry',
  }[e.k];
  if (S) sfx.play(S, e.big || (e.m === 'h' ? 1 : 0));
  const w = (i) => (i ? 'b' : 'a');
  if (e.k === 'hit' && e.combo > 1) {
    const c = $('#combo.' + w(1 - e.i));
    if (c) {
      c.textContent = `${e.combo} hits`;
      c.classList.add('on');
      clearTimeout(c.t);
      c.t = setTimeout(() => c.classList.remove('on'), 800);
    }
  }
  if (e.k === 'parry') call('Parry', '', 500, true);
  if (e.k === 'flow' && !e.i) sfx.tone(...{ swing: [420, 640], dash: [640, 960], guard: [320, 480] }[e.to], 0.08, 0.12, 'triangle');
  if (e.k === 'burst') call('Burst', '', 600, true);
  if (e.k === 'crush') call('Shield broken', '', 700, true);
  if (e.k === 'special' && f.p[e.i].spk === 'vorhelm') sfx.play('breath');
  if (e.k === 'special') shout('big', e.i, AVATARS[f.p[e.i].spk].special);
  if (e.k === 'skill') call(MOVE_LIST[e.id].name, '', 550, true);
  if (e.k === 'split') call('Not done yet', '', 800, true);
  if (e.k === 'hit' && e.ctr && e.big) call('Counter', '', 500, true);
  if (e.k === 'hit' && e.pun) {
    call(e.i ? 'Punish' : 'Caught open', '', 650, true);
    game.view.ring(e.x, 7, 22, e.i ? '#ffe04a' : '#ff3b2f', 0.3, 0, 0.1);
  }
}
