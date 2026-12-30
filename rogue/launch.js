// Launchers. Three styles of minigame, three rarities. The score (0 to 1) sets how hard the top is thrown.
// lo/hi: launch speed at a score of 0 and 1. aim: tilt multiplier (under 1 lands flatter). spirit: special meter for a near-perfect launch.
export const STYLE = { timing: 'Timing', mash: 'Mash', rhythm: 'Rhythm' };
const L = (style, name, rarity, o) => ({ style, name, rarity, lo: 0.9, hi: 1.07, aim: 1, spirit: 0, ...o });
export const LAUNCHERS = {
  ripcord: L('timing', 'Ripcord grip', 1, { hits: 1, speed: 3.4, win: 0.05 }),
  sniper: L('timing', 'Sight line', 2, { hits: 2, speed: 3.9, win: 0.04, hi: 1.1, aim: 0.55, spirit: 25 }),
  railgun: L('timing', 'Triple rail', 3, { hits: 3, speed: 4.1, win: 0.038, hi: 1.16, aim: 0.5, spirit: 40 }),
  crank: L('mash', 'Hand crank', 1, { taps: 18, decay: 0.11, secs: 3 }),
  turbo: L('mash', 'Turbo crank', 2, { taps: 24, decay: 0.15, secs: 3, hi: 1.11, spirit: 25 }),
  dynamo: L('mash', 'Overdrive dynamo', 3, { taps: 30, decay: 0.19, secs: 3.2, lo: 0.88, hi: 1.17, spirit: 45 }),
  clicker: L('rhythm', 'Click ratchet', 1, { beats: 4, bpm: 110, win: 0.11 }),
  tempo: L('rhythm', 'Tempo string', 2, { beats: 6, bpm: 132, win: 0.095, hi: 1.11, aim: 0.7, spirit: 30, swing: 1 }),
  maestro: L('rhythm', 'Maestro rig', 3, { beats: 8, bpm: 150, win: 0.085, hi: 1.16, aim: 0.6, spirit: 50, swing: 2 }),
};
// A run follows one path from its first pick: the same skill, three levels of launcher.
export const PATH = {
  timing: ['Timing', 'One clean press at the right moment.', ['ripcord', 'sniper', 'railgun']],
  mash: ['Mash', 'Fast hands. Hammer it before the clock runs out.', ['crank', 'turbo', 'dynamo']],
  rhythm: ['Rhythm', 'Tap along to the beat.', ['clicker', 'tempo', 'maestro']],
};
export const launchPower = (id, score) => {
  const l = LAUNCHERS[id] || LAUNCHERS.ripcord;
  return l.lo + (l.hi - l.lo) * Math.max(0, Math.min(1, score));
};
