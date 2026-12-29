// The story so far. Words only: game.js decides when they are told, and nothing here changes a rule.
// The Gyre fell and never stopped turning; what dies near it stays in the metal, and tops are cast from that metal. What keeps a top alive is spinnergy.
// The Crown Circuit is the biggest tournament there is. It is run by the Patron, whom nobody has seen in daylight. Lose, and his collectors take your top and drain it.
// The Five are his keepers. All that spinnergy goes down, under the Crown. Every top you beat first is one he does not get, and what was in it goes to yours.
// A beat: t the line, who is on screen ('mine', a starter's avatar or a boss id), shot: where the camera starts (SHOTS in game.js), host: the bound behind them, as a 'wedge' or a 'line'.
export const PROLOGUE = [
  { t: 'Something fell here once. It is still spinning. They named it the Gyre.', who: 'palisade', shot: 'low' },
  { t: 'What dies near it stays in the metal, so the smiths cast that metal into tops. What keeps one alive is called spinnergy.', who: 'tidecoil', shot: 'back', host: 'line' },
  { t: 'Every year the Crown Circuit pulls in every blader in the valley. One bracket. One Crown.', who: 'cinderhorn', shot: 'side' },
  { t: 'This year the losers are coming home with dead tops. Cold metal. Nobody in there.', who: 'orchid', shot: 'face', dark: 1 },
  { t: 'The man who runs it is called the Patron. He sits where the light does not reach, and he never claps.', who: 'hollow', shot: 'face', dark: 1 },
  { t: 'You have one top, and something inside it that has seen that man before.', who: 'longwei', shot: 'face', host: 'wedge' },
];
export const ACT_STORY = [
  [{ t: 'Open qualifiers. Anyone can enter, so everyone does. Chalk rings, borrowed tops, a man in a grey coat with a clipboard.', who: 'mine', shot: 'low' }, { t: 'Somebody loses across the lot. The man writes something down, and holds out his hand for the top.', who: 'mine', shot: 'face' }],
  [{ t: 'The knockout rounds. The old line ran straight to the Crown, and tonight the collectors’ train runs on it, full of quiet tops.', who: 'mine', shot: 'side' }, { t: 'Yours is louder than it was. Everything you beat is in there now, turning with it.', who: 'mine', shot: 'low' }],
  [{ t: 'The finals. You can feel the Gyre through the floor. It used to hum. Now it ticks.', who: 'mine', shot: 'low' }, { t: 'High up, behind the lights, somebody leans forward for the first time all year.', who: 'mine', shot: 'face' }],
];
export const ENDING = boss => [
  { t: `${boss} watches a top lie down, and for once it is not somebody else’s.`, who: 'mine', shot: 'low' },
  { t: 'Under the floor something cracks open. All over the valley, dead tops start to turn.', who: 'mine', shot: 'side' },
  { t: 'The seat behind the lights is empty. It is still warm.', who: 'mine', shot: 'face' },
  { t: 'What lives in your top looks at you, and waits for the next launch.', who: 'mine', shot: 'face', host: 'wedge' },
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
  riverjaw: ['Older than the river.', 'People at Stone River will tell you the frog is slow. It is not slow. It has simply seen how most things turn out.', 'It remembers the night the Gyre fell. If you ask what it was, it goes back under.'],
  emberskink: ['Do not pick it up.', 'It hatched in the ash at Ember Hollow, one week after the Foundry burned, and took the whole thing as a compliment.', 'It and the bull have met. The bull will not discuss it.'],
  orchid: ['The garden is a trap. It says so.', 'There is a sign at the Orchid Garden that reads “Please do not touch the flowers”. One of them is not a flower.', 'It duels because it likes the bow at the start. It is less interested in the end, which is usually quick.'],
  kabuto: ['Stubborn as a stump.', 'The Elder Stump was the biggest tree in the valley until the Gyre came down through it. The beetle was inside, and did not move.', 'It has still not moved, if you ask it. Everything else has.'],
  marrow: ['Keeper of the lot.', 'Marrow sweeps the Back Lot at closing and takes home whatever stopped spinning. Every top gets a grave, a marker and a kind word.', 'He says the ground there is full. He says that is what the glow is.'],
  vesper: ['Never loses a rail.', 'Vesper Kline drove the last train to the Crown, and was told at the platform that there would not be another one.', 'She turned the engine into a top. It leaves on time, and it does not stop for people on the track.'],
  hollow: ['Undefeated.', 'He won the Crown on his first night and never picked his top back up. It is still going, thirty years on, somewhere under the throne.', 'A top that never stops needs something to turn on. Look at how much of him is left.'],
  vorhelm: ['The iron breath.', 'Lord Vorhelm came to the Black Bridge to stop the Gyre for good. He stood too close to it for too long.', 'He still means to stop it. He has started with everything else.'],
  zephyrax: ['Lord of the high sky.', 'It was up there before the Gyre fell. There are people who think it was chasing it.', 'It comes down when something hits hard enough to hear. Lately it has been coming down more often.'],
};
