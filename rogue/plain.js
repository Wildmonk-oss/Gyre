// What everything does, in plain words and real numbers. Wherever a number lives in the rules it is read from there, so the text cannot drift from the game.
import { statsOf } from '../random.js';
import { BUILT, MADE, madeOf, LINES, SHAPES, WEIGHTS, GIMMICKS, AVATARS, CORES, BLADES, TIPS, ASSISTS, OWN } from './data.js';
import { OWN_RATCHET, SIMPLE, bladeNums } from './xparts.js';
import { assemble, OWN_GAIN } from './run.js';
import { BITS, TYPES, COST } from './brawl.js';
import { FLOW, TOLL } from './fight.js';
import { MOVE_LIST } from './moves.js';
import { KITS } from './kits.js';

const pct = (k) => Math.round(Math.abs(k - 1) * 100) + '%',
  n1 = (v) => +v.toFixed(1),
  secs = (f) => +(f / 60).toFixed(2),
  H = MOVE_LIST.smash.f;
// ---- the bars under a character. The first five come from the parts, the last three from the avatar and those five ----
export const STATS = {
  weight: ['Weight', 'A heavy top gets launched less far. Adds Toughness and a little Power, but costs Speed.'],
  stamina: ['Spin time', 'How long your top keeps spinning by itself. Spin is your health and your ammo. Adds a little Toughness.'],
  bite: ['Bite', 'How hard the blade digs in when tops collide. The biggest part of your Power.'],
  grip: ['Grip', 'How well the tip holds the floor. Your top drives around faster, but burns spin sooner. Adds a little Speed.'],
  burst: ['Lock', 'Keeps your top from being knocked apart, which loses the round. Also makes your guard harder to break.'],
  pow: ['Power', 'Multiplies the damage of all your attacks. 100% is normal.'],
  spd: ['Speed', 'How fast your fighter moves and dashes. 100% is normal.'],
  max: ['Toughness', 'How little spin you lose when hit. At 100 a hit takes what its card says. Higher means less.'],
  grd: ['Guard', 'How well you block: how long it holds and how fast it grows back. Comes from Defence.'],
  dash: ['Dash rate', 'How soon you can dash again. 200% is twice as often. Comes from Stamina.'],
  swing: ['Swing cost', 'What a swing costs you in spin. Attack makes it dearer, Stamina makes it cheaper.'],
};
// what the top's Attack, Defence and Stamina do to whoever rides it, in words
export const makeText = (m) => {
  const L = [],
    off = (k) => Math.abs(k - 1) >= 0.04,
    mix =
      m.flow >= 0.1
        ? ` Balanced (${Math.round(m.flow * 100)}%): block and your next swing hits ${Math.round(m.flow * FLOW.swing * 100)}% harder; land a hit and your next dash comes back sooner; dash and your guard is ${Math.round(m.flow * FLOW.guard * 100)}% stronger. Each lasts about a second.`
        : '';
  if (off(m.pow)) L.push(`you hit ${pct(m.pow)} ${m.pow > 1 ? 'harder' : 'softer'}`);
  if (off(m.swing))
    L.push(
      `your swings cost ${pct(m.swing)} ${m.swing > 1 ? 'more' : 'less'} spin${m.tax >= 0.04 ? `, and ${Math.round(m.tax * 100)}% of that is gone even when you land them` : ''}`,
    );
  if (off(m.again)) L.push(`you can dash ${pct(1 / m.again)} ${m.again < 1 ? 'more' : 'less'} often`);
  if (off(m.tough)) L.push(`you take ${pct(1 / m.tough)} ${m.tough > 1 ? 'less' : 'more'} from hits`);
  if (off(m.guard)) L.push(`your guard is ${pct(m.guard)} ${m.guard > 1 ? 'stronger' : 'weaker'}`);
  const s = L.join('; ');
  return s ? s[0].toUpperCase() + s.slice(1) + '.' + mix : mix.trim() || 'It does not change how you fight.';
};
const FIVE = ['weight', 'stamina', 'bite', 'grip', 'burst'],
  seen = new Map();
const five = (b) => {
  const key = [b.blade, b.core, b.tip, b.assist, b.gm, b.flip, b.charms].join('|');
  if (!seen.has(key)) {
    if (seen.size > 400) seen.clear();
    const q = statsOf(assemble(b));
    seen.set(
      key,
      FIVE.map((k) => Math.round(q[k] * 100)),
    );
  }
  return seen.get(key);
};
// how fitting this part would move your own bars
export function change(k, id, build) {
  if (!build || !['blade', 'core', 'tip', 'assist'].includes(k)) return '';
  if (build[k] === id) return '<i class="d">On your top now</i>';
  const a = five(build),
    b = five({ ...build, [k]: id }),
    L = FIVE.map((s, i) => [STATS[s][0], b[i] - a[i]]).filter((q) => q[1]);
  return L.length
    ? L.map(([n, v]) => `<i class="d ${v > 0 ? 'up' : 'dn'}">${n} ${v > 0 ? '+' : '\u2212'}${Math.abs(v)}</i>`).join('')
    : '<i class="d">Same stats as yours</i>';
}
// ---- parts ----
export const madeFor = (id) => Object.keys(OWN).find((a) => OWN[a] === id) || null;
export const bladeText = (id) => {
  const s = BLADES[id].s,
    o = madeFor(id);
  return `${o ? `<strong>Made for ${AVATARS[o].name}.</strong> With them on it: ${pct(OWN_GAIN.pow)} more power, ${OWN_GAIN.hp} more toughness and ${pct(OWN_GAIN.spin)} more spin. ` : ''}<strong class="ln" style="--l:${LINES[BLADES[id].line].band}">${LINES[BLADES[id].line].name} line</strong> ${LINES[BLADES[id].line].note} ${OWN_RATCHET[id] ? `<strong>One piece.</strong> Its ratchet is part of it (${CORES[OWN_RATCHET[id]].teeth} teeth), so you only choose a bit${CORES[OWN_RATCHET[id]].hold === 'best' ? ', and it is very hard to knock apart' : ''}. ` : ''}${SIMPLE.blade === id ? `<strong>Sits high.</strong> Only the 55, 65 and 85 ratchets reach it, and they come apart easily. It comes with a ${CORES[SIMPLE.stock].name}. ` : ''}${SHAPES[BLADES[id].shape].note} ${WEIGHTS[BLADES[id].weight].note} ${MADE[madeOf(id)]}${s.left ? ' Spins left, so your hits steal spin.' : ''}${s.rim === 'rubber' ? ' The rubber edge drags spin out of rivals that turn the other way.' : ''}${BUILT[id] ? ` <strong>Built in: ${GIMMICKS[BUILT[id].id].name}${BUILT[id].side ? `, set to ${BUILT[id].side === 'smash' ? 'Smash' : 'Upper'}` : ''}.</strong> ${BUILT[id].side ? (BUILT[id].side === 'smash' ? 'Drives rivals down on contact.' : 'Lifts rivals on contact.') : GIMMICKS[BUILT[id].id].sim}` : ''}`;
};
const HOLDS = {
  best: 'Hardest of all to knock apart.',
  good: 'Holds together well.',
  fair: 'Holds together fairly well.',
  weak: 'Comes apart more easily than most.',
  poor: 'Easy to knock apart.',
};
export const coreText = (id) => {
  const c = CORES[id],
    n = c.teeth;
  return `${c.metal ? 'A steel collar, the heaviest there is.' : n === 0 ? 'Smooth, with nothing to catch.' : n === 1 ? 'One huge tooth.' : `${n} teeth.`} ${c.h === 7 ? 'Middle height.' : c.h < 7 ? `Sits low: you are launched ${Math.round((7 - c.h) * 9)}% less.` : `Sits tall and strikes from above, but you are launched ${Math.round((c.h - 7) * 6)}% further.`} ${HOLDS[c.hold]}`;
};
export const assistText = (id) => `${ASSISTS[id].note} ${ruleText(ASSISTS[id].f)}`.trim();
// the makers' numbers, on every part that has them
export const numsOf = (k, id) =>
  k === 'tip'
    ? TIPS[id].nums
    : k === 'core'
      ? CORES[id].own
        ? null
        : CORES[id].nums
      : k === 'assist'
        ? ASSISTS[id].nums
        : k === 'blade'
          ? bladeNums(BLADES[id].s)
          : null;
export const NUMS = ['Attack', 'Defence', 'Stamina', 'Dash', 'Lock'];
export const bitText = (id) => {
  const x = TIPS[id],
    L = [];
  if (x.lift) L.push(x.lift < 0 ? `Rides ${-x.lift} mm lower.` : 'Rides 1 mm higher.');
  if (x.hand) L.push('Runs smoother when your top spins right.');
  if (x.hop) L.push('Hops as it runs, and comes down hard.');
  if (x.rise) L.push('A rail dash throws it into the air.');
  if (x.surge) L.push('Once your spin falls to 42%, it picks up another 12% and charges.');
  if (x.teeth === 10 && x.nums[3] > 5) L.push('Ten gear teeth: rail dashes come round sooner.');
  if (x.nums[3] <= 5) L.push('Hardly ever catches the rail.');
  return `${TYPES[BITS[id].type][0]} type. ${ruleText(BITS[id])}${L.length ? ' ' + L.join(' ') : ''}`;
};
export function ruleText(b) {
  const L = [],
    hit = (b.dmg || 1) * (b.drain || 1),
    one = b.cost || 1,
    l = one + (b.burn || 0) / COST.l,
    h = (one * (b.heavy || 1) + (b.burn || 0) / COST.h) * (b.miss || 1),
    off = (k) => Math.abs(k - 1) > 0.03,
    price = (w, k) => `${w} cost ${pct(k)} ${k > 1 ? 'more' : 'less'} spin.`;
  if (off(hit)) L.push(`You do ${pct(hit)} ${hit > 1 ? 'more' : 'less'} damage.`);
  if (b.knock) L.push(`Your hits launch ${pct(b.knock)} ${b.knock > 1 ? 'harder' : 'softer'}.`);
  if (Math.abs(l - h) < 0.01) {
    if (off(l)) L.push(price('Misses', l));
  } else {
    if (off(l)) L.push(price('Missed lights', l));
    if (off(h)) L.push(price('Missed heavies', h));
  }
  if (b.burn) L.push('Every swing costs a little spin even when it lands.');
  if (b.held > 1.03) L.push(`You are launched ${pct(b.held)} further.`);
  if (b.held && b.held < 1) L.push(`You are launched ${pct(b.held)} less.`);
  if (b.riposte) L.push(`After a parry, your next attack does ${b.riposte === 2 ? 'double' : b.riposte + ' times'} damage.`);
  if (b.guard) L.push(`Each hit you block gives you ${n1(b.guard * 100)}% spin.`);
  if (b.wall) L.push(`Your guard takes ${pct(b.wall)} less damage.`);
  if (b.wait)
    L.push(
      `Hold off attacking for about 2 seconds and your next attack does up to ${Math.round(b.wait * 300)}% more damage. Getting hit resets it.`,
    );
  if (b.mix)
    L.push(
      `Switching between light and heavy: ${pct(b.mix)} more damage and a miss costs 25% less. Repeating the same one costs 25% more.`,
    );
  if (b.rail) L.push('After a rail dash, your attacks in the next freeze cost no spin and the first to land does 70% more damage.');
  if (b.early) L.push(`Above 60% spin you do ${Math.round(b.early * 100)}% more damage.`);
  if (b.late) L.push(`Below half spin you do ${Math.round(b.late * 100)}% more damage.`);
  if (b.first) L.push(`Your first hit of a freeze does ${Math.round(b.first * 100)}% more damage.`);
  if (b.chain)
    L.push(`After your first hit of a freeze, each one does ${Math.round(b.chain * 100)}% more, up to ${Math.round(b.chain * 500)}%.`);
  if (b.soak) L.push(`The first hit you take in a freeze does ${Math.round(b.soak * 100)}% less.`);
  if (b.sip) L.push(`Every freeze gives you ${n1(b.sip * 100)}% spin.`);
  return L.join(' ');
}
// what a blow takes off a rival with 100 Toughness when your Power is 100%, as a share of a full spin (see hurt in fight.js)
const takes = (d) => n1(d * 0.95 * TOLL);
// ---- fighting: the same speed-up the live fight gives every swing (fight.js) ----
const lands = (M, h) => secs(Math.max(3, Math.round(M.s * (h ? 0.68 : 0.8))) + 1);
export function moveText(id, av) {
  const R = MOVE_LIST[id],
    K = KITS[av];
  if (R.slot === 'special') return AVATARS[R.sp].sp;
  if (R.slot === 'light') {
    const f = id === 'jab' && K ? K.light[1] : R.f;
    return `${f.length} hits. Take ${f.map((q) => takes(q.dmg) + '%').join(', ')} spin. First hit lands in ${lands(f[0])} s. Breaks ${f.reduce((a, q) => a + q.gd, 0)} of 100 guard.`;
  }
  if (R.slot === 'heavy') {
    const f = id === 'smash' && K ? K.heavy[1] : R.f,
      k = f.kb / H.kb;
    return `Takes ${takes(f.dmg)}% spin. Lands in ${lands(f, 1)} s. Breaks ${f.gd} of 100 guard.${f.pull ? ' Pulls the rival in.' : k > 1.02 ? ` Launches ${pct(k)} harder than a basic heavy.` : k < 0.98 ? ` Launches ${pct(k)} softer than a basic heavy.` : ''}${f.hs > H.hs ? ` Stuns for ${secs(f.hs)} s.` : ''}`;
  }
  return `${R.f.dmg ? `Takes ${takes(R.f.dmg)}% spin. ` : ''}${R.note} Ready again after ${n1(R.cd / 60)} s.`;
}
export const launcherText = (l) => {
  const how = {
    timing: () => `Stop the needle in the red ${l.hits > 1 ? l.hits + ' times' : 'once'}`,
    mash: () => `Tap ${l.taps} times in ${l.secs} s`,
    rhythm: () => `Tap along to ${l.beats} beats`,
  }[l.style]();
  return `${how}. Launch power ${Math.round(l.lo * 100)}% to ${Math.round(l.hi * 100)}%: more power is more spin.${l.aim < 1 ? ` Lands ${pct(l.aim)} straighter.` : ''}${l.spirit ? ` A perfect launch fills ${l.spirit}% of your special.` : ''}`;
};
