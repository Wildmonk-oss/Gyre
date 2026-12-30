// How rare a part is follows from how much it wins (ranks.js, made by tools/ranks.mjs from tens of thousands of played rounds). Import this for its effect: it sets the rarity on every table.
import { RANKS, rank } from './ranks.js';
import { BLADES, MATS, TIPR, CORER, ASSISTS, GIMMICKS, CHARMS, TECHS, OWN, LEGEND } from './data.js';
import { TIPS } from '../parts.js';
import { ABILITIES } from './abilities.js';
import { MOVE_LIST } from './moves.js';
const T = {
  blade: BLADES,
  metal: MATS,
  tip: TIPR,
  assist: ASSISTS,
  gimmick: GIMMICKS,
  charm: CHARMS,
  tech: TECHS,
  item: ABILITIES,
  move: MOVE_LIST,
};
for (const k in T) for (const id in RANKS[k] || {}) if (T[k][id]) T[k][id].rarity = RANKS[k][id][0];
for (const id in RANKS.core) if (id in CORER) CORER[id] = RANKS.core[id][0];
for (const id in TIPR) TIPS[id].rarity = TIPR[id].rarity;
// a blade made for one of the fighters is worth more to them than the numbers say, and the dragon's is a trophy
for (const id of Object.values(OWN)) BLADES[id].rarity = Math.max(2, BLADES[id].rarity);
BLADES[LEGEND.blade].rarity = 3;
export const wins = (k, id) => rank(k, id)?.[1] ?? null;
