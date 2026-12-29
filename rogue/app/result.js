// After a round and after a match: the score, the reward, the next act, the end.
import { graduate } from './lesson.js';
import { pairOf } from '../gui.js';
import { ACT_STORY, ENDING } from '../lore.js';
import { stageOf } from '../run.js';
import { ACTS } from '../data.js';
import { npc } from '../people.js';
import { TALK } from '../voices.js';
import { icon, info } from '../icons.js';
import { clearTag, fan } from '../tag.js';
import { RINGS as BANDS } from '../rings.js';
import { CURSES } from '../trade.js';
import { $, acts, beside, esc, game, hud, save, sfx, sound, stage, store, ui, wide } from './core.js';
import { bar, bars } from './panel.js';
import { bench, card, voice } from './workshop.js';
import { heard, story } from './story.js';
import { pend } from './opening.js';
import { map } from './climb.js';
import { ST, spot } from './people.js';
import { prep } from './prep.js';
import { phys } from './battle.js';
import { clearGoo, dome, energy } from './events.js';
import { versusEnd } from './versus.js';

// between rounds the launch panel comes back: change your stance or launcher, not your parts
function roundOver() {
  const m = game.bt.live,
    pl = game.bt.pl,
    o = pl.over,
    max = Math.max(...m.s);
  m.spirit = game.bt.f.p.map((q) => Math.round(q.meter * 0.4));
  m.n = (m.n || 0) + game.bt.n;
  m.best = Math.max(m.best || 0, game.bt.best);
  m.time = (m.time || 0) + o.t;
  m.shattered ||= game.bt.shattered;
  if (max >= m.to) return false;
  m.used[0].push(game.run.d.me);
  m.used[1].push(game.foe.on || 0);
  m.last = o.winner;
  m.r++;
  for (const q of game.foe.team)
    if (o.winner === 0 && !game.foe.versus && q.build?.gm?.includes('stage') && Math.random() < 0.5)
      q.build.stage = stageOf(q.build) === 'low' ? 'high' : 'low';
  const w = pl.state?.[0];
  if (w && !game.foe.versus) game.run.d.worn = w;
  phys({ fn: 'stop' });
  if (game.foe.net) game.net.mine = null;
  sound.feed(pl, 0, false);
  game.bt.fin = true;
  game.bt = null;
  stage.over = null;
  energy.end();
  game.arenaKey = '';
  clearTag();
  save();
  hud.innerHTML = '';
  prep();
  return true;
}

export function finish() {
  clearGoo();
  if (game.bt.fin) return;
  const M = game.bt.live;
  if (M && roundOver()) return;
  if (M && game.foe.lesson) return graduate(M);
  if (M && game.foe.versus) return versusEnd(M);
  if (M) {
    delete game.foe.match;
    stage.over = null;
  }
  game.bt.fin = true;
  clearTag();
  const pl = game.bt.pl,
    win = M ? M.s[0] >= M.to : pl.over.winner === 0,
    worn = pl.state?.[0] || null;
  game.worker.postMessage({ fn: 'stop' });
  sound.feed(pl, 0, false);
  const res = game.run.settle(game.foe, win, worn, {
    theirs: M?.s[1],
    bursts: M?.bursts,
    clashes: M ? M.n : game.bt.n,
    best: M ? M.best : game.bt.best,
    time: M ? M.time : pl.over.t,
    shattered: game.bt.shattered,
  });
  sfx.play(win ? 'win' : 'lose');
  const how =
    {
      'Spin out': 'outspun',
      Burst: 'burst',
      Shattered: 'shattered',
      'Ring out': 'knocked out of the ring',
      'Fly out': 'sent flying',
      Time: 'beaten on spin',
    }[pl.over.how] || 'beaten';
  if (M) game.run.d.score = `${M.s[0]} to ${M.s[1]}`;
  game.mode = 'menu';
  hud.innerHTML = '';
  game.arenaKey = '';
  energy.end();
  dome.on = false;
  beside();
  if (game.foe.spar) {
    pend('dojo');
    ST.dojo(win ? 'beaten' : 'won');
    return;
  }
  game.run.d.last = {
    scrap: res.scrap,
    how,
    notes: res.notes,
    bet: res.bet,
    lifted: res.lifted,
    boss: game.foe.type === 'boss',
    tough: ['elite', 'mini', 'legend', 'boss'].includes(game.foe.type) || !!game.foe.bet,
  };
  if (win) {
    const [a, b] = pairOf(game.run.d.build.colors);
    fan('max', {
      word: game.foe.type === 'boss' ? 'Boss down' : 'You win',
      sub: game.run.d.score || '',
      side: 0,
      a,
      b,
      face: game.run.d.build.avatar,
      ms: 1700,
      y: wide() ? 0.78 : 0.26,
    });
    game.run.d.offer = game.run.offers(game.foe);
    {
      const q = game.run.loot(game.foe);
      if (q) game.run.d.last.ring = q.id;
    }
    pend('reward');
    reward();
    return;
  }
  if (res.dead) {
    over(false);
    return;
  }
  if (game.foe.type === 'boss') {
    pend('prep');
  } else pend(null);
  const p = $('#ui');
  p.innerHTML =
    bar() +
    `<div class="panel short"><h2>You were ${how}</h2><p class="lead">${game.run.d.score ? `You lose the match ${game.run.d.score}. ` : ''}${res.spared ? 'The Widow’s ring goes cold, and it costs you no life. It will not do that again in this act.' : game.run.d.lives === 1 ? 'One life left. The collectors have your name.' : `${game.run.d.lives} lives left. A man in a grey coat writes something down.`} ${game.foe.type === 'boss' ? `${esc(game.foe.rival)} is waiting for another go.` : 'No reward, but the way ahead is open.'}</p>${paid(game.run.d.last)}${voice(game.run.d.build.avatar, TALK[game.run.d.build.avatar]?.[game.run.d.lives === 1 ? 'last' : 'lose'])}${game.run.wearPct() > 12 ? '<p class="sub">Your top is getting battered. Brandt’s bench can fix that.</p>' : ''}<div class="row end">${game.foe.type === 'boss' ? '<button class="go" data-a="again">Go again</button>' : '<button class="go" data-a="map">Back to the map</button>'}<button data-a="bench">Workshop</button></div></div>`;
}

acts.again = () => prep();

// what your rings, a bet and a curse had to do with it
const paid = (L) => {
  const N = [
    ...(L.bet ? [L.bet.ok ? `<b>Juno pays up:</b> ${L.bet.pay} scrap.` : '<b>Juno keeps your 20.</b>'] : []),
    ...(L.notes || []).map(([id, n]) => `<b>${BANDS[id].name}:</b> ${n} scrap.`),
    ...(L.lifted ? [`<b>${CURSES[L.lifted].name}</b> has lifted.`] : []),
  ];
  return N.length ? `<p class="sub">${N.join(' ')}</p>` : '';
};

export function reward() {
  game.mode = 'menu';
  beside();
  const d = game.run.d,
    L = d.last,
    two = L.tough && game.run.ring('signet'),
    rg = L.ring && BANDS[L.ring];
  ui.innerHTML =
    bar() +
    `<div class="panel"><h2>${L.boss ? 'Boss down' : 'You win'}</h2>${L.took ? '<p class="lead">The signet opens doors. Take one more.</p>' : `<p class="lead">${esc((game.foe || d.foe).rival)} was ${L.how}${d.score ? `. You take the match ${d.score}` : ''}. Its spinnergy goes to your top, not to the Patron. You pick up ${L.scrap} scrap and ${two ? 'two' : 'one'} of these.</p>`}${paid(L)}${rg ? `<div class="made2">${icon('ring', L.ring)}<p><b>${rg.name}, from their hand.</b>${rg.note}${d.hand.includes(L.ring) ? '' : ' Your hand is full, so it waits in your pocket. Swap rings in the workshop.'}</p></div>` : ''}${L.took ? '' : voice(d.build.avatar, TALK[d.build.avatar]?.win)}<div class="cards">${d.offer.map((q, i) => card(q, `data-a="claim:${i}"`)).join('')}</div><div class="row end">${game.run.ring('again') && !d.again ? '<button data-a="again2">See others</button>' : ''}<button class="quiet" data-a="claim:x">${L.took ? 'That will do' : 'Take 12 scrap instead'}</button></div></div>`;
}

acts.again2 = () => {
  if (!game.run.ring('again') || game.run.d.again || game.run.d.pend?.k !== 'reward') return;
  game.run.again(game.foe || game.run.d.foe);
  sfx.tone(300, 900, 0.2, 0.3, 'triangle');
  save();
  reward();
};

acts.claim = (i) => {
  let to = null;
  const got = game.run.d.offer[+i]?.k;
  if (game.run.d.pend?.k !== 'reward') return;
  const L = game.run.d.last;
  if (i === 'x') {
    if (!L.took) game.run.d.scrap += 12;
  } else {
    const q = game.run.d.offer[+i];
    if (!q) return;
    to = game.run.take(q);
    sfx.play('get');
    if (L.tough && game.run.ring('signet') && !L.took && game.run.d.offer.length > 1) {
      L.took = 1;
      game.run.d.offer.splice(+i, 1);
      save();
      reward();
      return;
    }
  }
  if (game.run.d.last.boss) {
    pend('act');
    return actEnd();
  }
  pend(null);
  if (to === 'move') {
    game.look = -1;
    game.part = 'fight';
    game.back = map;
    bench();
  } else if (to === 'avatar') {
    game.look = -1;
    game.part = 'build';
    game.bslot = 'avatar';
    game.back = map;
    bench();
  } else if (to === 'bag') {
    game.look = game.run.d.bag.length - 1;
    game.slot = 0;
    game.back = map;
    bench();
  } else map();
};

export function actEnd() {
  if (game.run.d.act >= 2) return over(true);
  game.mode = 'menu';
  beside();
  const n = ACTS[game.run.d.act + 1];
  ui.innerHTML =
    bar() +
    `<div class="panel short"><h2>On to ${n.name}</h2><p class="lead">You are through to the next round. Your top has room for one more gimmick now, and you find a spare life on the way out.</p><p class="sub">${['', 'Toothed rails that sling geared tips, and rivals who have found some moving parts of their own.', 'Craters, turning floors, prize metals. Nobody here is new to this.'][game.run.d.act + 1]}</p><div class="row end"><button class="go" data-a="next">Go</button></div></div>`;
}

acts.next = () => {
  game.run.nextAct();
  game.arenaKey = '';
  game.shown = '';
  save();
  const k = game.run.d.act;
  heard('act' + k) ? map() : story(ACT_STORY[k], map);
};

let ended = 0;

function over(win) {
  if (win && !ended) {
    ended = 1;
    return story(ENDING(esc(game.run.boss.rival)), () => over(true));
  }
  ended = 0;
  game.mode = 'menu';
  beside();
  const d = game.run.d;
  store.set('run', null);
  const b = store.get('best') || { wins: 0, runs: 0 };
  b.runs++;
  if (win) b.wins++;
  store.set('best', b);
  sfx.play(win ? 'win' : 'lose');
  ui.innerHTML = `${win ? '' : spot('patron') + npc('patron', d.wins + d.act)}<div class="panel${win ? '' : ' met'}"><h2>${win ? 'The Crown is yours' : 'Out of tops'}</h2><p class="lead">${win ? `${esc(game.run.boss.rival)}${/s$/.test(game.run.boss.rival) ? '’' : '’s'} top rattles to a stop. Yours is still going, louder than ever.` : `You made it to ${ACTS[Math.min(2, d.act)].name}, act ${Math.min(3, d.act + 1)}.`}</p><div class="nums"><div><b>${d.wins}</b>battles won</div><div><b>${d.clashes}</b>blows landed</div><div><b>${d.best.toFixed(0)}</b>newtons, hardest hit</div></div>${bars(game.run.spec, d.build)}<div class="tags">${[['blade', d.build.blade], ['metal', d.build.metal], ['core', d.build.core], ['tip', d.build.tip], ...d.build.gm.map((g) => ['gimmick', g]), ...d.build.techs.map((g) => ['tech', g]), ...d.build.charms.map((g) => ['charm', g])].map(([k, id]) => `<span><b>${info({ k, id }).name}</b></span>`).join('')}</div><div class="row end"><button class="go" data-a="fresh">New run</button><button data-a="title">Title</button></div></div>`;
}
