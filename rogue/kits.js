// What makes each avatar its own fighter: its light string, its heavy, its signature (a gauge with a rule behind it) and the quick time event on its special.
// Also the fighting styles tough rivals carry, the tricks bosses bring, and the rules that change from one clash of a battle to the next.
// Frames at 60 a second: s startup, a active, r recovery. Poses live in anim.js, effects in fx.js.
const L = (s, a, r, reach, dmg, x = {}) => ({ s, a, r, reach, dmg, hs: 17, bs: 11, kb: .13, gd: 9, m: 9, pose: 'l1', ...x });
const E = (s, a, r, reach, dmg, x = {}) => L(s, a, r, reach, dmg, { pose: 'l3', hs: 26, bs: 14, kb: .5, gd: 14, m: 13, big: 1, ...x });      // the last of a string
const H = (s, a, r, reach, dmg, x = {}) => ({ s, a, r, reach, dmg, hs: 32, bs: 19, kb: .62, gd: 42, m: 18, big: 2, step: .16, pose: 'h', ...x });
const l2 = { pose: 'l2' };
// qte: mash (n presses), alt (n presses, light and heavy in turn), time (press as the ring closes, on each beat), seq (n keys in order), hold (hold heavy, let go in the band)
export const KITS = {
  cinderhorn: { el: 'fire', light: ['Hook and gore', [L(7, 3, 9, 8, 6), L(7, 3, 10, 8.2, 6, l2), E(10, 4, 18, 9, 10)]], heavy: ['Earthbreaker', H(21, 5, 22, 9.4, 15)],
    sig: { name: 'Stoke', note: 'Walking and dashing forward stokes the fire, and so does trading blows. When it is full your next heavy burns, cannot be interrupted and hits 45% harder.' }, qte: { kind: 'mash', key: 'l', n: 9, len: 80, say: 'Stoke the fire' } },
  galewing: { el: 'wind', light: ['Four talons', [L(4, 3, 7, 8.2, 3.9), L(4, 3, 7, 8.2, 3.9, l2), L(5, 3, 8, 8.4, 3.9), E(7, 4, 15, 9, 7.5, { step: .1 })]], heavy: ['Talon dive', H(17, 5, 19, 10, 12.5, { step: .3 })],
    sig: { name: 'Pinfeathers', pips: 6, note: 'Every light hit leaves a feather stuck in the rival, up to six. Land a heavy and they all tear loose at once.' }, qte: { kind: 'seq', n: 4, len: 100, say: 'Loose the volley' } },
  palisade: { el: 'force', light: ['Sword and rim', [L(6, 3, 9, 8, 6), E(9, 4, 16, 8.4, 9, { gd: 20 })]], heavy: ['Shield bash', H(17, 4, 21, 8.8, 11, { gd: 46 })],
    sig: { name: 'Stored force', note: 'The shield keeps what it blocks. A parry stores twice as much. Your next heavy gives it all back, and a full shield goes through guards.' }, qte: { kind: 'time', key: 'h', beats: [52], win: 4, say: 'Drop the gate' } },
  tidecoil: { el: 'tide', light: ['Running water', [L(6, 3, 9, 9, 4.8), L(6, 3, 9, 9, 4.8, l2), E(8, 4, 16, 9.4, 7.5)]], heavy: ['Coil lash', H(19, 5, 20, 10.4, 12.5, { pull: 1 })],
    sig: { name: 'Tide', note: 'The tide rises and falls on its own. Hits at high tide do 35% more and heal you. Pick your moment.' }, qte: { kind: 'time', key: 'l', beats: [40, 76], win: 6, say: 'Ride the swell' } },
  stingshade: { el: 'venom', light: ['Pincer, pincer, tail', [L(5, 3, 8, 7.6, 4.8), L(5, 3, 8, 7.8, 4.8, l2), E(7, 3, 15, 10.6, 8)]], heavy: ['Tail spike', H(18, 3, 21, 11.4, 12.5)],
    sig: { name: 'Ambush', note: 'For a moment after every dash you are in the shade. Strike from it for 55% more damage, and poison.' }, qte: { kind: 'time', key: 'h', beats: [38], win: 3, say: 'Find the gap' } },
  duskmoth: { el: 'dust', light: ['Wing beats', [L(6, 4, 9, 8.4, 4.7), L(6, 4, 9, 8.4, 4.7, l2), E(8, 6, 15, 9, 8)]], heavy: ['Wing gale', H(18, 6, 20, 9.8, 12, { kb: .9 })],
    sig: { name: 'Hanging dust', pips: 3, note: 'The last beat of a string and every heavy leave dust in the air. Rivals inside it slow down, and you hit slowed rivals 20% harder.' }, qte: { kind: 'time', key: 'l', beats: [36, 66, 96], win: 7, say: 'Beat the wings' } },
  longwei: { el: 'jade', light: ['Cloud claws', [L(5, 3, 9, 8.2, 5), L(6, 3, 9, 8.6, 5, l2), E(9, 4, 16, 9, 8.5)]], heavy: ['Pearl cast', H(16, 4, 20, 8.8, 9.5)],
    sig: { name: 'The pearl', note: 'Your heavy throws the pearl. It flies out, turns and comes back, hitting both ways. Catch it for special meter. You cannot throw it again until it is home.' }, qte: { kind: 'time', key: 'h', beats: [40, 64, 84], win: 6, say: 'Light the pearls' } },
  riverjaw: { el: 'water', light: ['Slap and snap', [L(7, 4, 10, 8.6, 6.5), E(9, 4, 16, 8.8, 9.5)]], heavy: ['Belly drop', H(23, 5, 22, 9.6, 15)],
    sig: { name: 'Soak', note: 'More than half of every hit you take only soaks in. Hit back before it sinks and you win that spirit back.' }, qte: { kind: 'mash', key: 'h', n: 8, len: 80, say: 'Raise the river' } },
  emberskink: { el: 'ember', light: ['Quick bites', [L(4, 2, 7, 7.4, 3.6), L(4, 2, 7, 7.5, 3.6, l2), L(4, 2, 7, 7.6, 3.6), E(6, 4, 14, 8, 6.5)]], heavy: ['Tail whip', H(16, 5, 18, 9, 11)],
    sig: { name: 'Heat', note: 'Every hit makes you hotter, and hotter hits harder, up to 40%. Land a heavy to vent it as fire. Let it fill and you burn yourself.' }, qte: { kind: 'hold', key: 'h', band: [.68, .9], len: 110, say: 'Breathe in' } },
  orchid: { el: 'petal', light: ['First, second, third', [L(5, 3, 10, 8.4, 4.6), L(5, 3, 10, 8.6, 4.6, l2), E(6, 4, 15, 9, 8)]], heavy: ['Cross reap', H(17, 5, 19, 9.6, 13)],
    sig: { name: 'Bloom', pips: 4, note: 'Press the next light just as the last one lands, not before, and a petal opens. Petals add damage. With all four, your heavy bursts into bloom.' }, qte: { kind: 'seq', n: 5, len: 110, say: 'Dance' } },
  kabuto: { el: 'horn', light: ['Shell and shoulder', [L(7, 4, 9, 8.2, 7.5), E(9, 4, 17, 8.8, 12)]], heavy: ['Horn lift', H(19, 5, 20, 9.2, 15.5)],
    sig: { name: 'Dig in', note: 'Hold heavy to dig in. Hits do not stop you while you hold, and the longer you wait the harder the horn comes up, to 70% more.' }, qte: { kind: 'alt', n: 10, len: 90, say: 'Get under them' } },
  hollowking: { el: 'gold', light: ['Four hands', [L(6, 3, 8, 8.4, 5), L(6, 3, 9, 8.6, 5, l2), E(9, 4, 17, 9.2, 9)]], heavy: ['Verdict', H(22, 5, 22, 10, 15)],
    sig: { name: 'Echo', note: 'Every swing comes twice. The second one arrives a moment later, on its own. Below half spirit it hits harder.' }, qte: { kind: 'seq', n: 5, len: 110, say: 'Take the crown' } },
  vorhelm: { el: 'dread', light: ['Cold strokes', [L(7, 3, 9, 9, 5.5), L(7, 3, 9, 9.2, 5.5, l2), E(9, 4, 17, 9.8, 9.5)]], heavy: ['Execution', H(22, 5, 22, 10.4, 15)],
    sig: { name: 'Dread', note: 'Fear builds while you stay away from him, and eats your special. When it fills he drags you across the ring.' }, qte: { kind: 'hold', key: 'h', band: [.7, .9], len: 110, say: 'Close the hand' } },
  zephyrax: { el: 'storm', light: ['Gale claws', [L(5, 3, 8, 8.8, 5), L(5, 3, 9, 9, 5, l2), E(8, 4, 16, 9.6, 9)]], heavy: ['Thunder tail', H(20, 5, 21, 10.6, 14.5)],
    sig: { name: 'Eye of the storm', note: 'The sky marks the floor under you, then strikes it. Keep moving.' }, qte: { kind: 'time', key: 'h', beats: [40, 70], win: 5, say: 'Call it down' } },
};
// tough rivals fight in a style, bosses who borrow an avatar have a trick of their own. `tip` tells the player what to do about it.
export const TWISTS = {
  iron: { name: 'Ironclad', tip: 'Lights do not make them flinch until their guard has been broken or a heavy lands.' },
  grudge: { name: 'Grudge', tip: 'Below half spirit they hit 30% harder and move faster.' },
  counter: { name: 'Counterpuncher', tip: 'Block one of theirs, never the other way round: after they block, their next hit does 50% more.' },
  feint: { name: 'Trickster', tip: 'Their heavies come late. Do not parry on the first twitch.' },
  siphon: { name: 'Siphon', tip: 'Every hit they land steals some of your special.' },
  graves: { boss: 1, name: 'Open graves', tip: 'The floor glows, then erupts, one grave after another. Keep walking.' },
  express: { boss: 1, name: 'Express line', tip: 'When the whistle goes, the train is coming. Parry it or dash through it.' },
};
export const STYLES = ['iron', 'grudge', 'counter', 'feint', 'siphon'];
// from the second clash of a battle on, the ring changes the rules for both sides
export const RULES = {
  charged: { name: 'Overcharge', note: 'Both start with a full special', meter: 100 },
  brittle: { name: 'Glass guard', note: 'Guards crack twice as fast', gd: 2 },
  hands: { name: 'Heavy weather', note: 'Heavies hit 35% harder and launch', heavy: 1.35 },
  blur: { name: 'Double time', note: 'Everyone moves 25% faster', spd: 1.25 },
  blood: { name: 'Blood up', note: 'All damage up by a quarter', dmg: 1.25 },
  rails: { name: 'Live rails', note: 'Being knocked into the edge shocks you', rails: 1 },
};
// what to do about it, told to whoever is about to fight one
export const VERSUS = {
  cinderhorn: 'Do not let it walk you down. Once its horns burn, guard or dash, never trade.',
  galewing: 'Its heavy sets off every feather stuck in you. Save your dash for it.',
  palisade: 'Hitting its shield only arms it. Bait the bash, then punish.',
  tidecoil: 'Back off while its tide is high, press when it falls.',
  stingshade: 'Guard after it dashes. That is when it bites.',
  duskmoth: 'Fight outside the dust.',
  longwei: 'The pearl comes back. Mind your back foot.',
  riverjaw: 'Keep hitting. Give it a moment and it wins its spirit back.',
  emberskink: 'The longer it is on you the harder it hits. Knock it off.',
  orchid: 'Hit it to knock its petals off.',
  kabuto: 'Hits will not stop it once it digs in. Dash clear before the horn comes up.',
  hollowking: 'Every swing comes twice. Keep guarding after the first.',
  vorhelm: 'Stay close. Distance feeds the dread.',
  zephyrax: 'When the floor lights up, move.',
};
