// The people on the map and what each of them does for you. One person, one trade: Odile sells parts, Kaito teaches, Doctor Sable takes something and may give something back,
// Brandt turns scrap into parts, Juno takes bets and carries people, Hale runs the train, Mira works metal, Pip pays you back. The rules are in trade.js; this is what you see and press.
// G: what the game lends this file (app/people.js)
import { EVENTS } from './data.js';
import { COATS } from './coats.js';
import { MOVE_LIST, moveName } from './moves.js';
import { RINGS, FINGERS } from './rings.js';
import * as T from './trade.js';
import { MET } from './people.js';
import { handUrl } from './pics.js';
export function stalls(G) {
  const {
      acts,
      ui,
      $,
      esc,
      sfx,
      icon,
      info,
      says,
      card,
      npc,
      spot,
      said,
      bar,
      save,
      pend,
      done,
      map,
      beside,
      told,
      challenge,
      bench,
      ROWS,
    } = G,
    cost = (n) => `<span class="cost">${n} scrap</span>`,
    has = (n) => G.run.d.scrap >= n;
  const big = () => innerWidth > innerHeight,
    open = (cls = '') => {
      G.menu();
      beside();
      return cls;
    },
    keep = (sel, f, top) => {
      if (top) {
        f();
        return;
      }
      const y = $(sel)?.scrollTop || 0;
      f();
      const e = $(sel);
      if (e) e.scrollTop = y;
    };
  const row = (a, name, note, foot = '', off = false, pic = '', more = '') =>
    `<button class="deal${pic ? ' pic' : ''}" data-a="${a}" ${off ? 'disabled' : ''} ${more}>${pic}<span><b>${name}</b>${note || ''}</span>${foot}</button>`;
  // ---------- Odile's parts shop ----------
  function shop(r = null) {
    open();
    const { run } = G,
      d = run.d,
      L = d.stock || [],
      turn = T.restockCost(run),
      life = T.lifeCost(run);
    keep('.panel.shop', () => {
      ui.innerHTML =
        spot('shop') +
        bar('<button data-a="bench">Workshop</button>') +
        `${big() ? npc('odile', said(), true, r) : ''}<div class="panel shop met"><h2>Parts shop</h2>${big() ? '' : npc('odile', said(), false, r)}<p class="sub">Parts for tops, and nothing else. One of them is always going cheap.</p><div class="cards">${L.map((q, i) => card(q, `data-a="buy:${i}" ${q.sold || d.scrap < q.cost ? 'disabled' : ''}`, `<span class="cost">${q.sold ? 'Yours' : `${q.sale ? `<s>${q.was}</s> ` : ''}${q.cost} scrap${q.sale ? ' today' : ''}`}</span>`)).join('')}</div><div class="row end"><button data-a="restock" ${has(turn) ? '' : 'disabled'}>New shelf, ${turn}</button><button data-a="life" ${has(life) && d.lives < 5 ? '' : 'disabled'}>Spare life, ${life}</button><button class="go" data-a="leave">Leave</button></div></div>`;
    });
  }
  acts.buy = (i) => {
    const { run } = G,
      q = run.d.stock[+i];
    if (!q || q.sold || run.d.scrap < q.cost) return;
    run.d.scrap -= q.cost;
    q.sold = true;
    run.take(q);
    sfx.play('get');
    save();
    shop('bought');
  };
  acts.restock = () => {
    if (!T.restock(G.run)) return;
    sfx.play('get');
    sfx.noise(900, 0.4, 0.3, 0.2, 'bandpass');
    save();
    shop();
    $('.panel.shop').scrollTop = 0;
  };
  acts.life = () => {
    const { run } = G,
      c = T.lifeCost(run);
    if (run.d.scrap < c || run.d.lives >= 5) return;
    run.d.scrap -= c;
    run.d.bought = (run.d.bought || 0) + 1;
    run.d.lives++;
    save();
    shop('spare');
  };
  // ---------- Kaito's dojo ----------
  function dojo(r = null) {
    open();
    const { run } = G,
      d = run.d,
      D = (d.dojo ||= run.dojo()),
      free = D.free > 0;
    const drills = T.known(run)
      .map((id) => {
        const c = T.drillCost(run, id),
          n = d.drill?.[id] || 0,
          av = [d, ...d.team].map((t) => t.build).find((b) => b.moves.light === id || b.moves.heavy === id || b.moves.skill === id)?.avatar;
        return row(
          `drill:${id}`,
          id === 'jab' ? 'Basic string' : id === 'smash' ? 'Basic heavy' : moveName(id, av),
          `<i class="pips" style="--n:${n}"><u></u><u></u><u></u></i>${n ? `${n * 10}% more damage` : ''}`,
          c == null ? '<span class="cost">Mastered</span>' : cost(c),
          D.drill || c == null || !has(c),
          icon('move', id),
        );
      })
      .join('');
    keep('.panel.shop', () => {
      ui.innerHTML =
        spot('master') +
        bar('<button data-a="bench">Workshop</button>') +
        `${big() ? npc('kaito', said(), true, r) : ''}<div class="panel shop met"><h2>Kaito’s floor</h2>${big() ? '' : npc('kaito', said(), false, r)}<p class="sub">${free ? 'You beat him. One lesson is on him.' : D.spar === 'lost' ? 'He helps you up. The next lesson costs what it costs.' : 'Moves, techniques and abilities. Pay for a lesson, or win one off him.'}</p><div class="cards">${D.L.map((q, i) => card(q, `data-a="lesson:${i}" ${q.sold || (!free && !has(q.cost)) ? 'disabled' : ''}`, `<span class="cost">${q.sold ? 'Learned' : free ? '<s>' + q.cost + '</s> Free' : q.cost + ' scrap'}</span>`)).join('')}</div>${
          D.spar
            ? ''
            : row(
                'spar',
                'Spar with him',
                'First to 3 points. No life at stake and nothing to lose. Win, and one lesson is free.',
                '',
                D.L.every((q) => q.sold),
              )
        }<h3>Drill a move</h3><p class="sub">${D.drill ? 'That is enough for one day.' : 'One move your three already know does 10% more damage, for the whole run. Once a visit.'}</p><div class="deals two">${drills}</div><div class="row end"><button class="go" data-a="leave">Leave</button></div></div>`;
    });
  }
  acts.lesson = (i) => {
    const { run } = G,
      D = run.d.dojo,
      q = D?.L[+i];
    if (!q || q.sold) return;
    if (D.free > 0) D.free--;
    else if (has(q.cost)) run.d.scrap -= q.cost;
    else return;
    q.sold = true;
    run.take(q);
    if (q.k === 'move') {
      const s = MOVE_LIST[q.id].slot;
      if (run.d.build.moves[s] == null || ['jab', 'smash'].includes(run.d.build.moves[s])) run.d.build.moves[s] = q.id;
    }
    sfx.play('get');
    save();
    dojo('taught');
  };
  acts.drill = (id) => {
    if (!T.drill(G.run, id)) return;
    sfx.play('get');
    for (let k = 0; k < 3; k++) setTimeout(() => sfx.tone(180, 70, 0.12, 0.4, 'triangle'), k * 110);
    save();
    dojo('drilled');
  };
  acts.spar = () => {
    const D = G.run.d.dojo;
    if (!D || D.spar) return;
    D.spar = 'on';
    challenge('fight', { spar: true, rival: 'Kaito Brask' });
  };
  // ---------- Doctor Sable ----------
  let bowl = [];
  function altar() {
    open();
    const { run } = G,
      d = run.d,
      L = T.gifts(run);
    bowl = bowl.filter((id) => L.some((q) => q.id === id));
    const v = L.filter((q) => bowl.includes(q.id)).reduce((a, q) => a + q.v, 0),
      k = Math.round(T.kindness(v) * 100);
    const nm = (q) => (q.k === 'bag' ? info(d.bag[q.i]).name : q.name),
      pic = (q) =>
        q.k === 'bag' ? icon(d.bag[q.i].k, d.bag[q.i].id) : ['ring', 'tech', 'charm'].includes(q.k) ? icon(q.k, q.i) : icon('boon', q.k);
    keep('.panel.shop', () => {
      ui.innerHTML =
        spot('market') +
        bar('<button data-a="bench">Workshop</button>') +
        `${big() ? npc('sable', said()) : ''}<div class="panel shop met altar"><h2>What will you give her?</h2>${big() ? '' : npc('sable', said(), false)}<p class="sub">Put something in the bowl. The more it is worth, the likelier she is to be kind.</p><div class="fate" style="--k:${v ? k : 0}%"><i></i><span><b>${v ? k + '%' : '–'}</b> she gives you a choice of three</span><span><b>${v ? 100 - k + '%' : '–'}</b> you leave with a curse, for ${T.CURSED} battles</span></div><div class="deals two">${L.map((q) => row(`bowl:${q.id}`, nm(q), q.note, `<i class="drops" style="--n:${q.v}" aria-label="Counts for ${q.v}">${'<u></u>'.repeat(q.v)}</i>`, false, pic(q), `aria-pressed="${bowl.includes(q.id)}"`)).join('') || '<p>You have nothing she wants.</p>'}</div>
      ${d.curse ? '' : row('carry', 'Carry something for her', `Take a curse on purpose, for ${T.CURSED} battles. She pays in advance: choose one of three prize parts.`)}<div class="row end"><button class="go" data-a="give" ${v ? '' : 'disabled'}>Give it to her</button><button data-a="leave">Leave</button></div></div>`;
    });
  }
  acts.bowl = (id) => {
    const i = bowl.indexOf(id);
    if (i >= 0) bowl.splice(i, 1);
    else bowl.push(id);
    sfx.tone(i >= 0 ? 300 : 180, 90, 0.18, 0.3, 'triangle');
    altar();
  };
  acts.give = () => {
    const { run } = G,
      res = T.give(run, bowl);
    bowl = [];
    if (!res) return;
    sfx.tone(60, 40, 1.4, 0.5, 'sine');
    if (res.good) {
      sfx.play('special');
      run.d.offer = res.L;
      pend('gift');
      gift();
      return;
    }
    const C = T.CURSES[res.id];
    sfx.play('no');
    done();
    pend(null);
    told(
      C.name,
      `She looks into the bowl for a long time. “No,” she says. <b>${C.note}</b> It lifts after ${T.CURSED} battles.`,
      'sable',
      'sable',
    );
  };
  acts.carry = () => {
    const { run } = G;
    if (run.d.curse) return;
    bowl = [];
    T.curse(run);
    run.d.offer = run.prizes();
    sfx.play('no');
    pend('gift');
    gift();
  };
  function gift() {
    open();
    const { run } = G,
      C = run.d.curse && T.CURSES[run.d.curse.id];
    ui.innerHTML =
      spot('market') +
      bar() +
      `${big() ? npc('sable', said(), true, 'gift') : ''}<div class="panel met"><h2>Take one</h2>${big() ? '' : npc('sable', said(), false, 'gift')}${C ? `<p class="sub">You carry <b>${C.name}</b>: ${C.note} It lifts after ${run.d.curse.left} battles.</p>` : ''}<div class="cards">${run.d.offer.map((q, i) => card(q, `data-a="take:${i}"`)).join('')}</div></div>`;
  }
  // ---------- Brandt's bench: dents, scrap and building ----------
  let pair = [];
  const chance = (src) => {
      const [c, r, p] = T.odds(G.run, src).map(Math.round);
      return `<span class="odds"><i data-r="1">${100 - r - p}% common</i><i data-r="2">${r}% rare</i><i data-r="3">${p}% prize</i></span>`;
    },
    NAMES = {
      any: 'Anything at all',
      blade: 'A blade',
      tip: 'A bit',
      core: 'A ratchet',
      assist: 'An assist blade',
      gimmick: 'A gimmick',
    };
  const builder = (at) => {
    const { run } = G;
    return `${chance(at)}<div class="deals two">${T.BUILDS.map((k) => {
      const c = T.buildCost(run, k);
      return row(`build:${k}`, NAMES[k], '', cost(c), !has(c));
    }).join('')}</div>`;
  };
  const picker = (L) =>
    `<h3>Two came out right</h3><p class="sub">Keep one. The other goes back in the pile.</p><div class="cards">${L.map((q, i) => card(q, `data-a="keepone:${i}"`)).join('')}</div>`;
  function rest(r = null) {
    open();
    const { run } = G,
      d = run.d,
      W = (d.wb ||= { job: '' });
    pair = pair.filter((i) => d.bag[i]);
    const ok = pair.length === 2 && T.canWeld(run, ...pair),
      clash = pair.length === 2 && !ok;
    keep(
      '.panel.shop',
      () => {
        ui.innerHTML =
          spot('rest') +
          bar('<button data-a="bench">Workshop</button>') +
          `${big() ? npc('brandt', said(), true, r) : ''}<div class="panel shop met"><h2>Brandt’s bench</h2>${big() ? '' : npc('brandt', said(), false, r)}<p class="sub">He has the dents out of all three before you sit down.${d.at?.[0] === ROWS - 2 ? ` ${esc(run.boss.rival)} is next.` : ''}</p>${
            d.built
              ? picker(d.built)
              : `${W.made ? `<div class="made2">${icon(W.made.k, W.made.id)}<p><b>${info(W.made).name}</b> is in your bag. Fit it from the workshop.</p></div>` : ''}
      <h3>He has time for one</h3><div class="deals two">${row('job:tune', 'Balance your top', (d.build.tune || 0) >= 3 ? 'It cannot run truer than this.' : 'The top in your hand holds 3% more spin, for the whole run.', '', !!W.job || (d.build.tune || 0) >= 3)}${row('job:bin', 'Empty his scrap bin', 'Gain 40 scrap.', '', !!W.job)}</div>
      <h3>Build from scrap</h3><p class="sub">Better odds here than on your own.</p>${builder('bench')}
      <h3>Weld two into one</h3><p class="sub">Two spares of one rarity go in. One of the next comes out.</p>${d.bag.length > 1 ? `<div class="deals two">${d.bag.map((q, i) => row(`weldp:${i}`, info(q).name, '', G.rar(q.k, q.id), T.rarOf(q) > 2, icon(q.k, q.id), `aria-pressed="${pair.includes(i)}"`)).join('')}</div>${row('weld', ok ? 'Weld them' : 'Pick two of the same rarity', clash ? 'Those two are not the same rarity.' : '', '', !ok)}` : '<p>You need two spares for that.</p>'}`
          }<div class="row end"><button class="go" data-a="leave" ${d.built ? 'disabled' : ''}>Leave</button></div></div>`;
      },
      r === 'built',
    );
  }
  acts.job = (k) => {
    const { run } = G,
      W = run.d.wb;
    if (!W || W.job) return;
    if (k === 'tune') {
      if ((run.d.build.tune || 0) >= 3) return;
      run.d.build.tune = (run.d.build.tune || 0) + 1;
    } else run.d.scrap += 40;
    W.job = k;
    sfx.play('get');
    save();
    rest(k === 'tune' ? 'tuned' : null);
  };
  acts.weldp = (i) => {
    i = +i;
    const k = pair.indexOf(i);
    if (k >= 0) pair.splice(k, 1);
    else {
      if (pair.length > 1) pair.shift();
      pair.push(i);
    }
    sfx.tone(700, 900, 0.05, 0.12, 'square');
    rest();
  };
  acts.weld = () => {
    const { run } = G,
      q = T.weld(run, ...pair);
    pair = [];
    if (!q) {
      sfx.play('no');
      return rest();
    }
    run.d.wb.made = { k: q.k, id: q.id };
    sfx.noise(3000, 0.5, 0.5, 0.4, 'bandpass');
    sfx.play('get');
    save();
    rest('built');
  };
  // the same two things from the workshop, wherever you are, with your own two hands
  const here = () => ($('.sheet') ? 'sheet' : 'rest');
  acts.build = (k) => {
    const { run } = G,
      at = here(),
      L = T.build(run, k, at === 'rest');
    if (!L) {
      sfx.play('no');
      return;
    }
    sfx.noise(1400, 0.5, 0.4, 0.35, 'bandpass');
    sfx.play('get');
    if (!run.d.built) {
      const q = { k: L[0].k, id: L[0].id };
      if (at === 'rest') run.d.wb.made = q;
      else last = q;
    }
    save();
    at === 'rest' ? rest('built') : bench();
  };
  acts.keepone = (i) => {
    const { run } = G,
      q = T.keepBuilt(run, +i);
    if (!q) return;
    if (here() === 'rest') run.d.wb.made = { k: q.k, id: q.id };
    else last = { k: q.k, id: q.id };
    sfx.play('get');
    save();
    here() === 'rest' ? rest('built') : bench();
  };
  let last = null;
  acts.smash = (i) => {
    const n = T.smash(G.run, +i);
    if (!n) return;
    last = null;
    sfx.noise(700, 0.3, 0.5, 0.4, 'lowpass');
    sfx.tone(900, 200, 0.12, 0.2, 'square');
    save();
    bench();
  };
  function scrapper() {
    const { run } = G,
      d = run.d;
    if (last && !d.bag.some((q) => q.k === last.k && q.id === last.id)) last = null;
    if (d.built) return `<div class="scrapper">${picker(d.built)}</div>`;
    return `<div class="scrapper"><h3>Build from scrap</h3><p class="sub">You have ${d.scrap}. Brandt’s bench has better odds.</p>${last ? `<div class="made2">${icon(last.k, last.id)}<p><b>${info(last).name}</b>${info(last).rar} ${info(last).kind.toLowerCase()}, in your bag.</p><button data-a="slotk:${last.k}">See it</button></div>` : ''}${builder('build')}<h3>Break spares down</h3>${d.bag.length ? `<div class="deals">${d.bag.map((q, i) => `<div class="deal pic" data-r="${T.rarOf(q)}">${icon(q.k, q.id)}<span><b>${info(q).name}</b>${info(q).rar} ${info(q).kind.toLowerCase()}</span><button data-a="smash:${i}" aria-label="Break down ${info(q).name} for ${T.worth(run, q)} scrap">+${T.worth(run, q)} scrap</button></div>`).join('')}</div>` : '<p class="sub">No spares in your bag. What is fitted to a top stays on it.</p>'}</div>`;
  }
  // ---------- the hand ----------
  // where a ring sits on each finger of the painted hand, thumb first: across, down, how far it leans, how thick the finger is there
  const SIT = [
    [101, 345, -49, 58],
    [193, 214, -7, 58],
    [277, 200, 3, 59],
    [360, 212, 14, 55],
    [431, 252, 30, 47],
  ];
  const gem = {
    round: (r) => `<circle r="${r}"/>`,
    coin: (r) => `<ellipse rx="${r * 1.3}" ry="${r * 0.9}"/>`,
    square: (r) => `<path d="M${-r}${-r}H${r}V${r}H${-r}z"/>`,
    drop: (r) => `<path d="M0${-r * 1.4}Q${r * 1.5} ${r * 0.3} 0 ${r * 1.1}Q${-r * 1.5} ${r * 0.3} 0${-r * 1.4}z"/>`,
    eye: (r) => `<path d="M${-r * 1.5} 0Q0${-r * 1.5} ${r * 1.5} 0 0 ${r * 1.5} ${-r * 1.5} 0z"/>`,
  };
  const handArt = (L) =>
    `<svg class="hand" viewBox="0 0 510 680" aria-hidden="true"><image href="${handUrl}" width="510" height="680"/>${L.map((id, i) => {
      const [x, y, r, w] = SIT[i],
        q = RINGS[id],
        h = w / 2 + 3;
      return `<g transform="translate(${x} ${y}) rotate(${r})" stroke="#0b0b14" stroke-width="5" stroke-linejoin="round"><path d="M${-h}-9Q0 5 ${h}-9V9Q0 23 ${-h} 9z" fill="${q.band}"/><path d="M${-h + 7}-1Q${-h / 2} 5 ${-h / 4} 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><g transform="translate(0 3)" fill="${q.gem}">${gem[q.cut](15)}</g><circle cx="-5" cy="-3" r="4" fill="#fff" stroke="none"/></g>`;
    }).join('')}</svg>`;
  function rings() {
    const { run } = G,
      d = run.d,
      one = (id, on) =>
        row(`ring:${id}`, RINGS[id].name, RINGS[id].note, '', false, icon('ring', id), `data-r="${RINGS[id].rarity}" aria-pressed="${on}"`),
      rest_ = d.rings.filter((id) => !d.hand.includes(id));
    return `<div class="rings"><h3>Your launching hand</h3>${handArt(d.hand)}<p class="sub">${d.rings.length ? `Rings work outside the fight, for all three of your tops. ${d.hand.length} of ${FINGERS} on.` : 'Rings work outside the fight: prices, drops, the map. Tough rivals and bosses wear them, the capsule machine has some, and so does Doctor Sable.'}</p><div class="deals">${d.hand.map((id) => one(id, true)).join('')}</div>${rest_.length ? `<h4>In your pocket</h4><div class="deals">${rest_.map((id) => one(id, false)).join('')}</div>` : ''}</div>`;
  }
  acts.ring = (id) => {
    if (!T.wearRing(G.run, id)) return;
    sfx.tone(1400, 2200, 0.12, 0.2, 'triangle');
    save();
    bench();
  };
  // ---------- encounters ----------
  const node = () => {
      const { at, map: m } = G.run.d;
      return `${G.run.d.act}.${at?.[0]}.${at?.[1]}`;
    },
    box = () => {
      const d = G.run.d;
      if (d.box?.at !== node()) d.box = { at: node(), n: 0 };
      return d.box;
    };
  const priceOf = (o) => (o.cost === 'turn' ? 14 + 7 * box().n : o.cost || 0);
  function event(id) {
    open();
    const { run } = G,
      E = EVENTS.find((q) => q.id === id);
    if (!E) {
      pend(null);
      return map();
    }
    if (id === 'paint') return paint();
    const B = box(),
      who = MET[id];
    const note = (o) =>
      o.go === 'dig'
        ? `${T.heapGain(B.n)} scrap, or a part. <strong>${Math.round(T.heapRisk(B.n) * 100)}% it all comes down</strong> and dents your top.`
        : o.note || '';
    ui.innerHTML =
      spot(id) +
      bar(id === 'broken' ? '' : '<button data-a="bench">Workshop</button>') +
      `${npc(who, said())}<div class="panel short${who ? ' met' : ''}"><h2>${E.title}</h2><p class="lead">${E.text}</p>${B.got ? `<div class="made2">${B.got.k ? icon(B.got.k, B.got.id) : ''}<p>${B.got.k ? `<b>${info(B.got).name}</b>${B.got.k === 'ring' || B.got.k === 'charm' ? says(info(B.got)) : 'In your bag.'}` : B.got.say}</p></div>` : ''}<div class="deals">${E.opts
        .map((o) => {
          const c = priceOf(o);
          return row(
            `ev:${o.go}:${c}`,
            o.t,
            note(o),
            c ? cost(c) : '',
            (c && !has(c)) || !need(o.need) || (o.go === 'ride' && !rides()) || (o.go === 'turn' && B.shut),
          );
        })
        .join('')}</div></div>`;
  }
  // ---------- Chuy's garage: a coat of chrome or candy for the metal of a blade. The first is on the house ----------
  const chip = (k) => `<i class="chip" style="--p:${COATS[k].color}"></i>`;
  function paint(r = null) {
    open();
    const { run } = G,
      b = run.d.build,
      c = box().n ? 8 : 0;
    ui.innerHTML =
      spot('paint') +
      bar('<button data-a="bench">Workshop</button>') +
      `${npc('chuy', said(), true, r)}<div class="panel short met"><h2>Chuy’s garage</h2><p class="lead">He paints the metal of ${esc(b.name)}, the top in your hand. It only changes how it looks. ${c ? `Another coat is ${c} scrap.` : 'The first coat is on the house.'}</p><div class="made2">${icon('blade', b.blade)}<p><b>${COATS[b.paint]?.name || 'Bare metal'}</b>${COATS[b.paint]?.note || 'As it came out of the mould.'}</p></div><div class="deals two coats">${Object.entries(
        COATS,
      )
        .map(([k, q]) =>
          row(`coat:${k}`, q.name, q.note, c ? cost(c) : '', b.paint === k || (c && !has(c)), chip(k), `aria-pressed="${b.paint === k}"`),
        )
        .join(
          '',
        )}${b.paint ? row('coat:', 'Strip it', 'Back to bare metal, for nothing.') : ''}</div><div class="end"><button class="go" data-a="leave">${box().n ? 'Good as new' : 'Walk on'}</button></div></div>`;
  }
  acts.coat = (k) => {
    const { run } = G,
      d = run.d,
      c = box().n ? 8 : 0;
    if (d.pend?.k !== 'event' || (k && (!COATS[k] || d.scrap < c || d.build.paint === k))) return;
    if (k) {
      d.scrap -= c;
      box().n++;
      d.build.paint = k;
      sfx.noise(5200, 0.7, 0.9, 0.35, 'highpass');
      sfx.tone(1200, 2400, 0.25, 0.14, 'triangle');
    } else delete d.build.paint;
    save();
    paint(k ? 'painted' : null);
  };
  const rides = () => G.run.draw(['avatar'], () => 0.5) != null;
  const need = (n) => {
    const { run } = G,
      d = run.d;
    return n === 'shake' ? !box().shut : n === 'edge' ? (d.build.edge || 0) < 2 : n === 'sleep' ? d.at && d.at[0] < ROWS - 3 : run.can2(n);
  };
  const offerUp = (L) => {
      G.run.d.offer = L;
      pend('booster');
      G.booster();
    },
    over = (h, p, who, r) => {
      done();
      pend(null);
      told(h, p, who, r);
    },
    gain = (n) => {
      G.run.d.scrap += n;
      acts.leave();
    };
  function dent(run) {
    const d = run.d,
      r = run.rnd();
    d.worn ||= {
      dR: new Array(720).fill(0),
      hard: new Array(720).fill(0),
      cr: [],
      shed: [],
      tipV: 0,
      max: 4e-5,
      snaps: 0,
      chips: 0,
      chipM: 0,
    };
    let k = 0;
    d.worn.dR = d.worn.dR.map((v, i) => {
      if (i % 24 === 0) k = r() < 0.35 ? 90 : 0;
      return v - Math.round(k * Math.sin(((i % 24) / 24) * Math.PI));
    });
  }
  const EV = {
    none: () => acts.leave(),
    scrap10: () => gain(10),
    scrap20: () => gain(20),
    turn: () => {
      const { run } = G,
        B = box(),
        r = run.rnd(),
        q = run.draw([r() < 0.55 ? 'ring' : 'charm'], r, 'machine') || run.draw(['charm', 'ring'], r, 'machine');
      if (!q) {
        B.shut = 1;
        B.got = { say: 'It is empty. It keeps your scrap.' };
      } else {
        run.take(q);
        B.n++;
        B.got = { k: q.k, id: q.id };
        sfx.play('get');
      }
      save();
      event('capsule');
    },
    shake: () => {
      const { run } = G,
        B = box(),
        r = run.rnd();
      if (r() < 0.5) return EV.turn();
      const l = Math.min(10, run.d.scrap);
      run.d.scrap -= l;
      B.shut = 1;
      B.got = { say: `It bites. Your sleeve goes in with your arm, and ${l} scrap with it. The light goes out.` };
      sfx.play('no');
      save();
      event('capsule');
    },
    dig: () => {
      const { run } = G,
        B = box(),
        r = run.rnd();
      if (r() < T.heapRisk(B.n)) {
        dent(run);
        sfx.noise(300, 0.9, 0.9, 0.6, 'lowpass');
        over(
          'Down it comes',
          `You ride a car door to the bottom. The top in your hand picks up some dents. ${B.n ? 'You keep what you already had.' : ''}`,
        );
        return;
      }
      const n = T.heapGain(B.n),
        q = r() < 0.3 ? run.draw(['blade', 'core', 'tip', 'gimmick'], r, 'found') : null;
      B.n++;
      if (q) {
        run.d.bag.push({ k: q.k, id: q.id });
        B.got = { k: q.k, id: q.id };
      } else {
        run.d.scrap += n;
        B.got = { say: `<b>${n} scrap</b>The heap shifts a little.` };
      }
      sfx.play('get');
      save();
      event('heap');
    },
    bets: () => {
      pend('bets');
      bets();
    },
    ride: () => offerUp(run2()),
    elite: () => challenge('elite', { bet: true }),
    wager: () => challenge('elite', { wager: true }),
    broken: () => challenge('fight', { bet: true }, ['crater', 'turntable', 'delta', 'hex'][Math.floor(G.run.rnd()() * 4)]),
    kid: () => {
      const { run } = G;
      run.d.kid = { at: run.d.wins + 2 };
      run.take({ k: 'ring', id: 'cap' });
      over(
        'Deal',
        'She writes your name on her arm so she will not forget, and puts the ring on your finger herself. <b>6 scrap for every win.</b>',
        'pip',
        'pip',
      );
    },
    kidbag: () => {
      G.run.d.bag.splice(0, 1);
      EV.kid();
    },
    train: () => {
      G.run.d.free = 1;
      over('All aboard', 'He punches a hole in your sleeve. <b>Your next stop can be anywhere in the next row.</b>', 'hale', 'hale');
    },
    sleep: () => {
      const { run } = G,
        d = run.d;
      done();
      const [y, x] = d.at;
      d.at = [y + 1, d.map[y][x].next[0]];
      d.map[d.at[0]][d.at[1]].done = true;
      d.free = 1;
      pend(null);
      told(
        'You wake up past it',
        'Somebody’s battle goes by the window with nobody in it. <b>You can get off anywhere in the next row.</b>',
        'hale',
        'hale',
      );
    },
    fuse: () => {
      const { run } = G;
      run.d.bag.splice(0, 2);
      offerUp(run.prizes());
    },
    temper: () => {
      G.run.d.worn = null;
      over('Good as the day it was cast', 'It comes out of the quench without a mark.', 'mira', 'mira');
    },
    edge: () => {
      const b = G.run.d.build;
      b.edge = (b.edge || 0) + 1;
      over('Hard as she is', `${esc(b.name)} does ${b.edge * 6}% more damage now, for the whole run.`, 'mira', 'mira');
    },
  };
  const run2 = () => {
    const { run } = G,
      r = run.rnd(),
      out = [];
    for (let i = 0; i < 20 && out.length < 2; i++) {
      const q = run.draw(['avatar'], r);
      if (q && !out.some((o) => o.id === q.id)) out.push(q);
    }
    return out;
  };
  acts.ev = (go, c) => {
    const d = G.run.d;
    if (d.pend?.k !== 'event' || !EV[go] || d.scrap < +c) return;
    d.scrap -= +c;
    EV[go]();
  };
  function bets() {
    open();
    ui.innerHTML =
      spot('bet') +
      bar() +
      `${npc('juno', said())}<div class="panel short met"><h2>How does it go?</h2><p class="lead">20 scrap says you know. It is about your next battle, whoever that is.</p><div class="deals">${Object.entries(
        T.BETS,
      )
        .map(([id, b]) => row(`beton:${id}`, b.name, b.note, `<span class="cost">Pays ${T.STAKE * b.x}</span>`))
        .join('')}</div></div>`;
  }
  acts.beton = (id) => {
    if (G.run.d.pend?.k !== 'bets' || !T.BETS[id]) return;
    G.run.d.bet = { id };
    over('Written down', `“${T.BETS[id].name}.” She closes the notebook on her thumb. “I will be watching.”`, 'juno');
  };
  return { shop, dojo, altar, gift, rest, event, bets, scrapper, rings, handArt };
}
