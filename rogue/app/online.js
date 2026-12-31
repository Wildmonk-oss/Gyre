// A friend, by code: finding each other, and three each in secret. net.js holds the line and turns everything round, so on both screens you are number 0.
import { TEAM } from '../run.js';
import { AVATARS, STARTERS } from '../data.js';
import { icon } from '../icons.js';
import { readyFace } from '../tag.js';
import { Link, cleanName, goodCode, newCode, readCode, showCode } from '../net.js';
import { $, acts, endReel, esc, game, hud, sfx, store, ui, versionTag } from './core.js';
import { aim } from './prep.js';
import { bout, tally } from './versus.js';
import { mapDraw, mapName, mapRow, mapSaved } from './maps.js';
import { netGone, netHear } from './netfight.js';
import { pads } from './pads.js';

const myCode = () => {
  const c = myCode.c || store.get('code');
  if (c && goodCode(c)) return (myCode.c = c);
  store.set('code', (myCode.c = newCode()));
  return myCode.c;
};

const pals = () => (store.get('pals') || []).filter((q) => goodCode(q?.code || '')).slice(0, 12);
const framed = self !== top;

const LINE_SAY = {
  lib: framed
    ? 'This preview is not allowed to go online. Play a friend from the live link.'
    : 'Could not load the online part. Check your connection and try again.',
  browser: 'This browser cannot connect to a friend. Try Chrome, Edge, Firefox or Safari.',
  server: framed
    ? 'This preview is not allowed to go online. Play a friend from the live link.'
    : 'Could not get online. Check your connection and try again.',
  twice: 'Your code is already open in another tab. Close that one and try again.',
  nobody: 'Nobody is there. They need to have this screen open.',
  blocked: 'Found them, but one of your networks blocks the connection. Try another Wi-Fi or mobile data.',
  noanswer: 'No answer.',
  no: 'They said not now.',
  busy: 'They are already playing.',
  old: 'They have an older copy of the game. Ask them to close it and open the link again.',
  left: 'They left.',
  lost: 'The connection was lost.',
};

// Is there a newer game out than the one this page is running? Then get it, and come straight back here, calling whoever we were calling
let looked = false;
async function renew(code = '') {
  if (looked || !self.BUILD) return false;
  looked = true;
  try {
    const { build } = await (await fetch('build.json?' + Date.now(), { cache: 'no-store' })).json();
    if (!build || build === self.BUILD) return (looked = false);
  } catch {
    return (looked = false);
  }
  lobbySay('Getting the newest version');
  history.replaceState(null, '', location.href.split('#')[0] + (code ? '#friend=' + code : '#online'));
  location.reload();
  return true;
}

acts.online = (to = '', note = '') => {
  const was = game.net;
  if (was) {
    game.net = null;
    was.link.close();
  }
  game.mode = 'menu';
  endReel();
  game.run = null;
  hud.innerHTML = '';
  ui.innerHTML = '';
  const n = (game.net = {
    to: goodCode(to) ? to : '',
    note,
    stage: 'lobby',
    ids: (store.get('trio') || []).filter((a) => STARTERS.some((q) => q.avatar === a)).slice(0, TEAM),
    theirs: {},
    set: {},
    n: 0,
    hold: [],
    map: mapSaved(),
    won: [0, 0],
  });
  const me = {
      code: myCode(),
      name: cleanName(store.get('name')) || 'Friend',
      touch: document.body.classList.contains('touch'),
      cores: navigator.hardwareConcurrency || 2,
    },
    on =
      (f) =>
      (...a) => {
        if (game.net === n) f(...a);
      };
  n.link = new Link(
    me,
    {
      ready: on(() => {
        if (n.stage !== 'lobby') return;
        if (n.to) {
          const c = n.to;
          n.to = '';
          return acts.ncall(c);
        }
        lobbySay(n.note || 'You are online. Give a friend your code, or type theirs.');
        n.note = '';
      }),
      ring: on(netRing),
      open: on(netOpen),
      data: on(netHear),
      gone: on((why, w) => netGone(why, w)),
      stale: on((code) => renew(goodCode(code) ? code : '')),
      fail: on(async (k) => {
        if (k === 'old' && (await renew(n.last))) return;
        $('#nring')?.remove();
        n.calling = false;
        lobbySay(LINE_SAY[k] || LINE_SAY.lost, true, ['lib', 'server', 'twice'].includes(k));
      }),
    },
    store.get('broker'),
  );
  lobby();
  lobbySay(note || 'Getting online');
  renew(n.to);
  setTimeout(
    () => {
      if (game.net === n) n.link.open();
    },
    was ? 600 : 0,
  );
};

// told once, plainly: what connecting to somebody shows them
function lobby() {
  const L = pals();
  ui.innerHTML = `<div class="versus net"><h2>Play a friend</h2><p class="lead" id="nsay" role="status"></p><div class="codes"><section><b>Your friend code</b><output>${showCode(myCode())}</output><div class="row"><button data-a="ncopy">Copy code</button>${framed ? '' : '<button data-a="ncopy:link">Copy link</button>'}</div><label>Your name<input id="nname" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Friend" value="${esc(cleanName(store.get('name')))}"></label></section><section><b>Their friend code</b><input id="ncode" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX" aria-label="Their friend code"><button class="go" data-a="ncall">Play</button>${L.length ? `<div class="pals"><small>Played before</small>${L.map((q) => `<button data-a="ncall:${q.code}">${esc(cleanName(q.name))}${q.w || q.l ? ` <b>${q.w | 0} : ${q.l | 0}</b>` : ''}</button>`).join('')}</div>` : '<small>Both of you need this screen open.</small>'}</section></div><p class="fine">You connect straight to each other, so only swap codes with people you trust: a direct connection lets each side see the other’s internet address.</p><div class="row end"><button class="quiet" data-a="title">Menu</button></div></div>${versionTag()}`;
  $('#nname').onchange = (e) => {
    const v = cleanName(e.target.value);
    e.target.value = v;
    store.set('name', v);
    if (game.net) game.net.link.me.name = v || 'Friend';
  };
  const c = $('#ncode');
  c.oninput = () => {
    const v = readCode(c.value);
    c.value = showCode(v);
  };
  c.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      acts.ncall();
    }
  };
  if (!document.body.classList.contains('touch') && !pads.on) c.focus();
}

const lobbySay = (t, bad = false, again = false) => {
  const e = $('#nsay');
  if (!e) return;
  e.classList.toggle('bad', bad);
  e.innerHTML =
    esc(t) + (again ? ' <button data-a="online">Try again</button>' : game.net?.calling ? ' <button data-a="nstop">Stop</button>' : '');
  for (const b of document.querySelectorAll('.net .codes [data-a^=ncall]')) b.disabled = !game.net?.link?.up || !!game.net.calling;
  if (bad) sfx.play('no');
};

acts.ncopy = async (what) => {
  const t = what === 'link' ? location.href.split('#')[0] + '#friend=' + myCode() : showCode(myCode());
  let ok = true;
  try {
    await navigator.clipboard.writeText(t);
  } catch {
    ok = false;
  }
  lobbySay(
    ok
      ? what === 'link'
        ? 'Link copied. Send it to your friend, and stay on this screen.'
        : 'Code copied. Stay on this screen so they can reach you.'
      : what === 'link'
        ? t
        : 'Could not copy. Read it out instead.',
  );
};

acts.ncall = (c) => {
  if (!game.net || game.net.stage !== 'lobby' || game.net.calling) return;
  const code = readCode(c || $('#ncode')?.value || '');
  if (!goodCode(code)) return lobbySay('A friend code is eight letters and numbers.', true);
  if (code === myCode()) return lobbySay('That is your own code.', true);
  if (!game.net.link.up) {
    game.net.to = code;
    return;
  }
  game.net.calling = true;
  game.net.last = code;
  const p = pals().find((q) => q.code === code);
  lobbySay(`Calling ${p ? cleanName(p.name) : showCode(code)}`);
  game.net.link.call(code);
};

acts.nstop = () => acts.online('', 'Stopped. You can still be reached.');

function netRing(w) {
  const d = document.createElement('div');
  d.className = 'dialog';
  d.id = 'nring';
  d.innerHTML = `<h2>${esc(w.name)} wants to play</h2><p class="lead">Their code is ${showCode(w.code)}.</p><div class="row"><button class="go" data-a="nanswer:1">Play</button><button class="quiet" data-a="nanswer">Not now</button></div>`;
  ui.append(d);
  d.querySelector('.go').focus();
  sfx.play('get');
}

acts.nanswer = (ok) => {
  $('#nring')?.remove();
  game.net?.link.answer(!!ok);
};

function netOpen(w, host) {
  game.net.them = w;
  game.net.host = host;
  game.net.calling = false;
  $('#nring')?.remove();
  const was = pals().find((q) => q.code === w.code);
  game.net.won = [was?.w | 0, was?.l | 0];
  netKeep();
  game.net.link.send({ k: 'tally', w: game.net.won });
  sfx.play('win');
  netPick();
}

// the score between the two of you is kept with their code, on both computers. If one has lost count, the longer memory wins
export const netKeep = () => {
  const w = game.net.them;
  store.set(
    'pals',
    [{ code: w.code, name: w.name, w: game.net.won[0], l: game.net.won[1] }, ...pals().filter((q) => q.code !== w.code)].slice(0, 12),
  );
};

// ---- three each, in secret ----
export function netPick() {
  game.net.stage = 'pick';
  game.mode = 'menu';
  endReel();
  game.run = null;
  hud.innerHTML = '';
  const L = game.net.ids,
    full = L.length === TEAM,
    w = esc(game.net.them.name),
    go = game.net.sent,
    open = $('#maps');
  ui.innerHTML = `<div class="versus net"><h2>You vs ${w}</h2><div class="sides"><div class="mine${go ? '' : ' turn'}"><b>You</b>${[0, 1, 2].map((k) => (L[k] ? icon('avatar', L[k]) : '<i></i>')).join('')}<small>${go ? 'Ready' : 'Choosing'}</small></div>${tally(game.net.won)}<div class="mine${game.net.their ? ' turn' : ''}"><b>${w}</b><i>?</i><i>?</i><i>?</i><small>${game.net.their ? 'Ready' : 'Choosing'}</small></div></div><p class="lead" role="status">${go ? `Waiting for ${w}.` : full ? 'Press Ready, or tap one to swap it.' : `Call ${['three fighters', 'two more', 'one more'][L.length]}.`}</p><div class="faces">${STARTERS.map(
    (q) => q.avatar,
  )
    .map(
      (a) =>
        `<button data-a="nface:${a}" aria-pressed="${L.includes(a)}" ${go || (full && !L.includes(a)) ? 'disabled' : ''}>${icon('avatar', a)}<small>${AVATARS[a].name}</small></button>`,
    )
    .join(
      '',
    )}</div>${mapRow(game.net.map, go, game.net.theirMap && (game.net.theirMap.place || game.net.theirMap.ring) ? `${game.net.them.name} picked ${mapName(game.net.theirMap)}` : '')}<div class="row end"><button class="go" data-a="nready" ${full && !go ? '' : 'disabled'}>Ready</button><button class="quiet" data-a="online">Leave</button></div></div>`;
  if (open && !go) {
    ui.append(open);
    return;
  }
  if (pads.on) (full && !go ? $('.versus .go') : $('.versus .faces button:not(:disabled)'))?.focus();
}

acts.nface = (a) => {
  if (game.net?.stage !== 'pick' || game.net.sent) return;
  const L = game.net.ids,
    i = L.indexOf(a);
  if (i >= 0) L.splice(i, 1);
  else if (L.length < TEAM && STARTERS.some((q) => q.avatar === a)) {
    L.push(a);
    readyFace(a);
  }
  sfx.tone(300 + L.length * 90, 700 + L.length * 90, 0.1, 0.2, 'square');
  netPick();
};

acts.nready = () => {
  if (game.net?.stage !== 'pick' || game.net.sent || game.net.ids.length !== TEAM) return;
  game.net.sent = true;
  store.set('trio', game.net.ids);
  game.net.link.send({ k: 'team', ids: game.net.ids, map: game.net.map });
  netPick();
  netMeet();
};

acts.nagain = () => {
  if (game.net?.stage !== 'end') return;
  netPick();
};
export const trioOk = (L) =>
  Array.isArray(L) && L.length === TEAM && new Set(L).size === TEAM && L.every((a) => STARTERS.some((q) => q.avatar === a));

// both ready: the host says which ring, and off you go
export function netMeet() {
  if (!game.net.host || !game.net.sent || !game.net.their || game.net.stage !== 'pick') return;
  const teams = [game.net.ids, game.net.their],
    m = {
      k: 'match',
      n: game.net.n + 1,
      teams,
      seed: 1 + Math.floor(Math.random() * 1e6),
      ...mapDraw(game.net.map, game.net.theirMap || {}),
      theme: teams[(Math.random() * 2) | 0][(Math.random() * 3) | 0],
    };
  game.net.link.send(m);
  netBegin(m);
}

export function netBegin(m) {
  game.net.n = m.n;
  game.net.stage = 'match';
  game.net.sent = false;
  game.net.their = game.net.theirMap = game.net.mine = game.net.go = null;
  game.net.theirs = {};
  game.net.set = {};
  game.net.hold = [];
  if (aim) aim.a = game.net.host ? Math.PI : 0;
  game.chose = false;
  bout(m.teams, {
    seed: m.seed,
    arena: m.arena,
    theme: m.theme,
    place: m.place,
    me: game.net.host ? 0 : 1,
    rival: game.net.them.name,
    net: 1,
  });
  if (aim) aim.a = game.net.host ? Math.PI : 0;
  else game.net.a0 = game.net.host ? Math.PI : 0;
}

export const netKey = () => game.net.n * 100 + game.foe.match.r;
