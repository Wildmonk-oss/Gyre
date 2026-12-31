// Stadium art, drawn in code from each fighter: floor emblem, ground crest, banners and a ring of props outside the walls.
import * as THREE from 'three';
import { THEMES } from './stadiums.js';
import { surface } from '../render.js';
import { fitted, flaked } from '../ringskin.js';
const TAU = Math.PI * 2,
  cache = new Map();
// emblems are drawn in a 200 unit square centred on 0,0
const poly = (x, p) => {
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fill();
};
const both = (x, f) => {
  for (const s of [1, -1]) {
    x.save();
    x.scale(s, 1);
    f();
    x.restore();
  }
};
export const EMBLEM = {
  cinderhorn(x) {
    both(x, () => {
      x.beginPath();
      x.moveTo(22, -18);
      x.bezierCurveTo(70, -14, 92, -52, 80, -92);
      x.bezierCurveTo(112, -52, 100, 14, 34, 16);
      x.fill();
      poly(x, [
        [14, 2],
        [38, -4],
        [30, 16],
      ]);
    });
    poly(x, [
      [-32, -26],
      [32, -26],
      [40, 22],
      [18, 70],
      [-18, 70],
      [-40, 22],
    ]);
    x.globalCompositeOperation = 'destination-out';
    both(x, () => {
      poly(x, [
        [8, 0],
        [28, -6],
        [24, 8],
      ]);
      x.beginPath();
      x.arc(10, 52, 5, 0, TAU);
      x.fill();
    });
  },
  galewing(x) {
    both(x, () => {
      for (let i = 0; i < 5; i++)
        poly(x, [
          [10, -8 + i * 13],
          [96 - i * 13, -62 + i * 22],
          [78 - i * 12, -34 + i * 22],
          [12, 6 + i * 13],
        ]);
    });
    poly(x, [
      [0, -70],
      [16, -38],
      [8, -30],
      [12, 46],
      [0, 86],
      [-12, 46],
      [-8, -30],
      [-16, -38],
    ]);
  },
  palisade(x) {
    poly(x, [
      [-62, -68],
      [-38, -68],
      [-38, -50],
      [-13, -50],
      [-13, -68],
      [13, -68],
      [13, -50],
      [38, -50],
      [38, -68],
      [62, -68],
      [62, 12],
      [0, 86],
      [-62, 12],
    ]);
    x.globalCompositeOperation = 'destination-out';
    poly(x, [
      [-44, -34],
      [44, -34],
      [44, 6],
      [0, 60],
      [-44, 6],
    ]);
    x.globalCompositeOperation = 'source-over';
    poly(x, [
      [0, -26],
      [14, 2],
      [0, 40],
      [-14, 2],
    ]);
  },
  tidecoil(x) {
    x.lineCap = 'round';
    x.lineWidth = 20;
    x.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * TAU * 2.1,
        r = 12 + i * 0.6;
      i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.stroke();
    const a = TAU * 2.1,
      r = 84;
    x.save();
    x.translate(Math.cos(a) * r, Math.sin(a) * r);
    x.rotate(a + Math.PI / 2);
    poly(x, [
      [30, 0],
      [-6, -20],
      [-6, 20],
    ]);
    x.restore();
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate((i * TAU) / 6);
      x.beginPath();
      x.arc(0, -96, 6, 0, TAU);
      x.fill();
      x.restore();
    }
  },
  stingshade(x) {
    x.lineCap = 'round';
    const seg = [
      [0, 62, 20],
      [30, 46, 18],
      [46, 16, 16],
      [42, -18, 14],
      [22, -42, 12],
      [-4, -46, 11],
    ];
    for (const [a, b, r] of seg) {
      x.beginPath();
      x.arc(a, b, r, 0, TAU);
      x.fill();
    }
    poly(x, [
      [-12, -56],
      [-68, -34],
      [-16, -34],
    ]);
    both(x, () => {
      x.lineWidth = 9;
      x.beginPath();
      x.moveTo(8, 60);
      x.lineTo(62, 70);
      x.lineTo(78, 44);
      x.stroke();
      poly(x, [
        [72, 50],
        [62, 14],
        [78, 30],
        [94, 12],
        [90, 48],
      ]);
    });
  },
  duskmoth(x) {
    both(x, () => {
      x.beginPath();
      x.moveTo(8, -20);
      x.bezierCurveTo(36, -84, 100, -80, 92, -36);
      x.bezierCurveTo(88, -6, 46, 2, 10, 2);
      x.fill();
      x.beginPath();
      x.moveTo(10, 8);
      x.bezierCurveTo(52, 6, 82, 30, 62, 60);
      x.bezierCurveTo(44, 84, 16, 56, 6, 24);
      x.fill();
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(4, -38);
      x.quadraticCurveTo(10, -72, 34, -84);
      x.stroke();
    });
    x.beginPath();
    x.ellipse(0, 8, 9, 48, 0, 0, TAU);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    both(x, () => {
      x.beginPath();
      x.arc(58, -40, 13, 0, TAU);
      x.arc(42, 38, 8, 0, TAU);
      x.fill();
    });
  },
  longwei(x) {
    x.lineCap = 'round';
    x.lineWidth = 22;
    x.beginPath();
    x.moveTo(-58, 66);
    x.bezierCurveTo(70, 100, 90, 10, 6, 8);
    x.bezierCurveTo(-74, 6, -70, -64, 8, -58);
    x.stroke();
    poly(x, [
      [0, -80],
      [52, -68],
      [88, -42],
      [50, -36],
      [72, -22],
      [24, -30],
      [-4, -46],
    ]);
    x.lineWidth = 8;
    for (const [a, b] of [
      [-26, -96],
      [-44, -66],
    ]) {
      x.beginPath();
      x.moveTo(12, -68);
      x.quadraticCurveTo(-10, -92, a, b);
      x.stroke();
    }
    x.beginPath();
    x.arc(62, 56, 17, 0, TAU);
    x.fill();
    poly(x, [
      [-58, 66],
      [-92, 46],
      [-76, 70],
      [-96, 88],
    ]);
  },
  riverjaw(x) {
    x.beginPath();
    x.ellipse(0, -34, 52, 40, 0, 0, TAU);
    x.fill();
    x.lineCap = 'round';
    x.lineWidth = 34;
    x.beginPath();
    x.moveTo(0, -10);
    x.bezierCurveTo(-6, 40, 30, 62, 64, 40);
    x.stroke();
    both(x, () => {
      x.lineWidth = 14;
      x.beginPath();
      x.moveTo(36, -8);
      x.lineTo(74, 8);
      x.moveTo(42, -40);
      x.lineTo(82, -52);
      x.stroke();
    });
    x.globalCompositeOperation = 'destination-out';
    both(x, () => {
      x.beginPath();
      x.arc(24, -48, 9, 0, TAU);
      x.fill();
    });
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(-30, -20);
    x.quadraticCurveTo(0, -4, 30, -20);
    x.stroke();
    x.globalCompositeOperation = 'source-over';
    x.lineWidth = 9;
    for (const y of [68, 88]) {
      x.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = -86 + i * 4.3,
          b = y + Math.sin(i * 0.7) * 7;
        i ? x.lineTo(a, b) : x.moveTo(a, b);
      }
      x.stroke();
    }
  },
  emberskink(x) {
    x.beginPath();
    x.moveTo(0, -96);
    x.bezierCurveTo(24, -52, 80, -34, 66, 30);
    x.bezierCurveTo(56, 74, 22, 90, 0, 90);
    x.bezierCurveTo(-34, 90, -72, 66, -68, 18);
    x.bezierCurveTo(-66, -10, -44, -24, -42, -52);
    x.bezierCurveTo(-20, -38, -22, -20, -14, -12);
    x.bezierCurveTo(-6, -40, -20, -62, 0, -96);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    x.lineCap = 'round';
    x.lineWidth = 17;
    x.beginPath();
    x.moveTo(8, 2);
    x.bezierCurveTo(-34, 14, 36, 36, -2, 54);
    x.bezierCurveTo(-18, 64, -34, 58, -36, 44);
    x.stroke();
    x.beginPath();
    x.arc(12, 2, 15, 0, TAU);
    x.fill();
    both(x, () => {
      x.lineWidth = 7;
      x.beginPath();
      x.moveTo(10, 24);
      x.lineTo(32, 30);
      x.stroke();
    });
  },
  orchid(x) {
    for (let i = 0; i < 5; i++) {
      x.save();
      x.rotate((i / 5) * TAU);
      x.beginPath();
      x.moveTo(0, -8);
      x.bezierCurveTo(46, -34, 36, -88, 0, -96);
      x.bezierCurveTo(-36, -88, -46, -34, 0, -8);
      x.fill();
      x.restore();
    }
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.arc(0, 0, 40, 0, TAU);
    x.fill();
    x.globalCompositeOperation = 'source-over';
    poly(x, [
      [-32, -16],
      [32, -16],
      [0, 36],
    ]);
    both(x, () => {
      x.beginPath();
      x.arc(28, -18, 13, 0, TAU);
      x.fill();
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(10, -22);
      x.quadraticCurveTo(14, -42, 30, -48);
      x.stroke();
    });
  },
  kabuto(x) {
    x.beginPath();
    x.ellipse(0, 36, 52, 54, 0, 0, TAU);
    x.fill();
    poly(x, [
      [-40, -6],
      [40, -6],
      [30, -34],
      [-30, -34],
    ]);
    poly(x, [
      [-13, -28],
      [-9, -68],
      [-44, -96],
      [-14, -90],
      [0, -76],
      [14, -90],
      [44, -96],
      [9, -68],
      [13, -28],
    ]);
    x.lineCap = 'round';
    x.lineWidth = 11;
    both(x, () => {
      for (const [a, b, c, d] of [
        [40, 0, 90, -20],
        [50, 36, 94, 40],
        [36, 72, 74, 92],
      ]) {
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(c, d);
        x.stroke();
      }
    });
    x.globalCompositeOperation = 'destination-out';
    x.fillRect(-3, 0, 6, 92);
  },
  zephyrax(x) {
    x.lineCap = 'round';
    for (let i = 0; i <= 60; i++) {
      const u = i / 60,
        a = -0.9 + u * TAU * 0.86,
        R = 74;
      x.beginPath();
      x.arc(Math.cos(a) * R, Math.sin(a) * R, 3 + 11 * Math.sin(Math.PI * Math.min(1, u * 0.62 + 0.02)), 0, TAU);
      x.fill();
      if (i % 6 === 3 && i < 56) {
        x.save();
        x.rotate(a);
        poly(x, [
          [80, -9],
          [104 - i * 0.2, 8],
          [80, 7],
        ]);
        x.restore();
      }
    }
    both(x, () => {
      poly(x, [
        [0, -30],
        [20, -22],
        [25, 2],
        [13, 38],
        [0, 50],
      ]);
      poly(x, [
        [15, -20],
        [32, -38],
        [30, -62],
        [44, -44],
        [58, -48],
        [40, -22],
        [23, -8],
      ]);
      poly(x, [
        [24, 4],
        [46, 0],
        [32, 14],
        [40, 26],
        [18, 24],
      ]);
    });
    x.globalCompositeOperation = 'destination-out';
    both(x, () =>
      poly(x, [
        [5, 2],
        [20, -9],
        [17, 5],
      ]),
    );
  },
  vorhelm(x) {
    x.beginPath();
    x.moveTo(0, -88);
    x.bezierCurveTo(54, -88, 62, -44, 62, -8);
    x.lineTo(92, 62);
    x.lineTo(50, 74);
    x.lineTo(24, 88);
    x.lineTo(-24, 88);
    x.lineTo(-50, 74);
    x.lineTo(-92, 62);
    x.lineTo(-62, -8);
    x.bezierCurveTo(-62, -44, -54, -88, 0, -88);
    x.fill();
    x.globalCompositeOperation = 'destination-out';
    both(x, () => {
      poly(x, [
        [8, -16],
        [50, -32],
        [54, -2],
        [18, 14],
      ]);
      poly(x, [
        [42, 22],
        [50, 18],
        [62, 62],
        [52, 64],
      ]);
    });
    for (let i = 0; i < 4; i++)
      poly(x, [
        [-10 - i * 5, 28 + i * 12],
        [10 + i * 5, 28 + i * 12],
        [12 + i * 5, 34 + i * 12],
        [-12 - i * 5, 34 + i * 12],
      ]);
  },
  hollowking(x) {
    poly(x, [
      [-80, 40],
      [-88, -52],
      [-46, -10],
      [-24, -74],
      [0, -20],
      [24, -74],
      [46, -10],
      [88, -52],
      [80, 40],
    ]);
    poly(x, [
      [-78, 52],
      [78, 52],
      [74, 72],
      [-74, 72],
    ]);
    for (const [a, b] of [
      [-88, -62],
      [-24, -84],
      [24, -84],
      [88, -62],
    ]) {
      x.beginPath();
      x.arc(a, b, 10, 0, TAU);
      x.fill();
    }
    x.globalCompositeOperation = 'destination-out';
    x.beginPath();
    x.ellipse(0, 18, 12, 18, 0, 0, TAU);
    x.fill();
  },
};
function emblem(x, key, cx, cy, size, color) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const y = c.getContext('2d');
  y.translate(256, 256);
  y.scale(2.4, 2.4);
  y.fillStyle = y.strokeStyle = color;
  y.lineJoin = 'round';
  EMBLEM[key](y);
  x.drawImage(c, cx - size / 2, cy - size / 2, size, size);
}
const canvas = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// the motif that rings each floor
const MOTIF = {
  vorhelm: (x) => {
    poly(x, [
      [-5, 0],
      [5, 0],
      [5, -44],
      [0, -56],
      [-5, -44],
    ]);
    poly(x, [
      [-14, 0],
      [14, 0],
      [14, 7],
      [-14, 7],
    ]);
  },
  zephyrax: (x) =>
    poly(x, [
      [-4, 0],
      [-14, -26],
      [-2, -22],
      [-8, -50],
      [16, -16],
      [4, -19],
      [12, 0],
    ]),
  cinderhorn: (x, i) =>
    poly(x, [
      [-16, 0],
      [-4, -46 - (i % 3) * 14],
      [3, -18],
      [12, -34],
      [18, 0],
    ]),
  galewing: (x) =>
    poly(x, [
      [-4, 0],
      [30, -44],
      [8, -8],
    ]),
  longwei: (x) => {
    x.lineWidth = 7;
    x.beginPath();
    x.arc(-8, -16, 18, Math.PI * 0.2, Math.PI * 1.6);
    x.stroke();
    x.beginPath();
    x.arc(14, -30, 9, 0, TAU);
    x.fill();
  },
  riverjaw: (x) => {
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(-30, -14);
    x.quadraticCurveTo(-8, -46, 8, -22);
    x.quadraticCurveTo(18, -4, 32, -26);
    x.stroke();
  },
  emberskink: (x, i) => {
    x.beginPath();
    x.moveTo(-16, 0);
    x.quadraticCurveTo(-22, -24, 0, -56 + (i % 3) * 10);
    x.quadraticCurveTo(22, -22, 16, 0);
    x.fill();
  },
  orchid: (x, i) => {
    x.beginPath();
    x.ellipse(0, -24, 13, 24, i % 2 ? 0.5 : -0.5, 0, TAU);
    x.fill();
  },
  kabuto: (x) =>
    poly(x, [
      [-22, -10],
      [-11, -30],
      [11, -30],
      [22, -10],
      [11, 10],
      [-11, 10],
    ]),
  palisade: (x) => x.fillRect(-20, -26, 40, 26),
  tidecoil: (x) => {
    x.lineWidth = 7;
    x.beginPath();
    x.arc(0, -10, 24, Math.PI, TAU * 1.25);
    x.stroke();
  },
  stingshade: (x) =>
    poly(x, [
      [-20, 0],
      [0, -48],
      [6, -14],
      [20, 0],
    ]),
  duskmoth: (x) => {
    x.beginPath();
    x.ellipse(0, -20, 8, 22, 0.6, 0, TAU);
    x.fill();
  },
  hollowking: (x) =>
    poly(x, [
      [-18, 0],
      [-10, -34],
      [0, -10],
      [10, -34],
      [18, 0],
    ]),
};
function textures(key) {
  if (cache.has(key)) return cache.get(key);
  const T = THEMES[key],
    p = T.pal;
  const floor = canvas(1024, 1024, (x) => {
    x.translate(512, 512);
    x.globalAlpha = 0.55;
    emblem(x, key, 0, 0, 500, T.ink);
    x.globalAlpha = 0.7;
    x.strokeStyle = x.fillStyle = p.line;
    x.lineWidth = 7;
    for (const r of [250, 268]) {
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    }
    for (let i = 0; i < 24; i++) {
      x.save();
      x.rotate((i / 24) * TAU);
      x.translate(0, -330);
      x.fillStyle = x.strokeStyle = T.ink;
      x.globalAlpha = 0.38;
      MOTIF[key](x, i);
      x.restore();
    }
    x.globalAlpha = 0.8;
    x.lineWidth = 10;
    for (let i = 0; i < 3; i++) {
      x.beginPath();
      x.arc(0, 0, 440, (i * TAU) / 3 + 0.25, (i * TAU) / 3 + 1.55);
      x.stroke();
      const a = (i * TAU) / 3 + 1.55;
      x.save();
      x.translate(Math.cos(a) * 440, Math.sin(a) * 440);
      x.rotate(a + Math.PI / 2);
      x.fillStyle = p.line;
      poly(x, [
        [34, 0],
        [-8, -22],
        [-8, 22],
      ]);
      x.restore();
    }
  });
  const t = { floor };
  cache.set(key, t);
  return t;
}
const flat = (map, o = {}) =>
  new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    ...o,
  });
// disposeTree frees materials, so textures are cached and meshes rebuilt per stadium
export function decorate(stage, ar, key, pal = {}) {
  const T = THEMES[key],
    g = stage.arena,
    f = stage.floorMesh;
  if (!T || !g || !f) return;
  const X = textures(key),
    R = ar.R * 100;
  // the floor draws its own emblem (floorShader), so the paint costs one look-up and not a second floor
  stage.ink.value = X.floor;
  stage.inkS.value = 1 / (2.1 * R);
  // the exits: the wide mouth is the Xtreme zone, the others are Over
  const decals = [];
  if (ar.gap)
    ar.gap.forEach(([a0, w], i) => {
      const xt = i === 0,
        col = xt ? '#ff1f2e' : '#ffb400',
        z0 = ar.tub ? (ar.hR - ar.tub.D) * 100 : -4.5,
        r0 = R + (ar.tub ? ar.tub.r * 100 + 0.25 : 0.7),
        r1 = R + ar.tray * 100 - 0.4,
        mid = a0 + w / 2,
        pad = 0.02;
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r0, r1, 40, 1, a0 + pad, w - pad * 2),
        (pal.fit ? flaked : (q) => q)(new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })),
      );
      m.position.z = z0 + 0.06;
      g.add(m);
      decals.push(m.material);
      const c = document.createElement('canvas'),
        t = xt ? 'XTREME' : 'OVER';
      c.width = 512;
      c.height = 128;
      const x = c.getContext('2d');
      x.font = '800 108px "Chakra Petch",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineWidth = 16;
      x.strokeStyle = '#000';
      x.strokeText(t, 256, 68, 480);
      x.fillStyle = '#fff';
      x.fillText(t, 256, 68, 480);
      const tx = new THREE.CanvasTexture(c);
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = 4;
      const wd = Math.min(2 * r0 * Math.sin(w / 2) * 0.86, xt ? 13 : 9),
        p = new THREE.Mesh(
          new THREE.PlaneGeometry(wd, wd / 4),
          (pal.fit ? flaked : (q) => q)(new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })),
        );
      const rm = (r0 + r1) / 2;
      p.position.set(Math.cos(mid) * rm, Math.sin(mid) * rm, z0 + 0.12);
      p.rotation.z = mid + Math.PI / 2;
      p.renderOrder = 2;
      g.add(p);
    });
  // the lips: one across each exit, that rises into a striped wall and sinks to a low sill
  stage.lips = [];
  if (ar.gap && ar.wall)
    ar.gap.forEach(([a0, w], i) => {
      const base = ar.hR * 100 - 0.3,
        z0 = 0,
        z1 = ar.wall.top * 100 + 0.15 - base,
        low = 0.012,
        hot = i ? '#ff8a12' : '#e8202c',
        B = new THREE.Group(),
        c = document.createElement('canvas');
      c.width = 1024;
      c.height = 128;
      const x = c.getContext('2d');
      const ink = (q) => '#' + new THREE.Color(pal.body || '#2a2016').multiplyScalar(q).getHexString();
      x.fillStyle = pal.rail || '#ffcf1f';
      x.fillRect(0, 0, 1024, 128);
      x.fillStyle = ink(0.45);
      for (let i = -2; i < 18; i++) {
        x.beginPath();
        x.moveTo(i * 64, 128);
        x.lineTo(i * 64 + 34, 128);
        x.lineTo(i * 64 + 84, 0);
        x.lineTo(i * 64 + 50, 0);
        x.fill();
      }
      x.fillStyle = hot;
      x.fillRect(0, 0, 1024, 16);
      x.fillRect(0, 112, 1024, 16);
      const tx = pal.fit ? null : new THREE.CanvasTexture(c);
      if (tx) tx.colorSpace = THREE.SRGBColorSpace;
      const F = pal.fit,
        cm = [w * R, z1],
        m = F
          ? fitted(
              surface(
                new THREE.MeshPhysicalMaterial({
                  color: '#ffffff',
                  roughness: 0.6,
                  metalness: F.metal || 0,
                  side: THREE.DoubleSide,
                  emissive: pal.rail,
                  emissiveIntensity: 0.18,
                }),
                F.doorKind || F.shell,
                { value: 0.6 },
                4 + i,
              ),
              {
                map: F.doorMap || F.map,
                uv: 1,
                door: F.door,
                tall: z1,
                paint: pal.rail,
                under: F.under,
                tint: '#f0ece4',
                lift: F.doorLift,
                scale: 11,
                wear: 1,
              },
            )
          : new THREE.MeshStandardMaterial({
              map: tx,
              roughness: 0.5,
              metalness: 0.1,
              side: THREE.DoubleSide,
              emissive: '#ffffff',
              emissiveMap: tx,
              emissiveIntensity: 0.18,
            }),
        red = F
          ? fitted(
              surface(
                new THREE.MeshPhysicalMaterial({
                  color: hot,
                  roughness: 0.5,
                  side: THREE.DoubleSide,
                  emissive: hot,
                  emissiveIntensity: 0.22,
                }),
                'plastic',
                { value: 0.7 },
                9,
              ),
              { map: F.map, mix: 0, wear: 0.9, under: F.under },
            )
          : new THREE.MeshStandardMaterial({ color: hot, roughness: 0.4, emissive: hot, emissiveIntensity: 0.35, side: THREE.DoubleSide });
      const arc = (r, mat) => {
        const n = 40,
          P = [],
          U = [],
          I = [];
        for (let i = 0; i <= n; i++) {
          const a = a0 + (w * i) / n,
            q = ar.polar(a, ar.R) * 100 + r,
            C = Math.cos(a) * q,
            S = Math.sin(a) * q;
          P.push(C, S, z0, C, S, z1);
          U.push((i / n) * (F ? cm[0] : 1), 0, (i / n) * (F ? cm[0] : 1), F ? cm[1] : 1);
          if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
        g.setIndex(I);
        g.computeVertexNormals();
        const o = new THREE.Mesh(g, mat);
        o.castShadow = true;
        B.add(o);
      };
      arc(0.06, m);
      arc(0.7, m);
      {
        const n = 40,
          P = [],
          I = [];
        for (let i = 0; i <= n; i++) {
          const a = a0 + (w * i) / n,
            q = ar.polar(a, ar.R) * 100;
          for (const r of [0.06, 0.7]) P.push(Math.cos(a) * (q + r), Math.sin(a) * (q + r), z1);
          if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        g.setIndex(I);
        g.computeVertexNormals();
        B.add(new THREE.Mesh(g, red));
      }
      B.position.z = base;
      g.add(B);
      stage.lips.push({ B, m, low, hit: 0, up: 1, decal: decals[i], mid: a0 + w / 2, r: ar.polar(a0 + w / 2, ar.R) });
    });
}
export function emblemTexture(key) {
  return textures(key).floor;
}
