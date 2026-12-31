// The title screen, with somebody in front of the crowd, and How to play.
import { draw } from '../wordmark.js';
import { SCULPT } from '../avatar.js';
import { LEGENDS, PROLOGUE } from '../lore.js';
import { Run, assemble, mendSave } from '../run.js';
import { AVATARS, BOSSES, STARTERS } from '../data.js';
import { THEMES } from '../stadiums.js';
import { emblemTexture } from '../art.js';
import { $, REDUCED, acts, dip, game, hud, mine, show, stage, store, ui, versionTag, wide } from './core.js';
import { tools } from './arrange.js';
import { story } from './story.js';
import { netLeave } from './netfight.js';
import { drop } from './lesson.js';

const cast = {};

export const person = (id) => {
  if (id === 'mine') return game.run && { ...mine(), id };
  if (cast[id]) return cast[id];
  const s = STARTERS.find((q) => q.avatar === id),
    b = BOSSES.find((q) => q.id === id);
  if (s) return (cast[id] = { id, avatar: id, spec: Run.start(s.id, 7).spec });
  const { acts: A, id: _, twist, ...L } = b;
  return (cast[id] = { id, avatar: b.avatar, spec: assemble({ ...L, ...A[0], charms: [], emblem: 0, serial: 7 }) });
};

export const crowd = () =>
  (crowd.L ||= [...STARTERS.map((q) => q.avatar), 'zephyrax', 'vorhelm', 'hollow'].map((id) => {
    const p = person(id),
      A = AVATARS[p.avatar];
    return { look: A.look, colors: p.spec.colors, size: A.size };
  }));

const SHOTS = {
  back: { x: 6, z: 9.5, d: 19, az: 0.6, el: 0.02 },
  face: { z: 10.2, d: 14, az: 0.62, el: -0.03 },
  low: { z: 2.2, d: 17, az: -0.55, el: 0.02 },
  side: { z: 7.5, d: 20, az: 1.15, el: 0.1 },
  wide: { z: 6.4, d: 58, az: -0.35, el: 0.16 },
};

export function pose(id, shot, o = {}) {
  const me = ++game.cut,
    p = person(id);
  clearTimeout(game.reelT);
  if (!p) return;
  game.cur = p.avatar;
  dip(true);
  const t0 = performance.now(),
    look = AVATARS[p.avatar].look;
  const go = () => {
    if (me !== game.cut) return;
    if (!SCULPT[look] && performance.now() - t0 < 7000) {
      game.reelT = setTimeout(go, 120);
      return;
    }
    const w = wide(),
      sx = w ? (o.sx ?? -0.19) : 0,
      sy = w ? 0 : (o.sy ?? 0.02),
      T = THEMES[p.avatar];
    game.shown = '';
    game.view.key = null;
    show(
      [{ spec: p.spec, avatar: p.avatar }],
      o.host === 'line'
        ? {
            x: [w ? 7.5 : 5],
            cx: w ? -2.5 : 0,
            d: w ? 34 : 34,
            z: 8.2,
            fit: w ? 1.2 : 0.8,
            yaw: 2.35,
            az: 0.34,
            el: 0.03,
            shift: [0, w ? -0.05 : sy],
          }
        : {
            x: [0],
            d: o.host ? (w ? 43 : 40) : w ? 33 : 31,
            z: o.host ? 8.4 : 6.6,
            fit: w ? 1.4 : 0.86,
            yaw: o.host ? -1.57 : w ? -1.95 : -1.55,
            ...(o.host ? { el: 0.15 } : {}),
            shift: [sx, sy],
          },
      1,
    );
    game.shown = 'reel';
    game.view.men[0].yaw = undefined;
    game.view.home(p.avatar, T.pal, emblemTexture(p.avatar));
    game.view.bg.a.value.set(T.pal.sky).multiplyScalar(o.host ? 0.38 : 0.55);
    if (o.host) game.view.gather(o.host, crowd(), look, game.view.bg.a.value, store.get('host.' + o.host));
    document.body.classList.toggle('shade', !!o.dark);
    const S = SHOTS[shot];
    let up = 0;
    const lift = () => {
      if (me === game.cut && !up) {
        up = 1;
        dip(false);
        o.on?.();
      }
    };
    if (REDUCED) lift();
    else {
      game.view.shoot(
        o.dur || 6,
        {
          x: 0,
          fit: w ? 1 : 0.7,
          sx,
          sy,
          ...S,
          safe:
            shot === 'wide'
              ? null
              : w
                ? Math.abs(sx) < 0.05
                  ? [0.12, 0.05, 0.88, 0.86]
                  : [0.4, 0.04, 0.99, 0.96]
                : [0.04, 0.13, 0.96, 0.6],
        },
        { begin: lift },
      );
      setTimeout(lift, 2600);
    }
  };
  game.reelT = setTimeout(go, 340);
}

let act1 = -1;
let seenLogo = 0;
const ORDER = STARTERS.map((q) => q.avatar).sort(() => Math.random() - 0.5);

function reel() {
  if (!$('#title') || $('#story')) return;
  const n = ORDER.length;
  let k = act1;
  for (let i = 1; i <= n; i++) {
    k = (act1 + i) % n;
    if (SCULPT[AVATARS[ORDER[k]].look]) break;
  }
  if (act1 >= 0 && k === act1) k = (act1 + 1) % n;
  if (act1 < 0 && !Object.keys(SCULPT).length) k = ORDER.indexOf('cinderhorn');
  act1 = k;
  const id = ORDER[k],
    cap = $('#cap');
  cap?.classList.remove('on');
  pose(id, ['face', 'low', 'face'][k % 3], {
    host: 'wedge',
    dur: 7,
    on: () => {
      const c = $('#cap');
      if (c) {
        c.innerHTML = `<b>${AVATARS[id].name}</b><span>${LEGENDS[id][0]}</span><small>${THEMES[id].name}</small>`;
        c.classList.add('on');
      }
      clearTimeout(game.reelT);
      if (!REDUCED)
        game.reelT = setTimeout(function next() {
          if (document.hidden || $('.dialog')) game.reelT = setTimeout(next, 1500);
          else reel();
        }, 12500);
    },
  });
}

export function title() {
  netLeave();
  drop();
  document.body.classList.remove('duo');
  game.mode = 'menu';
  hud.innerHTML = '';
  game.run = null;
  const sv = mendSave(store.get('run')),
    b = store.get('best'),
    once = !seenLogo++;
  if (!sv && !b && !store.get('told')) {
    store.set('told', ['prologue']);
    return story(PROLOGUE, title);
  }
  ui.innerHTML = `<div id="title" class="${once ? 'fresh' : ''}"><div class="mast"><h1><canvas aria-hidden="true"></canvas><span>Gyromancer</span></h1><p>Win and your top grows. Lose and the Patron takes it.</p></div><nav>${sv ? '<button class="go" data-a="cont">Continue run</button>' : ''}<button class="${sv ? '' : 'go'}" data-a="pick">New run</button><button data-a="versus">Two players</button><button data-a="online">Play a friend online</button><button data-a="book">Collection</button><button data-a="learn">Practice the basics</button><button data-a="how">How to play</button><div class="row"><button class="quiet" data-a="settings">Settings</button><button class="quiet" data-a="chunky" id="chunky">${stage.chunky ? 'Pixels on' : 'Pixels off'}</button><a class="btn quiet" href="sandbox.html">Gyre sandbox</a>${tools ? '<button class="quiet" data-a="arrange">Arrange spirits</button>' : ''}</div></nav><div id="cap" aria-hidden="true"></div></div>${versionTag()}`;
  {
    const c = $('#title h1 canvas');
    draw(c);
    document.fonts?.load('italic 800 40px Kanit').then(() => draw(c));
  }
  reel();
}

acts.prologue = () => story(PROLOGUE, title);

acts.chunky = () => {
  stage.chunky = !stage.chunky;
  store.set('chunky', stage.chunky);
  document.body.classList.toggle('pixels', stage.chunky);
  stage.stale = true;
  stage.resize(innerWidth, innerHeight);
  document.querySelectorAll('#chunky').forEach((b) => (b.textContent = stage.chunky ? 'Pixels on' : 'Pixels off'));
};

acts.title = () => title();

const HOW =
  `<div class="how"><kbd>▬</kbd><span><b>Fights start themselves.</b> When the bar at the bottom is full, the next time the tops hit each other time stops. That is 8 seconds after the last fight, or sooner after a huge hit. Until then it is all your top and its two abilities. Each ability costs you some spin, then has to cool down.</span><kbd>W A S D</kbd><span><b>Move</b> anywhere while time is stopped. Where you hit from sets the arrow on their top, and every hit you land shrinks the one on yours.</span><kbd>Space</kbd><span><b>Dash.</b> Free, and it goes straight through them, so use it to get behind. You need a breath before the next one, and the last steps can be caught. Attack out of a dash to hit harder. Dash through a blow at the last moment and they are left open. While being hit, it spends half your special to burst free.</span><kbd>J</kbd><span><b>Light.</b> Fast. Land it and press again to go on with the string. Miss and you stand there open. Beats a heavy that is still winding up. Two blows at the same moment bounce off each other.</span><kbd>K</kbd><span><b>Heavy.</b> Stores the most force and cracks guards. Hold it to wind up for even more. Miss, or hit a guard, and they have all the time they need to answer.</span><kbd>L</kbd><span><b>Shield.</b> Hold it and nothing gets through, but the bubble shrinks while it is up and with every hit, and grows back when you let go. If it pops you reel for over a second. Whoever hits it with a heavy or the end of a string is open. Put it up just before a hit to parry and stun. You cannot walk with it up, but you can dash or grab out of it.</span><kbd>O</kbd><span><b>Grab.</b> Goes straight through a shield. Lean where you want them thrown, and attack to let go early. Short reach, so a dash gets away. Caught? Grab back at once to break it. Shield and light together does it too.</span><kbd>◍</kbd><span><b>Colours.</b> White: nothing can touch them. Green: hit them now and you are parried. Blue: small hits will not stop them. Red: caught in the middle of a move. A timer over a head says how long they are stopped, and if a press of yours does nothing, it says why.</span><kbd>U I</kbd><span><b>Skill</b> and <b>special</b>, when they are ready. I does your skill until your special is full.</span><kbd>▨</kbd><span><b>The Xtreme gate.</b> Over pockets are always open. A top that falls in is not out until it stops spinning in there, so it can still bounce back out: a taller ratchet helps. The Xtreme zone has a striped gate that rises and sinks on a timer, and up, it throws tops back in. The timer stops when time does, so freeze while it is down.</span><kbd>◉◉◉</kbd><span><b>Lock pins.</b> Three hold a top together. Hard hits knock them out, and a perfect guard clicks one back. On the last pin, a heavy that lands gives you the Burst Strike: time it and they come apart.</span><kbd>!</kbd><span><b>Last-second save.</b> Knocked out with half your spin left? A ring closes on your screen. Hit it in the gold and your ability pulls you back in.</span><kbd>●</kbd><span><b>Orbs</b> drift across the ring, come off the edge once and fade. They never follow you. Walk between them, dash through them, or guard. A near miss charges your special.</span><kbd>5</kbd><span><b>Fighting styles.</b> Brawler, Guardian, Ranged, Assassin, Grappler. Yours is on the pick screen.</span><kbd>▮▮▮</kbd><span><b>Spin.</b> Your health and your ammo, in three slots. Swings you land are free. A miss costs a little. Dashes are free. Lose a slot and you are stunned for over a second. A rival can knock one slot out of you in a freeze and no more, but on your last slot that finishes you.</span><kbd>▼</kbd><span><b>Types.</b> Attack beats stamina, stamina beats defence, defence beats attack: the better type hits 15% harder. The bit on the bottom of your top decides its type.</span><kbd>J K</kbd><span><b>Your two abilities</b> act on the top itself while time is running. Each needs a few seconds to come back, and that clock stops in a freeze too.</span></div><p class="sub" style="margin-top:10px"><b>Your third bar is your signature.</b> Every avatar has its own, and it is what makes yours different to play.</p>`
    .replace(/<kbd>(.*?)<\/kbd>/g, (m, k) =>
      document.body.classList.contains('touch')
        ? `<kbd>${{ 'J K': 'Icons', 'W A S D': 'Stick', J: 'Light', K: 'Heavy', L: 'Shield', Space: 'Dash', 'U I': 'Skill, Special' }[k] || k}</kbd>`
        : m,
    )
    .replace(document.body.classList.contains('touch') ? ' Arrow keys work too.' : '\0', '');

acts.how = () => {
  const d = document.createElement('div');
  d.className = 'dialog';
  d.innerHTML = `<h2>How to play</h2><p class="lead">Choose one of your three tops, how you let go, and where round the ring, then launch. From there the tops fight on their own: real metal, real physics. When they clash, <b>time stops</b>. The tops freeze, and the fighters burst out of them and brawl.</p><p class="lead">Every blow you land is stored in the rival’s frozen top, and pushes its arrow <b>the way you hit</b>. So get round behind them and knock them toward an exit. When time starts again it all lets go at once.</p><p class="lead"><b>Every swing is a promise.</b> There is no way out of one early. Pick your moment, make them miss or block, then hit them while they are open for 30% more.</p><p class="lead"><b>Your top decides how you fight.</b> Attack hits hard, but every swing costs more spin. Stamina swings cheaply and can dash again sooner. Defence takes less from hits, and its guard lasts. <b>Attack beats Stamina, Stamina beats Defence, Defence beats Attack.</b> A bad matchup can still be won in the brawl. Balance gets a short boost each time you switch: block, then swing; hit, then dash; dash, then shield. You glow in its color while it lasts.</p><p class="lead">A match is first to 3 points, 5 against a boss. Outlast them for 1. Burst them for 2. Knock them into an Over pocket for 2, or into the Xtreme zone for 3.</p>${HOW}<p class="lead">Knock them into a wall and it hurts twice. Break their last slot and they are thrown, stunned, and their lock slips a notch: three and they burst. A hard enough hit on the ratchet, the block under the blade, loosens it too. Ratchets that hold better take a harder hit.</p><p class="lead">Win battles to earn blades, bits and moving gimmicks. Three acts, three bosses, three lives. Dents stay on your top until you fix them.</p><p class="lead"><b>Playing a friend?</b> Two players shares one screen. Play a friend online gives you a friend code: swap codes, pick three each and a map, and you both see yourselves on the left. The matches each of you has won are kept with the code. An online fight cannot be paused.</p><div class="row"><button class="go" data-a="shut">Got it</button>${game.mode === 'menu' && !game.run ? '<button data-a="learn">Practice the basics</button>' : ''}</div>`;
  ui.append(d);
};

acts.shut = () => $('.dialog')?.remove();
