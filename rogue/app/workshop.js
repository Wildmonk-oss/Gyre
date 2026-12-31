// The workshop: parts, fighting, scrap and rings.
import { statsOf } from '../../random.js';
import { BITS } from '../brawl.js';
import { PARTS } from '../blueprint.js';
import { styleOf } from '../styles.js';
import { pairOf } from '../gui.js';
import { assemble } from '../run.js';
import { AVATARS, BLADES, BUILT, CORES, LINES, isCustom, GIMMICKS, STARTERS } from '../data.js';
import { graph } from '../graph.js';
import { TALK, asks, verdict } from '../voices.js';
import { card as cardOf, icon, info, says } from '../icons.js';
import { makeText, moveText } from '../plain.js';
import { coreOf, makeOf, OWN_RATCHET } from '../xparts.js';
import { MOVE_LIST, SLOTS, moveName } from '../moves.js';
import { KITS } from '../kits.js';
import { INSTINCT } from '../instinct.js';
import { ABILITIES, synergy } from '../abilities.js';
import { $, acts, endReel, esc, game, save, sfx, show, ui } from './core.js';
import { bars, place } from './panel.js';
import { draft, resume } from './opening.js';
import { SLOT, board, nameOf, paper } from './drawing.js';
import { map } from './climb.js';
import { ST } from './people.js';

// put another of your three in hand, and draw the same screen again with it
acts.lead = (i) => {
  if (!game.run || game.lg || game.mode === 'load' || game.mode === 'battle') return;
  if (!game.run.lead(+i)) {
    if ($('.sheet') && !game.run.d.draft) acts.slotk(game.bslot === 'avatar' ? 'blade' : 'avatar');
    return;
  }
  game.look = -1;
  game.slot = 0;
  sfx.tone(420, 900, 0.08, 0.16, 'square');
  save();
  game.run.d.draft ? draft() : $('.sheet') ? bench() : game.run.d.pend ? resume() : map();
};

// ---------- workshop ----------
// the same three colours as the reward cards, always with the word
// Tapping a card only looks at it: the fighter tries it on and a button to confirm appears. The card carries what confirming does
export const card = (q, attr, foot) => {
  const a = /data-a="([^"]+)"/.exec(attr)?.[1];
  return cardOf(
    q,
    a
      ? attr.replace(a, 'peek:' + a).replace(/disabled/, foot?.includes('Yours') ? 'disabled' : 'data-poor') + ' aria-pressed="false"'
      : attr,
    foot,
    game.run?.d.build,
  );
};

acts.peek = (n, i) => {
  const q = (
      n === 'buy' ? game.run.d.stock : n === 'lesson' ? game.run.d.dojo?.L : n === 'keepone' ? game.run.d.built : game.run.d.offer
    )?.[+i],
    P = $('.panel'),
    at = `peek:${n}:${i}`;
  if (!q || !P) return;
  P.querySelectorAll('.item').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === at));
  const t = game.run.tryOn(q),
    v = info(q),
    price = n === 'buy' || (n === 'lesson' && !(game.run.d.dojo.free > 0)) ? q.cost : 0,
    short = price - game.run.d.scrap;
  if (!$('.npc.big')) show([{ spec: t.spec, avatar: t.build.avatar }], { solo: 1 });
  P.querySelector('.peekg')?.remove();
  if (['blade', 'core', 'tip', 'assist'].includes(q.k)) {
    const g = document.createElement('div');
    g.className = 'peekg cmp';
    g.innerHTML = `<h4>${esc(game.run.d.build.name)} with ${v.name}</h4>${graph(game.run.d.build, t.build)}`;
    P.querySelector('.end')?.before(g) ?? P.append(g);
  }
  P.querySelector('.voice.on')?.remove();
  {
    const say =
      q.k === 'avatar'
        ? TALK[q.id] && voice(q.id, `${TALK[q.id].play} ${TALK[q.id].who}`, 'on')
        : thinks(q, game.run.d.build, t.build).replace('voice ', 'voice on ');
    const top = n === 'claim' && P.querySelector('.voice');
    if (say && top) top.outerHTML = say.replace(' on ', ' ');
    else if (say) {
      const e = P.querySelector('.peekg') || P.querySelector('.end');
      e ? e.insertAdjacentHTML('beforebegin', say) : P.insertAdjacentHTML('beforeend', say);
    }
  }
  let E = P.querySelector('.end');
  if (!E) {
    E = document.createElement('div');
    E.className = 'row end';
    P.append(E);
  }
  E.querySelector('.sure')?.remove();
  const g = document.createElement('button');
  g.className = 'go sure';
  g.dataset.a = `${n}:${i}`;
  g.disabled = price > 0 && short > 0;
  g.textContent = g.disabled
    ? `${short} scrap short`
    : n === 'buy'
      ? `Buy ${v.name}, ${q.cost}`
      : n === 'lesson'
        ? `Learn ${v.name}${price ? `, ${price}` : ''}`
        : n === 'keepone'
          ? `Keep ${v.name}`
          : `Take ${v.name}`;
  E.prepend(g);
  place();
  sfx.tone(520, 760, 0.06, 0.14, 'square');
};

const rr = (k, id) => `data-r="${info({ k, id }).rarity}"`;
export function bench() {
  game.mode = 'menu';
  endReel();
  if (!['fight', 'scrap', 'rings'].includes(game.part)) game.part = 'build';
  const d = game.run.d,
    b = d.build;
  game.look = Math.min(game.look, d.bag.length - 1);
  const c = game.look >= 0 ? game.run.can(game.look, game.slot) : null,
    wear = game.run.wearPct(),
    q = c && d.bag[game.look],
    i = q && info(q),
    t = c?.build || b;
  board.set(t);
  const spare = {};
  for (const p of d.bag) spare[p.k] = (spare[p.k] || 0) + 1;
  if (d.avatars.length > 1) spare.avatar = d.avatars.length - 1;
  const own =
      game.bslot === 'gimmick'
        ? b.gm.map((id) => ({ k: 'gimmick', id }))
        : b[game.bslot]
          ? [{ k: game.bslot, id: game.bslot === 'core' ? coreOf(b) : b[game.bslot] }]
          : [],
    row = (p, attr) => {
      const v = info(p, attr ? b : null);
      return `<${attr ? 'button' : 'div'} class="part" data-r="${v.rarity}" ${attr || ''}>${icon(p.k, p.id)}<span><b>${v.name}</b>${says(v)}</span></${attr ? 'button' : 'div'}>`;
    },
    bagged = d.bag.map((p, k) => [p, k]).filter(([p]) => p.k === game.bslot),
    // a one-piece blade brings its ratchet; the one that was on before waits under it
    lockedIn = game.bslot === 'core' && OWN_RATCHET[b.blade],
    // the assist blade can always be left off
    bareRow = lockedIn
      ? `<div class="part locked">${icon('core', lockedIn)}<span><b>Built into ${BLADES[b.blade].name}</b>${says(info({ k: 'core', id: lockedIn }))}</span></div><p class="sub">This ratchet and ${BLADES[b.blade].name} are one piece, so nothing else fits here. Your ${CORES[b.core].name} is back when you change the blade.</p>`
      : game.bslot === 'assist' && isCustom(b.blade)
        ? `<button class="part" data-a="bare" aria-pressed="${!b.assist}"><i class="none"></i><span><b>None</b>${b.assist ? 'Take the assist blade off and keep it in your bag. Lighter, with nothing extra under your blade.' : 'No assist blade: lighter, with nothing extra under your blade.'}</span></button>`
        : '';
  const side =
    game.part === 'fight'
      ? fights()
      : game.part === 'scrap'
        ? ST.scrapper()
        : game.part === 'rings'
          ? ST.rings()
          : game.bslot === 'avatar'
            ? rider()
            : `<h3>${SLOT[game.bslot]}</h3>${c ? thinks(q, b, c.build) : ''}${game.bslot === 'gimmick' && BUILT[b.blade] ? `<h4>Built into ${BLADES[b.blade].name}</h4>${row({ k: 'gimmick', id: BUILT[b.blade].id })}${BUILT[b.blade].side ? `<p class="sub">This blade is cut for ${BUILT[b.blade].side === 'smash' ? 'Smash' : 'Upper'}, so there is nothing to pick.</p>` : ''}${own.length ? '<h4>Fitted</h4>' : ''}` : ''}${lockedIn ? '' : own.map((p) => row(p)).join('')}${bareRow}${bagged.length ? `<h4>In your bag</h4>${bagged.map(([p, k]) => row(p, `data-a="look:${k}" aria-pressed="${k === game.look}"`)).join('')}` : `<p class="sub">${game.bslot === 'assist' && !isCustom(b.blade) ? `${BLADES[b.blade].name} is a ${LINES[BLADES[b.blade].line].name} blade, and only Custom ones take an assist blade.` : `${own.length ? 'No spares' : 'Nothing fitted'} yet.`} Win, buy or find ${game.bslot === 'gimmick' ? 'gimmicks' : game.bslot === 'assist' ? 'assist blades' : 'more'} on the way.</p>`}${game.bslot === 'blade' && wear > 1 ? `<p class="sub">Worn ${wear.toFixed(0)}%. A new blade starts clean.</p>` : ''}${c ? `<div class="cmp">${graph(b, c.build)}${bars(game.run.spec, b, c)}</div><div class="end">${q.k === 'gimmick' && b.gm.length >= b.slots && b.slots > 1 ? b.gm.map((m, k) => `<button data-a="slot:${k}" aria-pressed="${k === game.slot}">Replace ${GIMMICKS[m].name}</button>`).join('') : ''}<button class="go" data-a="fit" ${c.ok ? '' : 'disabled'}>${c.ok ? `Fit ${i.name}` : c.twice ? 'Already built into your blade' : c.locked ? (OWN_RATCHET[b.blade] ? 'Your blade has its own ratchet' : `Does not reach ${BLADES[b.blade].name}`) : c.wrong ? 'Only fits a Custom blade' : 'Will not balance'}</button></div>` : `<h4>Your whole top</h4><p class="sub"><strong>For your fighter:</strong> ${makeText(makeOf(game.run.spec.total))}</p>${graph(b)}${bars(game.run.spec, b)}${extras(b)}`}`;
  const y = $('.notes')?.dataset.p === game.part + game.bslot ? $('.notes').scrollTop : 0;
  ui.innerHTML = paper(
    t,
    esc(b.name),
    `<nav>${[
      ['build', 'Parts'],
      ['fight', 'Moves'],
      ['scrap', 'Scrap'],
      ['rings', `Rings${d.rings.length ? ` ${d.hand.length}` : ''}`],
    ]
      .map(([k, n]) => `<button data-a="part:${k}" aria-pressed="${k === game.part}">${n}</button>`)
      .join('')}</nav><button class="done" data-a="benchx">Done</button>`,
    side,
    spare,
  );
  const N = $('.notes');
  N.dataset.p = game.part + game.bslot;
  N.scrollTop = y;
}

// techniques and charms: always working, nothing to choose
const extras = (b) => {
  const L = [...b.techs.map((id) => ['tech', id]), ...b.charms.map((id) => ['charm', id])];
  return L.length
    ? `<h4>Always working</h4><div class="two">${L.map(([k, id]) => fact(icon(k, id), info({ k, id }).name, says(info({ k, id })))).join('')}</div>`
    : '';
};

const fact = (pic, name, text, attr = '') =>
  `<${attr ? 'button' : 'div'} class="part" ${attr}>${pic}<span><b>${name}</b>${text}</span></${attr ? 'button' : 'div'}>`;

// everything you do with your hands, on one page: two abilities for the spin, four moves for the brawl, and what works without you
function fights() {
  const d = game.run.d,
    b = d.build,
    A = AVATARS[b.avatar],
    K = KITS[b.avatar],
    ty = BITS[b.tip].type,
    touch = document.body.classList.contains('touch');
  const items = d.items
    .map((id) => {
      const n = b.items.indexOf(id),
        syn = synergy(id, b.tip);
      return fact(
        icon('item', id),
        ABILITIES[id].name,
        `${ABILITIES[id].note}${syn ? ` <strong>With your bit:</strong> ${syn}.` : ''}`,
        `data-r="${ABILITIES[id].rarity}" data-a="equip:${id}" aria-pressed="${n >= 0}"`,
      );
    })
    .join('');
  const moves = SLOTS.map(([sl, label]) => {
    const on = b.moves[sl],
      have = [...(sl === 'light' ? ['jab'] : sl === 'heavy' ? ['smash'] : []), ...d.moves.filter((m) => MOVE_LIST[m].slot === sl)];
    return `<div><h4>${touch ? label.replace(/ \(.*/, '') : label}</h4>${sl === 'special' ? fact(icon('move', 'sp_' + b.avatar), A.special, A.sp, `data-a="move:special:" aria-pressed="${!on}"`) : ''}${have.map((m) => fact(icon('move', m), moveName(m, b.avatar), moveText(m, b.avatar), `data-r="${MOVE_LIST[m].rarity || 1}" data-a="move:${sl}:${m}" aria-pressed="${on === m}"`)).join('') || (sl === 'skill' ? '<p class="sub">None yet.</p>' : '')}</div>`;
  }).join('');
  return `<h3>While the tops spin</h3><p class="sub">Carry two. ${touch ? 'Tap them' : 'Fire them with 1 and 2'} in the fight.</p><div class="two">${items}</div><h3>When time stops</h3><div class="two mv">${moves}</div><h3>Works by itself</h3><div class="two">${fact(icon('tip', b.tip), INSTINCT[ty].name, INSTINCT[ty].note)}${fact(icon('avatar', b.avatar), K.sig.name, K.sig.note)}</div>`;
}

// a spirit saying something: its face and a few of its own words
export const voice = (id, text, k = '') =>
  text
    ? `<div class="voice ${k}" style="--c:${pairOf(STARTERS.find((q) => q.avatar === id)?.colors || game.run.d.build.colors)[0]}">${icon('avatar', id)}<q>${text}</q></div>`
    : '';

const thinks = (q, was, will) => {
  const v = verdict(was.avatar, q, statsOf(assemble(was)), statsOf(assemble(will)));
  return v ? voice(was.avatar, v.say, v.s > 0 ? 'yes' : v.s < 0 ? 'no' : '') : '';
};

// whoever rides this top, and who could ride it instead
function rider() {
  const d = game.run.d,
    id = d.build.avatar,
    Z = styleOf(id),
    more = d.avatars.filter((a) => a !== id);
  return `<h3>${AVATARS[id].name}, ${Z.name.toLowerCase()}</h3><p>${Z.plan} ${Z.how}</p>${
    TALK[id]
      ? `${voice(id, TALK[id].play)}<h4>What to build under them</h4><p>${TALK[id].want} Asks for ${asks(id)
          .join(', ')
          .replace(/, ([^,]*)$/, ' or $1')}.</p>`
      : ''
  }${more.length ? `<h4>Put someone else on this top</h4><div class="faces">${more.map((a) => `<button data-a="wear:${a}">${icon('avatar', a)}<small>${AVATARS[a].name}</small></button>`).join('')}</div>` : ''}`;
}

acts.wear = (id) => {
  if (game.run.d.build.avatar === id || !game.run.wear(id)) return;
  sfx.play('get');
  sfx.tone(180, 900, 0.25, 0.25, 'square');
  save();
  $('.sheet') ? bench() : resume();
};

acts.part = (k) => {
  game.part = k;
  game.look = -1;
  bench();
};

acts.bench = () => {
  game.look = -1;
  game.slot = 0;
  game.part = 'build';
  game.bslot = game.run.d.bag[0]?.k && PARTS.includes(game.run.d.bag[0].k) ? game.run.d.bag[0].k : 'blade';
  game.back = resume;
  bench();
};

acts.benchx = () => {
  game.look = -1;
  (game.back || resume)();
};
acts.look = (k) => {
  game.look = game.look === +k ? -1 : +k;
  bench();
};
acts.slot = (k) => {
  game.slot = +k;
  bench();
};

acts.equip = (id) => {
  const L = game.run.d.build.items,
    k = L.indexOf(id);
  if (k >= 0) L.splice(k, 1);
  else {
    if (L.length >= 2) L.shift();
    L.push(id);
  }
  save();
  bench();
};

acts.move = (sl, m) => {
  game.run.d.build.moves[sl] = m || null;
  save();
  bench();
};

acts.bare = () => {
  if (!game.run.bare()) return;
  sfx.tone(420, 260, 0.08, 0.16, 'square');
  game.look = -1;
  save();
  bench();
};

acts.fit = () => {
  if (game.run.fit(game.look, game.slot)) {
    sfx.play('get');
    game.look = -1;
    save();
    bench();
  }
};
