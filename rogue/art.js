// Stadium art, drawn in code from each fighter: floor emblem, ground crest, banners and a ring of props outside the walls.
import * as THREE from 'three';
import { THEMES } from './stadiums.js';
const TAU = Math.PI * 2, cache = new Map();
// emblems are drawn in a 200 unit square centred on 0,0
const poly = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const both = (x, f) => { for (const s of [1, -1]) { x.save(); x.scale(s, 1); f(); x.restore(); } };
export const EMBLEM = {
  cinderhorn(x) { both(x, () => { x.beginPath(); x.moveTo(22, -18); x.bezierCurveTo(70, -14, 92, -52, 80, -92); x.bezierCurveTo(112, -52, 100, 14, 34, 16); x.fill(); poly(x, [[14, 2], [38, -4], [30, 16]]); }); poly(x, [[-32, -26], [32, -26], [40, 22], [18, 70], [-18, 70], [-40, 22]]); x.globalCompositeOperation = 'destination-out'; both(x, () => { poly(x, [[8, 0], [28, -6], [24, 8]]); x.beginPath(); x.arc(10, 52, 5, 0, TAU); x.fill(); }); },
  galewing(x) { both(x, () => { for (let i = 0; i < 5; i++) poly(x, [[10, -8 + i * 13], [96 - i * 13, -62 + i * 22], [78 - i * 12, -34 + i * 22], [12, 6 + i * 13]]); }); poly(x, [[0, -70], [16, -38], [8, -30], [12, 46], [0, 86], [-12, 46], [-8, -30], [-16, -38]]); },
  palisade(x) { poly(x, [[-62, -68], [-38, -68], [-38, -50], [-13, -50], [-13, -68], [13, -68], [13, -50], [38, -50], [38, -68], [62, -68], [62, 12], [0, 86], [-62, 12]]); x.globalCompositeOperation = 'destination-out'; poly(x, [[-44, -34], [44, -34], [44, 6], [0, 60], [-44, 6]]); x.globalCompositeOperation = 'source-over'; poly(x, [[0, -26], [14, 2], [0, 40], [-14, 2]]); },
  tidecoil(x) { x.lineCap = 'round'; x.lineWidth = 20; x.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU * 2.1, r = 12 + i * .6; i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); const a = TAU * 2.1, r = 84; x.save(); x.translate(Math.cos(a) * r, Math.sin(a) * r); x.rotate(a + Math.PI / 2); poly(x, [[30, 0], [-6, -20], [-6, 20]]); x.restore(); for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); x.beginPath(); x.arc(0, -96, 6, 0, TAU); x.fill(); x.restore(); } },
  stingshade(x) { x.lineCap = 'round'; const seg = [[0, 62, 20], [30, 46, 18], [46, 16, 16], [42, -18, 14], [22, -42, 12], [-4, -46, 11]]; for (const [a, b, r] of seg) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } poly(x, [[-12, -56], [-68, -34], [-16, -34]]); both(x, () => { x.lineWidth = 9; x.beginPath(); x.moveTo(8, 60); x.lineTo(62, 70); x.lineTo(78, 44); x.stroke(); poly(x, [[72, 50], [62, 14], [78, 30], [94, 12], [90, 48]]); }); },
  duskmoth(x) { both(x, () => { x.beginPath(); x.moveTo(8, -20); x.bezierCurveTo(36, -84, 100, -80, 92, -36); x.bezierCurveTo(88, -6, 46, 2, 10, 2); x.fill(); x.beginPath(); x.moveTo(10, 8); x.bezierCurveTo(52, 6, 82, 30, 62, 60); x.bezierCurveTo(44, 84, 16, 56, 6, 24); x.fill(); x.lineWidth = 5; x.beginPath(); x.moveTo(4, -38); x.quadraticCurveTo(10, -72, 34, -84); x.stroke(); }); x.beginPath(); x.ellipse(0, 8, 9, 48, 0, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; both(x, () => { x.beginPath(); x.arc(58, -40, 13, 0, TAU); x.arc(42, 38, 8, 0, TAU); x.fill(); }); },
  hollowking(x) { poly(x, [[-80, 40], [-88, -52], [-46, -10], [-24, -74], [0, -20], [24, -74], [46, -10], [88, -52], [80, 40]]); poly(x, [[-78, 52], [78, 52], [74, 72], [-74, 72]]); for (const [a, b] of [[-88, -62], [-24, -84], [24, -84], [88, -62]]) { x.beginPath(); x.arc(a, b, 10, 0, TAU); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(0, 18, 12, 18, 0, 0, TAU); x.fill(); },
};
function emblem(x, key, cx, cy, size, color) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const y = c.getContext('2d'); y.translate(256, 256); y.scale(2.4, 2.4); y.fillStyle = y.strokeStyle = color; y.lineJoin = 'round'; EMBLEM[key](y); x.drawImage(c, cx - size / 2, cy - size / 2, size, size);
}
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// the motif that rings each floor
const MOTIF = {
  cinderhorn: (x, i) => poly(x, [[-16, 0], [-4, -46 - (i % 3) * 14], [3, -18], [12, -34], [18, 0]]), galewing: x => poly(x, [[-4, 0], [30, -44], [8, -8]]), palisade: x => x.fillRect(-20, -26, 40, 26), tidecoil: x => { x.lineWidth = 7; x.beginPath(); x.arc(0, -10, 24, Math.PI, TAU * 1.25); x.stroke(); }, stingshade: x => poly(x, [[-20, 0], [0, -48], [6, -14], [20, 0]]), duskmoth: x => { x.beginPath(); x.ellipse(0, -20, 8, 22, .6, 0, TAU); x.fill(); }, hollowking: x => poly(x, [[-18, 0], [-10, -34], [0, -10], [10, -34], [18, 0]]),
};
function textures(key) {
  if (cache.has(key)) return cache.get(key); const T = THEMES[key], p = T.pal;
  const floor = canvas(1024, 1024, x => { x.translate(512, 512); x.globalAlpha = .55; emblem(x, key, 0, 0, 500, T.ink); x.globalAlpha = .7; x.strokeStyle = x.fillStyle = p.line; x.lineWidth = 7; for (const r of [250, 268]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } for (let i = 0; i < 24; i++) { x.save(); x.rotate(i / 24 * TAU); x.translate(0, -330); x.fillStyle = x.strokeStyle = T.ink; x.globalAlpha = .38; MOTIF[key](x, i); x.restore(); } x.globalAlpha = .8; x.lineWidth = 10; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(0, 0, 440, i * TAU / 3 + .25, i * TAU / 3 + 1.55); x.stroke(); const a = i * TAU / 3 + 1.55; x.save(); x.translate(Math.cos(a) * 440, Math.sin(a) * 440); x.rotate(a + Math.PI / 2); x.fillStyle = p.line; poly(x, [[34, 0], [-8, -22], [-8, 22]]); x.restore(); } });
  const banner = canvas(256, 512, x => { x.fillStyle = p.body; x.beginPath(); x.moveTo(8, 0); x.lineTo(248, 0); x.lineTo(248, 450); x.lineTo(128, 512); x.lineTo(8, 450); x.fill(); x.strokeStyle = p.rail; x.lineWidth = 12; x.stroke(); emblem(x, key, 128, 215, 270, T.ink); x.fillStyle = p.line; x.fillRect(8, 24, 240, 14); x.fillRect(8, 48, 240, 6); });
  const crest = canvas(1024, 1024, x => { x.globalAlpha = .35; emblem(x, key, 512, 512, 190, T.ink); x.translate(512, 512); for (let i = 0; i < 8; i++) { x.save(); x.rotate(i / 8 * TAU + TAU / 16); emblem(x, key, 0, -405, 150, T.ink); x.restore(); } x.strokeStyle = p.line; x.lineWidth = 8; x.globalAlpha = .6; for (const r of [316, 498]) { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); } });
  const t = { floor, banner, crest }; cache.set(key, t); return t;
}
const flat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
// disposeTree frees materials, so textures are cached and meshes rebuilt per stadium
export function decorate(stage, ar, key) {
  const T = THEMES[key], g = stage.arena, f = stage.floorMesh; if (!T || !g || !f) return; const X = textures(key), R = ar.R * 100;
  const geo = f.geometry.clone(), P = geo.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { uv[i * 2] = .5 + P.getX(i) / (2.1 * R); uv[i * 2 + 1] = .5 + P.getY(i) / (2.1 * R); } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const d = new THREE.Mesh(geo, flat(X.floor, { opacity: .85 })); d.position.z = .012; d.renderOrder = 1; g.add(d);
  const out = (ar.cfg.frame ? ar.cfg.frame * 1.42 : ar.R * 1000 * 1.2) / 10, far = out + 9;
  const c = new THREE.Mesh(new THREE.PlaneGeometry(far * 2.5, far * 2.5), flat(X.crest)); c.position.z = -4.72; g.add(c);
  // banners face inward only, so the camera looks straight through the near ones
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16, m = new THREE.Mesh(new THREE.PlaneGeometry(7, 14), new THREE.MeshBasicMaterial({ map: X.banner, transparent: true, alphaTest: .5, color: '#b8b8b8' })); m.position.set(Math.cos(a) * far, Math.sin(a) * far, 2.4); m.lookAt(0, 0, 2.4); m.up.set(0, 0, 1); m.lookAt(0, 0, 2.4); g.add(m);
    const post = prop(key, T), b = a + TAU / 16; post.position.set(Math.cos(b) * (far - 1), Math.sin(b) * (far - 1), -4.7); post.rotation.z = b; g.add(post); }
}
function prop(key, T) {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: T.pal.body, roughness: .6, metalness: .3 }), hot = new THREE.MeshStandardMaterial({ color: T.pal.rail, emissive: T.pal.rail, emissiveIntensity: .55, roughness: .4 });
  const add = (geo, m, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = true; g.add(q); return q; };
  add(new THREE.CylinderGeometry(1.1, 1.5, 1.2, 8), dark, 0, 0, .6);
  if (key === 'cinderhorn') { for (const s of [-1, 1]) add(new THREE.ConeGeometry(.45, 3.6, 7), dark, 0, s * .9, 2.8, Math.PI / 2 - s * .45); add(new THREE.IcosahedronGeometry(.8), hot, 0, 0, 1.9); }
  else if (key === 'galewing') { add(new THREE.CylinderGeometry(.18, .18, 4, 6), dark, 0, 0, 3); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry(.35, 3 - i * .6, 3), hot, 0, s * (1.2 - i * .1), 5 - i * .8, -s * 1.1); }
  else if (key === 'palisade') { add(new THREE.BoxGeometry(1.6, 1.6, 4), dark, 0, 0, 3, 0); for (const [x, y] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) add(new THREE.BoxGeometry(.5, .5, .7), hot, x * .55, y * .55, 5.3, 0); }
  else if (key === 'tidecoil') { for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(1.2 - i * .2, .28, 8, 20), i % 2 ? hot : dark, 0, 0, 1.8 + i * 1.1, 0); add(new THREE.SphereGeometry(.45, 12, 8), hot, 0, 0, 6.2); }
  else if (key === 'stingshade') { for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(.85 - i * .12, 10, 8), dark, -Math.sin(i * .55) * 2.2, 0, 1.8 + i * .95); add(new THREE.ConeGeometry(.35, 2, 6), hot, -2.2, 0, 6, Math.PI, 0, 0); }
  else if (key === 'duskmoth') { add(new THREE.CylinderGeometry(.14, .14, 4.4, 6), dark, 0, 0, 3.2); add(new THREE.SphereGeometry(1, 14, 10), hot, 0, 0, 5.8); add(new THREE.ConeGeometry(1.4, .9, 8), dark, 0, 0, 6.9); }
  else { add(new THREE.OctahedronGeometry(1.2), dark, 0, 0, 3).scale.set(1, 2.6, 1); add(new THREE.TorusGeometry(1.1, .2, 8, 8), hot, 0, 0, 5.6, 0); for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(.22, 1.1, 4), hot, Math.cos(i * TAU / 4) * 1.1, Math.sin(i * TAU / 4) * 1.1, 6.2); }
  return g;
}
export function emblemTexture(key) { return textures(key).floor; }
