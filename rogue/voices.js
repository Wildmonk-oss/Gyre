// The spirits, in their own words. play: how I fight. who: who I get on with. want: what to build under me. yes, no, meh: what I think of a part you hold up.
// fav: the number it cares about. gm: gimmicks it asks for by name. win, lose: after a match. last: when there is one life left.
import { GIMMICKS, OWN } from './data.js';
import { BIT_TYPE } from './xparts.js';
import { VOICE } from './lore.js';
export const TALK = {
  cinderhorn: {
    fav: 'bite',
    gm: ['stage', 'fused'],
    play: 'I walk at them. They hit me, I keep walking. Every heavy I land sends them somewhere they did not want to go.',
    who: 'If you hate waiting, good. So do I. If you back off, I will be embarrassed for both of us.',
    want: 'Give me an attack bit and something with teeth. I will spin out early. They will be gone earlier.',
    yes: ['Yes. That one is going to hurt somebody.', 'Bolt it on. Now.'],
    no: ['What is this for? Hiding?', 'It is soft. Put it back.'],
    meh: 'Fine. I will hit them with it.',
    win: 'Told you. Forward.',
    lose: 'I did not lose. I ran out of ring.',
    last: 'One left? Then we stop being gentle.',
  },
  galewing: {
    fav: 'stamina',
    gm: ['split', 'canopy'],
    play: 'I stay out of reach and throw feathers until they are annoyed. Annoyed people make mistakes. Then I dive.',
    who: 'You need patience and good feet. If you like brawling in the middle, ask the bull.',
    want: 'Long spin and a light touch. If it splits in the air I will be very pleased with you.',
    yes: ['Light. Quick. Whoever made this has seen a sky.', 'That keeps me up longer. Everything good happens up there.'],
    no: ['You want me to fly in that?', 'I would have to land more. No.'],
    meh: 'It will not slow me down.',
    win: 'I do not think they saw where that came from.',
    lose: 'They caught a wing. Once. It will not happen twice.',
    last: 'High and careful, this time.',
  },
  palisade: {
    fav: 'burst',
    gm: ['fused', 'barrier', 'ratch'],
    play: 'I put the shield up. They tire themselves on it. When they stop to breathe, I hit them one time, properly.',
    who: 'You will like me if you like being right more than being fast.',
    want: 'Heavy metal, a defence bit, and a lock that does not rattle. One piece would be best. I dislike moving parts.',
    yes: ['Solid. I approve.', 'That will hold.'],
    no: ['It rattles.', 'I would feel a draught.'],
    meh: 'It will serve.',
    win: 'The wall is still here.',
    lose: 'There was a gap. I have found it.',
    last: 'We hold here.',
  },
  tidecoil: {
    fav: 'stamina',
    gm: ['coil', 'jaw'],
    play: 'They guard, I grab. They stop guarding, I grab harder. Everyone gets pulled under in the end.',
    who: 'You should enjoy it when somebody thinks they are safe.',
    want: 'Spin that lasts and a bit that glides. I need to be there at the end, that is all.',
    yes: ['Oh, that is smooth.', 'More time to squeeze. Lovely.'],
    no: ['It thrashes about. I do not thrash.', 'That drowns us before it drowns them.'],
    meh: 'I can wrap around it.',
    win: 'They stopped struggling. They all do.',
    lose: 'A wave goes out. Watch what it does next.',
    last: 'Deep breath. Hold it.',
  },
  stingshade: {
    fav: 'bite',
    gm: ['twist', 'split'],
    play: 'I am behind them. I cut twice and I am gone. If they are looking at me, something went wrong.',
    who: 'Fast hands. No nerves. Mash and you will lose, and I will let you.',
    want: 'Low and quick, on an attack bit. Sharp edges. Do not weigh me down, I will notice.',
    yes: ['Sharp. Finally.', 'I can do a lot of harm with that.'],
    no: ['Too heavy. I would arrive after the fight.', 'Give it to the turtle in armour.'],
    meh: 'I have killed with worse.',
    win: 'Done. Do not make a speech.',
    lose: 'You stood still. I felt it.',
    last: 'Then we do not get seen at all.',
  },
  duskmoth: {
    fav: 'stamina',
    gm: ['canopy', 'mail'],
    play: 'I leave dust, and it stays. Soon there is nowhere to stand that is not mine. I hardly have to touch them.',
    who: 'You like a crowded room and knowing where the door is.',
    want: 'Anything balanced that keeps turning. The longer we spin, the more of the ring is ours.',
    yes: ['It hums. Can you hear it? I like it.', 'Pretty. It will stay lit a long time.'],
    no: ['It burns out so quickly.', 'It is all noise and no glow.'],
    meh: 'I will get used to it.',
    win: 'They walked right into it. It was so pretty.',
    lose: 'The light moved. I followed the wrong one.',
    last: 'It is getting dark. That is all right.',
  },
  longwei: {
    fav: 'weight',
    gm: ['stage', 'jaw'],
    play: 'Good day. Then I hit them from much further away than they expected. The pearl finishes the conversation.',
    who: 'Somebody who keeps the right distance, and saves the big one for when it matters.',
    want: 'A little of everything and some weight behind it. Balance is a kind of manners.',
    yes: ['How generous. I accept.', 'That is well made. It has presence.'],
    no: ['Thank you. No.', 'I have been carved better than that.'],
    meh: 'It would be rude to refuse.',
    win: 'Thank you for the match. Do sit down.',
    lose: 'They were very good. I shall be better.',
    last: 'Then let us make it a proper one.',
  },
  riverjaw: {
    fav: 'weight',
    gm: ['mail', 'roller'],
    play: 'Take the hit. Heal a bit. Let them come closer. They always come closer. Then, snap.',
    who: 'New here? Start with me. I am very hard to kill and I do not mind if you are slow.',
    want: 'Weight. Something that rolls with a hit. I am not going anywhere, so make sure of it.',
    yes: ['Heavy. Good. Heavy is friendly.', 'Hm. Feels like a good stone.'],
    no: ['The river would have that off me in a day.', 'Too light. I would float.'],
    meh: 'Mm.',
    win: 'No hurry, was there.',
    lose: 'It happens. The river is still there.',
    last: 'Old bones. Still bones.',
  },
  emberskink: {
    fav: 'bite',
    gm: ['twist', 'flip'],
    play: 'Hit hit hit hit hit! The more I hit the hotter I get! Do not stop! Why would you stop!',
    who: 'You! Do you like buttons? Press them! All of them!',
    want: 'Attack bit! Teeth! More teeth! If it spins out it spins out, we will have WON by then!',
    yes: ['Yes yes yes yes yes!', 'Ooh, that will burn GREAT!'],
    no: ['Boring! Boring! Next!', 'That is a brake! You brought me a brake!'],
    meh: 'Sure! Does it catch fire?',
    win: 'Again! Can we do it again? Again!',
    lose: 'I was only WARM!',
    last: 'Last one? Then everything! All of it!',
  },
  orchid: {
    fav: 'grip',
    gm: ['flip', 'ratch'],
    play: 'I bow. I wait for them to move. There is one opening in every fight, and I am standing in it.',
    who: 'You need a steady hand and the nerve to do nothing. It is harder than it sounds.',
    want: 'Something that goes where I put it. Grip, not weight. I only need to be in one place, on time.',
    yes: ['Clean lines. I will take it.', 'It goes where it is told. How rare.'],
    no: ['Clumsy.', 'It would crush the stems.'],
    meh: 'It does not offend me.',
    win: 'That was quick. It usually is.',
    lose: 'I blinked. How embarrassing.',
    last: 'One petal left. Watch closely.',
  },
  kabuto: {
    fav: 'weight',
    gm: ['barrier', 'fused', 'roller'],
    play: 'I stand here. They try things. Then I charge, one time, and we all find out how strong the wall is.',
    who: 'You have to wait. You will want to go early. Do not go early.',
    want: 'Heavy. Then heavier. A defence bit, and nothing that comes loose.',
    yes: ['Heavy. Good.', 'Now try and move me.'],
    no: ['I could lift that. So it is no use.', 'It wobbles. I do not.'],
    meh: 'I will carry it.',
    win: 'I am still here.',
    lose: 'I moved. That has not happened before.',
    last: 'I have been cut down before. Grew back.',
  },
};
const turn = (L, n) => L[Math.abs(n) % L.length],
  hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
export const said = (id, what) => TALK[id]?.[what] || VOICE[id]?.say || '';
// what it makes of a part. was, will: the top's numbers without it and with it
export function verdict(id, q, was, will) {
  const T = TALK[id],
    V = VOICE[id];
  if (!T) return null;
  if (q.k === 'blade' && OWN[id] === q.id) return { s: 1, say: 'That is mine. That one was made for me. Put it on.' };
  let s = 0;
  if (was && will) {
    const d = (will[T.fav] || 0) - (was[T.fav] || 0);
    s = d > 0.02 ? 1 : d < -0.03 ? -1 : 0;
  }
  if (q.k === 'tip') {
    const t = BIT_TYPE[q.id],
      no = { attack: 'defense', defense: 'attack', stamina: 'attack', balance: '' }[V.bits];
    s = t === V.bits ? 1 : t === no ? -1 : s;
  }
  if (q.k === 'gimmick') s = T.gm.includes(q.id) ? 1 : 0;
  if (!['blade', 'metal', 'core', 'tip', 'assist', 'gimmick'].includes(q.k)) return null;
  return { s, say: s > 0 ? turn(T.yes, hash(q.id)) : s < 0 ? turn(T.no, hash(q.id)) : T.meh };
}
export const asks = (id) => (TALK[id] ? TALK[id].gm.map((g) => GIMMICKS[g].name) : []);
