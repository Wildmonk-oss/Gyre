// Rings: worn on the hand you launch with. Nothing here touches a fight. They bend everything round it: prices, drops, the map, your scrap.
// Five fingers, five rings. Any more wait in the pouch, and you can swap them whenever you are not in a match.
// band, gem: colours. cut: the shape of the stone. from: the only person who has it
const R = (name, rarity, note, band, gem, cut, x = {}) => ({ name, rarity, note, band, gem, cut, ...x });
export const FINGERS = 5;
export const RINGS = {
  penny: R('Penny band', 1, 'After every battle you gain 1 scrap for every 10 you hold, up to 10.', '#c9793f', '#e8a06a', 'coin'),
  coin: R('Lucky coin', 1, 'Win 30% more scrap.', '#ffc21a', '#ffe27a', 'coin'),
  road: R('Road ring', 1, '12 scrap at every stop that is not a battle.', '#8d97a6', '#4da3ff', 'square'),
  magpie: R('Magpie ring', 1, 'Breaking parts down gives you half as much scrap again.', '#2b2d38', '#dfe6ee', 'drop'),
  mender: R('Whetstone ring', 1, 'Half of your dents come out after every battle.', '#c3cad4', '#7f8894', 'square'),
  steady: R('Steady hand', 1, 'Every launcher gets easier: wider windows, fewer taps.', '#3a2a20', '#2fd39a', 'round'),
  scout: R(
    'Spyglass ring',
    1,
    'The map shows who waits at every battle you can reach, and what kind of top they lead with.',
    '#d9a23a',
    '#7fe8ff',
    'eye',
  ),
  cap: R('Bottle cap ring', 1, '6 scrap for every win. Pip checked it nine times.', '#e8402a', '#fff4d6', 'coin', { from: 'pip' }),
  haggle: R('Haggler’s band', 2, 'Everything in a shop costs 20% less.', '#ffc21a', '#ff7a2e', 'round'),
  again: R('Second look', 2, 'Once after every battle, send the rewards back and see new ones.', '#c3cad4', '#ff4fa0', 'eye'),
  loaded: R('Loaded ring', 2, 'Rare and prize parts turn up more often, everywhere.', '#efe7d3', '#17181c', 'square'),
  student: R('Student’s ring', 2, 'Kaito charges you half.', '#7a1420', '#ffc21a', 'round'),
  clover: R('Fourth capsule', 2, 'Choose from 4 rewards after a win instead of 3.', '#2fae5b', '#c8ffd8', 'drop'),
  ticket: R('Conductor’s ring', 2, 'Once in every act, go to any stop in the next row.', '#2fd39a', '#0b2430', 'square'),
  tinker: R('Tinker’s ring', 2, 'Build two of a thing and keep the one you like.', '#4da3ff', '#dfe6ee', 'square'),
  widow: R('Widow’s ring', 3, 'Once in every act, a match you lose costs no life.', '#17181c', '#c8102e', 'drop'),
  signet: R('Patron’s signet', 3, 'Take two rewards from tough rivals, mini bosses and bosses.', '#ffc21a', '#ff2b3a', 'square'),
  garnet: R('Blood garnet', 2, 'Everything you give Doctor Sable counts for one more.', '#3a0a18', '#ff2b4a', 'drop', { from: 'sable' }),
  opal: R('Cracked opal', 3, 'Every reward is one step rarer. You only ever see two.', '#8b5bff', '#e8fbff', 'round', { from: 'sable' }),
};
// what a charm that is a ring now used to be called, for saves from before
export const WAS = { whetstone: 'mender', coin: 'coin', fourleaf: 'clover', metronome: 'steady' };
