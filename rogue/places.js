// Where the ring has been set up tonight. The Back Lot is somewhere you could walk to; the Rail Yard is halfway; by the Crown, the ground has given up being ground.
// A place is three paintings (what is underfoot, what is all round, what the ring is made of), something in the air, and a light.
import * as THREE from 'three';
import { surface } from '../render.js';
import { fitted } from '../ringskin.js';
const T = (v) => ({ value: v }),
  C = (v) => new THREE.Color(v),
  TAU = Math.PI * 2;
const NO = `float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.5+n(p*2.03+7.)*.25+n(p*4.1+3.)*.13+n(p*8.3+1.)*.07; }`;
const P = (name, act, floor, col, o) => ({ name, act, floor, col, ...o });
// air: [kind, how many, colours, wind x y z, size, sway]. light: colour of the lamp over the ring. cf: a spare number for the floor
export const PLACES = {
  // Act one. Places with a bus stop.
  lot: P('The Back Lot', 0, 'asphalt', ['#2b2838', '#3d394e', '#e9e4ff', '#ff5fb4'], {
    light: '#ffe6c8',
    air: ['moth', 60, ['#ffe9b0', '#ffc27a'], [0.4, 0.2, 0.1], 0.5, 2.4],
  }),
  park: P('Elm Park', 0, 'grass', ['#3f7a34', '#5b9a44', '#b59a72', '#f0a23a'], {
    sky: '#e8a86a',
    light: '#fff0d0',
    air: ['leaf', 70, ['#f0a23a', '#d9582c', '#c8c23a'], [2.2, -1, -1.3], 0.9, 3],
  }),
  court: P('Ninth Street Court', 0, 'court', ['#2f6fa8', '#256048', '#f4f7ff', '#c8502e'], {
    light: '#ffe8d0',
    air: ['dust', 60, ['#ffe9c8', '#ffd0a0'], [0.6, 0.3, 0.3], 0.45, 2],
  }),
  market: P('The Night Market', 0, 'flags', ['#5a4a52', '#6e5a5e', '#3a2f3c', '#ffb347'], {
    light: '#ffd8a8',
    air: ['dust', 80, ['#ffd27a', '#ff9a5a'], [0.3, 0.2, 1.2], 0.5, 2.4],
  }),
  // Lantern Beach, at the end of the tram.
  pier: P('Under the Big Wheel', 5, 'sand', ['#d8a468', '#f0c890', '#fff4dc', '#5a7a86'], {
    sky: '#6cc4d8',
    light: '#fff2dc',
    air: ['dust', 60, ['#ffe9b0', '#ff9ac0'], [0.8, 0.2, 0.5], 0.5, 2.4],
  }),
  cove: P('The Low Tide', 5, 'water', ['#1488a8', '#3fc8d0', '#e8fffa', '#d8b078'], {
    sky: '#ffb88a',
    cf: 0.5,
    light: '#fff0d8',
    air: ['fly', 50, ['#fff2b0', '#8ff0ff'], [0.4, 0.2, 0.2], 0.5, 3],
  }),
  // Boiling Park. The ground is thin here.
  geyser: P('Old Reliable', 6, 'sand', ['#d0ac6c', '#eed49a', '#fffbe8', '#a8703a'], {
    sky: '#9cd4ea',
    light: '#fffbe8',
    air: ['steam', 60, ['#ffffff', '#dff4fa'], [0.8, 0.3, 3.2], 5, 1.2],
  }),
  pools: P('The Painted Pools', 6, 'lava', ['#8a5a3a', '#c88a4a', '#22b8a0', '#ffb42a'], {
    sky: '#a8dcea',
    light: '#fff6e0',
    air: ['steam', 60, ['#ffffff', '#ffe6c0'], [0.6, 0.2, 2.2], 4.6, 1.2],
  }),
  // The Thousand Steps. Nobody has counted.
  gates: P('The Red Gates', 7, 'flags', ['#6a5a58', '#8a7a70', '#3f5a3a', '#ffb45a'], {
    sky: '#ffb890',
    light: '#ffeedd',
    air: ['petal', 100, ['#ff9ab8', '#ffc4d4', '#ffffff'], [1.5, -0.6, -1.4], 0.8, 3],
  }),
  bells: P('The Hall of Bells', 7, 'wood', ['#5a3420', '#8a5630', '#2a1a14', '#ffcf6a'], {
    light: '#ffe6bc',
    air: ['mote', 60, ['#ffd97a', '#ffb0a0'], [0, 0, 0], 0.45, 0],
  }),
  // Act two. The line that used to go to the Crown.
  platform: P('Platform Nine', 1, 'tiles', ['#4a4658', '#5a566a', '#f2c33a', '#8fd8ff'], {
    light: '#e6ecff',
    air: ['steam', 46, ['#aab4d0', '#e8ecff'], [1.2, 0.4, 1.6], 4.2, 1.4],
  }),
  yard: P('The Bent Line', 1, 'rails', ['#2e2a38', '#463f54', '#4a3420', '#ff8a3a'], {
    light: '#ffd9b8',
    air: ['ember', 70, ['#ffb14a', '#ff6a2a'], [0.8, 0.3, 2.6], 0.45, 2.2],
  }),
  tunnel: P('The Flooded Tunnel', 1, 'water', ['#0a2a30', '#114650', '#5ff0d0', '#3a4448'], {
    cf: 0.4,
    light: '#c8fff0',
    air: ['drip', 60, ['#8ff5e0', '#c9fff4'], [0, 0, -16], 0.5, 0],
  }),
  overgrown: P('Where the Forest Took It', 1, 'grass', ['#23523c', '#2f6e4a', '#4a4238', '#b8f05a'], {
    light: '#e2ffd8',
    air: ['fly', 80, ['#d8ff6a', '#8affc0'], [0.2, 0.2, 0.2], 0.55, 3.6],
  }),
  // Act three. You can feel the Gyre through the floor.
  crown: P('The Crown', 2, 'marble', ['#1c1838', '#3a3268', '#ffc857', '#7fe8ff'], {
    light: '#fff2d0',
    air: ['dust', 90, ['#ffd97a', '#8fe8ff'], [0.2, 0.2, 1.4], 0.55, 2.6],
  }),
  rim: P('The Rim', 2, 'lava', ['#1a1430', '#2c2248', '#5a2ad8', '#5ff0ff'], {
    light: '#d8e8ff',
    air: ['ember', 90, ['#7ff0ff', '#b08aff'], [0, 0, 3.4], 0.5, 1.6],
  }),
  under: P('Under the Floor', 2, 'gyre', ['#080518', '#2a1466', '#6fe0ff', '#ffe9b0'], {
    light: '#cfe0ff',
    air: ['mote', 110, ['#9fe8ff', '#ffd97a', '#ff8ad0'], [0, 0, 0], 0.5, 0],
  }),
  // Homes. Where a keeper, a champion or something older waits.
  cinderhorn: P('The Foundry', 9, 'lava', ['#1c1210', '#33201a', '#ff4a12', '#ffb52a'], {
    light: '#ffd0a0',
    air: ['ember', 110, ['#ffb14a', '#ff5a1f'], [0.6, 0.2, 5], 0.5, 2],
  }),
  galewing: P('Sky Roost', 9, 'clouds', ['#2f8fc4', '#a8dcf0', '#ffffff', '#ffe9b0'], {
    sky: '#8fd0ee',
    light: '#fff8e8',
    air: ['feather', 50, ['#ffffff', '#8fe6f2'], [6, 1.5, -0.8], 1.1, 3.4],
  }),
  palisade: P('The Bastion', 9, 'flags', ['#7a8090', '#949aac', '#4a5a4a', '#ffd12e'], {
    sky: '#9aa6bc',
    light: '#f4f6ff',
    air: ['snow', 100, ['#ffffff', '#dfe8ff'], [1.6, -0.4, -3.4], 0.5, 2],
  }),
  tidecoil: P('The Drowned Court', 9, 'water', ['#0c4048', '#147068', '#8ff5e0', '#6a7a70'], {
    cf: 0.15,
    light: '#d8fff4',
    air: ['bubble', 60, ['#a8fff0', '#7a9cff'], [0.2, 0.1, 2.4], 0.7, 1.6],
  }),
  stingshade: P('The Sting Dunes', 9, 'sand', ['#b8864a', '#e0b070', '#fff0c8', '#6a3a2a'], {
    sky: '#e09a5a',
    light: '#ffeccc',
    air: ['sand', 110, ['#ffe0a8', '#e8b878'], [16, 2, 0.4], 0.55, 1],
  }),
  duskmoth: P('The Moth Conservatory', 9, 'tiles', ['#2e2244', '#3e2e5c', '#7a5aa0', '#ffc8dc'], {
    light: '#ffe0f4',
    air: ['moth', 90, ['#ffd9ea', '#c9a0ff', '#fff3d2'], [0.3, 0.3, 0.3], 0.8, 4],
  }),
  longwei: P('The Dragon Gate', 9, 'flags', ['#6a2a24', '#7e342a', '#143a2c', '#ffcf2e'], {
    light: '#ffe8c0',
    air: ['petal', 80, ['#ffcf2e', '#ff8a5a', '#fff2c4'], [1.6, -0.8, -1.6], 0.8, 2.8],
  }),
  riverjaw: P('Stone River', 9, 'water', ['#0e4a7a', '#1c78a8', '#c9fbff', '#6a7884'], {
    sky: '#7fb8d8',
    cf: 1,
    light: '#eaf8ff',
    air: ['fly', 60, ['#c9ffb0', '#8ff0ff'], [0.2, 0.3, 0.2], 0.5, 3],
  }),
  emberskink: P('Ember Hollow', 9, 'lava', ['#241c1e', '#3c3032', '#c83a10', '#ff9a3a'], {
    light: '#ffdcb8',
    air: ['ash', 110, ['#d8ccc8', '#ff8a4a'], [1.2, -0.3, -2], 0.5, 2.4],
  }),
  orchid: P('The Orchid Garden', 9, 'petals', ['#2f6a34', '#4a8a40', '#ff77b0', '#ffd9ea'], {
    sky: '#e8a8c4',
    light: '#fff0f4',
    air: ['petal', 110, ['#ff9cc8', '#ffd9ea', '#ffffff'], [1.4, -0.6, -1.5], 0.85, 3],
  }),
  kabuto: P('The Elder Stump', 9, 'wood', ['#6a4422', '#a8743c', '#22402a', '#ffd76a'], {
    light: '#fff0d0',
    air: ['fly', 80, ['#ffe27a', '#c8ff8a'], [0.2, 0.2, 0.7], 0.5, 2.6],
  }),
  zephyrax: P('The Upper Air', 9, 'clouds', ['#0a2438', '#1f5a5a', '#8ae0c0', '#c9dcff'], {
    cf: 1,
    light: '#dff4ff',
    air: ['rain', 130, ['#a8d8ff', '#ffe9b0'], [5, 0, -34], 0.8, 0],
  }),
  vorhelm: P('The Black Bridge', 9, 'bridge', ['#1a1d26', '#262a36', '#3a0a14', '#ff2a36'], {
    light: '#dfe6ff',
    air: ['ash', 90, ['#8a92a8', '#ff4a4a'], [0.8, 0, 2.6], 0.45, 1.6],
  }),
  hollowking: P('The Hollow Throne', 9, 'marble', ['#141018', '#2c2436', '#d8b24a', '#c81e5a'], {
    light: '#ffe8c0',
    air: ['mote', 90, ['#ffd76a', '#ff5a9a'], [0, 0, 0], 0.5, 0],
  }),
};
const ACT = [0, 1, 2].map((a) => Object.keys(PLACES).filter((k) => PLACES[k].act === a));
// where a fight happens: keepers, champions and legends are met at home, everybody else wherever there was room
const LOCAL = [
  [0, 5],
  [1, 6],
  [7, 2],
].map((q) => q.map((a) => Object.keys(PLACES).filter((k) => PLACES[k].act === a)));
// half: 0 or 1, which of the act's two regions this is
export const placeOf = (foe, act, salt = 0, half = null) =>
  foe.type === 'fight' && half != null
    ? ((L) => L[Math.abs(salt) % L.length])(LOCAL[Math.min(2, act)][half])
    : foe.type === 'fight'
      ? ACT[Math.min(2, act)][Math.abs(salt) % ACT[Math.min(2, act)].length]
      : PLACES[foe.theme]
        ? foe.theme
        : 'lot';
const AIR = {
  leaf: 'vec2 q=u*vec2(1.,1.9); float e=1.-smoothstep(.75,.9,length(q)); vec4 o=vec4(c*(.8+.4*step(0.,u.x)),e);',
  petal: 'vec2 q=u*vec2(1.5,1.); float e=1.-smoothstep(.8,.95,length(q)+.2*u.y); vec4 o=vec4(c,e);',
  feather: 'float e=1.-smoothstep(.8,1.,abs(u.x)*4.5/(1.02-u.y*u.y)); vec4 o=vec4(mix(c,vec3(1.),step(abs(u.x),.05)),e);',
  snow: 'float e=1.-smoothstep(.3,1.,length(u)); vec4 o=vec4(c,e*.85);',
  ash: 'float e=1.-smoothstep(.55,.8,length(u*vec2(1.,1.4))); vec4 o=vec4(c,e*.8);',
  sand: 'float e=1.-smoothstep(.1,1.,length(u*vec2(.35,3.))); vec4 o=vec4(c,e*.55);',
  rain: 'float e=1.-smoothstep(.02,.10,abs(u.x)); e*=1.-abs(u.y); vec4 o=vec4(c,e*.6);',
  drip: 'float e=1.-smoothstep(.03,.12,abs(u.x)); e*=1.-abs(u.y); vec4 o=vec4(c,e*.7);',
  bubble:
    'float r=length(u); float e=smoothstep(.62,.8,r)*(1.-smoothstep(.9,1.,r))+smoothstep(.2,.0,length(u-vec2(-.35,.4))); vec4 o=vec4(c*1.2,e*.8);',
  steam: 'float e=pow(max(0.,1.-length(u)),1.6); vec4 o=vec4(c,e*.13);',
  dust: 'float e=pow(max(0.,1.-length(u)),2.); vec4 o=vec4(c*1.4,e*.8);',
  ember: 'float e=pow(max(0.,1.-length(u)),1.8); vec4 o=vec4(c*2.2,e*(.6+.4*sin(s*40.+t*9.)));',
  fly: 'float e=pow(max(0.,1.-length(u)),2.4); float b=pow(.5+.5*sin(t*1.7+s*30.),3.); vec4 o=vec4(c*2.6,e*b);',
  mote: 'float e=pow(max(0.,1.-length(u)),2.2); vec4 o=vec4(c*2.,e);',
  moth: 'float w=abs(sin(t*17.+s*40.)); vec2 q=vec2(abs(u.x)/(.25+.75*w),u.y); float e=1.-smoothstep(.75,.9,length((q-vec2(.45,.12))*vec2(1.5,1.25)+vec2(0.,.0)))*1.; e=max(e,1.-smoothstep(.06,.12,length(u*vec2(1.,.3)))); vec4 o=vec4(c*1.3,e);',
};
const FLAT = new Set(['leaf', 'petal', 'feather', 'snow', 'ash', 'moth', 'bubble', 'steam', 'sand']);
// ---- the painted side of a place (ground/, back/, made/): what is underfoot, what is all round, and what the ring was built out of ----
// how the ring stands there: 'sunk' to its rim in the ground, 'up' on a base of its own, h centimetres high, or 'flat' on top. wide: how far one painting of the ground goes
// then the ring's own colours there: the floor of the bowl, its lines, its rail, and the shell it is cast in
const SET = {
  lot: ['up', 'concrete', 7, ['#6a6890', '#ff7ac8', '#ffb347', '#2c2a3c']],
  park: ['sunk', 'mossstone', 0, ['#c89c66', '#5a7a3a', '#e8802c', '#5c6250']],
  court: ['sunk', 'concrete', 0, ['#7a98b4', '#f4f7ff', '#ff7a2e', '#3a4654']],
  market: ['up', 'planks', 9, ['#a87850', '#ffd27a', '#e0432c', '#3a2618']],
  pier: ['up', 'planks', 8, ['#c8a878', '#ff5f92', '#2fb8d8', '#5a4028']],
  cove: ['up', 'sandstone', 10, ['#d8c094', '#1488a8', '#ff8a5a', '#8a6a44']],
  geyser: ['sunk', 'mineral', 0, ['#d8c8a0', '#2f8fb8', '#e07a3a', '#8a7450']],
  pools: ['sunk', 'mineral', 0, ['#c8b48c', '#1486c8', '#ffb42a', '#7a5a3a']],
  gates: ['up', 'castle', 10, ['#b87058', '#d8361f', '#ffb45a', '#4a4440']],
  bells: ['sunk', 'lacquer', 0, ['#9a6844', '#ffcf6a', '#c8301e', '#3a1a14']],
  platform: ['sunk', 'concrete', 0, ['#8a86a0', '#f2c33a', '#8fd8ff', '#34323e']],
  yard: ['up', 'iron', 8, ['#77707e', '#ff9a4a', '#e8c040', '#26222c']],
  tunnel: ['up', 'coral', 8, ['#5a7a7c', '#5ff0d0', '#e8d890', '#22383a']],
  overgrown: ['sunk', 'mossstone', 0, ['#8c8a5c', '#b8f05a', '#c87ae8', '#2c4030']],
  crown: ['up', 'marble', 14, ['#6a5aa0', '#ffc857', '#7fe8ff', '#241e48']],
  rim: ['up', 'crystal', 26, ['#5a4a90', '#5ff0ff', '#c88aff', '#1e1638']],
  under: ['up', 'crystal', 34, ['#443a88', '#ffe9b0', '#6fe0ff', '#140e30']],
  cinderhorn: ['up', 'iron', 22, ['#6a4a40', '#ffb52a', '#ff5a1f', '#241816']],
  galewing: ['up', 'rock', 34, ['#9ab8c8', '#ffffff', '#ffc85a', '#4a6474']],
  palisade: ['sunk', 'castle', 0, ['#a4acbc', '#2f6fd0', '#ffd12e', '#4a5264']],
  tidecoil: ['up', 'coral', 10, ['#7aa498', '#e8c860', '#8ff5e0', '#2a4a48']],
  stingshade: ['sunk', 'sandstone', 0, ['#d8b07a', '#a8402a', '#6a3a8a', '#7a5030']],
  duskmoth: ['sunk', 'marble', 0, ['#8a70b0', '#ffc8dc', '#ffe9b0', '#33244e']],
  longwei: ['up', 'lacquer', 14, ['#9a4a3a', '#ffcf2e', '#2fae7a', '#3a1614']],
  riverjaw: ['up', 'rock', 9, ['#8aa0ac', '#c9fbff', '#ffd23c', '#3a4c58']],
  emberskink: ['sunk', 'basalt', 0, ['#6a5c5a', '#ff9a3a', '#ff4a1a', '#1e1616']],
  orchid: ['sunk', 'mossstone', 0, ['#ccb082', '#ff5fa0', '#8ae06a', '#5a6a4c']],
  kabuto: ['sunk', 'bark', 0, ['#b4844c', '#ffd76a', '#4a8a44', '#46301c']],
  zephyrax: ['up', 'rock', 34, ['#4a7a7c', '#8ae0c0', '#ffd23c', '#16302f']],
  vorhelm: ['up', 'steel', 26, ['#4c5060', '#ff2a36', '#c8d0e0', '#10121a']],
  hollowking: ['up', 'marble', 16, ['#55465e', '#d8b24a', '#ff2a6a', '#1c1626']],
};
// the colours the ring takes from where it stands, over the ones its owner brought
// What the ring itself is built from there, which need not be what it stands on: [painting, finish of the shell, rail [finish, colour, metal, tooth], posts [finish, colour, metal, shape], doors, gloss of the bowl, its own finish, what shows where it is chipped]
// finishes are the blades' (render.js, FIN). bowl: 1 wood, 2 metal, 3 stone, 4 polished, 5 crystal. gloss: 0 a mirror, 1 chalk
const FIT = {
  lot: ['concrete', 'stone', ['brushed', '#d8a04a', 0.8, 'bolt'], ['stone', '#a4a2a8', 0, 'bollard'], 'shutter', 0.6, 3, '#d8d4cc', 'iron'],
  park: ['planks', 'plastic', ['wood', '#d08a48', 0, 'peg'], ['wood', '#8a5630', 0, 'log'], 'planks', 0.44, 1, '#ecc998'],
  court: ['concrete', 'stone', ['brushed', '#e87f3a', 0.6, 'bolt'], ['cast', '#d8dee8', 0.5, 'pole'], 'bars', 0.56, 3, '#d8d4cc'],
  market: ['planks', 'plastic', ['turned', '#e0a63c', 0.9, 'bead'], ['wood', '#74452a', 0, 'log'], 'planks', 0.4, 1, '#e8c090'],
  pier: ['planks', 'plastic', ['wood', '#e4cfa4', 0, 'peg'], ['wood', '#c8b490', 0, 'log'], 'planks', 0.5, 1, '#f0dcb4'],
  cove: ['sandstone', 'stone', ['wood', '#b87c48', 0, 'peg'], ['wood', '#8a6440', 0, 'log'], 'planks', 0.6, 3, '#f0dcb8', 'planks'],
  geyser: ['mineral', 'stone', ['oxide', '#d0703c', 0.8, 'bolt'], ['stone', '#d8c8a4', 0, 'pillar'], 'plate', 0.46, 3, '#fff4dc'],
  pools: ['mineral', 'stone', ['oxide', '#40b098', 0.7, 'bolt'], ['stone', '#c8a878', 0, 'bollard'], 'plate', 0.4, 3, '#fff0d4'],
  gates: ['lacquer', 'plastic', ['turned', '#e4b44a', 0.9, 'bead'], ['wood', '#cc3a20', 0, 'pillar'], 'planks', 0.36, 1, '#e0a080'],
  bells: ['lacquer', 'plastic', ['turned', '#dca840', 0.9, 'bead'], ['wood', '#8a2e1e', 0, 'pillar'], 'planks', 0.32, 1, '#d89870'],
  platform: [
    'concrete',
    'stone',
    ['brushed', '#8ca4bc', 0.9, 'bolt'],
    ['cast', '#ecc23c', 0.3, 'pole'],
    'shutter',
    0.52,
    3,
    '#dcd8d4',
    'iron',
  ],
  yard: ['iron', 'cast', ['oxide', '#a8643c', 0.8, 'gear'], ['cast', '#6a5650', 0.7, 'pole'], 'plate', 0.46, 2, '#c8b8a8'],
  tunnel: ['concrete', 'stone', ['oxide', '#58a090', 0.7, 'gear'], ['cast', '#4e7472', 0.7, 'pole'], 'bars', 0.4, 3, '#c8d8d0', 'iron'],
  overgrown: ['planks', 'plastic', ['oxide', '#9a6238', 0.7, 'gear'], ['wood', '#6e5a34', 0, 'log'], 'planks', 0.58, 1, '#d8c890'],
  crown: ['marble', 'plastic', ['turned', '#ffc857', 0.95, 'bead'], ['marble', '#d8d0f4', 0, 'pillar'], 'plate', 0.22, 4, '#f0e8ff'],
  rim: ['crystal', 'crystal', ['crystal', '#a884ff', 0.2, 'stud'], ['crystal', '#7ae8ff', 0.1, 'crystal'], 'block', 0.32, 5, '#d8d0ff'],
  under: ['crystal', 'crystal', ['turned', '#ffe4a4', 0.9, 'stud'], ['crystal', '#8fd0ff', 0.1, 'crystal'], 'block', 0.28, 5, '#e0f0ff'],
  cinderhorn: ['iron', 'cast', ['cast', '#e06a24', 0.7, 'gear'], ['cast', '#4a3830', 0.8, 'bollard'], 'plate', 0.44, 2, '#e0a070'],
  galewing: ['rock', 'stone', ['turned', '#e4bc60', 0.9, 'bead'], ['wood', '#9a8058', 0, 'log'], 'planks', 0.5, 3, '#e8f0f4', 'planks'],
  palisade: ['castle', 'stone', ['brushed', '#b4bccc', 0.9, 'stud'], ['stone', '#a0a8b8', 0, 'pillar'], 'bars', 0.52, 3, '#e8ecf4', 'iron'],
  tidecoil: ['coral', 'stone', ['oxide', '#50b09a', 0.7, 'bead'], ['marble', '#d0e4d4', 0, 'pillar'], 'plate', 0.38, 3, '#e8fff4'],
  stingshade: [
    'sandstone',
    'stone',
    ['turned', '#c88c3c', 0.9, 'stud'],
    ['stone', '#d0a064', 0, 'pillar'],
    'planks',
    0.62,
    3,
    '#ffe8bc',
    'planks',
  ],
  duskmoth: ['marble', 'plastic', ['cast', '#7a6490', 0.8, 'bead'], ['cast', '#5c4a72', 0.8, 'pole'], 'bars', 0.26, 4, '#f4e4ff', 'iron'],
  longwei: ['lacquer', 'plastic', ['turned', '#ecbc3c', 0.9, 'bead'], ['wood', '#bc3020', 0, 'pillar'], 'planks', 0.28, 4, '#f0b080'],
  riverjaw: ['rock', 'stone', ['wood', '#b48c60', 0, 'peg'], ['wood', '#80603e', 0, 'log'], 'planks', 0.44, 3, '#e0eef4', 'planks'],
  emberskink: ['basalt', 'stone', ['cast', '#e85a20', 0.6, 'stud'], ['stone', '#5a4c48', 0, 'bollard'], 'block', 0.54, 3, '#d8a888'],
  orchid: ['planks', 'plastic', ['wood', '#a8c878', 0, 'peg'], ['wood', '#bcc880', 0, 'log'], 'planks', 0.42, 1, '#f0e8c0'],
  kabuto: ['planks', 'plastic', ['wood', '#8ab058', 0, 'peg'], ['wood', '#7a4e2a', 0, 'log'], 'planks', 0.44, 1, '#f0cc90'],
  zephyrax: ['rock', 'stone', ['brushed', '#8ae0c4', 0.8, 'stud'], ['stone', '#6a8888', 0, 'pillar'], 'block', 0.42, 3, '#d8f4ec'],
  vorhelm: ['steel', 'brushed', ['cast', '#e8303a', 0.5, 'gear'], ['brushed', '#4a5060', 0.9, 'pole'], 'plate', 0.3, 2, '#b8c0d0'],
  hollowking: [
    'marble',
    'plastic',
    ['turned', '#dcb44c', 0.95, 'stud'],
    ['marble', '#4a3c5a', 0, 'pillar'],
    'bars',
    0.24,
    4,
    '#e8d8e0',
    'iron',
  ],
};
const LIFT = {
  planks: 1.75,
  iron: 1.7,
  lacquer: 1.3,
  marble: 1.5,
  steel: 1.9,
  basalt: 1.9,
  crystal: 1.35,
  rock: 1.25,
  castle: 1.2,
  bark: 1.4,
};
export const placePal = (id) => {
  const c = SET[id]?.[3],
    f = FIT[id];
  if (!c) return null;
  const [map, shell, r, p, door, gloss, fin, under, dm] = f,
    metal = shell === 'cast' || shell === 'brushed' ? 0.6 : 0,
    shiny = p[0] === 'wood' || p[0] === 'stone';
  return {
    floor: c[0],
    line: c[1],
    rail: c[2],
    body: c[3],
    fit: {
      map: paint('made', map),
      lift: LIFT[map] || 1.05,
      doorLift: (LIFT[dm || map] || 1.05) * 1.15,
      shell,
      metal,
      rail: { kind: r[0], color: r[1], metal: r[2], tooth: r[3] },
      post: {
        kind: p[0],
        color: p[1],
        metal: p[2],
        shape: p[3],
        rough: shiny ? 0.62 : 0.42,
        trim: p[3] === 'log' ? { kind: 'cast', color: '#5a564f', metal: 0.8 } : { kind: 'turned', color: c[1], metal: 0.6 },
      },
      door,
      doorMap: dm && paint('made', dm),
      doorKind: dm === 'planks' ? 'plastic' : dm === 'iron' ? 'cast' : null,
      gloss,
      fin,
      under,
      loud: { marble: 0.5, crystal: 0.42, coral: 0.6, mineral: 0.6 }[map] || 0.74,
      glass: '#' + C(c[1]).lerp(C('#dff1ff'), 0.55).getHexString(),
    },
  };
};
const TEX = new Map(),
  LOAD = new THREE.TextureLoader(),
  NONE = new THREE.DataTexture(new Uint8Array([90, 86, 96, 255]), 1, 1);
NONE.colorSpace = THREE.SRGBColorSpace;
NONE.needsUpdate = true;
export const paint = (kind, id) => {
  const k = kind + '/' + id;
  if (!TEX.has(k)) {
    const t = LOAD.load(
      new URL(`./${k}.webp`, import.meta.url).href,
      () => {
        t.ok = true;
      },
      undefined,
      () => TEX.delete(k),
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.anisotropy = 8;
    TEX.set(k, t);
  }
  return TEX.get(k);
};
// fetch what a place needs before anybody is looking at it
export const readyPlace = (id) => {
  const S = SET[id];
  if (S) {
    paint('ground', id);
    paint('back', id);
    for (const m of mades(id)) paint('made', m);
  }
};
const mades = (id) => [SET[id][1], FIT[id][0], FIT[id][8]].filter(Boolean);
export const placeReady = (id) =>
  !SET[id] || [paint('ground', id), paint('back', id), ...mades(id).map((m) => paint('made', m))].every((t) => t.ok);
// the outline of the tray the ring is moulded into, in centimetres, by angle
const outline = (ar) => {
  const F = ar.cfg.frame;
  if (!F) return () => (ar.R + (ar.gap ? 0.079 : 0.021)) * 100;
  const f = F * 0.1,
    off = ar.cfg.back * 0.1;
  return (a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    let lo = 0,
      hi = 100;
    for (let i = 0; i < 26; i++) {
      const r = (lo + hi) / 2;
      ((r * c) / f) ** 10 + ((r * s + off) / f) ** 10 < 1 ? (lo = r) : (hi = r);
    }
    return lo * 1.006;
  };
};
// rows of points round that outline, each [how far out from it, height, v], stitched into one skin
function skin(out, rows, uv, a0 = 0, a1 = TAU, n = 220) {
  const P = [],
    U = [],
    I = [],
    m = Math.max(6, Math.round((n * (a1 - a0)) / TAU));
  let L = 0,
    px,
    py;
  const at = [];
  for (let j = 0; j <= m; j++) {
    const a = a0 + ((a1 - a0) * j) / m,
      r = out(a),
      x = Math.cos(a) * r,
      y = Math.sin(a) * r;
    if (j) L += Math.hypot(x - px, y - py);
    px = x;
    py = y;
    at.push([a, r, L]);
  }
  rows.forEach(([d, z, v]) => {
    for (const [a, r, l] of at) {
      const q = typeof d === 'function' ? d(a, r) : r + d;
      P.push(Math.cos(a) * q, Math.sin(a) * q, z);
      uv ? U.push(l / uv, v / uv) : U.push(Math.cos(a) * q, Math.sin(a) * q);
    }
  });
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j,
        b = a + 1,
        c = a + m + 1,
        d = c + 1;
      I.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
// what each kind of ground does while you watch
const STIR = {
  lava: 'float hot=smoothstep(.12,.5,k.r-k.b)*smoothstep(.3,.75,k.r); k+=k*hot*(.55+.75*sin(t*.9+n(p*.09)*12.)); ',
  water: 'k+=lt*.22*pow(1.-abs(2.*n(p*.22+vec2(n(p*.13+t*.25)*3.,t*.35))-1.),9.);',
  clouds: '',
  gyre: 'k*=.8+.5*n(p*.05+t*.2); k+=cc*step(.99,h(floor(p*1.1)))*(.5+.5*sin(t*3.+p.x));',
  bridge: '',
};
const FLOW = {
  water: 'q+=.012*vec2(sin(t*.6+p.y*.12),cos(t*.5+p.x*.11)); q.y-=t*.006*cf;',
  clouds: 'q+=vec2(t*.004,t*.0016)+.01*vec2(sin(t*.2+p.y*.05),0.);',
  gyre: 'float g_=t*.02; q=mat2(cos(g_),sin(g_),-sin(g_),cos(g_))*q;',
};
function painted(stage, id, q, u, G) {
  const [how, made, h, , wide = 62] = SET[id],
    ar = stage.ar,
    out = outline(ar),
    rim = ar.hR * 100,
    flat = -4.75,
    z = how === 'sunk' ? rim + 0.1 : how === 'up' ? flat - h : flat,
    light = `float d0=length(p*vec2(1.,1.05)-vec2(2.,2.)); vec3 lit=mix(vec3(dot(lt,vec3(.34))),lt,.45)*(.50+.80*exp(-pow(r/70.,2.)));`;
  u.tg = T(paint('ground', id));
  u.tb = T(paint('back', id));
  u.tm = T(paint('made', made));
  u.wd = T(wide);
  u.gz = T(z);
  stage.ground = z - flat;
  stage.edge = out;
  stage.madeT.value = stage.pal.fit?.map || u.tm.value;
  stage.madeK.value = stage.pal.fit?.loud ?? 0.74;
  // the ground, with the shape of the ring cut out of it, and the shade the ring throws
  const gm = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.DoubleSide,
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `precision highp float; varying vec2 p; uniform float t,cf,R,wd; uniform vec3 ca,cb,cc,cd,lt,sk; uniform sampler2D tg; ${NO} void main(){ float r=length(p), a=atan(p.y,p.x); vec2 q=p/wd+.5; ${FLOW[q.floor] || ''} vec3 k=texture2D(tg,q).rgb; k*=.90+.2*fb(p*.045); ${STIR[q.floor] || ''} ${light} float shade=${how === 'sunk' ? 'smoothstep(R*.96,R*1.42,d0)' : how === 'up' ? 'smoothstep(R*1.25,R*2.9,d0)' : 'smoothstep(R*1.,R*1.9,d0)'}; k*=lit*(${how === 'sunk' ? '.72+.28' : '.38+.62'}*shade); gl_FragColor=vec4(mix(k,k*.75+sk*.12,smoothstep(60.,98.,r)),1.); }`,
  });
  const g0 = skin(
    out,
    [
      [0, z, 0],
      [1.5, z, 0],
      [6, z, 0],
      [16, z, 0],
      [(a, r) => 45, z, 0],
      [(a, r) => 104, z, 0],
    ],
    0,
  );
  G.add(new THREE.Mesh(g0, gm));
  // round it, the rest of the world: one long painting, there and back, twice
  {
    const r = (stage.room = how === 'sunk' ? 66 : 92),
      hh = (((2 * Math.PI * r) / 4) * 9) / 21,
      m = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, hh, 96, 1, true),
        new THREE.ShaderMaterial({
          uniforms: u,
          side: THREE.BackSide,
          transparent: true,
          vertexShader: 'varying vec2 w; void main(){ w=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader:
            'precision highp float; varying vec2 w; uniform sampler2D tb; uniform vec3 lt; void main(){ vec3 k=texture2D(tb,vec2(w.x*4.+.5,w.y*.985+.008)).rgb; gl_FragColor=vec4(k*(.72+.10*lt),smoothstep(.02,.20,w.y)); }',
        }),
      );
    m.rotation.x = Math.PI / 2;
    m.position.z = z + hh / 2 - hh * 0.13;
    m.renderOrder = -1;
    G.add(m);
  }
  // what the ring is built out of: its top and sides, and the base it stands on or the course of blocks let into the ground round it
  const tw = 26,
    KIND = { iron: 'cast', steel: 'brushed', planks: 'wood', lacquer: 'wood', marble: 'marble', crystal: 'crystal', bark: 'wood' },
    age = { value: 0.5 },
    dress = (name, o = {}) =>
      fitted(
        surface(
          new THREE.MeshPhysicalMaterial({
            roughness: { marble: 0.34, lacquer: 0.4, steel: 0.42, crystal: 0.4 }[name] || 0.72,
            metalness: name === 'iron' || name === 'steel' ? 0.5 : 0,
            side: THREE.DoubleSide,
            envMapIntensity: 0.7,
            color: '#ffffff',
          }),
          KIND[name] || 'stone',
          age,
          12,
        ),
        { map: paint('made', name), uv: tw, scale: tw, under: FIT[id][7], tint: '#e8e4de', lift: LIFT[name] || 1, ...o },
      ),
    std = (o = {}) => dress(made, o),
    add = (g, m = std()) => {
      const o = new THREE.Mesh(g, m);
      o.castShadow = o.receiveShadow = true;
      G.add(o);
      return o;
    },
    top = (ar.hR + 0.0036) * 100,
    inn = (a, r) => ar.polar(a, ar.R) * 100 + 0.62,
    arcs = [];
  if (ar.gap) {
    const s = [...ar.gap].sort((a, b) => a[0] - b[0]);
    s.forEach((k, i) => {
      const n = s[(i + 1) % s.length];
      arcs.push([k[0] + k[1] + 0.012, n[0] + (i === s.length - 1 ? TAU : 0) - 0.012]);
    });
  } else arcs.push([0, TAU]);
  const top_ = std(),
    lid = dress(FIT[id][0]);
  const topped = (g, s) => {
    const U = g.attributes.uv,
      P = g.attributes.position;
    for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i) / s, P.getY(i) / s);
    return g;
  };
  if (ar.cfg.frame)
    for (const [a0, a1] of arcs)
      add(
        topped(
          skin(
            out,
            [
              [inn, top - 0.5, 0],
              [(a, r) => inn(a) + 0.25, top, 0],
              [(a, r) => Math.max(inn(a) + 0.3, r - 0.5), top, 0],
              [0, top - 0.45, 0],
            ],
            tw,
            a0,
            a1,
          ),
          tw,
        ),
        lid,
      );
  if (how === 'sunk' && !ar.cfg.frame)
    (add(
      topped(
        skin(
          out,
          [
            [(a, r) => 0.1, flat - 0.05, 0],
            [-0.05, flat - 0.05, 0],
          ],
          tw,
        ),
        tw,
      ),
      std({ tint: '#8d8d95' }),
    ),
      add(
        skin(
          out,
          [
            [0, flat - 0.05, 0],
            [0, z + 0.3, 5],
          ],
          tw,
        ),
      ));
  if (how === 'sunk')
    add(
      topped(
        skin(
          out,
          [
            [-0.06, top - 0.5, 0],
            [0.1, z + 0.55, 0],
            [2.6, z + 0.5, 0],
            [3.0, z - 0.1, 0],
          ],
          tw,
        ),
        tw,
      ),
      top_,
    );
  else {
    const foot = how === 'up' ? 1 : 0;
    add(
      skin(
        out,
        [
          [0.04, ar.cfg.frame ? top - 0.5 : flat + 0.4, 0],
          [0.1, flat + 0.6, 4.6],
          ...(foot
            ? [
                [2.2, flat + 0.55, 6.8],
                [2.5, flat + 0.2, 7.2],
                [2.5, flat - h * 0.45, 7.2 + h * 0.45],
                [4.6, flat - h * 0.45, 9.3 + h * 0.45],
                [4.9, flat - h * 0.45 - 0.3, 9.7 + h * 0.45],
                [5.0, z - 0.3, 10 + h],
              ]
            : [[0.3, flat - 0.1, 5.2]]),
        ],
        tw,
      ),
    );
  }
  stage.deck.visible = false;
}
export function setPlace(stage, id, R) {
  if (!PLACES[id]) id = 'lot';
  const q = PLACES[id],
    G = new THREE.Group();
  stage.arena.add(G);
  const u = (stage.placeU = {
    t: T(0),
    ca: T(C(q.col[0])),
    cb: T(C(q.col[1])),
    cc: T(C(q.col[2])),
    cd: T(C(q.col[3])),
    cf: T(q.cf || 0),
    R: T(R),
    lt: T(C(q.light)),
    sk: T(
      C(q.sky || q.col[0])
        .lerp(C(q.light), q.sky ? 0 : 0.06)
        .multiplyScalar(q.sky ? 1 : 0.55),
    ),
  });
  stage.bg = u.sk.value.clone();
  for (const [k, t] of TEX) if (!k.endsWith('/' + id) && !mades(id).includes(k.slice(5))) t.dispose(); // the places you have left keep their pictures, but not on the graphics card
  painted(stage, id, q, u, G);
  if (q.air) {
    const [kind, n0, cols, w, size, sway] = q.air,
      n = n0,
      g = new THREE.InstancedBufferGeometry(),
      b = new THREE.PlaneGeometry(2, 2);
    g.index = b.index;
    g.attributes.position = b.attributes.position;
    const A = new Float32Array(n * 4),
      K = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      A.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
      const c = C(cols[i % cols.length]);
      K.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('q', new THREE.InstancedBufferAttribute(A, 4));
    g.setAttribute('k', new THREE.InstancedBufferAttribute(K, 3));
    g.instanceCount = n;
    const orb = kind === 'mote',
      m = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          uniforms: { t: u.t, R: u.R },
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: FLAT.has(kind) ? THREE.NormalBlending : THREE.AdditiveBlending,
          vertexShader: `attribute vec4 q; attribute vec3 k; varying vec2 u; varying vec3 c; varying float s,f; uniform float t,R; void main(){ u=position.xy; c=k; s=q.w; vec3 B=vec3(130.,110.,34.), p; ${orb ? 'float a=q.x*6.2832+t*(.10+.12*q.y), r=28.+q.y*36.; p=vec3(cos(a)*r*1.1,sin(a)*r,-3.+q.z*22.+sin(t*.7+q.w*20.)*1.5);' : `p=mod(q.xyz*B+vec3(${w.map((v) => v.toFixed(2)).join(',')})*t*(.7+.6*q.w),B)-vec3(65.,45.,4.); p.xy+=vec2(sin(t*(.6+q.w)+q.x*30.),cos(t*(.5+q.w)+q.y*30.))*${sway.toFixed(1)};`} float d=length(p.xy); f=smoothstep(R*1.15,R*1.5,d)*smoothstep(-4.4,-2.5,p.z)*smoothstep(30.,24.,p.z); vec4 v=modelViewMatrix*vec4(p,1.); float an=${FLAT.has(kind) && !['steam', 'bubble', 'moth', 'sand', 'snow'].includes(kind) ? 't*(1.+q.w*2.)+q.x*20.' : kind === 'rain' ? '.12' : '0.'}, C=cos(an), S=sin(an); vec2 o=position.xy*vec2(${kind === 'rain' ? '.7,3.4' : kind === 'drip' ? '.5,2.2' : kind === 'sand' ? '2.2,.6' : '1.,1.'})*(.6+.8*q.w)*${size.toFixed(2)}; ${FLAT.has(kind) && ['leaf', 'petal', 'ash', 'feather'].includes(kind) ? 'o.y*=.35+.65*abs(sin(t*2.3+q.w*40.));' : ''} v.xy+=mat2(C,S,-S,C)*o; gl_Position=projectionMatrix*v; }`,
          fragmentShader: `precision highp float; varying vec2 u; varying vec3 c; varying float s,f; uniform float t; void main(){ ${AIR[kind]} o.a*=f; if(o.a<.01) discard; gl_FragColor=o; }`,
        }),
      );
    m.frustumCulled = false;
    m.renderOrder = 4;
    G.add(m);
  }
  stage.key.color.set(q.light);
  return q;
}
