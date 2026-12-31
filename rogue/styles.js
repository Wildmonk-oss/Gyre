// Five ways to fight. Each is a different answer to the same question: how do I win the freeze without spending more spin than I take?
// A style is a set of rules in the same form as a signature (signature.js), laid over every fighter in the live fight.
import { COST } from './brawl.js';
import { shoot } from './bullets.js';
const kind = (n) => (n[0] === 'l' ? 'l' : n === 'h' ? 'h' : null);
export const FAR = 12,
  SHOT = { dmg: 4.3, kb: 0.24, v: 0.74, life: 60 };
export const STYLE = {
  brawler: {
    name: 'Brawler',
    plan: 'Get in and stay in.',
    how: 'Every hit in a row does 4% more damage, up to 24%. Hits you land give back more of the spin they cost.',
    beat: 'Block the string, then punish. Do not trade.',
  },
  guardian: {
    name: 'Guardian',
    plan: 'Block, bank it, hit back once.',
    how: 'Blocking costs nothing, wins back 1.5% spin and stores the blow, up to 3. You can walk while you guard, and your guard takes half damage. Your next heavy lets it all go: 25% more damage and launch for each one stored.',
    beat: 'Hitting its guard only feeds it. Grab it, or wait for the heavy and dash.',
  },
  ranged: {
    name: 'Ranged',
    plan: 'Stay away and fill the ring with orbs.',
    how: 'From a distance your light attack lets go slow orbs that drift across the ring, one, two, then three. One that lands pushes the arrow the way it was flying. Up close you hit 6% softer.',
    beat: 'Orbs never follow you: walk between them. Near misses charge your special, and a dash goes right through.',
  },
  assassin: {
    name: 'Assassin',
    plan: 'Dash in, cut, get out.',
    how: 'Your dash goes further. A hit within half a second of a dash is free and does 40% more damage. You take 5% more.',
    beat: 'Guard when it dashes. It has nothing if the first cut is blocked.',
  },
  grappler: {
    name: 'Grappler',
    plan: 'Wear down their guard.',
    how: 'Your heavy takes twice as much off a shield and throws 20% harder. Your lights do 15% less damage.',
    beat: 'Do not sit in your guard. Keep moving and jab it out of the wind-up.',
  },
};
export const STYLE_OF = {
  cinderhorn: 'brawler',
  emberskink: 'brawler',
  hollowking: 'brawler',
  palisade: 'guardian',
  kabuto: 'guardian',
  riverjaw: 'guardian',
  galewing: 'ranged',
  longwei: 'ranged',
  duskmoth: 'ranged',
  zephyrax: 'ranged',
  stingshade: 'assassin',
  orchid: 'assassin',
  tidecoil: 'grappler',
  vorhelm: 'grappler',
};
export const styleOf = (av) => STYLE[STYLE_OF[av]] || STYLE.brawler;
export const RULES_OF = {
  brawler: {
    dmg: (f, q) => 1 + 0.04 * Math.min(6, q.combo),
    land(f, q, o, n) {
      if (kind(n)) f.brawl.win(q.i, COST[kind(n)] * 0.15);
    },
  },
  guardian: {
    block(f, q, o, parry) {
      f.brawl.win(q.i, 0.015);
      q.bank = Math.min(3, (q.bank || 0) + (parry ? 2 : 1));
      f.emit('bank', { i: q.i, n: q.bank, x: q.x });
    },
    begin(f, q, n) {
      q.pay = n === 'h' ? q.bank || 0 : 0;
      if (q.pay) {
        q.bank = 0;
        f.brawl.mul[q.i][1] *= 1 + 0.25 * q.pay;
      }
    },
    dmg: (f, q, o, n) => (n === 'h' ? 1 + 0.25 * (q.pay || 0) : 1),
    arm: (q, n) => q.st === 'h' && q.pay > 1 && n[0] === 'l',
  },
  ranged: {
    begin(f, q, n) {
      const o = f.p[1 - q.i];
      q.shoot = n[0] === 'l' && !!f.P && Math.abs(o.x - q.x) > FAR;
    },
    swing(f, q, o, n, M) {
      if (q.shoot && n[0] === 'l') {
        if (f.P) shoot(f, q, n === 'l1' ? 0 : M.next ? 1 : 2, SHOT.dmg * 0.75);
        f.emit('shoot', { i: q.i, x: q.x });
      }
    },
    dmg: (f, q, o, n) => (kind(n) ? 0.94 : 1),
    land(f, q, o, n) {
      if (n === 'shot') f.brawl.win(q.i, COST.l * 0.5);
    },
  },
  assassin: {
    tick(f, q) {
      if (q.st === 'dash') q.keen = 32;
      else if (q.keen > 0) q.keen--;
    },
    dmg: (f, q, o, n) => (q.keen > 0 && kind(n) ? 1.4 : 1),
    land(f, q, o, n) {
      if (q.keen > 0 && kind(n)) {
        q.keen = 0;
        f.brawl.win(q.i, COST[kind(n)] * 0.4);
        f.emit('keen', { i: q.i, x: o.x });
      }
    },
  },
  grappler: {
    bite: 2, // a heavy on a shield (fight.js)
    dmg: (f, q, o, n) => (n[0] === 'l' ? 0.85 : 1),
    begin(f, q, n) {
      if (n === 'h') f.brawl.mul[q.i][1] *= 1.2;
    },
  },
};
// what goes under the bar while time is stopped
export const styleSay = (q) =>
  q.fs === 'guardian' && q.bank ? `Stored ${q.bank} of 3` : q.fs === 'assassin' && q.keen > 0 ? 'Free cut!' : '';
// a rival who has a style plays it. Returns true when it has decided
export function styleThink(f, q, o, I, r, L, d, to, hold) {
  if (!f.P || q.busy || r() > 0.4 + 0.35 * L) return false;
  const x = r();
  if (q.fs === 'ranged') {
    if (d < 9.5) {
      if (x < 0.4) {
        I.mv = -to;
        if (x < 0.16) I.d = 1;
        return true;
      }
      return false;
    }
    if (d > FAR + 0.5) {
      if (x < 0.62) I.l = 1;
      else if (x < 0.8 && d < 20) I.mv = -to;
      return true;
    }
    if (x < 0.5) {
      I.mv = -to;
      return true;
    }
    return false;
  }
  if (q.fs === 'guardian') {
    if (q.bank >= 2 && d < 10 && x < 0.75) {
      I.h = 1;
      return true;
    }
    if (d < 11 && x < 0.5) {
      I.g = 1;
      I.mv = to;
      hold(14 + r() * 20);
      return true;
    }
    return false;
  }
  if (q.fs === 'assassin') {
    if (q.keen > 8 && d < 10) {
      I[x < 0.3 ? 'h' : 'l'] = 1;
      return true;
    }
    if (d > 8.5 && d < 20 && x < 0.4) {
      I.d = 1;
      I.mv = to;
      return true;
    }
    if (d < 8 && q.combo > 1 && x < 0.4) {
      I.d = 1;
      I.mv = -to;
      return true;
    }
    return false;
  }
  if (q.fs === 'grappler') {
    if (['guard', 'blocked'].includes(o.st) && d < 10) {
      I.h = 1;
      return true;
    }
    if (d < 9.5 && x < 0.35) {
      I.h = 1;
      return true;
    }
    return false;
  }
  return false;
}
