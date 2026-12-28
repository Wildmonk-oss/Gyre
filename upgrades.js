// The shapes a run's parts are modelled with, as unit pieces. The fighters wear them (rogue/gear.js); the tops themselves carry only metal and plastic. Looks only.
import * as THREE from 'three';
const TAU = Math.PI * 2, V = (x, y) => new THREE.Vector2(x, y), hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ---- the vocabulary: unit shapes. x points outward, y along the spin, z up; most stand on z = 0 and are about 1 tall ----
const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return { p: q.attributes.position.array, n: q.attributes.normal.array }; }, round = g => { const q = g.index ? g.toNonIndexed() : g; return { p: q.attributes.position.array, n: q.attributes.normal.array }; };
const loft = (rings, tip) => {                                  // rings of points, joined up and closed to a tip: every faceted spike comes from here
  const p = [], m = rings[0].length; for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < m; i++) { const a = rings[k][i], b = rings[k][(i + 1) % m], c = rings[k + 1][i], d = rings[k + 1][(i + 1) % m]; p.push(...a, ...b, ...d, ...a, ...d, ...c); }
  const L = rings.at(-1); for (let i = 0; i < m; i++) p.push(...L[i], ...L[(i + 1) % m], ...tip); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return flat(g);
};
const poly = (m, x, y, z, rx, ry, w = 0, sd = 0) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU + w, k = 1 - sd * hash(i * 3 + sd * 50); return [x + rx * k * Math.cos(a), y + ry * k * Math.sin(a), z]; });
const cut = (P, t, bev = .04) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map(q => V(...q))), { depth: t, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -t / 2); return g; };
const face = g => flat(g.rotateY(Math.PI / 2).rotateX(Math.PI / 2)), side = g => flat(g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2));   // drawn in (y, z) looking outward; drawn in (y, z) as a thin sail along the spin
class Helix extends THREE.Curve { constructor(n) { super(); this.n = n; } getPoint(t, o = new THREE.Vector3()) { const a = t * this.n * TAU; return o.set(.5 * Math.cos(a), t - .5, .5 * Math.sin(a)); } }
const MAKE = {
  shard: () => loft([poly(5, 0, 0, -.15, .5, .42, .3, .35), poly(5, .05, .04, .5, .4, .36, .5, .4)], [-.12, .16, 1]),              // broken rock crystal, off centre
  fang: () => loft([0, .3, .6, .82].map(k => poly(6, 0, -.55 * k * k, k - .06, .42 * (1 - k * .75), .5 * (1 - k * .75))), [0, -.62, 1]),        // hooked back from the spin
  horn: () => loft([0, .25, .5, .72, .9].map((k, i) => poly(7, .5 * Math.sin(k * 2.2) * .7, -.25 * k, k - .05, .34 * (1 - k * .8) * (i % 2 ? .82 : 1), .34 * (1 - k * .8) * (i % 2 ? .82 : 1))), [.1, -.3, 1.02]),   // ridged, curling
  knife: () => side(cut([[.5, -.1], [.42, .08], [-.1, .52], [-.62, 1], [-.36, .5], [-.46, .42], [-.3, .22], [-.5, .1], [-.5, -.1]], .1, .05)),      // a swept sail with a nick out of its back
  slab: () => face(cut([[-.5, -.1], [-.5, .62], [-.36, .7], [-.3, 1], [.08, .9], [.16, .74], [.3, .82], [.5, .5], [.5, -.1]], .22, .06)),                  // armour with a corner knocked off
  shield: () => face(cut([[-.3, -.1], [-.5, .3], [-.5, .86], [-.2, .92], [0, 1.08], [.2, .92], [.5, .86], [.5, .3], [.3, -.1]], .16, .06)),
  scale: () => loft([poly(4, 0, 0, -.05, .16, .5), poly(4, .1, 0, .45, .15, .56)], [.22, 0, 1]), hook: () => side(cut([[.4, -.1], [.5, .4], [.2, .85], [-.4, 1], [-.02, .7], [.1, .4], [-.2, .2], [-.3, -.1]], .16, .05)),
  bar: () => flat(new THREE.BoxGeometry(1, 1, 1)), wedge: () => side(cut([[.5, 0], [-.5, 0], [-.5, 1]], .8, .06)), nut: () => flat(new THREE.CylinderGeometry(.5, .56, 1, 6).rotateX(Math.PI / 2)), drum: () => round(new THREE.CylinderGeometry(.5, .5, 1, 18).rotateX(Math.PI / 2)), pipe: () => round(new THREE.CylinderGeometry(.5, .42, 1, 14, 1, true)),
  bottle: () => round(new THREE.CapsuleGeometry(.5, 1.2, 5, 12)), ball: () => round(new THREE.SphereGeometry(.5, 12, 9)), gem: () => loft([poly(6, 0, 0, 0, .36, .36), poly(6, 0, 0, .3, .5, .5), poly(6, 0, 0, .5, .3, .3)], [0, 0, .5]), blob: () => round(new THREE.SphereGeometry(.5, 10, 8)), ring: () => round(new THREE.TorusGeometry(1, .05, 6, 72)), hoop: () => round(new THREE.TorusGeometry(.5, .13, 7, 20)),
  coil: () => round(new THREE.TubeGeometry(new Helix(5), 70, .09, 6)), bell: () => round(new THREE.LatheGeometry([[0, 1], [.2, .96], [.3, .7], [.34, .36], [.5, .06], [.46, 0], [.3, .06]].map(q => V(...q)), 16).rotateX(Math.PI / 2)),
  leaf: () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.2, .3, .62, .5, .52, .82); s.bezierCurveTo(.42, 1.08, .1, 1.05, 0, .82); s.bezierCurveTo(-.1, 1.05, -.42, 1.08, -.52, .82); s.bezierCurveTo(-.62, .5, -.2, .3, 0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1, curveSegments: 6 }); return flat(g.rotateZ(-Math.PI / 2)); },
  shoe: () => round(new THREE.TorusGeometry(.4, .16, 7, 14, Math.PI)), cord: () => round(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [.1, .3, .3], [-.1, .7, .2], [.15, 1.1, .5], [0, 1.4, .95]].map(q => new THREE.Vector3(...q))), 24, .07, 6)),
  tail: () => { const R = []; for (let k = 0; k < 7; k++) { const a = -.5 + k * .42; R.push(poly(6, 0, -.62 * Math.cos(a) + .55, .62 * Math.sin(a) + .3, .19 - k * .017 - (k % 2) * .035, .19 - k * .017 - (k % 2) * .035)); } return loft(R, [0, 1.35, .62]); },
};
const LIB = {}; export const shape = k => LIB[k] ||= MAKE[k]();
