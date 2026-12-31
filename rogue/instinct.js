// What a top does by itself, from the kind of top it is. Everyone has one from the first match, nobody chooses it, and it works without a button.
// Small on purpose: each evens out one moment, then has to wait. gimmicks.js carries them out on the real top.
// cd: seconds before it can happen again
export const INSTINCT = {
  attack: { name: 'Follow through', note: 'When it runs into a rival it pushes them further and takes a little more spin. Against a Stamina top it does this far more, and far harder.', cd: 3 },
  defense: { name: 'Shrug off', note: 'Big hits barely move it, and it settles straight away.', cd: 2.5 },
  stamina: { name: 'Sidestep', note: 'When a rival rushes it, it slips to the side. An Attack top is too quick for that.', cd: 3.5 },
  balance: { name: 'Steady', note: 'After a big hit it stands back up and wins back a little spin.', cd: 4 },
};
