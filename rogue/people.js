// The people of the Circuit: who they are, what they say, and how they stand while they say it. cast.js paints them.
import { enter, hurry, fetchCast } from './cast.js';
export { fetchCast };
export const PEOPLE = {
  odile: { name: 'Odile Vance', job: 'Parts, and only parts', c: '#ff7a2e' },
  brandt: { name: 'Old Brandt', job: 'Scrap in, parts out', c: '#4da3ff' },
  juno: { name: 'Juno Reyes', job: 'Courier, takes bets', c: '#ff4fa0' },
  kaito: { name: 'Kaito Brask', job: 'Kung fu trainer', c: '#ffc21a' },
  sable: { name: 'Dr. Ines Sable', job: 'Gives to those who give', c: '#8b5bff' },
  hale: { name: 'Conductor Hale', job: 'Runs the old line', c: '#2fd39a' },
  mira: { name: 'Mira Kohl', job: 'Works metal', c: '#ff5a2a' },
  chuy: { name: 'Chuy Montes', job: 'Chrome and candy paint', c: '#ff3b5c' },
  pip: { name: 'Pip', job: 'Builder, age nine', c: '#ffcf4a' },
  patron: { name: 'The Patron', job: 'Owner of the Circuit', c: '#ff2b3a' },
};
// what they have to say. Which of them comes up goes by the run, so a reload does not change their mind
export const LINES = {
  odile: [
    'The price is the price. The last man who asked twice is still walking home.',
    'You look like somebody who breaks things. Good. I sell things.',
    'Every piece here won a match once. I cannot say the same for the owners.',
  ],
  brandt: [
    'Put it on the bench. No, do not tell me how it happened.',
    'It will spin true when I am done. What you do with it after is your own fault.',
    'The one waiting for you next has never been beaten on a dirty top. So I will clean it.',
  ],
  kaito: [
    'I have lost to every keeper on this line. So listen: I know exactly how it is done wrong.',
    'Your hands are fast. Your feet are asleep. Again.',
    'He does not beat you with strength. He waits until you are standing in the wrong place.',
  ],
  juno: [
    'Two kinds of people come here. I can carry either one home.',
    'I saw your last round. I would not have done that.',
    'The Patron pays me to keep moving. Nobody pays me to keep quiet.',
  ],
  sable: [
    'I do not want your money. I have so much of it, and it does nothing at all.',
    'Something in your top is awake. Let me hold it. Only a moment.',
    'He drains them, you know. The ones who lose. I collect what he leaves.',
  ],
  hale: [
    'This was my station. The rails bent toward it one night, and the last train did not stop.',
    'The lights still work. I pay the bill. Somebody ought to.',
    'They tell you the Crown is at the end of the line. I drove that line. It has no end.',
  ],
  mira: ['Fire first. Talk after.', 'Anything gets better if something else goes in.', 'That metal is tired. I can hear it from here.'],
  chuy: [
    'Look at that. You can see your whole life in it. Low and slow, my friend.',
    'My father painted cars. I paint these. Same patience, smaller hood.',
    'First coat is on the house. I cannot let you go out there looking like that.',
  ],
  pip: [
    'It is bottle caps, but it is balanced. I checked it nine times.',
    'When I win I will not give mine to anybody.',
    'You do not have to. But you should.',
  ],
  patron: [
    'Another one empties itself at my table. Thank you for coming.',
    'You did not lose a match. You made a deposit.',
    'Do not look so sad. It is still spinning. Only not for you.',
  ],
};
// how they stand for each of those lines: three paintings each, a, b and c
const STAND = {
  odile: 'cba',
  brandt: 'cab',
  kaito: 'bca',
  juno: 'acb',
  sable: 'abc',
  hale: 'cba',
  mira: 'abc',
  pip: 'abc',
  chuy: 'aaa',
  patron: 'abc',
};
// and what they say when something has just been done
export const ANSWER = {
  bought: [
    'odile',
    ['b', 'Sold. No, you cannot give it back.'],
    ['a', 'It likes you. Do not let it get used to that.'],
    ['b', 'A pleasure. Mostly mine.'],
  ],
  spare: ['odile', ['c', 'A spare life. Do not tell me what happened to the last one.']],
  taught: [
    'kaito',
    ['b', 'Good. Now do it a thousand more times.'],
    ['a', 'You have it. Do not get clever with it.'],
    ['c', 'Again tomorrow, and again the day after.'],
  ],
  drilled: ['kaito', ['b', 'There. Did you hear the difference? He will.'], ['a', 'Same move. New owner.']],
  beaten: ['kaito', ['a', 'Ha! You waited for me to miss. Who taught you that? Oh. I did.'], ['b', 'A deal is a deal. One lesson, on me.']],
  won: [
    'kaito',
    ['c', 'You swung first and thought second. Get up. We go on.'],
    ['a', 'You were open for a whole breath. I only needed half.'],
  ],
  gift: ['sable', ['b', 'How generous. Then I shall be generous too.'], ['a', 'Choose. I do so enjoy watching people choose.']],
  sable: [
    'sable',
    ['c', 'It will pass. Most things do. Some people do not.'],
    ['a', 'You are not angry with me. You are angry with the bowl.'],
  ],
  built: [
    'brandt',
    ['a', 'It is ugly and it is true. That is all I ask of anything.'],
    ['b', 'You would not know it was a bus door.'],
    ['c', 'Mind your fingers. It is still hot.'],
  ],
  tuned: ['brandt', ['c', 'Listen to that. No, do not talk. Listen.']],
  pip: ['pip', ['b', 'I am going to check yours nine times too!']],
  hale: ['hale', ['b', 'There. Mind the gap.']],
  painted: [
    'chuy',
    ['a', 'Hold it up to the light. Now turn it. There it is.'],
    ['a', 'Do not touch it for an hour. You will touch it. Everybody touches it.'],
    ['a', 'That is not paint. That is respect.'],
  ],
  mira: ['mira', ['b', 'Good. Now it is awake.']],
};
// who is behind each encounter
export const MET = {
  bet: 'juno',
  master: 'kaito',
  market: 'sable',
  kid: 'pip',
  wager: 'juno',
  broken: 'hale',
  forge: 'mira',
  paint: 'chuy',
  heap: null,
  capsule: null,
};
const at = {};
// n picks the line; the same n again leaves them where they were in the talk. r is an answer from the list above
export const npc = (id, n = 0, big = true, r = null) => {
  const q = PEOPLE[id];
  if (!q) return '';
  const a = (at[id] ||= {}),
    A = r && ANSWER[r];
  if (a.n !== n || (!A && a.r)) {
    a.n = n;
    a.i = Math.abs(n) % LINES[id].length;
  }
  a.r = r;
  const [p, line] = A ? A[1 + ((a.k = (a.k ?? -1) + 1) % (A.length - 1))] : [STAND[id][a.i], LINES[id][a.i]];
  enter(id, line, p);
  return `<figure class="npc ${big ? 'big' : 'small'}" style="--c:${q.c}"><div class="booth"><i></i><canvas class="cast" data-who="${id}" role="img" aria-label="${q.name}"></canvas></div><figcaption data-a="chat:${id}" role="button" tabindex="0" aria-label="${q.name}, ${q.job}: ${line}"><b>${q.name}</b><small>${q.job}</small><p><span></span><s></s></p></figcaption></figure>`;
};
// a tap finishes the line, or asks for the next one
export const chat = (id) => {
  if (hurry(id)) return;
  const a = (at[id] ||= { i: 0 }),
    L = LINES[id];
  a.i = ((a.i || 0) + 1) % L.length;
  enter(id, L[a.i], STAND[id][a.i]);
  const c = document.querySelector(`[data-a="chat:${id}"]`);
  if (c) c.setAttribute('aria-label', `${PEOPLE[id].name}, ${PEOPLE[id].job}: ${L[a.i]}`);
};
addEventListener(
  'keydown',
  (e) => {
    const c = (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.closest?.('.npc figcaption');
    if (c) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) c.click();
    }
  },
  true,
);
