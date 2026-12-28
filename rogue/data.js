// Everything the run hands out: avatars, moving parts, blades, metals, charms, techniques, rivals and arenas.
import { METALS, CORES, TIPS } from '../parts.js';

// ---- avatars: the spirit that stands up out of a top when two of them meet hard ----
export const AVATARS = {
  cinderhorn: { name: 'Cinderhorn', role: 'Bruiser', look: 'bull', note: 'Slow, huge fists, very hard to shove.', special: 'Stampede', sp: 'Charges the length of the ring and shrugs off light hits on the way.', st: { pow: 1.08, spd: .88, hp: 108, grd: 1 }, size: 1.12 },
  galewing: { name: 'Galewing', role: 'Striker', look: 'raptor', note: 'Quick feet, long reach, thin skin.', special: 'Feather volley', sp: 'Five blade feathers in a fan. Good from anywhere.', st: { pow: .97, spd: 1.18, hp: 94, grd: .85 }, size: 1 },
  palisade: { name: 'Palisade', role: 'Guardian', look: 'knight', note: 'Shield arm. Its guard takes far longer to crack.', special: 'Gatefall', sp: 'Slams the shield down. The shock goes through guards.', st: { pow: .96, spd: .92, hp: 102, grd: 1.4 }, size: 1.06 },
  tidecoil: { name: 'Tidecoil', role: 'Thief', look: 'serpent', note: 'Heals off what it steals.', special: 'Riptide', sp: 'Drags the rival in and drinks their spirit.', st: { pow: 1, spd: 1.04, hp: 100, grd: 1 }, size: 1 },
  stingshade: { name: 'Stingshade', role: 'Assassin', look: 'scorpion', note: 'The tail reaches where the claws cannot.', special: 'Tail lance', sp: 'Instant long stab, then poison that keeps ticking.', st: { pow: 1.04, spd: 1.08, hp: 90, grd: .9 }, size: .98 },
  zephyrax: { name: 'Zephyrax', role: 'Sky tyrant', look: 'wyrm', boss: 1, note: 'A storm with a spine. It comes down when it feels like it.', special: 'Heavenfall', sp: 'Climbs out of reach, drops on the rival, then calls lightning down after itself.', st: { pow: 1.07, spd: 1.1, hp: 106, grd: 1.05 }, size: 1.24, sky: '#2b2a86' },
  duskmoth: { name: 'Duskmoth', role: 'Hexer', look: 'moth', note: 'Slows everything down and picks at what is left.', special: 'Eclipse dust', sp: 'A cloud that halves the rival’s speed for three seconds.', st: { pow: .97, spd: 1.1, hp: 102, grd: 1 }, size: 1 },
  longwei: { name: 'Longwei', role: 'Sovereign', look: 'dragon', note: 'A coiling sky dragon. Strong everywhere, quick nowhere.', special: 'Dragon pearls', sp: 'Spits three burning pearls down the ring, one after another.', st: { pow: 1.05, spd: .98, hp: 102, grd: 1.1 }, size: 1.06, colors: ['#d81f2a', '#1f6b4a', '#ffcf2e'] },
  riverjaw: { name: 'Riverjaw', role: 'Tidecaller', look: 'hellbender', note: 'A giant river salamander. Wide, soft and very hard to finish.', special: 'Undertow wave', sp: 'A wave rolls along the floor. It slows what it catches. Dash through it.', st: { pow: .96, spd: .93, hp: 114, grd: 1.15 }, size: 1.04, colors: ['#1877c9', '#0d3550', '#6ff2ff'] },
  emberskink: { name: 'Cinderling', role: 'Firebrand', look: 'salamander', note: 'A fire salamander. Gets in close and sets you alight.', special: 'Flame breath', sp: 'A cone of fire at close range that leaves the rival burning.', st: { pow: 1.04, spd: 1.1, hp: 93, grd: .9 }, size: 1, colors: ['#ff5a1f', '#231418', '#ffd23a'] },
  orchid: { name: 'Orchid', role: 'Duelist', look: 'mantis', note: 'A flower mantis. Looks gentle until the scythes open.', special: 'Petal storm', sp: 'Darts in, untouchable, and cuts four times.', st: { pow: .98, spd: 1.16, hp: 92, grd: .9 }, size: 1, colors: ['#ff77b0', '#fff0f6', '#8be04a'] },
  kabuto: { name: 'Kabuto', role: 'Juggernaut', look: 'beetle', note: 'A rhinoceros beetle. Shell like a car door.', special: 'Horn toss', sp: 'Charges low and flips the rival. Guards cannot stop it.', st: { pow: 1.04, spd: .87, hp: 106, grd: 1.2 }, size: 1.08, colors: ['#3b4bd8', '#171a2c', '#ffb02e'] },
  vorhelm: { name: 'Vorhelm', role: 'Dark lord', look: 'warlord', boss: true, note: 'You hear the breathing first.', special: 'Iron grip', sp: 'Lifts the rival by the throat from across the ring, squeezes, then throws them. Dash as the hand comes up.', st: { pow: 1.1, spd: .94, hp: 110, grd: 1.2 }, size: 1.14, sky: '#4a5a78' },
  hollowking: { name: 'Hollow King', role: 'Champion', look: 'king', note: 'Four arms, and patience.', special: 'Coronation', sp: 'Blades fall across the whole ring, one after another.', st: { pow: 1.12, spd: 1.0, hp: 125, grd: 1.2 }, size: 1.2, boss: true },
};

// ---- gimmicks: moving parts. `sim` is what it does to the spinning top, `clash` what it gives the avatar ----
export const GIMMICKS = {
  barrier: { name: 'Centrifuge Wall', rarity: 2, sim: 'At high spin, guards slide out and fill the notches, so hits glance off. They pull back in as it slows.', clash: 'The first hit you take in each clash does nothing.' },
  split: { name: 'Breakaway Core', rarity: 3, sim: 'Instead of bursting, the blade is fired at the rival and the core fights on alone.', clash: 'Once per battle, survive an empty spirit bar.' },
  coil: { name: 'Coil Spring', rarity: 2, sim: 'Winds up on the rail or at speed, then kicks the rival away on the next hit.', clash: 'Your first heavy in each clash lunges further and does 50% more.' },
  twist: { name: 'Sting Twist', rarity: 2, sim: 'Launches calm. Three solid hits twist the tip over to a grippy attack flat.', clash: 'Once hurt in a clash, you hit 20% harder.' },
  flip: { name: 'Flip Blade', rarity: 1, sim: 'Pick Upper or Smash before each launch. Upper lifts rivals, Smash drives them down.', clash: 'Upper: heavies launch further. Smash: heavies chew through guards.' },
  jaw: { name: 'Floating Jaw', rarity: 1, sim: 'A free-spinning ring soaks up hits. Get back half the spin each blow costs.', clash: 'Blocking costs no spirit at all.' },
  canopy: { name: 'Canopy', rarity: 1, sim: 'An umbrella edge sheds hits that would tip it over. Hard to topple.', clash: 'Specials do half damage to you.' },
  mail: { name: 'Rolling Mail', rarity: 2, sim: 'Loose steel balls and a sprung tip swallow big slams and take strain off the lock.', clash: 'Light hits do not interrupt your heavies.' },
};

// ---- blades: only the shape. Thickness follows from the metal so the weight stays playable ----
const B = (name, rarity, note, s) => ({ name, rarity, note, s: { depth: 1.2, rake: 0, edge: 1.1, inner: 15, bevel: 0, span: .6, heavy: 0, rim: 'bare', ...s } });
export const BLADES = {
  talon: B('Talon', 1, 'Three raked claws.', { lobes: 3, R: 24.6, depth: 2.6, rake: .62, edge: 1.5, bevel: 8, span: .74, wild: .25, seed: 3 }),
  rampart: B('Rampart', 1, 'Six low steps, nearly round.', { lobes: 6, R: 23.8, depth: .8, rake: -.35, inner: 14, bevel: -4 }),
  halo: B('Halo', 1, 'Weight pushed out to the rim.', { lobes: 9, R: 25, depth: .45, rake: -.6, inner: 16.5, span: .5 }),
  undertow: B('Undertow', 1, 'Rubber edge, spins left, steals spin.', { lobes: 4, R: 24.2, depth: .6, rake: -.5, rim: 'rubber', span: .72, left: 1 }),
  ripsaw: B('Ripsaw', 1, 'Eight chattering teeth.', { lobes: 8, R: 24.2, depth: 1.6, rake: .9, edge: 1.3, inner: 14, bevel: 5, span: .5, style: 'saw', wild: .3, seed: 2 }),
  lotus: B('Lotus', 1, 'Five soft petals.', { lobes: 5, R: 24.4, depth: 1.4, rake: -.15, bevel: 3, style: 'petal' }),
  twinhorn: B('Twinhorn', 2, 'Two enormous lobes.', { lobes: 2, R: 25, depth: 3.2, rake: .35, edge: 1.4, inner: 14.5, bevel: 12, span: .8 }),
  scythe: B('Scythe', 2, 'Four long hooks that drag.', { lobes: 4, R: 25, depth: 2.4, rake: .7, edge: 1.6, inner: 14.5, bevel: 4, span: .5, style: 'scythe' }),
  thorn: B('Thorn', 2, 'Seven spikes.', { lobes: 7, R: 24.6, depth: 2, rake: .4, edge: 2, inner: 14, span: .4, style: 'spike', wild: .4, seed: 4 }),
  gearwheel: B('Gearwheel', 2, 'Square teeth that lock on contact.', { lobes: 10, R: 24.4, depth: 1.3, edge: 1.3, inner: 14.5, span: .5, style: 'gear' }),
  tempest: B('Tempest', 2, 'Three swept wings.', { lobes: 3, R: 25.4, depth: 2.2, rake: .5, edge: 1.5, inner: 15, bevel: 10, span: .6, style: 'wing', wild: .3, seed: 5 }),
  shatterglass: B('Shardline', 3, 'Jagged random cuts.', { lobes: 6, R: 25, depth: 2.3, rake: .3, edge: 1.8, inner: 14, span: .5, style: 'shard', seed: 17, wild: .5 }),
  crescent: B('Crescent', 3, 'Four moons, wide open notches.', { lobes: 4, R: 25.4, depth: 2.5, rake: .55, edge: 1.7, inner: 14, bevel: -8, span: .5, style: 'cusp', wild: .35, seed: 12 }),
  warhead: B('Warhead', 3, 'Arrow points with one heavy lobe.', { lobes: 3, R: 25, depth: 2.7, rake: .3, edge: 1.6, inner: 14, bevel: -6, span: .6, heavy: .3, style: 'arrow' }),
  bulwark: B('Bulwark', 1, 'Eight blunt armour plates.', { lobes: 8, R: 24, depth: .9, inner: 14, span: .6, style: 'bump' }),
  anvilhead: B('Anvilhead', 1, 'Four square shoulders.', { lobes: 4, R: 24.2, depth: 1.3, rake: -.2, inner: 14, span: .8 }),
  razorwind: B('Razorwind', 1, 'Five hooked knives.', { lobes: 5, R: 24.6, depth: 1.7, rake: .75, edge: 1.6, inner: 14.5, bevel: 4, span: .45, style: 'hook', wild: .35, seed: 6 }),
  swallow: B('Swallow', 1, 'Three slim wings, swept right back.', { lobes: 3, R: 24.8, depth: 1.8, rake: .6, edge: 1.4, inner: 15, span: .5, style: 'wing', wild: .3, seed: 9 }),
  ironclad: B('Ironclad', 2, 'A rolling hull, no way in.', { lobes: 12, R: 24.4, depth: .6, inner: 14, span: .6, style: 'wave' }),
  mammoth: B('Mammoth', 2, 'Big lobe, small lobe, big lobe.', { lobes: 6, R: 25, depth: 2, edge: 1.3, inner: 14, bevel: 6, span: .7, style: 'duo' }),
  stiletto: B('Stiletto', 2, 'Six pairs of needle points.', { lobes: 6, R: 24.8, depth: 1.9, rake: .5, edge: 2.1, inner: 14.5, span: .3, style: 'twin' }),
  comet: B('Comet', 2, 'Four tongues of fire.', { lobes: 4, R: 25, depth: 2, rake: .6, edge: 1.5, inner: 14.5, bevel: 5, span: .5, style: 'flame', wild: .35, seed: 7 }),
  siege: B('Siege Engine', 3, 'Five battering rams.', { lobes: 5, R: 25.2, depth: 2.2, edge: 1.4, inner: 14, bevel: 8, span: .75, style: 'arrow' }),
  vector: B('Vector', 3, 'Three edges and nothing else.', { lobes: 3, R: 25.4, depth: 2.5, rake: .75, edge: 1.8, inner: 14.5, bevel: 5, span: .5, style: 'scythe', wild: .3, seed: 15 }),
  // ---- the rough lot: no two teeth alike, all of them balanced ----
  scrapjaw: B('Scrapjaw', 1, 'Five torn plates, welded back on.', { lobes: 5, R: 24.8, depth: 2.6, inner: 13.5, bevel: 4, style: 'cleaver', wild: .5, seed: 3 }),
  brokencrown: B('Broken Crown', 1, 'What is left of something bigger.', { lobes: 4, R: 24.8, depth: 2.6, inner: 13, bevel: -4, style: 'jag', wild: .55, seed: 11 }),
  briar: B('Briar', 1, 'Barbs on barbs.', { lobes: 6, R: 24.8, depth: 2.2, inner: 13.5, bevel: 3, style: 'barb', wild: .4, seed: 5 }),
  shiv: B('Shiv', 1, 'Snapped, not sharpened.', { lobes: 3, R: 24.8, depth: 2.5, inner: 13.5, bevel: 5, style: 'jag', wild: .4, seed: 23 }),
  chainfang: B('Chainfang', 2, 'Twelve uneven teeth. It does not cut so much as chew.', { lobes: 12, R: 24.8, depth: 1.9, inner: 13.5, bevel: 4, style: 'rip', wild: .3, seed: 8 }),
  voltedge: B('Voltedge', 2, 'Five forks of lightning.', { lobes: 5, R: 25.2, depth: 2.5, inner: 13.5, bevel: 6, style: 'bolt', wild: .4, seed: 14 }),
  stag: B('Stagbreaker', 2, 'Four antlers, none of them the same.', { lobes: 4, R: 25.2, depth: 2.9, inner: 13, bevel: 6, style: 'antler', wild: .45, seed: 9 }),
  grinder: B('Bonegrinder', 2, 'Built for a quarry. Escaped.', { lobes: 8, R: 25, depth: 2.1, inner: 13, bevel: 7, style: 'rip', wild: .5, seed: 31 }),
  raptor: B('Raptor', 3, 'Three feet, three claws on each.', { lobes: 3, R: 25.4, depth: 2.8, inner: 13.5, bevel: 8, style: 'rake3', wild: .3, seed: 6 }),
  faultline: B('Faultline', 3, 'It cracked once and nobody fixed it.', { lobes: 6, R: 25.4, depth: 2.8, inner: 13, bevel: 4, style: 'jag', wild: .7, seed: 42 }),
  executioner: B('Executioner', 3, 'Three cleavers and a grudge.', { lobes: 3, R: 25.4, depth: 3.0, inner: 13, bevel: 9, style: 'cleaver', wild: .45, seed: 19 }),
  hailstorm: B('Hailstorm', 3, 'Seven barbs flung out at random.', { lobes: 7, R: 25.4, depth: 2.5, inner: 13.5, bevel: 5, style: 'barb', wild: .7, seed: 27 }),
  // only: never drawn at random. You take it off the dragon.
  skyrend: B('Skyrend', 3, 'Three dragons, three fangs. Only Zephyrax carries one.', { lobes: 3, R: 25.4, depth: 2.6, rake: .6, edge: 1.8, inner: 14.5, bevel: 7, span: .55, style: 'drake', only: 1 }),
};

// ---- what each blade is drawn like. Looks only: the simulator keeps the real shape, so none of this changes a battle.
// body: a cross-section from body.js. h: millimetres of metal on top of half the real thickness. trim: the plastic on top, [style, count, height, sweep, width, reach, layers], stretched `tall` times.
const L = (cls, body, h, tall, [style, n, th, sweep, width, reach = .86, layers = 2]) => ({ cls, body, h, tall, trim: { style, n, h: th, sweep, width, reach, layers } });
export const LOOKS = {
  // tanks: thick, armoured, drawn in toward the tip
  rampart: L('heavy', 'bastion', 15, 2.2, ['shell', 6, 2.8, 0, 1]), bulwark: L('heavy', 'hull', 14.5, 2.2, ['scales', 4, 3, .1, 1]), anvilhead: L('heavy', 'anvil', 14, 1.9, ['gear', 4, 3.6, 0, .95]), gearwheel: L('heavy', 'tread', 14.5, 1.8, ['gear', 5, 3.4, 0, .85]), ironclad: L('heavy', 'dread', 15, 2, ['shell', 4, 3, 0, 1]),
  twinhorn: L('heavy', 'boulder', 14, 2.2, ['crown', 2, 4.4, 0, 1]), mammoth: L('heavy', 'boulder', 15, 2, ['claws', 3, 4, .1, 1]), warhead: L('heavy', 'dread', 13.5, 2.3, ['crown', 3, 4.2, 0, 1]), siege: L('heavy', 'bastion', 14.5, 2.2, ['crown', 5, 4, 0, .9]),
  // quick ones: a knife edge, everything swept back
  halo: L('sleek', 'razor', 6, .7, ['blossom', 5, 2.4, .5, .7]), scythe: L('sleek', 'whip', 7, .7, ['claws', 4, 2.8, 1, .55, .9, 1]), tempest: L('sleek', 'jet', 7, .7, ['wings', 3, 2.6, 1, .6, .8, 1]), ripsaw: L('sleek', 'whip', 7.5, .7, ['wings', 4, 3, .9, .6, .86]), razorwind: L('sleek', 'shuriken', 6.5, .7, ['flames', 5, 2.6, 1, .6, .92, 1]),
  swallow: L('sleek', 'jet', 6.5, .7, ['flames', 3, 2.8, 1, .7, .9]), stiletto: L('sleek', 'shuriken', 7, .7, ['claws', 6, 2.6, .8, .45, .95, 1]), comet: L('sleek', 'delta', 7, .7, ['flames', 4, 3, 1, .55, .8, 1]), vector: L('sleek', 'delta', 7.5, .7, ['wings', 3, 2.8, .9, .5, .8]),
  // rough, all three weights
  scrapjaw: L('heavy', 'wreck', 14.5, 2, ['gear', 5, 3.6, .1, .8, .84]), brokencrown: L('heavy', 'crag', 15, 2.3, ['crown', 4, 4.4, .1, .95, .84]), grinder: L('heavy', 'mauler', 15, 1.9, ['gear', 4, 3.4, .3, .8, .8]), executioner: L('heavy', 'wreck', 15, 2.3, ['claws', 3, 4.2, .3, .9, .84]),
  shiv: L('sleek', 'splinter', 7, .75, ['claws', 3, 3, .9, .6, .8, 1]), chainfang: L('sleek', 'splinter', 7.5, .7, ['flames', 6, 2.8, .9, .6, .8, 1]), voltedge: L('sleek', 'volt', 7.5, .8, ['wings', 5, 3, .8, .5, .8, 1]), hailstorm: L('sleek', 'volt', 7, .75, ['crown', 7, 3, .6, .7, .82, 1]),
  briar: L('mid', 'spine', 10.5, 1.9, ['claws', 6, 3.4, .5, .7, .84]), stag: L('mid', 'husk', 11, 2, ['crown', 4, 4, .2, .8, .82]), raptor: L('mid', 'husk', 10.5, 2, ['claws', 3, 4, .7, .8, .84]), faultline: L('mid', 'spine', 11, 2.1, ['flames', 6, 3.6, .4, .7, .82]),
  // the dragon's
  skyrend: L('drake', 'wyrm', 10.5, 1.5, ['flames', 3, 3.2, .8, .7, .56, 1]),
  // in between
  talon: L('mid', 'claw', 10, 1.9, ['flames', 3, 3.8, .5, .9]), lotus: L('mid', 'bell', 10, 2.1, ['blossom', 5, 3.4, .2, .95]), undertow: L('mid', 'turbine', 11, 1.7, ['scales', 4, 3.4, .4, 1]), crescent: L('mid', 'claw', 10.5, 1.9, ['claws', 4, 3.6, .7, .8]), thorn: L('mid', 'gem', 10, 2.1, ['crown', 7, 3.6, .1, .8]), shatterglass: L('mid', 'gem', 10.5, 1.8, ['wings', 6, 3.2, .3, .7]),
};

// The rough edge standing on each blade: [shape, how many, height, width, lean out]. `rough` is how uneven the plastic lobes are, 0 to 1. Both only drawn (upgrades.js).
const J = { rampart: ['slab', 9, .42, .42], bulwark: ['slab', 11, .36, .36], anvilhead: ['slab', 8, .5, .5], gearwheel: ['slab', 12, .4, .3], ironclad: ['shard', 10, .4, .3], twinhorn: ['horn', 8, .8, .34], mammoth: ['horn', 9, .72, .32], warhead: ['shard', 9, .66, .28], siege: ['slab', 10, .6, .4],
  halo: ['knife', 9, .26, .16], scythe: ['knife', 8, .4, .18], tempest: ['knife', 9, .42, .2], ripsaw: ['fang', 13, .34, .16], razorwind: ['knife', 10, .4, .18], swallow: ['knife', 6, .36, .22], stiletto: ['shard', 12, .4, .12], comet: ['fang', 8, .4, .2], vector: ['knife', 6, .5, .26], skyrend: ['horn', 9, .46, .2],
  talon: ['fang', 9, .56, .26], lotus: ['scale', 10, .4, .34], undertow: ['scale', 12, .36, .32], crescent: ['fang', 8, .56, .24], thorn: ['shard', 14, .56, .17], shatterglass: ['shard', 13, .66, .22],
  scrapjaw: ['slab', 11, .66, .4], brokencrown: ['shard', 12, .84, .3], grinder: ['fang', 16, .56, .28], executioner: ['slab', 9, .86, .46], shiv: ['shard', 10, .46, .18], chainfang: ['fang', 18, .36, .17], voltedge: ['knife', 11, .54, .2], hailstorm: ['shard', 15, .52, .15], briar: ['fang', 15, .56, .19], stag: ['horn', 11, .86, .25], raptor: ['fang', 11, .72, .28], faultline: ['shard', 15, .76, .23] };
const EVEN = { rampart: .3, bulwark: .3, halo: .3, lotus: .3, ironclad: .3, gearwheel: .35, swallow: .3, undertow: .35 }; for (const k of Object.keys(LOOKS)) { LOOKS[k].jag = J[k]; LOOKS[k].trim.rough = EVEN[k] ?? .6; }

// ---- metals: physics comes from the engine; `t` is the extra trait in a clash ----
export const TRAITS = {
  none: '', dense: 'Heavies hit 25% harder, but you move 4% slower.', light: 'You move 5% faster.', pull: 'Your heavies drag the rival in.', burn: 'Every third light hit sets them alight.', glass: 'You hit 16% harder and have 12 less spirit.',
  slick: 'Dashes go further and recover sooner.', hard: 'Your guard recovers twice as fast.', heal: 'Dents close up between battles, and you regain 4 spirit after each clash.', bounce: 'Every hit knocks them further.', eat: 'Your hits wear their guard down twice as fast.', glow: 'Rivals lose spirit just by standing close.', rich: 'Win 40% more scrap.',
};
const M = (k, rarity, t, note) => [k, { k, rarity, t, note, name: METALS[k].name }];
export const MATS = Object.fromEntries([
  M('zinc', 1, 'none', 'The standard casting. Honest and forgiving.'), M('aluminium', 1, 'light', 'Thick, light and stiff.'), M('steel', 1, 'none', 'Tough, takes a dent well.'), M('brass', 1, 'none', 'Rings beautifully. Middling at everything.'), M('oak', 1, 'light', 'It is wood.'), M('castiron', 1, 'hard', 'Rough and stubborn.'), M('copper', 1, 'hard', 'Grabs on contact.'), M('lead', 1, 'dense', 'Heavy and very soft.'),
  M('titanium', 2, 'burn', 'White sparks.'), M('magnesium', 2, 'light', 'Barely there. Quick to spin up.'), M('silver', 2, 'rich', 'Soft, heavy, pretty.'), M('bell', 2, 'hard', 'Stiff bronze that will not stop ringing.'), M('magnet', 2, 'pull', 'Pulls iron tops out of their orbit. Brittle.'), M('gallium', 2, 'eat', 'Soaks into aluminium and rots it.'), M('superball', 2, 'bounce', 'Gives back nearly everything it is given.'), M('carbonf', 2, 'light', 'Stiff and feather light.'), M('ice', 2, 'slick', 'No friction. No toughness either.'), M('marble', 2, 'glass', 'Stone. It will break one day.'), M('ferro', 2, 'burn', 'A lighter flint the size of a fist.'), M('concrete', 2, 'glass', 'Grinds whatever it touches.'),
  M('tungsten', 3, 'dense', 'Dense enough to ignore most rivals.'), M('gold', 3, 'rich', 'Absurdly heavy, absurdly soft.'), M('nitinol', 3, 'heal', 'Remembers its shape.'), M('glassy', 3, 'hard', 'Metallic glass. Bounces blows straight back.'), M('diamond', 3, 'glass', 'The hardest edge there is, until it cracks.'), M('osmium', 3, 'dense', 'The densest thing you can hold.'), M('uranium', 3, 'glow', 'Depleted. Mostly.'), M('carbide', 3, 'dense', 'Tool steel fears it.'),
  // coloured ones
  M('redbrass', 1, 'none', 'Dark red bronze. Casts well, looks like trouble.'), M('blued', 1, 'none', 'Spring steel, heated until it went deep blue.'), M('verdigris', 1, 'eat', 'Old bronze gone green. The crust comes off on whoever it hits.'), M('damascus', 1, 'hard', 'Two steels folded into one.'),
  M('cobalt', 2, 'hard', 'Bright blue, hard, and slow to wear.'), M('rosegold', 2, 'rich', 'Pink, dense and worth something.'), M('shakudo', 2, 'pull', 'Copper and gold, pickled purple.'), M('niobium', 2, 'light', 'Anodised violet. Quick on its feet.'), M('jade', 2, 'glass', 'Green stone. Tough, for a stone.'), M('obsidian', 2, 'glass', 'Black volcanic glass with an edge no steel can match.'),
  M('chromium', 3, 'slick', 'A mirror. Nothing gets a grip on it.'), M('tantalum', 3, 'dense', 'Blue-grey and very heavy.'), M('ruby', 3, 'glass', 'Grown in a furnace. Red all the way through.'),
]);
const T = (rarity, note) => ({ rarity, note });
export const TIPR = { ball: T(1), needle: T(1), flat: T(1), taper: T(1), orb: T(2), dash: T(2), rubber: T(2), bearing: T(3) };
export const CORER = { tri: 1, quad: 1, low: 1, penta: 2, high: 2, nona: 3 };

// ---- charms: kept for the whole run ----
export const CHARMS = {
  tape: { name: 'Grip tape', rarity: 1, note: 'Launch 5% faster.' }, metronome: { name: 'Metronome', rarity: 1, note: 'Every launcher gets easier: wider windows, fewer taps.' }, threadlock: { name: 'Thread lock', rarity: 1, note: 'Your lock holds 30% harder.' }, graphite: { name: 'Dry graphite', rarity: 1, note: 'Tip friction down 15%. Longer spin, less grip.' }, rimweight: { name: 'Rim weights', rarity: 2, note: '8% more spin energy.' },
  whetstone: { name: 'Whetstone', rarity: 1, note: 'Half of all dents are filed out after each battle.' }, coin: { name: 'Lucky coin', rarity: 1, note: '30% more scrap.' }, fourleaf: { name: 'Fourth capsule', rarity: 2, note: 'Pick from one more reward each time.' }, bell: { name: 'Overtime bell', rarity: 2, note: 'Clashes last 13 seconds.' }, fuse: { name: 'Short fuse', rarity: 2, note: 'Start every clash with half your special charged.' },
  leech: { name: 'Leech ring', rarity: 2, note: 'Steal twice as much spin from a clash you win.' }, quartz: { name: 'Blood quartz', rarity: 2, note: 'Winning a clash gives back 12 spirit.' }, mirror: { name: 'Pocket mirror', rarity: 2, note: 'Your parry window is twice as long.' }, ripcord: { name: 'Spare ripcord', rarity: 3, note: 'One extra life, right now.' },
};
export const TECHS = {
  flurry: { name: 'Flurry', rarity: 1, note: 'Light attacks do 30% more.' }, sledge: { name: 'Sledge', rarity: 1, note: 'Heavy attacks do 25% more.' }, quickstep: { name: 'Quickstep', rarity: 1, note: 'Dashes carry you 35% further.' }, wind: { name: 'Second wind', rarity: 1, note: '20 more spirit.' }, channel: { name: 'Channel', rarity: 2, note: 'Your special charges 40% faster.' }, overdrive: { name: 'Overdrive', rarity: 2, note: 'Your special does 35% more.' }, counter: { name: 'Counterstroke', rarity: 2, note: 'Hits on a parried rival do 60% more.' }, bulwark: { name: 'Stone stance', rarity: 2, note: 'Your guard takes 40% longer to break.' }, opener: { name: 'Opening blow', rarity: 2, note: 'Your first hit in each clash does double.' }, finisher: { name: 'Last word', rarity: 3, note: 'In the final three seconds you hit 35% harder.' },
};

export const STARTERS = [
  { id: 'redline', avatar: 'cinderhorn', name: 'Redline', gimmick: 'coil', blade: 'talon', metal: 'redbrass', core: 'tri', tip: 'flat', colors: ['#e8402a', '#1b1d22', '#ffc247'], trim: ['flames', 3, 3.8], line: 'Rides the wall, winds the spring, hits like a door.' },
  { id: 'tailwind', avatar: 'galewing', name: 'Tailwind', gimmick: 'flip', blade: 'ripsaw', metal: 'aluminium', core: 'quad', tip: 'taper', colors: ['#12a5b8', '#10242b', '#f6f1e1'], trim: ['wings', 4, 4.2], line: 'Choose your angle before every launch.' },
  { id: 'ironrow', avatar: 'palisade', name: 'Iron Row', gimmick: 'barrier', blade: 'rampart', metal: 'blued', core: 'quad', tip: 'ball', colors: ['#2f6fd0', '#e9edf2', '#ffd12e'], trim: ['shell', 6, 2.8], line: 'Let them come to you.' },
  { id: 'backwash', avatar: 'tidecoil', name: 'Backwash', gimmick: 'jaw', blade: 'undertow', metal: 'zinc', core: 'penta', tip: 'orb', colors: ['#5b2fae', '#17131f', '#57e0c8'], trim: ['scales', 4, 3.4], line: 'Spins the wrong way on purpose.' },
  { id: 'nightshift', avatar: 'stingshade', name: 'Night Shift', gimmick: 'twist', blade: 'lotus', metal: 'zinc', core: 'penta', tip: 'ball', colors: ['#2a2230', '#b4123c', '#ff8d3a'], trim: ['claws', 5, 3.4], line: 'Patient until it is hurt.' },
  { id: 'lamplight', avatar: 'duskmoth', name: 'Lamplight', gimmick: 'canopy', blade: 'halo', metal: 'zinc', core: 'penta', tip: 'needle', colors: ['#e9b8c9', '#3b2340', '#fff3d2'], trim: ['blossom', 5, 3], line: 'Stays up long after everyone else has fallen over.' },
  { id: 'jadecrown', avatar: 'longwei', name: 'Jade Crown', gimmick: 'coil', blade: 'thorn', metal: 'zinc', core: 'penta', tip: 'flat', colors: ['#d81f2a', '#1f6b4a', '#ffcf2e'], trim: ['crown', 5, 3.8], line: 'Circles high, then comes down like weather.' },
  { id: 'deepwater', avatar: 'riverjaw', name: 'Deepwater', gimmick: 'canopy', blade: 'undertow', metal: 'zinc', core: 'quad', tip: 'orb', colors: ['#1877c9', '#0d3550', '#6ff2ff'], trim: ['scales', 5, 3.2], line: 'Sits in the middle and lets the river come to you.' },
  { id: 'wildfire', avatar: 'emberskink', name: 'Wildfire', gimmick: 'twist', blade: 'talon', metal: 'zinc', core: 'tri', tip: 'flat', colors: ['#ff5a1f', '#231418', '#ffd23a'], trim: ['flames', 4, 3.8], line: 'Fast, hot and not built to last.' },
  { id: 'blossom', avatar: 'orchid', name: 'Petal Edge', gimmick: 'flip', blade: 'lotus', metal: 'zinc', core: 'penta', tip: 'taper', colors: ['#ff77b0', '#fff0f6', '#8be04a'], trim: ['blossom', 5, 3.4], line: 'Six petals, all of them sharp.' },
  { id: 'hornbreaker', avatar: 'kabuto', name: 'Horn Breaker', gimmick: 'mail', blade: 'rampart', metal: 'zinc', core: 'quad', tip: 'ball', colors: ['#3b4bd8', '#171a2c', '#ffb02e'], trim: ['claws', 3, 4], line: 'Heavy, stubborn, and it always gets under you.' },
];

export const ACTS = [
  { name: 'The Back Lot', pal: { floor: '#5a5096', body: '#0d0a1c', line: '#3ff5ff', glass: '#e8f1ff', rail: '#ff3fb4', mat: '#2a1670', sky: '#180b40' }, arenas: ['basin', 'ring', 'court'], boss: 'basin', ai: .16, rpm: .93 },
  { name: 'Rail Yard', pal: { floor: '#4a2c58', body: '#12091a', line: '#ff3fb4', glass: '#ffe8f4', rail: '#ffc857', mat: '#5a1450', sky: '#2c0a38' }, arenas: ['overdrive', 'velodrome', 'delta', 'classic'], boss: 'overdrive', ai: .42, rpm: .97 },
  { name: 'The Crown', pal: { floor: '#1f5a68', body: '#08181c', line: '#ffc857', glass: '#e8fdff', rail: '#3ff5ff', mat: '#3a1268', sky: '#10124a' }, arenas: ['hex', 'crater', 'turntable', 'court'], boss: 'hex', ai: .66, rpm: 1.0 },
];
// Waits on one node of a map until you beat it once, unless it is the boss there. It grows with the act it finds you in.
export const LEGEND = { rival: 'Zephyrax', title: 'lord of the high sky', name: 'Stormcrown', avatar: 'zephyrax', blade: 'skyrend', colors: ['#0a7450', '#0b2430', '#ffc93c'], trim: ['flames', 3, 3.2, 'glossy'],
  acts: [{ metal: 'steel', core: 'penta', tip: 'ball', gm: ['mail'], techs: [] }, { metal: 'titanium', core: 'penta', tip: 'orb', gm: ['mail', 'coil'], techs: ['overdrive'] }, { metal: 'nitinol', core: 'nona', tip: 'bearing', gm: ['mail', 'coil', 'canopy'], techs: ['overdrive', 'channel'] }] };
// One of these waits at the end of each act, drawn at random, never the same one twice in a run. `acts` is what it brings to the first, second and third.
export const BOSSES = [
  { id: 'marrow', twist: 'graves', rival: 'Marrow', title: 'keeper of the lot', name: 'Gravedigger', avatar: 'cinderhorn', blade: 'twinhorn', colors: ['#3c4a3a', '#e8dfc8', '#ff5a1f'], trim: ['crown', 2, 4.5],
    acts: [{ metal: 'castiron', core: 'quad', tip: 'flat', gm: ['mail'], techs: [] }, { metal: 'titanium', core: 'penta', tip: 'flat', gm: ['mail', 'twist'], techs: ['overdrive'] }, { metal: 'tungsten', core: 'nona', tip: 'dash', gm: ['mail', 'twist', 'split'], techs: ['overdrive', 'sledge'] }] },
  { id: 'vesper', twist: 'express', rival: 'Vesper Kline', title: 'never loses a rail', name: 'Night Express', avatar: 'stingshade', blade: 'tempest', colors: ['#f2b92f', '#191a1f', '#ffffff'], trim: ['wings', 3, 4.6],
    acts: [{ metal: 'steel', core: 'quad', tip: 'flat', gm: ['coil'], techs: [] }, { metal: 'titanium', core: 'penta', tip: 'dash', gm: ['coil', 'split'], techs: ['overdrive'] }, { metal: 'nitinol', core: 'nona', tip: 'dash', gm: ['coil', 'split', 'twist'], techs: ['overdrive', 'flurry'] }] },
  { id: 'hollow', rival: 'The Hollow King', title: 'undefeated', name: 'Last Orbit', avatar: 'hollowking', blade: 'crescent', colors: ['#141019', '#d8b24a', '#c81e5a'], trim: ['crown', 4, 5.5],
    acts: [{ metal: 'brass', core: 'quad', tip: 'ball', gm: ['mail'], techs: [] }, { metal: 'titanium', core: 'penta', tip: 'orb', gm: ['barrier', 'mail'], techs: ['overdrive'] }, { metal: 'tungsten', core: 'nona', tip: 'orb', gm: ['barrier', 'mail', 'split'], techs: ['overdrive'] }] },
  { id: 'vorhelm', rival: 'Lord Vorhelm', title: 'the iron breath', name: 'Total Eclipse', avatar: 'vorhelm', blade: 'executioner', colors: ['#22242c', '#3a3e4b', '#ff1f2e'], trim: ['wings', 3, 4.8, 'glossy'],
    acts: [{ metal: 'steel', core: 'quad', tip: 'ball', gm: ['jaw'], techs: [] }, { metal: 'titanium', core: 'penta', tip: 'orb', gm: ['jaw', 'barrier'], techs: ['overdrive'] }, { metal: 'chromium', core: 'nona', tip: 'orb', gm: ['jaw', 'barrier', 'coil'], techs: ['overdrive', 'channel'] }] },
  { id: 'zephyrax', ...LEGEND },
];
export const RIVALS = 'Bo Tanner,Ines Vale,Dex,Old Pim,Juno Marsh,Kit Abara,Sable,Rook Ellery,Tamsin,Milo Dray,Wren Castell,Hob,Zuri Falk,Pike,Odette Lunt,Cass,Nils Harrow,Fig,Greta Moss,Tuck'.split(',');
// Mini bosses. Two different ones wait side by side in the middle of each map; each has one trick and leaves something behind.
export const MINIS = {
  magnet: { rival: 'Dr. Lodestar', title: 'the Magnet Man', name: 'True North', avatar: 'palisade', blade: 'bulwark', metal: 'magnet', core: 'quad', tip: 'ball', gm: [], colors: ['#c81e3a', '#dfe6ee', '#2a58d8'], trim: ['gear', 4, 3.6], hp: .85, pow: .92, drop: { k: 'item', id: 'magnet' }, trick: 'His top drags yours in. Every second is contact.' },
  glass: { rival: 'Sister Vitrine', title: 'the Glass Duelist', name: 'Last Pane', avatar: 'orchid', blade: 'razorwind', metal: 'aluminium', core: 'penta', tip: 'flat', gm: [], colors: ['#bfefff', '#ffffff', '#5ac8fa'], trim: ['blossom', 5, 3.4, 'glossy'], hp: .78, pow: 1.55, drop: { k: 'move', id: 'cleave' }, trick: 'Hits half again as hard, but cannot take much back.' },
  mimic: { rival: 'Echo', title: 'the Mimic', name: 'Second You', gm: [], hp: 1.05, pow: 1, drop: { k: 'move', id: 'blink' }, trick: 'Wears your parts and fights with your moves.' },
  sleeper: { rival: 'Old Marrow Jr', title: 'the Sleeper', name: 'Do Not Wake', avatar: 'riverjaw', blade: 'siege', metal: 'castiron', core: 'penta', tip: 'ball', gm: [], colors: ['#31405c', '#a9b6d0', '#ffd23c'], trim: ['shell', 4, 4], hp: .82, pow: .85, drop: { k: 'item', id: 'anchor' }, trick: 'Sits still until the first clash. Then it wakes up.' },
};
export const EVENTS = [
  { id: 'capsule', title: 'A capsule machine, still plugged in', text: 'Someone has taped a note over the slot: “NO REFUNDS”. The capsules inside are not all the same weight.', opts: [{ t: 'Buy a random booster', cost: 20, go: 'booster' }, { t: 'Shake it', note: 'Half the time, free part. Half the time, it bites: lose 10 scrap.', go: 'shake' }, { t: 'Walk on', go: 'none' }] },
  { id: 'bet', title: 'Two kids and a chalk circle', text: 'They want a match for scrap. The smaller one is grinning in a way you do not like.', opts: [{ t: 'Take the bet', note: 'Fight a tougher rival now for double scrap and a rare reward.', go: 'elite' }, { t: 'Show them your launch', note: 'Gain 15 scrap.', go: 'scrap15' }] },
  { id: 'master', title: 'The old blader on the bench', text: 'He watches your top wobble and winces. “I can teach you something. It will cost you a little of what is in there.”', opts: [{ t: 'Learn a technique', note: 'Lose 8 maximum spirit, choose a technique.', go: 'learn' }, { t: 'Ask about the dents', note: 'He files out all your wear.', go: 'repair' }] },
  { id: 'heap', title: 'The scrap heap', text: 'Half a car, a church bell and something that sets off your compass.', opts: [{ t: 'Dig for a metal', note: 'Find a random metal. Your blade picks up some dents.', go: 'dig' }, { t: 'Fill your pockets', note: 'Gain 35 scrap.', go: 'scrap35' }] },
  { id: 'market', title: 'A stall with its shutter half down', text: 'Prize parts, no prices. The seller looks at you, not your scrap.', opts: [{ t: 'Pay with a life', note: 'Choose one of three prize parts.', go: 'marketLife', need: 'life' }, { t: 'Pay with your spirit', note: 'Lose 10 maximum spirit, choose one of three prize parts.', go: 'marketSpirit' }, { t: 'Keep walking', go: 'none' }] },
  { id: 'kid', title: 'A kid with a top made of bottle caps', text: 'She wants to build a real one and swears she will pay you back.', opts: [{ t: 'Give her 25 scrap', note: 'Two wins from now she brings you a prize part.', cost: 25, go: 'kid' }, { t: 'Give her a spare from your bag', note: 'Same promise.', go: 'kidbag', need: 'bag' }, { t: 'Wish her luck', go: 'none' }] },
  { id: 'wager', title: 'The wager ring', text: 'Both tops go on the table before anyone launches.', opts: [{ t: 'Stake a spare', note: 'A tough rival. Win a prize part, or lose a spare from your bag (30 scrap if the bag is empty).', go: 'wager', need: 'stake' }, { t: 'Just watch', note: 'Gain 10 scrap on side bets.', go: 'scrap10' }] },
  { id: 'broken', title: 'A condemned stadium', text: 'The floor is wrong and the lights still work. Somebody is waiting in it.', opts: [{ t: 'Play in the wreck', note: 'A strange arena. Double scrap and a better reward.', go: 'broken' }, { t: 'Strip the wiring', note: 'Gain 20 scrap.', go: 'scrap20' }] },
  { id: 'forge', title: 'A forge behind the tyre shop', text: 'The smith says anything can be better if something else goes in the fire.', opts: [{ t: 'Burn two spares', note: 'Choose one of three prize parts.', go: 'fuse', need: 'two' }, { t: 'Temper your metal', note: '40 scrap. Your blade is recast in a rarer metal and comes out clean.', cost: 40, go: 'temper', need: 'temper' }, { t: 'Warm your hands', note: 'He files out your dents while you wait.', go: 'repair' }] },
];
export const RAR = ['', 'Common', 'Rare', 'Prize'];
export { CORES, TIPS, METALS };
