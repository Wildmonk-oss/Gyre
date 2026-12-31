// Controllers, in the menus and in a fight.
import { TEAM, freshOf } from '../run.js';
import { Pads, start as firstSpot, back as goBack, step as moveFocus, scroll as padScroll, spots, tabs } from '../pad.js';
import { OUT, TUNNEL } from '../tunnel.js';
import { $, acts, call, game, store, unlock } from './core.js';
import { swing } from './prep.js';
import { duo } from './battle.js';
import { repOver } from './replay.js';
import { keysHud } from './fighthud.js';
import { H2, able2, lift, lift2, press, press2 } from './input.js';
import { versusPick } from './versus.js';
import { setup } from './options.js';
import { teach } from './teach.js';

export const pads = new Pads();
pads.count = 0;
pads.maps = store.get('pads') || {};
let padAt = 0;
const padTurn = {};
pads.watch(document.body);

for (const n of ['keydown', 'pointerdown'])
  addEventListener(
    n,
    () => {
      if (pads.on) pads.label(false);
    },
    true,
  );

addEventListener('gamepadconnected', () => {
  if (game.mode === 'menu') call('Controller ready', '', 1100, true);
  pads.read();
  pads.label();
  if ($('.versus:not(.net)')) versusPick();
});

addEventListener('gamepaddisconnected', () => {
  if ($('.versus:not(.net)')) versusPick();
});
const held = [new Set(), new Set()];

const hold = (n, k, on, dn, up) => {
  if (on && !held[n].has(k)) {
    held[n].add(k);
    dn(k);
  } else if (!on && held[n].has(k)) {
    held[n].delete(k);
    up(k);
  }
};

// along the bottom of every screen that is not a fight: what each button does here. A fight has its own row
let barAt = 0;

function padBar(now) {
  if (now - barAt < 120) return;
  barAt = now;
  let e = $('#padbar');
  const L =
    !pads.show || !setup.v.keys || (document.body.classList.contains('touch') && !pads.on)
      ? null
      : setup.shown || $('.dialog')
        ? [
            ['A', 'Choose'],
            ['B', 'Close'],
            ['RS', 'Scroll'],
          ]
        : game.mode === 'battle' || game.mode === 'load'
          ? null
          : $('#story')
            ? [
                ['A', 'Next'],
                ['B', 'Skip'],
              ]
            : game.mode === 'prep'
              ? game.lg
                ? null
                : [
                    ['Y', 'Launch'],
                    ['A', 'Choose'],
                    ['LB RB', 'Change top'],
                    ['LT RT', 'Move the start'],
                    ['MENU', 'Settings'],
                  ]
              : $('.sheet') || $('.book')
                ? [
                    ['A', 'Choose'],
                    ['B', 'Back'],
                    ['LB RB', 'Next page'],
                    ['RS', 'Scroll'],
                    ['MENU', 'Settings'],
                  ]
                : $('#title')
                  ? [
                      ['M', 'Move'],
                      ['A', 'Choose'],
                      ['MENU', 'Settings'],
                    ]
                  : [
                      ['M', 'Move'],
                      ['A', 'Choose'],
                      ['B', 'Back'],
                      ['MENU', 'Settings'],
                    ];
  if (!L) {
    e?.remove();
    return;
  }
  const k = JSON.stringify(L) + pads.kind();
  if (e?.k_ === k) return;
  if (!e) {
    e = document.createElement('div');
    e.id = 'padbar';
    e.setAttribute('aria-hidden', 'true');
    document.body.append(e);
  }
  e.k_ = k;
  e.innerHTML = L.map(([b, t]) => `<span><kbd data-pad="${b}" data-dev="pad"></kbd>${t}</span>`).join('');
  pads.label();
}

export function padStep(now) {
  if (teach.on) return teach.step();
  let L = pads.read();
  const twins = L.length > 1 ? pads.copies(L, now) : null;
  if (twins?.size) L = L.filter((p) => !twins.has(p.i));
  if (!$('.versus:not(.net)') && !(duo() && game.mode !== 'menu')) L = pads.one(L, now);
  else if (twins?.size) pads.kinds = L.map((p) => p.kind);
  if (pads.count !== L.length) {
    pads.count = L.length;
    if (game.foe?.versus && game.bt) keysHud();
  }
  padBar(now);
  if (!L.length) {
    if (pads.on) pads.label(false);
    return;
  }
  if (!pads.on && L.some((p) => p.live)) {
    pads.label(true);
    unlock();
  }
  if (!pads.on) return;
  L.forEach((p, k) => {
    const H = p.hit,
      n = duo() && game.mode !== 'menu' ? (L.length > 1 ? Math.min(1, k) : 1) : 0;
    if (H.has('BACK')) {
      setup.act('mute');
      return;
    }
    // the touchpad is one big pause button
    if (H.has('START') || (H.has('PAD') && pads.kind(k) === 'sony')) {
      setup.show(!setup.shown);
      return;
    }
    if (game.mode === 'battle' && !setup.shown && game.bt) {
      if (game.bt.rep) {
        if (H.size && performance.now() - game.bt.rep.at > 350) repOver();
        return;
      }
      if (game.bt.tun != null) {
        if (H.size && game.bt.tun > 0.35 && !game.foe.net) game.bt.tun = Math.max(game.bt.tun, TUNNEL * OUT);
        return;
      }
      if (game.bt.brink && game.bt.brink.i === n) {
        if ([...H].some((q) => 'ABXY'.includes(q) || q === 'LB' || q === 'RB')) acts.save(n);
        return;
      }
      const dn = n ? press2 : press,
        up = n ? lift2 : lift,
        s = p.x || p.y ? [p.x, -p.y] : null;
      if (n) H2.stick = s;
      else if (s || game.bt.padS) {
        game.bt.stick = s;
        game.bt.padS = !!s;
      }
      if (game.bt.sta) {
        hold(n, 'h', p.held.has('Y'), dn, up);
        const q = game.bt.f.q && game.bt.f.q.i === n;
        /* a quick-time event asks for the four face buttons, so there B is the guard */ hold(
          n,
          'g',
          p.held.has('LT') || p.held.has('LB') || (q && p.held.has('B')),
          dn,
          up,
        );
        if (H.has('B') && !q) {
          dn('t');
          up('t');
        }
        hold(n, 'l', p.held.has('X'), dn, up);
        if (H.has('A')) {
          dn('d');
          up('d');
        }
        if (H.has('RB')) {
          dn('u');
          up('u');
        }
        if (H.has('RT')) {
          const q = game.bt.f.p[n],
            c = q.M.sk && q.meter < 100 ? 'u' : 's';
          dn(c);
          up(c);
        }
      } else {
        for (const q of ['h', 'g', 'l']) hold(n, q, false, dn, up);
        if (H.has('LB')) n ? able2(0) : acts.ab(0);
        if (H.has('RB')) n ? able2(1) : acts.ab(1);
      }
      return;
    }
    if (game.mode === 'load') return;
    if (game.mode === 'prep' && game.lg) {
      if ([...H].some((q) => 'ABXY'.includes(q))) ((n && game.lg2) || game.lg).tap();
      return;
    }
    if (game.mode === 'prep' && !setup.shown && !$('.dialog') && !document.body.classList.contains('setup')) {
      if (H.has('Y')) {
        acts.rip();
        return;
      }
      const t = (p.held.has('LT') ? 1 : 0) - (p.held.has('RT') ? 1 : 0) - p.rx;
      if (n === 0 && Math.abs(t) > 0.1 && now - (p.i in padTurn ? padTurn[p.i] : 0) > 45) {
        padTurn[p.i] = now;
        swing(t * 0.06);
      }
    }
    if (Math.abs(p.ry) > 0.1) padScroll(p.ry * 17);
    if (game.mode === 'prep' && !setup.shown && !$('.dialog') && (H.has('LB') || H.has('RB'))) {
      const M = game.foe.match,
        F = freshOf(M.used[n], n ? game.foe.team.length : TEAM),
        at = F.indexOf(n ? game.foe.on || 0 : game.run.d.me),
        to = F[(at + (H.has('RB') ? 1 : F.length - 1) + F.length) % F.length];
      if (F.length > 1) n ? acts.send2(to) : acts.send(to);
      return;
    }
    if ((H.has('LB') || H.has('RB')) && tabs(H.has('RB') ? 1 : -1)) return;
    const d = pads.dir(p, now);
    if (d) moveFocus(d);
    if (H.has('A') || H.has('X')) {
      const a = document.activeElement;
      if (a && a !== document.body && spots().includes(a)) {
        a.matches('g') ? a.dispatchEvent(new MouseEvent('click', { bubbles: true })) : a.click();
      } else firstSpot()?.focus();
    }
    if (H.has('B')) {
      if (setup.shown) setup.show(false);
      else goBack();
    }
  });
}
