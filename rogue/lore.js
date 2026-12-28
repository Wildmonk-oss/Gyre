// The story so far. Words only: game.js decides when they are told, and nothing here changes a rule.
// The Gyre fell, it is still turning, and what dies near it stays in the metal. Tops are cast from it. The Five hold the Crown, built on the spot. The Gyre is slowing.
// A beat: t the line, who is on screen ('mine', a starter's avatar or a boss id), shot: where the camera starts (SHOTS in game.js), host: the bound behind them, as a 'wedge' or a 'line'.
export const PROLOGUE = [
  { t: 'Something fell here once. It is still spinning.', who: 'palisade', shot: 'low' },
  { t: 'They named it the Gyre. Whatever died near it went into the metal, and stayed.', who: 'tidecoil', shot: 'back', host: 'line' },
  { t: 'So the smiths cast that metal into tops. While a top turns, the thing inside it sleeps. Hit it hard enough and it gets up.', who: 'cinderhorn', shot: 'side' },
  { t: 'They built a stadium over the place and called it the Crown. Five keepers hold it now.', who: 'hollow', shot: 'face', dark: 1 },
  { t: 'The Gyre is slowing down. When it stops, everything bound to it stops too.', who: 'zephyrax', shot: 'side', dark: 1 },
  { t: 'You have one top, and something inside it that wants to go home.', who: 'longwei', shot: 'face', host: 'wedge' },
];
export const ACT_STORY = [
  [{ t: 'Nobody owns the Back Lot, so everybody plays there. Chalk rings, borrowed tops, scrap for stakes.', who: 'mine', shot: 'low' }, { t: 'The road to the Crown starts with whoever is holding the gate tonight.', who: 'mine', shot: 'face' }],
  [{ t: 'The old line ran straight to the Crown. When the trains stopped, somebody bent the rails into rings.', who: 'mine', shot: 'side' }, { t: 'The metal still remembers where it was going.', who: 'mine', shot: 'low' }],
  [{ t: 'The Crown. You can feel the Gyre through the floor.', who: 'mine', shot: 'low' }, { t: 'It used to hum. Now it ticks.', who: 'mine', shot: 'face' }],
];
export const ENDING = boss => [
  { t: `${boss} watches a top lie down, and for once it is not somebody else’s.`, who: 'mine', shot: 'low' },
  { t: 'Under the floor, the Gyre picks up. One turn. Then another.', who: 'mine', shot: 'side' },
  { t: 'What lives in your top hears it. It could go home now.', who: 'mine', shot: 'face' },
  { t: 'It looks at you instead, and waits for the next launch.', who: 'mine', shot: 'face', host: 'wedge' },
];
// what a keeper says before the launch
export const SAYS = {
  marrow: 'I bury every top that stops here. Yours has a plot already.',
  vesper: 'You are standing on my line.',
  hollow: 'Thirty years. One launch. Mine has not come down yet.',
  vorhelm: 'Do not struggle. Everything slows down in the end.',
  zephyrax: 'It says nothing. Your ears pop.',
};
// one short line for the opening reel, then the full entry
export const LEGENDS = {
  cinderhorn: ['It died with the furnace lit.', 'The Foundry kept one bull to turn the big bellows. The night the Gyre’s metal was first poured, the roof came in, and it held the beam up until the last smith was out.', 'It is still pushing. Most of what stands in front of it is not a beam, but nobody has managed to explain that.'],
  galewing: ['It never learned to land.', 'Sky Roost is the tallest thing left standing, and the raptors nest there because the wind off the Gyre never stops. This one flew a ring around it for nine days on a bet.', 'Nobody remembers who took the other side. It would like a rematch.'],
  palisade: ['The last guard at a gate that is gone.', 'When the Bastion was abandoned, the order to stand down went to everyone except the knight at the north gate.', 'There is no gate now, and no north wall. The knight has decided the gate is wherever it happens to be standing.'],
  tidecoil: ['It takes back what the water lost.', 'The Drowned Court was a real court once, with judges. The river rose during a trial, and the serpent in the moat finished the case.', 'It drinks spirit the way it drank the verdict: slowly, and without looking sorry.'],
  stingshade: ['Patient. Mostly.', 'In the Sting Dunes, people shake out their boots twice. This is why.', 'It waited forty years under one stone for one man. When he finally came back he was old, and brought it water. It has been in a strange mood since.'],
  duskmoth: ['It followed the wrong light.', 'The Moth Conservatory was built to study what the Gyre did to small things. The answer was that it made them large.', 'It took the glow at the bottom of the crater for the moon. It still thinks so, and still wants to get closer.'],
  longwei: ['It was a statue first.', 'The masons at the Dragon Gate carved it to frighten off thieves, and set a splinter of the Gyre in its mouth for a pearl.', 'The thieves took everything except the pearl. It has been looking for them ever since, very politely.'],
  riverjaw: ['Older than the river.', 'People at Stone River will tell you the salamander is slow. It is not slow. It has simply seen how most things turn out.', 'It remembers the night the Gyre fell. If you ask what it was, it goes back under.'],
  emberskink: ['Do not pick it up.', 'It hatched in the ash at Ember Hollow, one week after the Foundry burned, and took the whole thing as a compliment.', 'It and the bull have met. The bull will not discuss it.'],
  orchid: ['The garden is a trap. It says so.', 'There is a sign at the Orchid Garden that reads “Please do not touch the flowers”. One of them is not a flower.', 'It duels because it likes the bow at the start. It is less interested in the end, which is usually quick.'],
  kabuto: ['Stubborn as a stump.', 'The Elder Stump was the biggest tree in the valley until the Gyre came down through it. The beetle was inside, and did not move.', 'It has still not moved, if you ask it. Everything else has.'],
  marrow: ['Keeper of the lot.', 'Marrow sweeps the Back Lot at closing and takes home whatever stopped spinning. Every top gets a grave, a marker and a kind word.', 'He says the ground there is full. He says that is what the glow is.'],
  vesper: ['Never loses a rail.', 'Vesper Kline drove the last train to the Crown, and was told at the platform that there would not be another one.', 'She turned the engine into a top. It leaves on time, and it does not stop for people on the track.'],
  hollow: ['Undefeated.', 'He won the Crown on his first night and never picked his top back up. It is still going, thirty years on, somewhere under the throne.', 'A top that never stops needs something to turn on. Look at how much of him is left.'],
  vorhelm: ['The iron breath.', 'Lord Vorhelm came to the Black Bridge to stop the Gyre for good. He stood too close to it for too long.', 'He still means to stop it. He has started with everything else.'],
  zephyrax: ['Lord of the high sky.', 'It was up there before the Gyre fell. There are people who think it was chasing it.', 'It comes down when something hits hard enough to hear. Lately it has been coming down more often.'],
};
