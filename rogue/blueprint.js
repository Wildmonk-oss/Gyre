// The drawing board. Takes the real top apart into the pieces it is built from, inks them the way the fighters are inked, and draws them two ways:
// live, as an exploded view on the workshop's sheet, and one at a time as the little pictures on cards.
import { CORES } from '../parts.js';
import { coreOf, OWN_RATCHET } from './xparts.js';
import * as THREE from 'three';
import { makeTopMesh, disposeTree } from '../render.js';
import { Kit, lathe, ball, plate, horn } from './avatar.js';
import { COATS } from './coats.js';
import { assemble } from './run.js';
import { METALS, METAL, GIMMICKS } from './data.js';
const V3 = THREE.Vector3,
  C = (c) => new THREE.Color(c),
  TAU = Math.PI * 2,
  INK = '#0b0614',
  smooth = (u) => u * u * (3 - 2 * u);
const STEEL = '#' + C(METALS[METAL].color).lerp(C('#ffffff'), 0.16).getHexString();
const OVI = 'uniform float w; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*w,1.); }';
const inkOf = (w) =>
  new THREE.ShaderMaterial({
    uniforms: { w: { value: w }, c: { value: C(INK) } },
    vertexShader: OVI,
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }',
    side: THREE.BackSide,
  });
// ---- the gimmicks, as the small machines they are. All made to sit round a hub about 1.4 across ----
const GEAR = {
  barrier(K, add) {
    add(
      lathe(
        [
          [1.0, -0.16],
          [1.55, -0.16],
          [1.6, 0.1],
          [1.0, 0.16],
        ],
        30,
      ),
      K.dark2,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU,
        P = [];
      for (let j = 0; j <= 8; j++) {
        const q = (j / 8 - 0.5) * 0.78;
        P.push([Math.cos(q) * 2.35, Math.sin(q) * 2.35]);
      }
      for (let j = 8; j >= 0; j--) {
        const q = (j / 8 - 0.5) * 0.66;
        P.push([Math.cos(q) * 1.75, Math.sin(q) * 1.75]);
      }
      add(plate(P, 0.5, 0.08), i % 2 ? K.main : K.steel, 0, 0, 0, 0, 0, a);
    }
  },
  split(K, add) {
    for (const s of [-1, 1]) {
      const P = [];
      for (let j = 0; j <= 12; j++) {
        const q = -1.3 + (2.6 * j) / 12;
        P.push([Math.cos(q) * 2.2, Math.sin(q) * 2.2]);
      }
      P.push([0.9, 1.5], [0.2, 0.7], [0.7, 0.1], [0.1, -0.6], [0.7, -1.4]);
      add(plate(P, 0.45, 0.08), s > 0 ? K.main : K.steel, s * 0.42, 0, s * 0.34, 0, s * 0.16, s > 0 ? 0 : Math.PI);
    }
    add(ball(0.52), K.acc, 0, 0, 0);
  },
  coil(K, add) {
    const P = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90,
        a = u * TAU * 4.2;
      P.push(new V3(Math.cos(a) * 1.35, Math.sin(a) * 1.35, -1 + 2 * u));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 200, 0.2, 8), K.steel);
    for (const z of [-1.25, 1.25])
      add(
        lathe(
          [
            [0, z - 0.14],
            [1.75, z - 0.14],
            [1.75, z + 0.14],
            [0, z + 0.14],
          ],
          30,
        ),
        z > 0 ? K.acc : K.dark,
      );
  },
  twist(K, add) {
    add(
      lathe(
        [
          [0, -0.3],
          [1.7, -0.3],
          [1.7, 0.05],
          [0, 0.1],
        ],
        30,
      ),
      K.dark,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU,
        c = Math.cos(a),
        s = Math.sin(a),
        r = (x, y, z) => [x * c - y * s, x * s + y * c, z];
      add(horn([r(1.1, 0, 0), r(1.9, 0.7, 0.35), r(1.6, 1.8, 0.6), r(0.5, 2.1, 0.9)], 0.34), K.main);
    }
    add(
      lathe(
        [
          [0, 0.05],
          [0.7, 0.1],
          [0.4, 0.8],
          [0, 1.4],
        ],
        18,
      ),
      K.acc,
    );
  },
  flip(K, add) {
    add(
      lathe(
        [
          [0, -0.2],
          [1.3, -0.2],
          [1.3, 0.2],
          [0, 0.2],
        ],
        30,
      ),
      K.dark,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU,
        g = plate(
          [
            [1.0, -0.75],
            [2.5, -0.45],
            [2.7, 0.2],
            [1.1, 0.75],
          ],
          0.2,
          0.06,
        );
      add(g, i % 2 ? K.main : K.acc, 0, 0, i % 2 ? 0.28 : -0.28, i % 2 ? 0.5 : -0.5, 0, a, 'ZXY');
    }
  },
  jaw(K, add) {
    add(
      lathe(
        [
          [1.15, -0.3],
          [1.9, -0.3],
          [2.0, 0],
          [1.9, 0.3],
          [1.15, 0.3],
        ],
        34,
      ),
      K.main2,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      add(
        horn(
          [
            [Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0],
            [Math.cos(a + 0.1) * 2.3, Math.sin(a + 0.1) * 2.3, 0.02],
            [Math.cos(a + 0.3) * 2.65, Math.sin(a + 0.3) * 2.65, 0.05],
          ],
          0.3,
        ),
        K.steel,
      );
    }
    add(ball(0.6), K.acc);
  },
  canopy(K, add) {
    add(
      lathe(
        [
          [0, 1.0],
          [0.9, 0.85],
          [1.7, 0.4],
          [2.3, -0.35],
          [2.15, -0.4],
          [1.5, 0.2],
          [0, 0.7],
        ],
        34,
      ),
      K.main2,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      add(
        horn(
          [
            [0, 0, 1.05],
            [Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.72],
            [Math.cos(a) * 2.45, Math.sin(a) * 2.45, -0.45],
          ],
          0.13,
        ),
        K.steel,
      );
    }
    add(ball(0.36), K.acc, 0, 0, 1.15);
    add(
      lathe(
        [
          [0, -0.9],
          [0.3, -0.9],
          [0.3, 0.8],
          [0, 0.8],
        ],
        14,
      ),
      K.dark,
    );
  },
  roller(K, add) {
    add(
      lathe(
        [
          [0.8, -0.42],
          [2.3, -0.42],
          [2.3, -0.28],
          [0.8, -0.28],
        ],
        34,
      ),
      K.dark2,
    );
    add(
      lathe(
        [
          [0.8, 0.28],
          [2.3, 0.28],
          [2.3, 0.42],
          [0.8, 0.42],
        ],
        34,
      ),
      K.main2,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      add(
        lathe(
          [
            [0, -0.3],
            [0.62, -0.3],
            [0.62, -0.1],
            [0.52, 0],
            [0.62, 0.1],
            [0.62, 0.3],
            [0, 0.3],
          ],
          20,
        ),
        i % 2 ? K.steel : K.acc,
        Math.cos(a) * 1.95,
        Math.sin(a) * 1.95,
        0,
      );
    }
  },
  stage(K, add) {
    add(
      lathe(
        [
          [0, -1.3],
          [0.75, -1.3],
          [0.75, 1.3],
          [0, 1.3],
        ],
        24,
      ),
      K.steel,
    );
    for (const [z, m] of [
      [-1.1, K.acc],
      [1.1, K.main],
    ])
      add(
        lathe(
          [
            [0.75, z - 0.22],
            [1.9, z - 0.22],
            [2.05, z],
            [1.9, z + 0.22],
            [0.75, z + 0.22],
          ],
          30,
        ),
        m,
      );
    for (let i = 0; i < 4; i++)
      add(
        lathe(
          [
            [0.74, -0.75 + i * 0.5],
            [0.95, -0.7 + i * 0.5],
            [0.74, -0.6 + i * 0.5],
          ],
          24,
        ),
        K.dark,
      );
  },
  ratch(K, add) {
    add(
      lathe(
        [
          [1.0, -0.2],
          [2.0, -0.2],
          [2.0, 0.2],
          [1.0, 0.2],
        ],
        34,
      ),
      K.dark,
    );
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      add(
        horn(
          [
            [Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0],
            [Math.cos(a + 0.12) * 2.3, Math.sin(a + 0.12) * 2.3, 0],
            [Math.cos(a + 0.42) * 2.55, Math.sin(a + 0.42) * 2.55, 0],
          ],
          0.34,
        ),
        i % 2 ? K.main : K.acc,
      );
    }
    add(
      lathe(
        [
          [0.6, 0.2],
          [1.2, 0.2],
          [1.1, 0.5],
          [0.6, 0.5],
        ],
        28,
      ),
      K.steel,
    );
  },
  fused(K, add) {
    const P = [],
      Q = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.26;
      P.push([Math.cos(a) * 2.5, Math.sin(a) * 2.5]);
      Q.push([Math.cos(a) * 1.7, Math.sin(a) * 1.7]);
    }
    add(plate(P, 0.5, 0.1), K.steel);
    add(plate(Q, 1.1, 0.1), K.main);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.26;
      add(ball(0.24), K.acc, Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0.36);
    }
  },
  mail(K, add) {
    add(
      lathe(
        [
          [1.0, -0.34],
          [2.25, -0.34],
          [2.25, -0.18],
          [1.0, -0.18],
        ],
        34,
      ),
      K.dark2,
    );
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      add(ball(0.5), i % 3 ? K.steel : K.acc, Math.cos(a) * 1.65, Math.sin(a) * 1.65, 0.16);
    }
    add(
      lathe(
        [
          [0.75, -0.3],
          [1.0, -0.3],
          [1.0, 0.4],
          [0.75, 0.4],
        ],
        24,
      ),
      K.main2,
    );
  },
};
// The circle under the drawing. Red, green and blue are three rings that turn separately; the shader gives them their colours
function circle() {
  const c = document.createElement('canvas'),
    N = (c.width = c.height = 1024),
    x = c.getContext('2d');
  let sd = 7;
  const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    ring = (r, w) => {
      x.lineWidth = w;
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    },
    star = (n, k, r, w, a0 = 0) => {
      x.lineWidth = w;
      x.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((i * k) / n) * TAU;
        x[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r);
      }
      x.stroke();
    };
  const G = [
      [0, -1],
      [0, 1],
      [-0.6, -0.5],
      [0.6, -0.5],
      [-0.6, 0.5],
      [0.6, 0.5],
      [0, 0],
    ],
    runes = (n, r, h, w) => {
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate((i / n) * TAU);
        x.translate(0, -r);
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(0, -h);
        x.lineTo(0, h);
        for (let j = 0; j < 3; j++) {
          const p = G[Math.floor(R() * 7)],
            q = G[Math.floor(R() * 7)];
          x.moveTo(p[0] * h, p[1] * h);
          x.lineTo(q[0] * h, q[1] * h);
        }
        x.stroke();
        x.restore();
      }
    };
  x.translate(N / 2, N / 2);
  x.globalCompositeOperation = 'lighter';
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.strokeStyle = '#f00';
  ring(500, 7);
  ring(484, 2.5);
  ring(408, 5);
  runes(28, 446, 24, 6);
  x.strokeStyle = '#0f0';
  ring(392, 3);
  star(7, 3, 390, 5);
  star(7, 2, 390, 2);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    x.save();
    x.translate(Math.sin(a) * 390, -Math.cos(a) * 390);
    ring(17, 5);
    x.restore();
  }
  x.strokeStyle = '#00f';
  ring(212, 6);
  ring(150, 3);
  runes(14, 181, 17, 5);
  for (let i = 0; i < 48; i++) {
    x.rotate(TAU / 48);
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(0, -212);
    x.lineTo(0, i % 4 ? -224 : -240);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  return t;
}
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
// the room: violet dark, printed dots in the corners, embers, the circle standing behind the top and the same one lying under it. All in page pixels
const ROOM = `varying vec2 u; uniform sampler2D m; uniform vec2 z,o,f; uniform float t,r,s; uniform vec3 a;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 sig(vec2 p,float w){ float l=length(p); if(l>1.) return vec3(0.); vec3 c; for(int i=0;i<3;i++){ float q=t*w*(i==0?.11:i==1?-.07:.2),x=cos(q),y=sin(q); vec2 v=mat2(x,-y,y,x)*p*.5+.5; vec3 k=texture2D(m,v).rgb; if(i==0) c.r=k.r; else if(i==1) c.g=k.g; else c.b=k.b; } return c; }
void main(){ vec2 p=u*z; float d=length((p-o)/r); vec3 c=mix(vec3(.29,.15,.66),vec3(.09,.04,.27),smoothstep(.0,1.6,d));
 vec2 g=mat2(.707,-.707,.707,.707)*p/(11.*s); float e=smoothstep(.8,2.3,d), dots=1.-smoothstep(e*.5-.08,e*.5+.08,length(fract(g)-.5)); c=mix(c,vec3(.55,.08,.52),dots*.5*step(.02,e));
 vec3 b=sig((p-o)/r,1.); vec3 G=vec3(1.,.72,.16),T=vec3(.25,.95,.88); c+=(G*b.r*.34+T*b.g*.30+a*b.b*.34);
 vec2 q=(p-f)/(r*.74); q.y/=.40; float n=length(q); c*=1.-.5*exp(-n*n*3.); vec3 k=sig(q,-1.6); float pu=.85+.15*sin(t*2.2); c+=pu*(T*k.r*.95+G*k.g*.75+vec3(1.)*k.b*.8)+T*.16*exp(-n*n*2.2);
 for(int i=0;i<3;i++){ float j=float(i),w=(70.+34.*j)*s; vec2 v=vec2(p.x+sin(t*.6+p.y/w)*w*.12,p.y-t*(26.+15.*j)*s)/w, cc=floor(v), ff=fract(v)-.5; float R=h(cc+j*17.); vec2 of=vec2(h(cc+3.1),h(cc+7.7))-.5; float l=length(ff-of*.7); c+=step(.80,R)*mix(G,vec3(1.,.25,.55),step(.92,R))*smoothstep(.055,.0,l)*(.5+.5*sin(t*4.+R*60.)); }
 gl_FragColor=vec4(c,1.); }`;
// the drawing laid over the room, with a glow round its edge
const LAY = `varying vec2 u; uniform sampler2D m; uniform vec2 px; uniform vec3 a; void main(){ vec4 c=texture2D(m,u); vec3 s=c.a>.001?c.rgb/c.a:vec3(0.); s=mix(vec3(dot(s,vec3(.3,.6,.1))),s,1.22)*.9; s=clamp((s*(2.51*s+.03))/(s*(2.43*s+.59)+.14),0.,1.); s=pow(s,vec3(1./2.2));
 float g=0.; for(int i=0;i<16;i++){ float q=float(i)*.3927; vec2 d=vec2(cos(q),sin(q))*px; g+=texture2D(m,u+d*4.).a+texture2D(m,u+d*10.).a*.7+texture2D(m,u+d*18.).a*.45; } g=min(1.,g/34.4*1.5); g*=g; float A=max(c.a,g*.75); gl_FragColor=vec4(mix(a,s,c.a),A); }`;
// The avatar core is the plastic top piece, cut to whoever rides the top. The blade is the ring of metal under it.
export const PARTS = ['avatar', 'blade', 'assist', 'gimmick', 'core', 'tip'];
// how far each piece hangs below the one before it. Assist blades and gimmicks are not always there
const DROP = { blade: 1.75, assist: 1.45, gimmick: 1.45, core: 1.7, tip: 1.75 };
// the small pieces are drawn a little over size, so you can see what they are
const BIG = { core: 1.22, tip: 1.5, gimmick: 0.92 };
export class Board {
  constructor(stage) {
    this.stage = stage;
    this.on = false;
    this.t = 0;
    this.open = 0;
    this.got = new Map();
    this.queue = [];
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(20, 1, 1, 200);
    this.cam.up.set(0, 0, 1);
    this.pivot = new THREE.Group();
    this.scene.add(this.pivot);
    this.pop = {};
    this.az = 0.5;
    this.va = 0.35;
    this.sel = 'avatar';
    const quad = (fragmentShader, uniforms, more) => {
        const o = new THREE.Mesh(
            new THREE.PlaneGeometry(2, 2),
            new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, ...more }),
          ),
          S = new THREE.Scene();
        o.frustumCulled = false;
        S.add(o);
        return { S, U: uniforms };
      },
      none = { blending: THREE.NoBlending };
    this.qc = new THREE.Camera();
    this.room = quad(
      ROOM,
      {
        m: { value: circle() },
        z: { value: new THREE.Vector2() },
        o: { value: new THREE.Vector2() },
        f: { value: new THREE.Vector2() },
        t: { value: 0 },
        r: { value: 1 },
        s: { value: 1 },
        a: { value: C('#ff3fb4') },
      },
      none,
    );
    this.lay = quad(
      LAY,
      { m: { value: null }, px: { value: new THREE.Vector2() }, a: { value: new V3(0.35, 0.95, 0.9) } },
      { transparent: true },
    );
    // a part on its own is cut out like a sticker: a pale edge, then its ink
    this.cut = quad(
      'varying vec2 u; uniform sampler2D m; void main(){ vec4 c=texture2D(m,u); vec3 s=c.a>.001?c.rgb/c.a:vec3(0.); s=mix(vec3(dot(s,vec3(.3,.6,.1))),s,1.22)*.9; s=clamp((s*(2.51*s+.03))/(s*(2.43*s+.59)+.14),0.,1.); s=pow(s,vec3(1./2.2)); float g=c.a; for(int i=0;i<24;i++){ float q=float(i)*.2618; g=max(g,texture2D(m,u+vec2(cos(q),sin(q))*.021).a); } gl_FragColor=vec4(mix(vec3(1.,.95,.81),s,c.a),g); }',
      { m: { value: null } },
      none,
    );
  }
  // a top, taken apart: { blade, metal, gimmick, core, tip }, each a group of inked meshes about its own middle
  pieces(build, only) {
    const spec = assemble(build),
      top = makeTopMesh(spec),
      K = new Kit(build.colors, STEEL, 0),
      two = K.make(COATS[build.paint]?.color || STEEL, { metal: 2, two: 1 }),
      mat = top.userData.mat,
      pal = build.colors.map(C),
      out = {},
      used = [],
      { blade, low } = top.userData;
    K.eye.value.set(8, -40, 26);
    const like = (m) => {
      if (m === mat || m.metalness > 0.5) return two;
      const c = m.color;
      if (!c) return K.main2;
      if (c.r + c.g + c.b < 0.12) return K.dark2;
      let b = 0,
        d = 9;
      pal.forEach((q, i) => {
        const e = Math.abs(q.r - c.r) + Math.abs(q.g - c.g) + Math.abs(q.b - c.b);
        if (e < d) {
          d = e;
          b = i;
        }
      });
      return [K.main2, K.dark2, K.acc2][b];
    };
    const skin = (g) => {
      const L = [],
        many = [];
      g.traverse((o) => {
        if (o.isInstancedMesh) many.push(o);
      });
      for (const o of many) {
        const G = new THREE.Group();
        for (let i = 0; i < o.count; i++) {
          const e = new THREE.Mesh(o.geometry, o.material);
          o.getMatrixAt(i, e.matrix);
          e.matrixAutoUpdate = false;
          G.add(e);
        }
        G.position.copy(o.position);
        G.quaternion.copy(o.quaternion);
        o.parent.add(G);
        o.parent.remove(o);
      }
      g.traverse((o) => {
        if (o.isMesh) L.push(o);
      });
      for (const o of L) {
        const ink = inkOf(0.05);
        used.push(ink);
        const e = o.isInstancedMesh ? null : new THREE.Mesh(o.geometry, ink);
        o.material = like(Array.isArray(o.material) ? o.material[0] : o.material);
        o.layers.set(0);
        o.castShadow = false;
        if (e) o.add(e);
      }
      return g;
    };
    const mk = (k, list) => {
      if (only && k !== only) return;
      const g = new THREE.Group(),
        h = new THREE.Group();
      for (const o of list) h.add(o);
      skin(h);
      const b = new THREE.Box3().setFromObject(h),
        c = b.getCenter(new V3());
      h.position.set(0, 0, -c.z);
      g.add(h);
      g.userData = { r: Math.max(b.max.x - c.x, b.max.y - c.y), h: b.max.z - b.min.z };
      out[k] = g;
    };
    const bl = [...blade.children],
      lo = low.children.filter((o) => !o.userData.assist && !o.userData.bit),
      under = low.children.filter((o) => o.userData.bit),
      extra = low.children.filter((o) => o.userData.assist),
      teeth = lo.filter((o) => o.isInstancedMesh),
      solid = lo.filter((o) => !o.isInstancedMesh);
    if (only === 'all') {
      mk('all', [...bl, ...low.children]);
      return {
        out,
        bin: () => {
          disposeTree(top);
          for (const m of [...used, ...Object.values(K).filter((m) => m?.isMaterial), two]) m.dispose();
        },
      };
    }
    if (only !== 'blade') mk('avatar', bl.slice(1));
    mk('blade', only === 'blade' ? bl : [bl[0]]);
    if (extra.length) mk('assist', extra);
    mk('core', solid.slice(1));
    mk('tip', [solid[0], ...teeth, ...under]);
    if (build.gm?.length && (!only || only === 'gimmick')) {
      const g = new THREE.Group();
      build.gm.forEach((id, i) => {
        const h = this.gear(id, K, used);
        h.position.z = -i * 0.9;
        h.scale.setScalar(only ? 0.86 : id === 'coil' ? 0.5 : 0.72);
        g.add(h);
      });
      g.userData = { r: 2.3, h: 1 };
      out.gimmick = g;
    }
    return {
      out,
      bin: () => {
        disposeTree(top);
        for (const g of Object.values(out)) g.traverse((o) => o.isMesh && !o.isInstancedMesh && o.geometry?.dispose && 0);
        for (const m of [...used, ...Object.values(K).filter((m) => m?.isMaterial), two]) m.dispose();
      },
    };
  }
  gear(id, K, used) {
    const h = new THREE.Group();
    GEAR[id]?.(K, (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ord = 'XYZ') => {
      const o = new THREE.Mesh(geo, m),
        ink = inkOf(0.06);
      used.push(ink);
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz, ord);
      o.add(new THREE.Mesh(geo, ink));
      h.add(o);
    });
    return h;
  }
  // ---- the exploded view ----
  set(build) {
    const key = JSON.stringify([
      build.blade,
      build.core,
      build.tip,
      build.assist,
      build.gm,
      build.colors,
      build.avatar,
      build.flip,
      build.stage,
      build.paint,
    ]);
    if (key === this.key) return;
    const was = this.build;
    this.key = key;
    let P;
    try {
      P = this.pieces(build);
    } catch (x) {
      console.error(x);
      return;
    }
    // the same top put together, small, spinning in the corner
    try {
      const W = this.pieces(build, 'all');
      this.whole?.bin();
      this.wholeS ||= new THREE.Scene();
      this.wholeS.clear();
      this.whole = W;
      this.wholeS.add(W.out.all);
    } catch (x) {
      console.error(x);
    }
    this.cur?.bin();
    this.pivot.clear();
    this.cur = P;
    this.build = structuredClone({
      avatar: build.avatar,
      blade: build.blade,
      core: build.core,
      tip: build.tip,
      assist: build.assist,
      gm: build.gm,
    });
    for (const [k, g] of Object.entries(P.out)) {
      this.pivot.add(g);
      if (
        was &&
        (k === 'gimmick' ? String(was.gm) !== String(build.gm) : k === 'core' ? coreOf(was) !== coreOf(build) : was[k] !== build[k])
      )
        this.pop[k] = 1;
    }
  }
  // top to bottom, with the gimmick under the part it sits on
  stack() {
    const on = GIMMICKS[this.build?.gm?.[0]]?.on;
    return on === 'blade'
      ? ['avatar', 'blade', 'gimmick', 'assist', 'core', 'tip']
      : on === 'ratchet'
        ? PARTS
        : ['avatar', 'blade', 'assist', 'core', 'gimmick', 'tip'];
  }
  show(on) {
    if (on && !this.on) {
      this.open = 0;
      this.az = 0.2;
    }
    this.on = on;
  }
  // rect: where on the page the drawing goes, in css pixels: [left, top, width, height]
  frame(dt, rect) {
    const r = this.stage.r,
      el = r.domElement,
      W = el.width,
      H = el.height,
      s = W / innerWidth,
      [x, y, w, h] = rect.map((v) => Math.round(v * s));
    this.t += dt;
    this.open = Math.min(1, this.open + dt / 0.7);
    const e = smooth(this.open);
    this.az += this.va * dt * (this.drag ? 0 : 1);
    const P = this.bare ? {} : this.cur?.out || {},
      Z = {};
    let run = 0,
      last = 0;
    for (const k of this.stack())
      if (P[k]) {
        const n = (P[k].userData.h * (BIG[k] || 1)) / 2;
        run += last ? Math.max(DROP[k] * 0.8, last + n + 0.5) : 0;
        last = n;
        Z[k] = -run;
      }
    const tall = run || 5.8;
    this.pivot.rotation.z = this.az;
    for (const k of this.stack()) {
      const g = P[k];
      if (!g) continue;
      this.pop[k] = Math.max(0, (this.pop[k] || 0) - dt * 1.6);
      const lift = k === this.sel ? 0.16 : 0,
        z = (Z[k] + tall / 2) * (0.16 + 0.84 * e) + lift * Math.sin(this.t * 2.6),
        q = (BIG[k] || 1) * (1 + (k === this.sel ? 0.05 : 0)) + 0.35 * smooth(this.pop[k]);
      g.position.z = z;
      g.scale.setScalar(q);
      g.rotation.z = this.pop[k] * 6;
    }
    const c = this.cam;
    c.aspect = w / Math.max(1, h);
    const need = Math.max(tall / 2 + 1.55, 3.2 / c.aspect),
      D = need / Math.tan((c.fov * Math.PI) / 360);
    c.position.set(0, -D * Math.cos(0.46), D * Math.sin(0.46) + 0.05);
    c.lookAt(0, 0, 0.05);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) {
      this.rt?.dispose();
      this.rt = new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), { samples: 4, type: THREE.HalfFloatType });
    }
    const auto = r.autoClear,
      col = r.getClearColor(new THREE.Color()),
      al = r.getClearAlpha();
    r.autoClear = false;
    r.setRenderTarget(this.rt);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.scene, c);
    r.setRenderTarget(null);
    r.setScissorTest(false);
    r.setViewport(0, 0, W, H);
    const A = this.room.U,
      v0 = new V3(0, 0, (P.tip?.position.z ?? -4) - (P.tip?.userData.h || 1) * 0.5 - 0.25).project(c);
    A.z.value.set(W, H);
    A.o.value.set(x + w / 2, H - y - h * 0.47);
    A.f.value.set(x + ((v0.x + 1) / 2) * w, H - y - h + ((v0.y + 1) / 2) * h);
    A.r.value = Math.min(w, h * 0.92) * (this.bare ? 0.5 : 0.56);
    A.s.value = s;
    A.t.value = this.t;
    r.render(this.room.S, this.qc);
    this.lay.U.m.value = this.rt.texture;
    this.lay.U.px.value.set(s / w, s / h);
    r.setViewport(x, H - y - h, w, h);
    r.render(this.lay.S, this.qc);
    if (this.whole && !this.bare) {
      const n = Math.round(Math.min(w * 0.27, h * 0.3)),
        g = this.whole.out.all,
        q = (this.wc ||= new THREE.PerspectiveCamera(20, 1, 1, 100));
      if (!this.wt || this.wt.width !== n) {
        this.wt?.dispose();
        this.wt = new THREE.WebGLRenderTarget(n, n, { samples: 4, type: THREE.HalfFloatType });
      }
      g.rotation.z = this.t * 1.6;
      g.rotation.order = 'ZYX';
      this.wholeS.rotation.y = 0.1;
      const D = ((g.userData.r || 2.6) + 0.35) / Math.tan(0.1745);
      q.up.set(0, 0, 1);
      q.position.set(0, -D * Math.cos(0.5), D * Math.sin(0.5));
      q.lookAt(0, 0, 0);
      q.updateMatrixWorld();
      r.setRenderTarget(this.wt);
      r.setViewport(0, 0, n, n);
      r.setClearColor(0, 0);
      r.clear();
      r.render(this.wholeS, q);
      r.setRenderTarget(null);
      this.lay.U.m.value = this.wt.texture;
      this.lay.U.px.value.set(s / n, s / n);
      r.setViewport(x + Math.round(10 * s), H - y - h + Math.round(8 * s), n, n);
      r.render(this.lay.S, this.qc);
    }
    r.setViewport(0, 0, W, H);
    r.setClearColor(col, al);
    r.autoClear = auto;
    // where each piece is on the page, for the leader lines
    const at = {},
      v = new V3();
    for (const k of this.stack()) {
      const g = P[k];
      if (!g) continue;
      v.set((g.userData.r || 2) * 0.92, 0, g.position.z).project(c);
      at[k] = [rect[0] + ((v.x + 1) / 2) * rect[2], rect[1] + ((1 - v.y) / 2) * rect[3]];
    }
    return at;
  }
  // ---- one part on its own ----
  pic(k, id, base) {
    const b = { gm: [], ...base, trim: base.trim };
    if (k === 'all') {
      /* the whole top as it is */
    } else if (k === 'gimmick') b.gm = [id];
    else b[k] = id;
    if (k !== 'assist' && k !== 'all') delete b.assist;
    const size = 176,
      r = this.stage.r;
    let P;
    try {
      P = this.pieces(b, k);
    } catch (x) {
      console.warn('part', k, id, x);
      return null;
    }
    const g = P.out[k];
    if (!g) {
      P.bin();
      return null;
    }
    const S = (this.ps ||= new THREE.Scene()),
      c = (this.pc ||= new THREE.PerspectiveCamera(20, 1, 1, 200));
    c.up.set(0, 0, 1);
    S.add(g);
    g.rotation.z = k === 'tip' ? 0.3 : -0.35;
    g.updateMatrixWorld(true);
    const B = new THREE.Box3().setFromObject(g),
      m = B.getCenter(new V3()),
      R = k === 'tip' || k === 'core' ? (B.getSize(new V3()).length() / 2) * 0.97 : Math.max(B.max.x - m.x, B.max.y - m.y) * 1.13,
      el =
        k === 'tip'
          ? -0.78
          : k === 'core'
            ? 0.5
            : id === 'coil'
              ? 0.42
              : k === 'blade'
                ? 1.0
                : k === 'all'
                  ? 0.55
                  : k === 'assist'
                    ? 0.95
                    : 0.85,
      D = R / Math.tan(0.1745);
    c.position.set(m.x, m.y - D * Math.cos(el), m.z + D * Math.sin(el));
    c.lookAt(m);
    c.updateMatrixWorld();
    c.updateProjectionMatrix();
    const A = (this.ta ||= new THREE.WebGLRenderTarget(size, size, { samples: 4, type: THREE.HalfFloatType })),
      Z = (this.tz ||= new THREE.WebGLRenderTarget(size, size)),
      auto = r.autoClear,
      col = r.getClearColor(new THREE.Color()),
      al = r.getClearAlpha();
    r.autoClear = false;
    r.setRenderTarget(A);
    r.setClearColor(0, 0);
    r.clear();
    r.render(S, c);
    this.cut.U.m.value = A.texture;
    r.setRenderTarget(Z);
    r.clear();
    r.render(this.cut.S, this.qc);
    const px = new Uint8Array(size * size * 4);
    r.readRenderTargetPixels(Z, 0, 0, size, size, px);
    r.setRenderTarget(null);
    r.setClearColor(col, al);
    r.autoClear = auto;
    S.remove(g);
    P.bin();
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const x = cv.getContext('2d'),
      im = x.createImageData(size, size);
    for (let j = 0; j < size; j++) im.data.set(px.subarray((size - 1 - j) * size * 4, (size - j) * size * 4), j * size * 4);
    x.putImageData(im, 0, 0);
    return cv.toDataURL();
  }
  // one piece alone and large, to be turned about. rect as in frame; k 'all' is the whole top
  one(k, id, base) {
    const key = k + '|' + id;
    if (this.oneKey === key) return;
    this.oneKey = key;
    this.oneP?.bin();
    this.oneS ||= new THREE.Scene();
    this.oneS.clear();
    this.oneP = null;
    const b = { ...structuredClone(base), gm: k === 'gimmick' ? [id] : [] };
    if (k !== 'all' && k !== 'gimmick') b[k] = id;
    if (k !== 'assist' && k !== 'all') delete b.assist;
    let P;
    try {
      P = this.pieces(b, k);
    } catch (x) {
      console.warn('part', k, id, x);
      return;
    }
    const g = P.out[k];
    if (!g) {
      P.bin();
      return;
    }
    const h = (this.oneG = new THREE.Group());
    h.add(g);
    this.oneS.add(h);
    g.updateMatrixWorld(true);
    const B = new THREE.Box3().setFromObject(g),
      m = B.getCenter(new V3()),
      s = B.getSize(new V3());
    g.position.sub(m);
    this.oneP = P;
    this.oneR = Math.max((Math.hypot(s.x, s.y) / 2) * (k === 'all' || k === 'blade' ? 0.82 : 0.95), s.z * 0.75);
    this.oneH = s.z;
    this.el = k === 'tip' ? -0.45 : k === 'blade' || k === 'assist' ? 0.8 : 0.5;
    this.oaz = 0.3;
  }
  frameOne(dt, rect) {
    const r = this.stage.r,
      el = r.domElement,
      W = el.width,
      H = el.height,
      s = W / innerWidth,
      [x, y, w, h] = rect.map((v) => Math.round(v * s));
    this.t += dt;
    if (!this.drag) this.oaz += 0.55 * dt;
    const auto = r.autoClear,
      col = r.getClearColor(new THREE.Color()),
      al = r.getClearAlpha();
    r.autoClear = false;
    r.setRenderTarget(null);
    r.setScissorTest(false);
    r.setViewport(0, 0, W, H);
    const A = this.room.U;
    A.z.value.set(W, H);
    A.o.value.set(x + w / 2, H - y - h / 2);
    A.f.value.set(x + w / 2, H - y - h * 0.82);
    A.r.value = Math.min(w, h) * 0.56;
    A.s.value = s;
    A.t.value = this.t;
    r.render(this.room.S, this.qc);
    if (!this.oneP || w < 4 || h < 4) {
      r.setClearColor(col, al);
      r.autoClear = auto;
      return;
    }
    const c = this.cam;
    c.aspect = w / h;
    const D = (this.oneR / Math.tan((c.fov * Math.PI) / 360) / Math.min(1, c.aspect)) * 1.16;
    c.position.set(0, -D * Math.cos(this.el), D * Math.sin(this.el));
    c.lookAt(0, 0, 0);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.oneG.rotation.z = this.oaz;
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) {
      this.rt?.dispose();
      this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType });
    }
    r.setRenderTarget(this.rt);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.oneS, c);
    r.setRenderTarget(null);
    this.lay.U.m.value = this.rt.texture;
    this.lay.U.px.value.set(s / w, s / h);
    r.setViewport(x, H - y - h, w, h);
    r.render(this.lay.S, this.qc);
    r.setViewport(0, 0, W, H);
    r.setClearColor(col, al);
    r.autoClear = auto;
  }
  oneOff() {
    if (!this.oneP) return;
    this.oneP.bin();
    this.oneP = null;
    this.oneKey = '';
    this.oneS.clear();
  }
  // a picture for a card: at once if it has been drawn before, otherwise a stand-in that is swapped when its turn comes
  tag(k, id, base, stand) {
    // a ratchet on its own card is drawn as itself, whatever blade you run
    if (k === 'core') base = { ...base, blade: CORES[id]?.own || (OWN_RATCHET[base.blade] ? 'talon' : base.blade) };
    const key = [k, id, base.colors.join(), base.avatar, base.paint].join('|'),
      u = this.got.get(key);
    if (u) return `<img class="p3" alt="" src="${u}">`;
    if (!this.queue.some((q) => q.key === key))
      this.queue.push({
        key,
        k,
        id,
        base: {
          avatar: base.avatar,
          blade: base.blade,
          paint: base.paint,
          core: base.core,
          tip: base.tip,
          assist: k === 'all' ? base.assist : undefined,
          colors: base.colors,
          trim: base.trim,
          name: '',
        },
      });
    return `<i class="p3w" data-p="${key}">${stand}</i>`;
  }
  work() {
    const q = this.queue.shift();
    if (!q) return;
    const u = this.pic(q.k, q.id, q.base);
    if (!u) return;
    this.got.set(q.key, u);
    for (const e of document.querySelectorAll('.p3w'))
      if (e.dataset.p === q.key) {
        const i = new Image();
        i.className = 'p3';
        i.alt = '';
        i.src = u;
        e.replaceWith(i);
      }
  }
}
