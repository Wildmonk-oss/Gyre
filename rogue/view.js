// The stage the avatars fight on: the two real tops blown up to the size of cars, avatars on their backs, and all the hit effects.
import { Wordmark } from './wordmark.js';
import { Tunnel } from './tunnel.js';
import * as THREE from 'three';
import { makeTopMesh, lookTop, disposeTree } from '../render.js';
import { METALS } from '../parts.js';
import { AVATARS } from './data.js';
import { Avatar } from './avatar.js';
import { Host } from './host.js';
import { dress } from './gear.js';
import { Fx, EL } from './fx.js';
import { KITS } from './kits.js';
import { Shells } from './shells.js';
const V3 = THREE.Vector3,
  C = (c) => new THREE.Color(c),
  TAU = Math.PI * 2,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const UV =
  'varying vec2 u; varying vec3 p; void main(){ u=uv; p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const add = (u, f, o = {}) =>
  new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: UV,
    fragmentShader: 'varying vec2 u; varying vec3 p; ' + f,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    ...o,
  });
const LIVE = 178; // how small the fighters stand in the arena: units to the metre, so bigger is smaller. The same number as STASIS.size in brawl.js
const ZUP = new V3(0, 0, 1),
  V = new V3(),
  QZ = new THREE.Quaternion(),
  QT = new THREE.Quaternion();
// what each colour means is in hue()
const TONE = {
  free: [1, 1, 1],
  parry: [0.15, 1, 0.35],
  armor: [0.12, 0.5, 1],
  caught: [1, 0.1, 0.06],
  // the three boosts of a Balance top (FLOW in fight.js); the last number is how strongly it shows
  swing: [1, 0.48, 0.05, 0.75],
  dash: [0.1, 0.95, 1, 0.75],
  guard: [0.68, 0.32, 1, 0.75],
};
export class FightView {
  constructor(stage) {
    this.stage = stage;
    const s = (this.scene = new THREE.Scene());
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 260);
    this.cam.up.set(0, 0, 1);
    this.cam.layers.enableAll();
    this.t = 0;
    this.shake = 0;
    this.men = [];
    this.tops = [];
    this.az = 0;
    this.look = new V3(0, 0, 6);
    this.d = 42;
    this.el = 0.12;
    this.punch = 0;
    this.edge = 0;
    this.shift = [0, 0];
    this.size = LIVE;
    const key = new THREE.DirectionalLight('#fff2df', 2.6),
      rim = new THREE.DirectionalLight('#9fc0ff', 1.6);
    key.position.set(-14, -26, 30);
    rim.position.set(16, 22, 14);
    s.add(key, rim);
    for (const l of [key, rim]) l.layers.enableAll();
    s.environmentIntensity = 0.75;
    // sky: two colours split along a jagged seam, rays from the point of impact, halftone at the edges
    this.bg = {
      a: { value: C('#122a9c') },
      b: { value: C('#a82613') },
      t: { value: 0 },
      e: { value: 0 },
      k: { value: 1 },
      two: { value: 1 },
      w: { value: 0 },
    };
    const sky = (this.sky = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 130),
      new THREE.ShaderMaterial({
        uniforms: this.bg,
        depthWrite: false,
        vertexShader: UV,
        fragmentShader: `varying vec2 u; varying vec3 p; uniform vec3 a,b; uniform float t,e,k,two,w; float h(float x){ return fract(sin(x*127.1)*43758.5); }
      void main(){ vec2 q=p.xy; float seam=q.x-q.y*.35-e+ (abs(fract(q.y*.045+.25)-.5)-.25)*9.+(abs(fract(q.y*.13+.1)-.5)-.25)*3.5; float s=two>.5?smoothstep(-.25,.25,seam):0.; vec3 c=mix(a,b,s); vec2 r=q-vec2(e*.6,-6.); float an=atan(r.y,r.x), l=length(r); float n=floor(an*15.), f=h(n+floor(t*7.)*.0), m=fract(an*15.);
      float ray=step(f*.5,m)*step(m,f*.5+.28)*smoothstep(12.,62.,l-10.*f+8.*sin(t*2.+f*30.)); c=mix(c,c*1.75+.03,ray*.55*k); c*=mix(1.22,.48,smoothstep(8.,75.,l)); vec2 g=fract(mat2(.707,-.707,.707,.707)*q*.55)-.5; float dot_=1.-smoothstep(-.03,.03,length(g)-.42*smoothstep(26.,78.,l)); c=mix(c,c*.42,dot_*.7); c+=two*vec3(1.6,1.5,1.3)*(1.-smoothstep(.0,.42,abs(seam)))*.9; c=mix(c,vec3(3.),w); gl_FragColor=vec4(c,1.); }`,
      }),
    ));
    sky.position.set(0, 46, 14);
    sky.rotation.x = Math.PI / 2;
    sky.renderOrder = -5;
    s.add(sky);
    this.fl = {
      c: { value: C('#d9d6cd') },
      l: { value: C('#e8402a') },
      m: { value: C('#1c3bd1') },
      t: { value: 0 },
      x: { value: [new V3(), new V3()] },
      g: { value: [C('#fff'), C('#fff')] },
      a: this.bg.a,
      b: this.bg.b,
      two: this.bg.two,
      e: this.bg.e,
    };
    const fl = new THREE.Mesh(
      new THREE.CircleGeometry(90, 96),
      new THREE.ShaderMaterial({
        uniforms: this.fl,
        vertexShader: UV,
        fragmentShader: `varying vec2 u; varying vec3 p; uniform vec3 c,l,m,x[2],g[2],a,b; uniform float t,two,e; void main(){ float r=length(p.xy); float gv=abs(fract(r*.5)-.5); vec3 k=c*(.46+.10*smoothstep(.02,.06,gv)+.05*smoothstep(6.,0.,r)); k=mix(k,l,smoothstep(.12,.0,abs(r-8.)-.16)); k=mix(k,l,smoothstep(.12,.0,abs(r-17.5)-.3)); k=mix(k,c*.2,smoothstep(.1,.0,abs(p.x)-.14)*step(r,17.)); if(r>22.) { vec3 far=mix(a,b,two*step(e*.4,p.x)); k=mix(l*.9,far*(.45+.12*step(.5,fract(r*.12))),smoothstep(23.,23.3,r)); }; k*=1.-.55*smoothstep(24.,70.,r); for(int i=0;i<2;i++){ float d=length((p.xy-x[i].xy)*vec2(1.,1.15)); k*=mix(.16,1.,smoothstep(1.2,4.6,d)*x[i].z+1.-x[i].z); k+=g[i]*x[i].z*.55*smoothstep(.5,.0,abs(d-4.3-.25*sin(t*9.)))*.8; } gl_FragColor=vec4(k,1.); }`,
      }),
    );
    s.add(fl);
    const lip = new THREE.Mesh(
      new THREE.TorusGeometry(22.6, 0.55, 10, 120),
      (this.lip = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.4, metalness: 0.2 })),
    );
    lip.position.z = 0.2;
    s.add(lip);
    this.floor_ = fl;
    this.lip_ = lip;
    // the VS screen: a split backdrop that fills the window, and a soft shadow under each floating fighter
    const vs = (this.vs = new THREE.Group());
    vs.visible = false;
    vs.t = 0;
    s.add(vs);
    this.vu = { a: this.bg.a, b: this.bg.b, t: { value: 0 }, asp: { value: 1 } };
    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.vu,
        depthWrite: false,
        depthTest: false,
        vertexShader: 'varying vec2 u; void main(){ u=vec2(uv.x,1.-uv.y); gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader: `varying vec2 u; uniform vec3 a,b; uniform float t,asp; void main(){ bool tall=asp<1.; float s=tall?(u.y-(.54-.08*u.x))/asp:(u.x-(.55-.1*u.y)); float side=step(0.,s); vec2 c=tall?vec2(.5,mix(.3,.74,side)):vec2(mix(.26,.74,side),.55); vec2 q=(u-c)*vec2(asp,1.);
      float an=atan(q.y,q.x)/6.28318*24.+t*.35*(side*2.-1.), f=abs(fract(an)-.5), w=fwidth(q.x)*24./(6.28318*max(length(q),.02)); float ray=1.-smoothstep(.2-w,.2+w,f); float l=length(q); vec3 k=mix(a,b,side)*1.2; k*=1.+.32*ray*smoothstep(.0,.25,l); k*=mix(1.5,.5,smoothstep(.05,1.05,l)); float e=fwidth(s); k=mix(vec3(.008,.009,.012),k,smoothstep(.0035,.0035+e*1.5,abs(s))); gl_FragColor=vec4(k,1.); }`,
      }),
    );
    back.frustumCulled = false;
    back.renderOrder = -10;
    vs.add(back);
    this.blob = [0, 1].map(() => {
      const o = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.ShaderMaterial({
          uniforms: { k: { value: 1 } },
          transparent: true,
          depthWrite: false,
          vertexShader: UV,
          fragmentShader:
            'varying vec2 u; uniform float k; void main(){ float r=length(u-.5)*2.; gl_FragColor=vec4(0.,0.,0.,k*pow(max(0.,1.-r),1.3)); }',
        }),
      );
      o.renderOrder = -4;
      vs.add(o);
      return o;
    });
    // effect pools
    this.fx = new Fx(s);
    // the stadium's emblem on the floor: a blank picture until home() names one, so its shader can be made early
    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.colorSpace = THREE.SRGBColorSpace;
    blank.needsUpdate = true;
    this.crest = new THREE.Mesh(
      new THREE.CircleGeometry(19, 72),
      new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5 }),
    );
    this.crest.position.z = 0.05;
    this.crest.visible = false;
    this.scene.add(this.crest);
    this.N = 420;
    this.sp = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 0.11, 0.11),
      new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
      this.N,
    );
    this.sp.setColorAt(0, new THREE.Color(1, 1, 1));
    this.sp.frustumCulled = false;
    this.sd = Array.from({ length: this.N }, () => ({ l: 0 }));
    this.si = 0;
    for (let i = 0; i < this.N; i++) this.sp.setColorAt(i, C('#fff'));
    s.add(this.sp);
    this.rings = Array.from({ length: 9 }, () => {
      const m = add(
          { c: { value: C('#fff') }, k: { value: 0 }, w: { value: 0.2 } },
          'uniform vec3 c; uniform float k,w; void main(){ float r=length(u-.5)*2.; float a=smoothstep(1.-w,1.-w*.5,r)*(1.-smoothstep(.96,1.,r)); gl_FragColor=vec4(c*2.2,a*k); }',
        ),
        o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
      o.visible = false;
      o.renderOrder = 6;
      s.add(o);
      return { o, m, l: 0 };
    });
    this.ri = 0;
    this.stars = Array.from({ length: 6 }, () => {
      const m = add(
          { c: { value: C('#fff') }, k: { value: 0 }, s: { value: 0 } },
          'uniform vec3 c; uniform float k,s; float h(float x){ return fract(sin(x*91.7+s)*4375.5); } void main(){ vec2 q=u-.5; float a=atan(q.y,q.x)/6.28318+.5, n=floor(a*13.), f=abs(fract(a*13.)-.5)*2., r=length(q)*2.; float e=(.35+.65*h(n))*(1.-f)+.16; float v=1.-smoothstep(e*k,e*k+.05,r); float i=1.-smoothstep(e*k*.55,e*k*.55+.05,r); if(v<.01) discard; gl_FragColor=vec4(mix(c*1.6,vec3(3.4,3.2,2.8),i),v); }',
          { blending: THREE.NormalBlending },
        ),
        o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
      o.visible = false;
      o.renderOrder = 7;
      s.add(o);
      return { o, m, l: 0 };
    });
    this.ti = 0;
    const arc = new THREE.RingGeometry(0.62, 1, 40, 3, 0, 2.5);
    this.arcs = Array.from({ length: 6 }, () => {
      const m = add(
          { c: { value: C('#fff') }, k: { value: 0 } },
          'uniform vec3 c; uniform float k; void main(){ float a=atan(p.y,p.x)/2.5, r=(length(p.xy)-.62)/.38; float w=smoothstep(0.,.9,a)*smoothstep(1.,.93,a); float e=smoothstep(1.-w,1.,r); gl_FragColor=vec4(mix(c*1.8,vec3(3.),e*.6),w*smoothstep(.0,.5,r)*k); }',
        ),
        o = new THREE.Mesh(arc, m);
      o.visible = false;
      o.renderOrder = 5;
      s.add(o);
      return { o, m, l: 0 };
    });
    this.ai = 0;
    const g1 = new THREE.ConeGeometry(0.28, 2.6, 5);
    g1.rotateZ(-Math.PI / 2);
    g1.scale(1, 0.35, 1);
    const sword = new THREE.Shape(
        [
          [0, -5.2],
          [0.75, -3.8],
          [0.62, 2.2],
          [1.6, 2.3],
          [1.6, 2.8],
          [0.25, 2.8],
          [0.25, 4.6],
          [-0.25, 4.6],
          [-0.25, 2.8],
          [-1.6, 2.8],
          [-1.6, 2.3],
          [-0.62, 2.2],
          [-0.75, -3.8],
        ].map((q) => new THREE.Vector2(...q)),
      ),
      g2 = new THREE.ExtrudeGeometry(sword, { depth: 0.25, bevelSize: 0.08, bevelThickness: 0.1 });
    g2.rotateX(Math.PI / 2);
    const zig = new THREE.Shape(
        [
          [-0.2, -4.6],
          [0.95, -0.7],
          [0.2, -0.9],
          [1.15, 2.6],
          [0.3, 2.3],
          [1, 5.4],
          [-0.9, 1.3],
          [-0.1, 1.5],
          [-1, -1.9],
          [-0.25, -1.6],
        ].map((q) => new THREE.Vector2(...q)),
      ),
      g3 = new THREE.ExtrudeGeometry(zig, { depth: 0.3, bevelSize: 0.06, bevelThickness: 0.08 });
    g3.rotateX(Math.PI / 2);
    this.gm = {
      storm: g3,
      feather: g1,
      blade: g2,
      dust: new THREE.IcosahedronGeometry(2.6, 3),
      pearl: new THREE.IcosahedronGeometry(1, 2),
      wave: new THREE.TorusGeometry(2.4, 0.75, 10, 24, Math.PI),
      orb: new THREE.IcosahedronGeometry(1, 2),
    };
    this.shot = [];
    this.shield = [0, 1].map(() => {
      const m = add(
          { c: { value: C('#9fd0ff') }, k: { value: 0 }, t: this.bg.t },
          'uniform vec3 c; uniform float k,t; void main(){ vec2 q=u*vec2(7.,9.); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5); float e=smoothstep(.36,.48,max(f.x*.9+f.y*.5,f.y)); float r=length((u-.5)*2.); gl_FragColor=vec4(c*(.5+1.9*e),k*(.18+.6*e)*(1.-smoothstep(.82,1.,r))); }',
        ),
        o = new THREE.Mesh(new THREE.SphereGeometry(4.3, 28, 18, -0.9, 1.8, 0.7, 1.7), m);
      o.visible = false;
      s.add(o);
      return { o, m };
    });
  }
  // the bound, behind whoever is alone in the ring
  gather(kind, cast, skip, fog, own) {
    this.host ||= new Host(this.scene, this.stage.r);
    this.host.fog.value.set(fog);
    this.host.stand(kind, cast, skip, own);
  }
  clear() {
    this.pts = null;
    this.mp = this.fx.map = null;
    if (this.spot) for (const m of this.spot) m.visible = false;
    this.host?.clear();
    this.fx.clear();
    this.stage.hold();
    if (this.auras)
      for (const a of this.auras) {
        a.o.visible = false;
        a.surge = 0;
      }
    for (const m of this.men) {
      this.scene.remove(m.root);
      m.dispose(this.stage.r);
    }
    for (const t of this.tops) {
      this.scene.remove(t);
      disposeTree(t);
    }
    this.men = [];
    this.tops = [];
    for (const s of this.shot) this.scene.remove(s);
    this.shot = [];
    for (const d of this.sd) d.l = 0;
    for (const L of [this.rings, this.stars, this.arcs])
      for (const q of L) {
        q.l = 0;
        q.o.visible = false;
      }
  }
  // list of {spec, avatar}: two for a fight, one for a portrait
  load(L, pal) {
    // the same two, not yet fought with: keep them, building a top takes a while
    const key = JSON.stringify([L, L.length > 1 || pal]);
    if (key === this.key && !this.fought) {
      this.sm = null;
      this.crest.visible = false;
      if (pal) this.palette(pal);
      return;
    }
    const was = this.L?.length === 1 && L.length === 1 && this.L[0].avatar === L[0].avatar ? this.L[0].spec.look?.up : null,
      fresh = was && L[0].spec.look?.up?.some((u) => !was.includes(u));
    this.clear();
    this.sm = null;
    this.crest.visible = false;
    this.key = key;
    this.fought = false;
    this.L = L;
    if (pal) this.palette(pal);
    L.forEach((q, i) => {
      const A = AVATARS[q.avatar],
        a = new Avatar(A.look, q.spec.colors, '#' + C(METALS[q.spec.blade.metal].color).lerp(C('#ffffff'), 0.12).getHexString(), A.size);
      if (!A.boss) dress(a, q.spec);
      this.men.push(a);
      this.scene.add(a.root);
      const t = makeTopMesh(q.spec),
        u = t.userData,
        d = u.def;
      a.lift = ((lookTop(q.spec, d) - d.zhi) * 100 + (q.spec.look ? q.spec.look.tall * 0.07 : 0)) * 1.22;
      /* stand on top of the extra height */ u.blade.position.set(-d.cx * 100, -d.cy * 100, -d.zc * 100);
      u.low.position.copy(u.blade.position);
      t.scale.setScalar(1.22);
      t.position.z = d.zc * 122;
      t.traverse((o) => {
        o.castShadow = false;
      });
      this.tops.push(t);
      this.scene.add(t);
      const c = this.fl.g.value[i];
      c.set(q.spec.colors[2]).multiplyScalar(0.8);
    });
    const v = (c) => {
      const q = C(c),
        h = {};
      q.getHSL(h);
      q.setHSL(h.h, Math.min(0.85, h.s * 1.15), clamp(h.l * 0.8, 0.12, 0.3));
      return q;
    };
    const back = (q) => v(AVATARS[q.avatar].sky || q.spec.colors[0]);
    this.bg.a.value.copy(back(L[0]));
    if (L[1]) this.bg.b.value.copy(back(L[1]));
    this.bg.two.value = L[1] ? 1 : 0;
    if (!L[1] && pal) this.bg.a.value.copy(v(pal.sky));
    this.ready();
    if (fresh) {
      this.men[0].fl = 1;
      this.burst(0, 7, 40, L[0].spec.colors[2], 0.8);
      this.ring(0, 7, 15, L[0].spec.colors[2], 0.45, 0, 0.1);
    } // something new just went on
  }
  // the rival's crest painted on the fight floor
  home(key, p, tex) {
    this.crest.material.map = tex;
    this.crest.visible = true;
    this.palette(p);
  }
  palette(p) {
    this.fl.c.value.set(p.floor);
    this.fl.l.value.set(p.line);
    this.fl.m.value.set(p.mat);
    this.lip.color.set(p.body);
  }
  burst(x, z, n, col, pow = 1, y = -1.5) {
    const M = this.mp;
    if (M) {
      y += M.y + x * M.v;
      x = M.x + x * M.u;
      z += M.z;
      n = Math.ceil(n * 0.5);
    }
    for (let k = 0; k < n; k++) {
      const d = this.sd[(this.si = (this.si + 1) % this.N)],
        a = Math.random() * TAU,
        v = (8 + Math.random() * 34) * pow;
      d.x = x;
      d.y = y;
      d.z = z;
      d.vx = Math.cos(a) * v;
      d.vz = Math.sin(a) * v * 0.9 + 6;
      d.vy = (Math.random() - 0.6) * v * 0.6;
      d.l = d.m = 0.18 + Math.random() * 0.4;
      d.s = 0.7 + Math.random() * 1.2;
      this.sp.setColorAt(this.si, C(col).multiplyScalar(2.4));
    }
    this.sp.instanceColor.needsUpdate = true;
  }
  jet(x, z, vx, vz, col, s = 1) {
    const i = (this.si = (this.si + 1) % this.N),
      d = this.sd[i];
    d.x = x;
    d.y = -1.5;
    d.z = z;
    d.vx = vx;
    d.vz = vz;
    d.vy = (Math.random() - 0.5) * 8;
    if (this.mp) {
      const M = this.mp;
      d.y += M.y + x * M.v;
      d.x = M.x + x * M.u;
      d.z += M.z;
      d.vy += vx * M.v;
      d.vx = vx * M.u;
    }
    d.l = d.m = 0.2 + Math.random() * 0.28;
    d.s = s;
    this.sp.setColorAt(i, C(col).multiplyScalar(2.4));
    this.sp.instanceColor.needsUpdate = true;
  }
  ring(x, z, size, col, life = 0.35, flat = 0, w = 0.22) {
    const r = this.rings[(this.ri = (this.ri + 1) % 9)];
    r.l = r.m0 = life;
    r.s = size;
    {
      const M = this.mp;
      M
        ? r.o.position.set(M.x + x * M.u, M.y + x * M.v - (flat ? 0 : 3), M.z + (flat ? 0.2 : z))
        : r.o.position.set(x, flat ? 0 : -3, flat ? 0.12 : z);
    }
    r.flat = flat;
    r.m.uniforms.c.value.set(col);
    r.m.uniforms.w.value = w;
    r.o.visible = true;
  }
  star(x, z, size, col) {
    const r = this.stars[(this.ti = (this.ti + 1) % 6)];
    r.l = r.m0 = 0.15;
    r.s = size;
    {
      const M = this.mp;
      M ? r.o.position.set(M.x + x * M.u, M.y + x * M.v - 3.6, M.z + z) : r.o.position.set(x, -3.6, z);
    }
    r.m.uniforms.c.value.set(col);
    r.m.uniforms.s.value = Math.random() * 9;
    r.o.visible = true;
  }
  arc(x, z, size, col, dir, tilt) {
    const r = this.arcs[(this.ai = (this.ai + 1) % 6)];
    r.l = r.m0 = 0.2;
    {
      const M = this.mp;
      if (M) {
        r.o.position.set(M.x + x * M.u, M.y + x * M.v - 2.4, M.z + z);
        dir *= M.u < 0 ? -1 : 1;
      } else r.o.position.set(x, -2.4, z);
    }
    r.o.scale.set(size * dir, size, 1);
    r.o.rotation.set(Math.PI / 2, 0, 0);
    r.tilt = tilt;
    r.dir = dir;
    r.m.uniforms.c.value.set(col);
    r.o.visible = true;
  }
  // the two tops drive into each other, meet rim to rim, throw sparks and bounce apart
  // anime staging: a flame of spirit behind each fighter, speed lines on the heavy blows, and the beast itself looming up for a special
  // one unbroken camera move into whatever the screen asks for, from a given close-up or from where the camera stands now
  shoot(dur, from = null, on = {}) {
    if (REDUCE) {
      on.near?.();
      return;
    }
    this.cine = { t: 0, wait: 0, dur, from, a: null, ...on };
  }
  still() {
    this.cine = null;
  }
  flare(i) {
    const L = (this.auras ||= []);
    if (L[i]) return L[i];
    const u = { c: { value: C('#fff') }, t: { value: 0 }, k: { value: 0 } },
      o = new THREE.Mesh(
        new THREE.PlaneGeometry(13, 17),
        add(
          u,
          `uniform vec3 c; uniform float t,k;
      float h(vec2 q){ return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 q=u-vec2(.5,0.); float w=n(vec2(q.x*9.,u.y*5.-t*4.))*.6+n(vec2(q.x*21.,u.y*11.-t*7.))*.4; float d=abs(q.x)*2./max(.05,1.-u.y*u.y)+(w-.5)*1.1*(.35+u.y); float body=smoothstep(1.,.35,d)*smoothstep(1.,.45,u.y+(w-.5)*.5)*smoothstep(0.,.14,u.y); float edge=smoothstep(.45,.85,d); gl_FragColor=vec4(mix(c*.8,c*1.5+.18,edge*(1.-edge)*4.), min(.92,body*k*(.6+.9*edge))); }`,
          { blending: THREE.NormalBlending },
        ),
      );
    o.rotation.x = Math.PI / 2;
    o.frustumCulled = false;
    this.scene.add(o);
    return (L[i] = { o, u, surge: 0 });
  }
  lines(ms, col = '#ffffff') {
    if (REDUCE) return;
    let d = this.sl;
    if (!d) {
      d = this.sl = document.createElement('div');
      d.id = 'speed';
      d.setAttribute('aria-hidden', 'true');
      document.body.appendChild(d);
    }
    d.style.setProperty('--c', col);
    d.style.setProperty('--ms', ms + 'ms');
    d.classList.remove('on');
    void d.offsetWidth;
    d.classList.add('on');
  }
  smack(power = 1) {
    if (this.men.length < 2 || this.stage.over) return;
    if (!this.sm || this.sm.t > 0.1 || power > this.sm.p) this.sm = { t: 0, p: power, lit: false };
  }
  elem(i, f) {
    return KITS[f.p[i].o.avatar]?.el || 'force';
  }
  // what an avatar gives off from one moment to the next: its gauge, and its special while it runs
  aura(dt, f) {
    const calm = !!this.mp;
    const X = this.fx,
      low = (REDUCE || this.stage.eyeLv > 1 ? 0.45 : 1) * (calm ? 0.4 : 1),
      n = (k) => {
        const v = k * dt * low;
        return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0);
      },
      R = (a, b) => a + (b - a) * Math.random();
    for (const q of f.p) {
      const o = f.p[1 - q.i],
        el = this.elem(q.i, f),
        E = EL[el],
        g = q.sig,
        d = q.dir,
        x = q.x,
        a = q.o.avatar,
        M = q.M[q.st],
        hot = M && q.f > M.s - 3 && q.f < M.s + M.a + 4;
      if (q.st === 'ko') continue;
      if (calm && !hot && q.st !== 'sp' && !(q.burn > 0) && !(q.poison > 0)) continue;
      if (a === 'cinderhorn') {
        X.puff('fire', x + d * 0.6, 11.4, n(q.lit ? 60 : g * 0.16), { v: 3, s: 0.5 + g * 0.005 });
        if (q.lit) X.puff('fire', x + d * 3, 8, n(110), { v: 5, s: 1.1 });
        if ((q.st === 'move' && q.mv === d) || q.st === 'dash') X.burn('fire', x - d * 2.4, n(26 + g * 0.3), { s: 0.7 });
      }
      if (a === 'emberskink') X.puff('ember', x, R(6, 10), n(g * 0.45), { v: 4, s: 0.45 + g * 0.006 });
      if (a === 'palisade' && g > 5) X.puff('force', x + d * 3.2, 7, n(g * 0.18), { v: 6, s: 0.55 });
      if (a === 'tidecoil' && q.high) X.puff('tide', x, R(2, 9), n(38), { v: 9, s: 0.8 });
      if (a === 'stingshade' && g > 0) {
        X.add('smoke', x + R(-2, 2), R(3, 10), { s: 3, l: 0.3, c: '#2a1236', vx: -d * 4 });
        X.puff('venom', x - d, 12, n(26), { v: 3, s: 0.7 });
      }
      if (a === 'longwei' && g >= 100) X.puff('jade', x + d * 2, 10.6, n(12), { v: 2, s: 0.45 });
      if (a === 'riverjaw' && g > 5) X.puff('water', x, R(4, 9), n(g * 0.3), { v: 5, s: 0.6, up: 0.1 });
      if (a === 'orchid' && g >= 1) X.puff('petal', x, R(5, 11), n(g * 6), { v: 6, s: 0.8, l: 1.5 });
      if (a === 'galewing' && g > 0) X.puff('wind', o.x - d * 0.8, R(6, 10), n(g * 3), { v: 2, s: 0.75 });
      if (a === 'kabuto' && q.dug) {
        X.puff('horn', x + d * 2.4, 3, n(20 + g * 0.8), { v: 9, s: 0.8 });
        this.shake = Math.max(this.shake, g * 0.002);
      }
      if (a === 'vorhelm')
        X.puff('dread', x - d, R(3, 11), n(8 + g * 0.14), { v: 3, s: 0.8, c: Math.random() < 0.3 ? '#ff1f2e' : '#14060a' });
      if (q.pull > 0) X.puff('dread', o.x, R(5, 10), n(60), { dir: Math.sign(q.x - o.x), v: 30, s: 0.6, c: '#ff1f2e' });
      if (a === 'zephyrax') X.puff('storm', x + R(-3, 3), R(4, 13), n(4 + g * 0.06), { v: 1, s: 0.7, l: 0.4 });
      if (a === 'hollowking') X.puff('gold', x, R(3, 11), n(9), { v: 3, s: 0.6 });
      if (q.mad) X.puff('dread', x, R(5, 11), n(22), { v: 4, s: 0.5, c: '#ff3a2a' });
      if (q.cocked > 0) X.puff('force', x + d * 2, 7, n(18), { v: 4, s: 0.5, c: '#ffffff' });
      if (q.burn > 0) X.puff('ember', x + R(-1.4, 1.4), R(4, 9), n(34), { v: 3, s: 0.8 });
      if (q.poison > 0) X.puff('venom', x, R(5, 9), n(14), { v: 3, s: 0.7 });
      if (hot)
        X.puff(el, x + d * (2.6 + 3 * Math.min(1, (q.f - M.s + 3) / 6)), q.st === 'h' ? 6.4 : 7.4, n(q.st === 'h' ? 150 : 80), {
          dir: d,
          v: 12,
          s: q.st === 'h' ? 1 : 0.7,
        });
      if (q.st === 'tw') {
        X.add('smoke', x - d * 2, R(5, 11), { s: R(2, 4), l: 0.5, c: '#c9ccd6', vx: -d * 9, vz: 5, grow: 6, a: 0.7 });
        if (q.f > 38 && q.f < 72) X.puff('fire', x - d * 2, 1.4, n(90), { dir: -d, v: 26, s: 0.7 });
      }
      // specials, by whose special it is
      if (q.st !== 'sp') continue;
      const S = q.sp,
        k = q.spk,
        on = q.f > S.s && q.f <= S.s + S.a,
        wind = q.f <= S.s;
      if (k === 'cinderhorn') {
        // a bull made of fire: it catches along the horns, then a bow of flame goes ahead of it and the floor burns behind
        if (wind) {
          X.puff('fire', x + d * 0.8, R(9, 13), n(90), { v: 5, s: 1 });
          X.burn('fire', x + R(-3, 3), n(60));
        }
        if (on) {
          for (let j = n(260); j > 0; j--) {
            const u = R(-1, 1);
            X.add('flame', x + d * (6 - Math.abs(u) * 4.6), 6.2 + u * 5.4, {
              y: -2.2 + R(-0.6, 0.6),
              vx: -d * R(12, 30),
              vz: u * 13,
              s: R(2.4, 4.6),
              l: R(0.2, 0.42),
              dr: 2,
              r: d * (Math.PI / 2 - u * 0.7) * 1,
              c: Math.random() < 0.5 ? '#ff3a08' : '#ff7a10',
            });
          }
          X.puff('fire', x - d * 2, R(3, 11), n(120), { dir: -d, v: 22, s: 1.1 });
          this.shake = Math.max(this.shake, 0.22 * (REDUCE ? 0.25 : 1));
        }
      }
      if (k === 'galewing') {
        if (wind) X.puff('wind', x, R(5, 12), n(50), { v: 12 });
        if (on) X.puff('wind', x + d * 2, 7.6, n(150), { dir: d, v: 40, w: 1.6 });
      }
      if (k === 'palisade' && wind) X.puff('force', x + d * 2, 12, n(90), { v: 8, s: 1 });
      if (k === 'tidecoil' && on)
        for (let j = n(150); j > 0; j--) {
          const u = Math.random(),
            an = this.t * 12 + u * 9;
          X.add('drop', o.x + (x - o.x) * u, 7 + Math.sin(an) * 3.4 * (1 - u * 0.5), {
            y: -1.5 + Math.cos(an) * 1.5,
            vx: Math.sign(x - o.x) * R(20, 36),
            s: R(0.9, 2),
            l: 0.3,
            c: E && Math.random() < 0.5 ? '#57e0c8' : '#7a5cff',
          });
        }
      if (k === 'stingshade')
        X.puff('venom', wind ? x - d * 2 : x + d * R(4, 14), wind ? 13 : R(6, 8), n(on ? 260 : 60), {
          dir: on ? d : 0,
          v: on ? 24 : 5,
          s: 1.1,
        });
      if (k === 'duskmoth') X.puff('dust', x + d * 2, R(5, 11), n(120), { dir: on ? d : 0, v: 16, s: 1.3 });
      if (k === 'longwei' && wind) X.puff('jade', x + d * 2, 11, n(120), { v: 7, s: 1.2 });
      if (k === 'riverjaw') {
        if (wind)
          for (let j = n(90); j > 0; j--) X.add('drop', x + R(-5, 5), 0.6, { vz: R(12, 30), s: R(0.8, 2), l: 0.6, g: -30, c: '#6ff2ff' });
      }
      if (k === 'emberskink') {
        if (wind) X.puff('ember', x + d * 2.6, 8, n(60), { v: 4, s: 0.7 });
        if (on)
          for (let j = n(300); j > 0; j--)
            X.add('flame', x + d * 3, 7.6, {
              vx: d * R(26, 52),
              vz: R(-9, 9),
              vy: R(-4, 4),
              s: R(1.2, 2.2),
              grow: 7,
              l: R(0.24, 0.42),
              dr: 2.6,
              r: (-d * Math.PI) / 2 + R(-0.3, 0.3),
              c: Math.random() < 0.5 ? '#ff5a1f' : '#ffae20',
            });
      }
      if (k === 'orchid' && on) X.puff('petal', x, R(4, 11), n(190), { v: 24, l: 1.4 });
      if (k === 'kabuto' && on) {
        X.puff('horn', x + d * 3, 2, n(170), { dir: -d, v: 26, w: 2 });
        X.add('smoke', x - d * 2, 1.4, { s: 3, l: 0.5, c: '#8d93b8', grow: 7, a: 0.6 });
      }
      if (k === 'hollowking') X.puff('gold', R(-14, 14), R(12, 20), n(70), { v: 4, up: -2, s: 1 });
      if (k === 'vorhelm') {
        X.puff('dread', x + d * 4, 9, n(50), { v: 5, c: '#ff1f2e', s: 0.5 });
        if (q.n) X.puff('dread', o.x, 10.4, n(90), { v: 6, s: 0.8 });
      }
      if (k === 'zephyrax') X.puff('storm', x + R(-4, 4), R(3, 18), n(30), { v: 2, s: 1.4, l: 0.4 });
    }
  }
  sigEvent(e, f) {
    const X = this.fx,
      el = this.elem(e.i, f),
      E = EL[el],
      q = f.p[e.i],
      big = (n, s = 1.4, r = 16) => {
        X.puff(el, e.x, 7, n, { v: 26, s });
        this.ring(e.x, 7, r, E.ground, 0.4, 0, 0.12);
      };
    ({
      stoke: () => {
        big(34);
        X.burn('fire', e.x, 16);
      },
      blaze: () => {
        big(60, 1.6, 22);
        X.burn('fire', e.x, 40, { w: 5, l: 1.8 });
        this.ring(e.x, 0.1, 24, '#ff5a10', 0.5, 1, 0.25);
        this.shake = Math.max(this.shake, REDUCE ? 0.2 : 0.9);
      },
      recall: () => big(12 + e.n * 7),
      store: () => X.puff(el, e.x + q.dir * 3, 7, 8, { v: 10 }),
      release: () => {
        big(20 + e.n * 0.4);
        this.ring(e.x, 0.1, 26, E.ground, 0.5, 1, 0.2);
      },
      drink: () => {
        for (let n = 0; n < 12; n++)
          X.add('drop', e.x, 6 + Math.random() * 3, { vx: (q.x - e.x) * 3.4, vz: 6 - n, s: 1.3, l: 0.3, c: '#57e0c8', dr: 1 });
      },
      ambush: () => big(34, 1.3, 12),
      catch: () => X.puff('jade', e.x, 8, 10, { v: 8 }),
      soak: () => X.puff('water', e.x, 6, 10, { v: 8, s: 0.8 }),
      vent: () => {
        big(24 + e.n * 0.4, 1.5, 18);
        X.burn('ember', e.x, 24, { w: 4 });
      },
      overheat: () => {
        big(50, 1.6, 18);
        this.men[e.i].fl = 1;
      },
      petal: () => X.puff('petal', e.x, 8, 8, { v: 9 }),
      bloom: () => {
        big(90, 1.6, 26);
        this.shake = Math.max(this.shake, REDUCE ? 0.2 : 0.8);
      },
      drag: () => {
        this.ring(e.x, 8, 14, '#ff1f2e', 0.4, 0, 0.12);
        X.puff('dread', e.x, 7, 20, { c: '#ff1f2e' });
      },
      echo: () => {
        this.arc(e.x, 7, 5, '#ffd76a', e.dir, -0.5);
        X.puff('gold', e.x, 7, 14, { dir: e.dir, v: 20 });
      },
      mad: () => {
        this.men[e.i].fl = 1;
        this.ring(e.x, 7, 18, '#ff3a2a', 0.5);
      },
      siphon: () => X.puff('dust', e.x, 7, 8, { dir: Math.sign(q.x - e.x), v: 26, c: '#ffd12e' }),
      whistle: () => {
        this.ring(e.x, 8, 20, '#f2b92f', 0.5);
        for (let n = 0; n < 12; n++)
          X.add('smoke', e.x, 11, { s: 2.4, l: 0.8, vx: (Math.random() - 0.5) * 12, vz: 12, grow: 6, c: '#dfe2ea' });
      },
    })[e.sig]?.();
  }
  event(e, f) {
    const X = this.fx;
    if (e.k === 'sig') return this.sigEvent(e, f);
    if (e.k === 'trail') return X.burn('fire', e.x - f.p[e.i].dir * 2, 7, { w: 1.5, l: 2, s: 1.1 });
    if (e.k === 'erupt') {
      this.ring(e.x, 0.1, 13, EL[e.el].ground, 0.4, 1, 0.25);
      this.shake = Math.max(this.shake, REDUCE ? 0.12 : 0.5);
      if (e.el === 'fire') {
        X.burn('fire', e.x, 22, { w: 1.8, s: 1.5 });
        for (let n = 0; n < 16; n++)
          X.add('flame', e.x + (Math.random() - 0.5) * 3, 2, {
            vz: 16 + Math.random() * 28,
            s: 2 + Math.random() * 2,
            l: 0.5,
            c: '#ff5a10',
            dr: 1.5,
          });
      } else {
        for (let n = 0; n < 5; n++) X.add('bolt', e.x + (Math.random() - 0.5), 9, { s: 8, l: 0.25, c: '#8fb4ff', dr: 9 });
        X.puff('storm', e.x, 2, 12, { v: 12 });
      }
    }
    if (e.k === 'zap') {
      X.puff('storm', e.x, 6, 24, { v: 12 });
      this.men[e.i].fl = 1;
      this.ring(e.x, 6, 12, '#9fd0ff', 0.3);
    }
    if (e.k === 'lock') {
      this.smack(1.5);
      X.puff(this.elem(0, f), e.x, 7, 24, { dir: -1, v: 24 });
      X.puff(this.elem(1, f), e.x, 7, 24, { dir: 1, v: 24 });
      this.star(e.x, 7, 10, '#ffffff');
    }
    if (e.k === 'hit' && !(e.i == null) && !(this.mp && !e.big))
      X.puff(
        e.m === 'mark' && f.p[1 - e.i].o.twist === 'graves' ? 'fire' : this.elem(1 - e.i, f),
        e.x,
        e.m === 'h' ? 5.6 : 7.4,
        [7, 16, 34][e.big] || 7,
        { dir: f.p[1 - e.i].dir, v: [14, 22, 32][e.big] || 14, w: 1.8, s: [0.8, 1, 1.35][e.big] || 1 },
      );
    if (e.k === 'special') X.puff(KITS[f.p[e.i].spk].el, f.p[e.i].x, 6, 44, { v: 22, s: 1.2 });
    if (e.k === 'hit') {
      const far = Math.abs(f.p[0].x - f.p[1].x) > 18;
      if (!(e.sp && far)) this.smack([0.7, 1, 1.35][e.big]);
    }
    if (e.k === 'block') this.smack(0.7);
    if (e.k === 'parry' || e.k === 'crush' || e.k === 'ko') this.smack(1.5);
    if (e.k === 'hit' && e.big === 2 && !this.mp) {
      this.lines(260);
      this.white = Math.max(this.white || 0, 0.22);
      this.ring(e.x, 7, 22, this.L[1 - e.i].spec.colors[2], 0.35, 0, 0.06);
    }
    if ((e.k === 'parry' || e.k === 'crush') && !this.mp) {
      this.lines(320, '#ffe14a');
      this.white = Math.max(this.white || 0, 0.3);
    }
    if (e.k === 'ko') this.lines(700);
    if (e.k === 'special') {
      const c = this.L[e.i].spec.colors[2];
      this.lines(900, c);
    }
    if (e.k === 'flame') {
      const p = f.p[e.i];
      for (let n = 0; n < 4; n++)
        this.jet(
          p.x + p.dir * 2.8,
          6.6 + Math.random(),
          p.dir * (26 + Math.random() * 20),
          (Math.random() - 0.35) * 14,
          n % 2 ? '#ff5a1f' : '#ffd23a',
          2.2,
        );
    }
    if (e.k === 'grip') {
      this.ring(e.x, 10.6, 6.5, this.L[e.i].spec.colors[2], 0.3, 0, 0.16);
      this.burst(e.x, 10.4, 8, this.L[e.i].spec.colors[2], 0.5);
    }
    if (e.k === 'petal') {
      const p = f.p[e.i];
      this.burst(p.x + p.dir * 2, 7, 10, Math.random() < 0.5 ? '#ff77b0' : '#ffd9ea', 0.55);
    }
    const q = e.i != null ? f.p[e.i] : null,
      col = (i) => this.L[i].spec.colors[2],
      sh = REDUCE ? 0.25 : 1;
    if (e.k === 'swing' && q.o.avatar === 'tidecoil' && e.pose !== 'h') {
      const s = e.pose === 'l3' ? 4.4 : 3.2;
      for (const u of [1, -1]) this.arc(q.x + q.dir * 3, 7 + u * s * 0.3, s, col(e.i), q.dir, u > 0 ? -0.5 : -2.1);
    } // jaws, closing from above and below
    else if (e.k === 'swing') {
      const big = e.m === 'h' || e.m === 'l3';
      this.arc(
        q.x + q.dir * (big ? 2.4 : 2),
        e.m === 'l3' ? 7.6 : e.m === 'h' ? 7 : 7,
        big ? 5.4 : 3.8,
        col(e.i),
        q.dir,
        e.m === 'l3' ? -2.1 : e.m === 'h' ? 0.7 : -0.5,
      );
    }
    if (e.k === 'hit') {
      const z = e.m === 'h' ? 5.4 : e.m === 'l3' ? (f.p[1 - e.i].o.avatar === 'tidecoil' ? 7.2 : 9) : 7.2,
        S = [3.4, 5.6, 8][e.big];
      this.star(e.x, z, S * 0.95, col(1 - e.i));
      this.burst(e.x, z, [10, 24, 46][e.big], col(1 - e.i), [0.6, 0.95, 1.35][e.big]);
      if (e.big && !this.mp) this.ring(e.x, z, S * 1.7, '#ffffff', 0.24, 0, 0.1);
      this.men[e.i].fl = e.big ? 1 : 0.7;
      this.shake = Math.max(this.shake, [0.16, 0.5, 1][e.big] * sh);
      this.punch = Math.max(this.punch, [0, 0.35, 1][e.big]);
    }
    if (e.k === 'block') {
      this.burst(e.x, 7, 8, '#9fd0ff', 0.6);
      this.ring(e.x, 7, 5, '#9fd0ff', 0.22);
      this.shake = Math.max(this.shake, 0.12 * sh);
      if (this.bubbles?.[e.i]) this.bubbles[e.i].hit = 1;
      else this.shield[e.i].k = 1;
    }
    if (e.k === 'wall') {
      this.ring(e.x, 7, 9, '#ffffff', 0.4, 0, 0.12);
      this.shield[e.i].k = 1.6;
    }
    if (e.k === 'hit' && (e.ctr || e.pun)) this.men[e.i].caught = 0.4;
    if (e.k === 'clank') {
      this.star(e.x, 8, 10, '#ffffff');
      this.ring(e.x, 8, 16, '#ffffff', 0.35, 0, 0.1);
      this.ring(e.x, 8, 9, '#ffc21a', 0.3);
      this.burst(e.x, 8, 44, '#fff0b0', 1.3);
      this.shake = Math.max(this.shake, 0.45 * sh);
    }
    if (e.k === 'parry') {
      this.star(e.x, 8, 9, '#ffe14a');
      this.ring(e.x, 8, 14, '#ffe14a', 0.4, 0, 0.1);
      this.burst(e.x, 8, 40, '#ffe14a', 1.2);
      this.shake = 0.4 * sh;
      this.punch = 0.8;
    }
    if (e.k === 'crush') {
      this.star(e.x, 6.5, 11, '#ff5a3a');
      this.burst(e.x, 7, 60, '#9fd0ff', 1.3);
      this.shake = 0.9 * sh;
      this.men[e.i].fl = 1;
    }
    if (e.k === 'special') {
      this.zoom = { i: e.i, l: 0.42 };
      this.ring(q.x, 6, 20, col(e.i), 0.5, 0, 0.1);
      this.burst(q.x, 5, 40, col(e.i), 0.9);
    }
    if (e.k === 'quake') {
      this.ring(e.x, 0.1, e.small ? 9 : 26, col(e.i), 0.45, 1, 0.2);
      this.burst(e.x, 0.6, e.small ? 14 : 46, col(e.i), e.small ? 0.7 : 1.2);
      this.shake = Math.max(this.shake, (e.small ? 0.35 : 1) * sh);
    }
    if (e.k === 'ko') {
      this.shake = 1.4 * sh;
      this.punch = 1.2;
      this.star(e.x, 7, 15, '#ffffff');
      this.burst(e.x, 7, 120, col(1 - e.i), 1.7);
      this.ring(e.x, 7, 34, '#ffffff', 0.6, 0, 0.08);
      this.white = 0.5;
    }
    if (e.k === 'dash') this.burst(q.x, 1, 8, '#ffffff', 0.35);
    if (e.k === 'split') {
      this.ring(q.x, 5, 16, '#ffffff', 0.5);
      this.men[e.i].fl = 1;
    }
    if (e.k === 'burn') this.burst(q.x, 6, 30, '#ff8a2a', 0.7);
  }
  // f: a Fight, or null for a portrait. dt in real seconds, k slows the actors for hit-stop
  // Fighters stay out of sight until the card has their shaders, instead of freezing the page while it builds them. Nearly always they are ready at once.
  ready() {
    const men = this.men,
      L = [...men.map((m) => m.root), ...this.tops],
      t0 = performance.now();
    this.scene.environment = this.stage.scene.environment;
    const left = this.stage.issue(L, this.scene, this.cam);
    if (!left()) return;
    for (const o of L) o.visible = false;
    const on = () => {
      if (men === this.men && left() && performance.now() - t0 < 4000) return setTimeout(on, 15);
      for (const o of L) o.visible = true;
    };
    on();
  }
  // everything that only shows up in a fight: sparks, rings, shields, the VS backdrop
  async prime() {
    this.scene.environment = this.stage.scene.environment;
    const left = this.stage.issue(this.scene, this.scene, this.cam);
    while (left()) await new Promise((q) => setTimeout(q, 15));
  }
  frame(dt, f, o = {}) {
    const st = this.stage,
      { r } = st;
    if (!st.A) return;
    if (f) this.fought = true;
    this.t += dt;
    {
      const el = !f && this.men.length === 1 && this.host?.root.visible ? document.querySelector('#title h1 canvas') : null;
      if (el || this.wm)
        (this.wm ||= new Wordmark(this.scene)).place(
          el,
          this.cam.position.distanceTo(this.men[0]?.root.position || this.cam.position) + 2.2,
        );
    }
    const act = dt * (o.k ?? 1);
    this.scene.environment = st.scene.environment;
    this.bg.t.value = this.fl.t.value = this.t;
    this.bg.k.value = o.calm ? 0.5 : 1;
    this.white = (this.white || 0) * Math.exp(-dt * 9);
    this.bg.w.value = this.white;
    this.men.forEach((m, i) => {
      const q = f && f.p[i];
      if (q) q.D = Math.abs(f.p[0].x - f.p[1].x);
      m.hang = (m.hang || 0) + ((q?.hang ? 1 : 0) - (m.hang || 0)) * (1 - Math.exp(-act * 11));
      if (q && o.ride) return this.rideOn(m, i, q, act, dt, o.ride);
      const x = q ? q.x : (o.x?.[i] ?? 0),
        dir = q ? q.dir : i ? -1 : 1;
      m.root.position.set(x, 0, (m.rig?.feet ? -m.rig.feet * m.size : m.lift || 0) + m.hang * (2.6 + 0.25 * Math.sin(this.t * 21)));
      m.yaw ??= dir > 0 ? 0 : Math.PI;
      const goal = f ? (dir > 0 ? -0.42 : Math.PI + 0.42) : dir > 0 ? (o.yaw ?? -1.0) : Math.PI + (o.yaw2 ?? 1.0);
      m.goal = goal;
      m.yaw += (goal - m.yaw) * (o.snap ? 1 : 1 - Math.exp(-dt * 9));
      m.root.rotation.z = m.yaw + (o.turn || 0);
      m.update(act, q, this.cam.position);
      const T = this.tops[i];
      T.position.x = x;
      const w = (q ? 13 : 7) * this.L[i].spec.spin;
      T.rotation.set(
        0,
        q ? clamp((q.v || 0) * 0.5 + (q.st === 'move' ? q.mv * 0.1 : 0) + (q.st === 'dash' ? q.dd * 0.2 : 0), -0.35, 0.35) : 0,
        (T.userData.a = (T.userData.a || 0) + act * w),
      );
      if (m.rig?.feet) {
        if (o.tun == null) this.afloat(T, x, dir, i);
      } else if (T.userData.off) this.ground(T);
      const X = this.fl.x.value[i];
      X.set(x, 0, 1);
      const S = this.shield[i];
      S.k = Math.max((S.k || 0) - dt * 3.2, q && q.st === 'guard' ? 0.55 : 0);
      S.o.visible = S.k > 0.02;
      if (S.o.visible) {
        S.o.position.set(x + dir * 0.6, -0.4, 6.6);
        S.o.rotation.set(Math.PI / 2, dir > 0 ? Math.PI : 0, 0);
        S.m.uniforms.k.value = S.k;
      }
    });
    if (this.men.length < 2) {
      this.fl.x.value[1].z = 0;
      this.shield[1].o.visible = false;
    }
    this.men.forEach((m, i) => {
      const q = f && f.p[i],
        a = this.flare(i);
      a.surge = Math.max(0, a.surge - dt * 0.8);
      a.o.visible = !!q && !o.duo && !o.ride;
      if (!q) return;
      const want = f.q || q.st === 'sp' ? 0.08 : 0.2 + (q.meter / 100) * 0.3 + (q.meter >= 100 ? 0.15 : 0);
      /* out of the way of the special's own fire */ a.u.k.value += (want - a.u.k.value) * Math.min(1, dt * 6);
      a.u.t.value = this.t + i * 3.1;
      a.u.c.value.set(this.L[i].spec.colors[2]);
      const big = 1 + a.surge * 0.5 + (q.meter >= 100 ? 0.12 : 0);
      a.o.scale.set(big, big, 1);
      a.o.position.set(m.root.position.x - q.dir * 0.8, 2.6, 8.2 * big + (m.lift || 0) - 1);
    });
    if (o.tun != null) return (this.tunnel ||= new Tunnel(this.scene)).frame(this, dt, o.tun);
    if (o.duo) return this.duo(dt);
    // tops against each other: env runs out to contact, holds a beat, then springs back
    if (this.men.length > 1 && f && !o.ride) {
      const [A, B] = this.tops,
        sm = this.sm;
      let env = 0;
      if (sm) {
        sm.t += dt;
        env = sm.t < 0.07 ? (sm.t / 0.07) ** 2 : sm.t < 0.12 ? 1 : Math.max(0, 1 - (sm.t - 0.12) / 0.22) ** 2;
        if (sm.t > 0.34) this.sm = null;
      }
      const xa = f.p[0].x,
        xb = f.p[1].x,
        mid = (xa + xb) / 2,
        side = xa < xb ? -1 : 1,
        R = 3.05;
      [xa, xb].forEach((x, i) => {
        const s = i ? -side : side,
          off = (mid + s * R - x) * env;
        this.tops[i].position.x += off;
        this.men[i].root.position.x += off;
        this.fl.x.value[i].x += off;
        this.tops[i].rotation.y += -s * env * 0.2 * (sm?.p || 0);
      });
      if (sm && !sm.lit && sm.t >= 0.06) {
        sm.lit = true;
        const n = Math.round(34 * sm.p);
        for (let k = 0; k < n; k++) {
          const a = (Math.random() - 0.5) * 2.4,
            v = (20 + Math.random() * 44) * sm.p,
            dir = k % 2 ? 1 : -1;
          this.jet(
            mid,
            0.9 + Math.random(),
            dir * Math.sin(a) * v * 0.8,
            Math.abs(Math.cos(a)) * v * 0.55,
            ['#ffffff', '#ffe27a', '#ffb02e', this.L[k % 2].spec.colors[2]][k % 4],
            0.9 + Math.random(),
          );
        }
        this.star(mid, 1.5, 4.5 + 2.4 * sm.p, '#ffd23a');
        this.ring(mid, 0.15, 8 + 5 * sm.p, '#ffe9a8', 0.25, 0, 0.12);
        this.shake = Math.max(this.shake, 0.18 * sm.p * (REDUCE ? 0.25 : 1));
      } else if (Math.abs(xa - xb) < 6.6 && Math.random() < dt * 22)
        this.jet(mid, 0.9, (Math.random() - 0.5) * 40, 6 + Math.random() * 16, '#ffd97a', 0.7);
    }
    // projectiles
    if (f && !o.duo && !(o.ride && !o.ride.on)) this.aura(act, f);
    this.fx.step((o.k ?? 1) < 0.5 ? dt * 0.35 : dt);
    // effects
    const M = new THREE.Matrix4(),
      Q = new THREE.Quaternion(),
      X = new V3(1, 0, 0),
      v = new V3(),
      P = new V3(),
      Z = new V3();
    for (let i = 0; i < this.N; i++) {
      const d = this.sd[i];
      if (d.l <= 0) {
        if (!d.off) {
          M.makeScale(0, 0, 0);
          this.sp.setMatrixAt(i, M);
          d.off = 1;
        }
        continue;
      }
      d.off = 0;
      d.l -= dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      d.vz -= 60 * dt;
      const g = Math.exp(-dt * 3.4);
      d.vx *= g;
      d.vy *= g;
      d.vz *= g;
      if (d.z < 0.1) {
        d.z = 0.1;
        d.vz = Math.abs(d.vz) * 0.4;
      }
      const k = Math.max(0, d.l / d.m);
      v.set(d.vx, d.vy, d.vz);
      const sp = v.length() + 0.01;
      Q.setFromUnitVectors(X, v.divideScalar(sp));
      M.compose(P.set(d.x, d.y, d.z), Q, Z.set(Math.max(0.15, sp * 0.055 * d.s) * k, d.s * k * 1.2, d.s * k * 1.2));
      this.sp.setMatrixAt(i, M);
    }
    this.sp.instanceMatrix.needsUpdate = true;
    for (const q of this.rings)
      if (q.l > 0) {
        q.l -= dt;
        const k = 1 - Math.max(0, q.l) / q.m0;
        q.o.scale.setScalar(q.s * (0.25 + 0.75 * (1 - (1 - k) ** 3)));
        q.m.uniforms.k.value = 1 - k;
        if (q.flat) q.o.rotation.set(0, 0, 0);
        else q.o.quaternion.copy(this.cam.quaternion);
        if (q.l <= 0) q.o.visible = false;
      }
    for (const q of this.stars)
      if (q.l > 0) {
        q.l -= dt;
        const k = 1 - Math.max(0, q.l) / q.m0;
        q.o.scale.setScalar(q.s * 1.25);
        q.m.uniforms.k.value = k < 0.25 ? 0.6 + k * 1.6 : 1 - (k - 0.25) / 0.75;
        q.o.quaternion.copy(this.cam.quaternion);
        if (q.l <= 0) q.o.visible = false;
      }
    for (const q of this.arcs)
      if (q.l > 0) {
        q.l -= act;
        const k = 1 - Math.max(0, q.l) / q.m0;
        q.o.rotation.set(Math.PI / 2, 0, 0);
        q.o.rotateZ((q.tilt + (q.tilt < -1 ? 1 : -1) * k * 2.2) * 1);
        q.m.uniforms.k.value = 1 - k;
        if (q.l <= 0) q.o.visible = false;
      }
    if (o.ride) return;
    if (this.cam.fov !== 30) {
      this.cam.fov = 30;
      this.cam.updateProjectionMatrix();
    }
    this.camera(dt, f, o);
    this.host?.update(dt, this.cam);
    const E = st.eye();
    r.setRenderTarget(E);
    r.setClearColor('#0a0b18', 1);
    r.clear();
    // in front of a finished picture of somewhere else: the ring they are about to fight in
    if (o.under) {
      const m = (this.plain ||= new THREE.ShaderMaterial({
        uniforms: { t: { value: null } },
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader:
          'varying vec2 u; uniform sampler2D t; void main(){ vec3 c=texture2D(t,u).rgb; float r=length((u-.5)*vec2(.8,1.)); float v=1.-.42*smoothstep(.3,.8,length(u-.5)); gl_FragColor=vec4(c*v,1.); }',
      }));
      m.uniforms.t.value = o.under.texture;
      st.pass(m, E);
      if (o.six) {
        o.six.draw(E);
        const ao = E.ao,
          ex = st.exposure;
        E.ao = null;
        st.exposure = 1.1;
        st.finish(E);
        st.exposure = ex;
        E.ao = ao;
        return;
      }
      const hid = [this.sky, this.crest, this.lip_, this.floor_, this.host?.root, ...this.blob].filter((q) => q?.visible);
      for (const q of hid) q.visible = false;
      r.setRenderTarget(E);
      r.render(this.scene, this.cam);
      for (const q of hid) q.visible = true;
      // the dark comes in from both sides and from below, and only what faces the middle keeps its light
      const ao = E.ao;
      E.ao = null;
      const ex = st.exposure;
      st.exposure = 1.1;
      st.finish(E);
      st.exposure = ex;
      E.ao = ao;
      return;
    }
    r.render(this.scene, this.cam);
    st.shade(E, this.cam);
    const ex = st.exposure;
    st.exposure = 1.18;
    st.finish(E);
    st.exposure = ex;
  }
  // ---- the live fight ----
  // The fight's own flat space (x along the line between the two tops, y away from the camera, z up) is laid over the arena: O is its origin, th its turn. this.size of its units make a metre, so a bigger number means smaller fighters on the same tops.
  // B: the two bodies from the physics. Everything the fight draws, sparks and all, then works unchanged.
  live(dt, f, B, ar, o = {}) {
    // o.W, o.H: where each fighter is in the arena, and how high its feet are. o.show: 0 inside its top, 1 out
    // The frame itself stays put. mp turns a place on the rules' one line into a place on the floor, for everything the effects draw
    const [a, b] = o.W,
      Z = this.size,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1e-6,
      th = 0,
      K = Z / 100,
      L = (this.lv ||= { O: new V3(), z: 0, th: 0 });
    L.O.set(0, 0, 0);
    this.mp = this.fx.map = o.on
      ? { x: ((a[0] + b[0]) / 2) * Z, y: ((a[1] + b[1]) / 2) * Z, z: ((o.H[0] + o.H[1]) / 2) * Z, u: dx / l, v: dy / l }
      : null;
    const c = this.cam,
      w = this.stage.cam;
    w.updateMatrixWorld();
    c.position.copy(w.position).sub(L.O).multiplyScalar(K).applyAxisAngle(ZUP, -th);
    c.quaternion.copy(w.quaternion).premultiply(QZ.setFromAxisAngle(ZUP, -th));
    c.fov = w.fov;
    c.aspect = this.stage.W / this.stage.H;
    c.near = 1;
    c.far = 600;
    c.clearViewOffset();
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.frame(dt, f, {
      k: o.k ?? 1,
      ride: { B, u: [dx / l, dy / l], W: o.W, H: o.H, show: o.show, z: L.z, gone: o.gone, on: o.on, stop: f.stop },
    });
    this.shellsUp(dt, f, o);
    this.frost(dt, B, L, o.ice);
    this.stage.over = (src) => this.overlay(src);
  }
  // the shots in the air, each side in a colour of its own: the brightest one they wear, leaning cold for you and hot for them
  shellsUp(dt, f, o = {}) {
    const S = (this.shells ||= new Shells(this.scene)),
      key = this.L.map((q) => q.spec.colors).join();
    if (this.hueKey !== key) {
      this.hueKey = key;
      this.hues = this.L.map((q, i) => {
        const h = {},
          best = q.spec.colors.map(C).sort((a, z) => {
            const v = (c) => {
              c.getHSL(h);
              return h.s * (1 - Math.abs(h.l - 0.55) * 1.6);
            };
            return v(z) - v(a);
          })[0];
        best.getHSL(h);
        best.setHSL(h.h, Math.max(0.8, h.s), clamp(h.l, 0.5, 0.62));
        return best.lerp(C(i ? '#ff2f7a' : '#27c8ff'), 0.38);
      });
    }
    S.update(o.on ? dt * (o.k ?? 1) : dt, f && o.on ? f : null, this.size / LIVE, this.mp?.z ?? 0, (i) => this.hues[i] || this.hues[0]);
  }
  // A fighter with legs stands on the floor by itself, and its top hangs spinning in the air at its open hand, tipped so that you look into it.
  // The ones that have not got legs yet still ride on theirs
  afloat(T, x, dir, i, y = 0, z = 0) {
    const t = REDUCE ? 0 : this.t + i * 1.7,
      a = T.userData.a || 0;
    T.userData.off = 1;
    T.scale.setScalar(1.04);
    T.rotation.set(0.98 + 0.05 * Math.sin(t * 1.3), dir * (0.3 + 0.06 * Math.sin(t * 0.9)), a);
    T.position.set(
      x + dir * ((this.men[i].rig.aside || 5.6) * Math.max(1, this.men[i].size / 1.3) + 0.15 * Math.sin(t * 0.8)),
      y - 2.4,
      z + 4.7 + 0.32 * Math.sin(t * 1.7),
    );
  }
  ground(T) {
    T.userData.off = 0;
    T.scale.setScalar(1.22);
    T.rotation.set(0, 0, T.userData.a || 0);
    T.position.y = 0;
    T.position.z = T.userData.def.zc * 122;
  }
  rideOn(m, i, q, act, dt, R) {
    const Z = this.size,
      X = R.W[i][0] * Z,
      Y = R.W[i][1] * Z,
      z0 = R.H[i] * Z,
      e = R.show,
      pop = R.on ? 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2 : e * e,
      hop = (m.hang = (m.hang || 0) + ((q.hang ? 1 : 0) - (m.hang || 0)) * (1 - Math.exp(-act * 11))); // springs out a little too big, then settles
    m.up = (m.up || 0) + ((q.st === 'held' ? 1 : q.fling ? 0.5 : 0) - (m.up || 0)) * (1 - Math.exp(-act * (q.st === 'held' ? 14 : 7))); // held overhead, or on the way down from it
    m.root.scale.set(pop, pop, pop * (1 + 0.5 * (1 - e)));
    // struck: they shudder while the blow holds, fold, and go up and back with it
    const hit = q.st === 'hurt' || q.st === 'ko',
      amp = hit && R.stop > 0 ? Math.min(1, R.stop / 12) : 0,
      fly = hit ? Math.min(1, Math.abs(q.v || 0) * 0.62) : 0;
    m.fold = (m.fold || 0) + (fly - (m.fold || 0)) * (1 - Math.exp(-dt * (fly > (m.fold || 0) ? 30 : 9)));
    m.sq = Math.max(0, (m.sq || 0) - dt * 5);
    if (amp && !m.wasHit) m.sq = 1;
    m.wasHit = amp > 0;
    const jit = amp * Math.sin(this.t * 118) * 0.75;
    m.root.scale.x *= 1 + 0.22 * m.sq;
    m.root.scale.y *= 1 + 0.22 * m.sq;
    m.root.scale.z *= 1 - 0.26 * m.sq;
    // turned to the rival, eased round, with a lean into the way they are going
    const an = Math.atan2(R.u[1], R.u[0]) + (i ? Math.PI : 0);
    let goal = an - 0.34 * Math.cos(an);
    m.yaw ??= goal;
    goal += Math.round((m.yaw - goal) / TAU) * TAU;
    m.yaw += (goal - m.yaw) * (1 - Math.exp(-dt * 13));
    const vx = m.px == null || !R.on ? 0 : (X - m.px) / Math.max(dt, 0.004),
      vy = m.py == null || !R.on ? 0 : (Y - m.py) / Math.max(dt, 0.004);
    m.px = X;
    m.py = Y;
    const L2 = (m.lean ||= [0, 0]),
      ke = 1 - Math.exp(-dt * 10);
    L2[0] += (clamp(vx * 0.011, -0.38, 0.38) - L2[0]) * ke;
    L2[1] += (clamp(vy * 0.011, -0.38, 0.38) - L2[1]) * ke;
    m.root.rotation.set(0, 0, m.yaw);
    QT.setFromUnitVectors(ZUP, V.set(L2[0], L2[1], 1).normalize());
    m.root.quaternion.premultiply(QT);
    m.root.rotateY(-m.fold * 0.75);
    m.root.position.set(
      X + jit * R.u[0],
      Y + jit * R.u[1],
      z0 - (m.rig?.feet || 0) * m.size * pop + hop * 2.6 + m.fold * 3.4 + m.up * 7.2 + (R.on ? Math.sin(e * Math.PI) * 4 : 0),
    );
    m.root.visible = e > 0.02 && !(R.gone & (1 << i));
    m.update(act, q, this.cam.position);
    this.hue(m, R.on ? this.toneOf?.(q) : null, dt);
    this.bubble(i, X, Y, z0, R.on ? q : null, dt);
    const S = this.shield[i],
      g = i ? -1 : 1;
    S.k = Math.max((S.k || 0) - dt * 3.2, 0);
    S.o.visible = S.k > 0.02;
    if (S.o.visible) {
      S.o.position.set(X + R.u[0] * g * 0.6, Y + R.u[1] * g * 0.6, 6.6 + z0);
      S.o.rotation.set(Math.PI / 2, an + Math.PI, 0, 'ZYX');
      S.o.rotation.set(0, 0, 0);
      S.o.rotateZ(an + Math.PI);
      S.o.rotateX(Math.PI / 2);
      S.m.uniforms.k.value = S.k;
    }
  }
  // One colour for each thing a fighter can be: white, nothing touches them; green, a hit now is parried; blue, small hits do not stop them; red, caught in the middle of something
  hue(m, tone, dt) {
    const T = m.k.tone.value,
      caught = (m.caught = Math.max(0, (m.caught || 0) - dt)),
      c = caught > 0 ? TONE.caught : TONE[tone];
    if (c) {
      T.x = c[0];
      T.y = c[1];
      T.z = c[2];
      T.w = caught > 0 ? Math.min(1, caught * 5) : (c[3] ?? 1);
    } else T.w = Math.max(0, T.w - dt * 7);
  }
  // the shield: a bubble in its owner's colour, as big as what is left of it
  bubble(i, x, y, z, q, dt) {
    const B = ((this.bubbles ||= [])[i] ||= this.newBubble()),
      on = q && (q.st === 'guard' || q.st === 'blocked');
    B.k += ((on ? 1 : 0) - B.k) * (1 - Math.exp(-dt * (on ? 26 : 14)));
    B.hit = Math.max(0, B.hit - dt * 5);
    B.o.visible = B.k > 0.02;
    if (!B.o.visible) return;
    const g = clamp((q?.guard ?? 0) / 100, 0, 1),
      r = (3.6 + 4.2 * g) * (0.75 + 0.25 * B.k) * (1 + 0.05 * B.hit);
    B.o.position.set(x, y, z + 6.2);
    B.o.scale.setScalar(r);
    B.u.k.value = B.k;
    B.u.g.value = g;
    B.u.t.value = this.t;
    B.u.hit.value = B.hit;
    B.u.c.value.set(this.seat?.(i) ? '#ff4a36' : '#3d8dff');
  }
  newBubble() {
    const u = { c: { value: new THREE.Color() }, k: { value: 0 }, g: { value: 1 }, t: { value: 0 }, hit: { value: 0 } },
      o = new THREE.Mesh(
        new THREE.SphereGeometry(1, 40, 26),
        new THREE.ShaderMaterial({
          uniforms: u,
          transparent: true,
          depthWrite: false,
          vertexShader:
            'varying vec3 n,p,e; void main(){ n=normalize(normalMatrix*normal); p=position; vec4 w=modelViewMatrix*vec4(position,1.); e=normalize(-w.xyz); gl_Position=projectionMatrix*w; }',
          fragmentShader: `varying vec3 n,p,e; uniform vec3 c; uniform float k,g,t,hit; void main(){ float f=1.-clamp(dot(normalize(n),normalize(e)),0.,1.), low=smoothstep(.45,.12,g);
            float r=pow(f,2.2), s=smoothstep(.86,.97,sin(p.z*7.+p.x*2.-t*3.)), cr=smoothstep(.05,.0,abs(sin(p.x*9.+sin(p.z*7.)*1.7)*.5+sin(p.y*8.+p.z*5.)*.5))*low;
            vec3 col=mix(c,vec3(1.,.85,.4),low*(.35+.35*sin(t*22.)))*(.55+1.5*r)+vec3(1.)*(s*.10+cr*.9+hit*.8+smoothstep(.93,.99,f)*.6); gl_FragColor=vec4(col,k*clamp(.20+.75*r+s*.06+cr*.7+hit*.4,0.,1.)); }`,
        }),
      );
    o.renderOrder = 6;
    this.scene.add(o);
    return { o, u, k: 0, hit: 0 };
  }
  // ---- stasis: gold chains round each frozen top, and an arrow on the floor with what is stored in it ----
  // ice: { ang: where each top will go, f: how hard, 0 to 1, left: of the time }
  // what a blow puts into the metal, seen: a streak of gold from the one who was hit to their own top
  streak(i, n, col) {
    const L = this.lv,
      b = this.liveB?.[i]?.s;
    if (!L || !b || REDUCE) return;
    const c = Math.cos(-L.th),
      s = Math.sin(-L.th),
      X = b[0] - L.O.x / 100,
      Y = b[1] - L.O.y / 100,
      x = (X * c - Y * s) * this.size,
      y = (X * s + Y * c) * this.size,
      z = (b[2] - L.z) * this.size,
      x0 = this.men[i].root.position.x,
      y0 = this.men[i].root.position.y,
      zb = this.men[i].root.position.z;
    for (let k = 0; k < n; k++) {
      const d = this.sd[(this.si = (this.si + 1) % this.N)],
        a = 4.4 + Math.random() * 2.4;
      d.x = x0 + (Math.random() - 0.5) * 3;
      d.y = y0 + (Math.random() - 0.5) * 3;
      d.z = zb + 5 + Math.random() * 4;
      d.vx = (x - d.x) * a;
      d.vy = (y - d.y) * a;
      d.vz = (z - d.z) * a + 9;
      d.l = d.m = 0.3 + Math.random() * 0.12;
      d.s = 1.5;
      this.sp.setColorAt(this.si, C(col).multiplyScalar(2.4));
    }
    this.sp.instanceColor.needsUpdate = true;
  }
  // Everything stopped time brings with it, built and drawn once behind the loading screen. Left to the first freeze, the page stands still while the card makes it.
  async chill(stop = () => false) {
    if (this.chilled) return;
    this.shells ||= new Shells(this.scene);
    const st = this.stage,
      G = this.iced(),
      L = [...G.flatMap((q) => [q.g, q.arrow]), ...this.spots()];
    for (const o of L) o.visible = true;
    this.scene.environment = st.scene.environment;
    const left = st.issue(L, this.scene, this.cam);
    while (left() && !stop()) await new Promise((q) => setTimeout(q, 15));
    for (const o of L) o.visible = false;
    if (stop()) return;
    // the card finishes a shader only when it is really drawn, so rings, stars, arcs and particles all go through once, whether or not they are out yet
    const was = [],
      t = st.r.getRenderTarget();
    this.scene.traverse((o) => {
      was.push([o, o.visible, o.frustumCulled]);
      o.visible = true;
      o.frustumCulled = false;
    });
    try {
      this.overlay(st.B[5]);
    } finally {
      for (const [o, v, f] of was) {
        o.visible = v;
        o.frustumCulled = f;
      }
      st.r.setRenderTarget(t);
    }
    this.chilled = true;
    await st.settled();
  }
  spots() {
    return (this.spot ||= [0, 1].map((i) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(3.1, 3.75, 40),
        new THREE.MeshBasicMaterial({ color: i ? '#ff4a36' : '#3d8dff', transparent: true, opacity: 0.9, depthWrite: false }),
      );
      m.renderOrder = -1;
      this.scene.add(m);
      return m;
    }));
  }
  iced() {
    return (this.ice_ ||= [0, 1].map((i) => {
      const u = { t: { value: 0 }, k: { value: 0 }, f: { value: 0 }, h: { value: 0 }, len: { value: 1 }, own: { value: i ? 0 : 1 } },
        g = new THREE.Group(),
        COL =
          'uniform float own; vec3 hue(float f){ return own>.5?mix(vec3(.55,.75,.95),vec3(.85,.95,1.),f):f<.5?mix(vec3(1.,.82,.18),vec3(1.,.5,.06),f*2.):mix(vec3(1.,.5,.06),vec3(1.,.09,.05),f*2.-1.); } ';
      const link = new THREE.TorusGeometry(0.5, 0.17, 6, 14),
        chain = new THREE.MeshStandardMaterial({
          color: '#ffc52e',
          metalness: 0.9,
          roughness: 0.28,
          emissive: '#ff9d10',
          emissiveIntensity: 0.5,
          transparent: true,
        });
      link.scale(1.35, 0.82, 1);
      const bands = [
        [0.16, 0.1, 1, 0.35],
        [0.95, 0.5, 0.98, 0.1],
      ].map(([tilt, yaw, r, z]) => {
        const n = 30,
          m = new THREE.InstancedMesh(link, chain, n),
          o = new THREE.Object3D();
        for (let j = 0; j < n; j++) {
          const a = (j / n) * TAU;
          o.position.set(Math.cos(a) * 5 * r, Math.sin(a) * 5 * r, 0);
          o.rotation.set(j % 2 ? Math.PI / 2 : 0, 0, 0);
          o.rotation.order = 'ZYX';
          o.rotation.z = a + Math.PI / 2;
          o.updateMatrix();
          m.setMatrixAt(j, o.matrix);
        }
        const w = new THREE.Group(),
          y = new THREE.Group();
        y.add(m);
        y.rotation.x = tilt;
        w.add(y);
        w.rotation.z = yaw;
        w.position.z = 2 + z;
        w.scale.z = 0.8;
        w.spin = m;
        m.frustumCulled = false;
        g.add(w);
        return w;
      });
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(5.1, 28, 16),
        add(
          u,
          'uniform float t,k,f,h; ' +
            COL +
            'void main(){ vec3 n=normalize(p); float r=pow(1.-abs(dot(n,normalize(vec3(0.,-.78,.62)))),2.); gl_FragColor=vec4(hue(f)*(1.+h*2.),(r*.30+.02+h*.22)*k); }',
        ),
      );
      glow.scale.z = 0.62;
      glow.position.z = 2;
      g.add(glow);
      const arrow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.ShaderMaterial({
          uniforms: u,
          transparent: true,
          depthWrite: false,
          depthTest: false,
          side: THREE.DoubleSide,
          vertexShader: UV,
          fragmentShader:
            'varying vec2 u; varying vec3 p; uniform float t,k,f,h,len; ' +
            COL +
            'void main(){ float x=u.x*len, y=(u.y-.5)*7., head=4.6, b=len-head; float w=x<b?1.05+.35*f:3.3*(len-x)/head; float d=w-abs(y); if(d<0.) discard; float edge=1.-smoothstep(.0,.42,d), run=smoothstep(.55,1.,fract(x*.22-t*(1.2+2.6*f))); vec3 c=mix(hue(f)*(1.25+.8*run+h*1.6),vec3(.05,.02,0.),edge*.9); gl_FragColor=vec4(c,(x<b?smoothstep(0.,2.,x):1.)*k); }',
        }),
      );
      arrow.renderOrder = -2;
      arrow.frustumCulled = false;
      this.scene.add(g, arrow);
      g.visible = arrow.visible = false;
      return { u, g, arrow, bands, chain, len: 0, h: 0, f: 0 };
    }));
  }
  frost(dt, B, L, ice) {
    this.liveB = B;
    const th = L.th,
      C0 = Math.cos(-th),
      S0 = Math.sin(-th),
      loc = (b) => {
        const x = b[0] - L.O.x / 100,
          y = b[1] - L.O.y / 100;
        return [(x * C0 - y * S0) * this.size, (x * S0 + y * C0) * this.size];
      };
    const G = this.iced();
    const spot = this.spots();
    spot.forEach((m, i) => {
      m.material.color.set(this.seat?.(i) ? '#ff4a36' : '#3d8dff');
      const r = this.men[i]?.root;
      m.visible = !!ice && !!r?.visible;
      if (m.visible) m.position.set(r.position.x, r.position.y, r.position.z - (this.men[i].fold || 0) * 3.4 + 0.25);
    });
    this.cold = (this.cold || 0) + ((ice ? 1 : 0) - (this.cold || 0)) * (1 - Math.exp(-dt * (ice ? 16 : 11)));
    G.forEach((q, i) => {
      const u = q.u,
        b = B[i].s,
        on = !!ice;
      u.k.value += ((on ? 1 : 0) - u.k.value) * (1 - Math.exp(-dt * (on ? 18 : 26)));
      u.t.value += dt;
      if (on) {
        if (ice.f[i] > q.f + 0.004) q.h = 1;
        q.f = ice.f[i];
        q.ang = ice.ang[i];
      } else q.f *= Math.exp(-dt * 6);
      q.h *= Math.exp(-dt * 7);
      u.h.value = q.h;
      u.f.value += (Math.min(1, Math.pow(q.f, 0.8) * 1.12) - u.f.value) * (1 - Math.exp(-dt * 12));
      const vis = u.k.value > 0.02;
      q.g.visible = vis;
      const [x, y] = loc(b),
        z = (b[2] - this.tops[i].userData.def.zc - L.z) * this.size;
      q.g.position.set(x, y, z);
      const pulse = ((this.tops[i].userData.def.Rm * this.size) / 4.2) * (1 + q.h * 0.1) + 0;
      q.g.scale.setScalar(pulse * (on ? 1 : 1 + (1 - u.k.value) * 0.9));
      q.bands.forEach((m, n) => {
        m.spin.rotation.z += dt * [0.12, -0.2, 0.2][n];
      });
      q.chain.opacity = u.k.value;
      q.chain.emissive.setRGB(1, 0.55 - 0.5 * u.f.value, 0.06);
      q.chain.emissiveIntensity = 0.45 + q.h * 2.2 + (on && ice.left < 0.3 ? 0.6 + 0.6 * Math.sin(this.t * 40) : 0);
      const len = ((5.5 + 11 * u.f.value) * this.size) / 135;
      q.len += (len - q.len) * (1 - Math.exp(-dt * 16));
      u.len.value = q.len;
      q.arrow.visible = vis && u.f.value > 0.012;
      const a = (q.ang ?? 0) - th,
        r = 0.036 * this.size;
      q.arrow.scale.set(q.len, i ? 7.5 : 4, 1);
      q.arrow.rotation.set(0, 0, a);
      q.arrow.position.set(x + Math.cos(a) * (r + q.len / 2), y + Math.sin(a) * (r + q.len / 2), z + 0.6);
    });
  }
  // drawn over the finished picture of the arena, with a depth of their own
  overlay(src) {
    const st = this.stage,
      { r } = st,
      E = st.eye(),
      m = (this.copy ||= new THREE.ShaderMaterial({
        uniforms: { t: { value: null }, k: { value: 0 }, w: { value: 0 } },
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
        fragmentShader:
          'varying vec2 u; uniform sampler2D t; uniform float k,w; void main(){ vec3 c=texture2D(t,u).rgb; float l=dot(c,vec3(.3,.59,.11)); vec3 s=mix(vec3(l),c,.52)*vec3(.60,.72,.96)*.74; float v=1.-.55*smoothstep(.25,.85,length(u-.5)); float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)); s=mix(s,c,smoothstep(.72,.9,(mx-mn)/max(mx,.02))*smoothstep(.12,.4,mx)*.85); gl_FragColor=vec4(mix(mix(c,s*v,k),vec3(1.15,1.02,.72),w),1.); }',
      }));
    m.uniforms.t.value = src.texture;
    m.uniforms.k.value = this.cold || 0;
    m.uniforms.w.value = Math.max(0, this.pop || 0) * (REDUCE ? 0.2 : 1);
    r.setRenderTarget(E);
    r.setClearColor(0, 1);
    r.clear();
    st.pass(m, E);
    const hid = [this.sky, this.crest, this.lip_, this.floor_, ...this.tops].filter((q) => q?.visible);
    for (const q of hid) q.visible = false;
    r.setRenderTarget(E);
    r.render(this.scene, this.cam);
    for (const q of hid) q.visible = true;
    st.shade(E, this.cam);
    return E;
  }
  // Both fighters, live, floating in front of the split backdrop: they slide in with a full turn, then bob and sway while their tops keep spinning.
  duo(dt) {
    const st = this.stage,
      { r } = st,
      vs = this.vs,
      c = this.cam,
      asp = st.W / st.H,
      tall = asp < 1,
      el = 0.2,
      big = this.men.some((m) => m.wyrm || m.rig?.big),
      D = 40 * (tall ? Math.max(2, 0.95 / asp) * (big ? 1.3 : 1) : Math.max(1, 1.45 / asp) * (big ? 1.24 : 1)),
      H = 2 * D * Math.tan(Math.PI / 12),
      t = (vs.t += dt),
      k = REDUCE ? 1 : 1 - Math.pow(1 - Math.min(1, t / 0.9), 3);
    c.clearViewOffset();
    c.aspect = asp;
    c.position.set(0, -Math.cos(el) * D, Math.sin(el) * D);
    c.lookAt(0, 0, 0);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.vu.t.value = REDUCE ? 0 : t;
    this.vu.asp.value = asp;
    this.men.forEach((m, i) => {
      const dir = i ? 1 : -1,
        T = this.tops[i],
        b = REDUCE ? 0 : Math.sin(t * 3.1 + i * 2.1),
        x = (tall ? 0 : dir * 0.24 * H * asp) + dir * (1 - k) * H * asp * 0.6,
        up = (tall ? (i ? -0.35 : 0.08) : -0.25) * H,
        y = -Math.sin(el) * up,
        z = Math.cos(el) * up + b * 0.5,
        B = this.blob[i];
      m.root.position.set(x, y, m.rig?.feet ? Math.cos(el) * up - m.rig.feet * m.size : z + (m.lift || 0));
      m.root.rotation.z =
        (i ? Math.PI + 1.27 : -1.27) - Math.atan(x / D) + (REDUCE ? 0 : Math.sin(t * 1.5 + i * 1.7) * 0.3) + dir * (1 - k) * Math.PI * 2;
      T.position.x = x;
      T.position.y = y;
      T.position.z = T.userData.def.zc * 122 + z;
      if (m.rig?.feet) this.afloat(T, x, -dir, i, y, Math.cos(el) * up);
      B.position.set(x, y, Math.cos(el) * up - 1.3);
      const w = 10 - b * 1.1;
      B.scale.set(w, w, 1);
      B.material.uniforms.k.value = 0.75 - b * 0.15;
    });
    const hid = this.scene.children.filter(
      (q) => q.visible && !q.isLight && q !== vs && !this.men.some((m) => m.root === q) && !this.tops.includes(q),
    );
    for (const q of hid) q.visible = false;
    vs.visible = true;
    const E = st.eye();
    r.setRenderTarget(E);
    r.setClearColor('#0a0b18', 1);
    r.clear();
    r.render(this.scene, c);
    st.shade(E, c);
    vs.visible = false;
    for (const q of hid) q.visible = true;
    for (const T of this.tops)
      if (!T.userData.off) {
        T.position.y = 0;
        T.position.z = T.userData.def.zc * 122;
      }
    const ex = st.exposure;
    st.exposure = 1.18;
    st.finish(E);
    st.exposure = ex;
  }
  // The outline of everyone on stage as a cloud of points, facing the way they will stand. Measured while they settle, then left alone, so the picture never pumps in and out.
  // aim: only the one of that number
  cloud(aim) {
    if (this.ptsA !== aim) {
      this.pts = null;
      this.ptsA = aim;
    }
    if (this.pts && this.t - this.ptsT > 0.6) return this.pts;
    if (!this.pts) this.ptsT = this.t;
    const P = [],
      v = new V3(),
      take = (o) => {
        if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes.position) {
          const n = o.geometry.attributes.position.count,
            s = Math.max(1, Math.floor(n / 160));
          for (let i = 0; i < n; i += s) {
            o.getVertexPosition(i, v);
            v.applyMatrix4(o.matrixWorld);
            if (Number.isFinite(v.x + v.y + v.z)) P.push([v.x, v.y, v.z]);
          }
        }
        for (const c of o.children) if (c.visible) take(c);
      };
    this.men.forEach((m, i) => {
      if (aim != null && i !== aim) return;
      const r = m.root,
        z = r.rotation.z;
      r.rotation.z = m.goal ?? z;
      r.updateMatrixWorld(true);
      take(r);
      r.rotation.z = z;
      r.updateMatrixWorld(true);
    });
    this.tops.forEach((T, i) => {
      if (aim != null && i !== aim) return;
      T.updateMatrixWorld(true);
      take(T);
    });
    const S = new Set();
    for (let i = 0; i < 220; i++) {
      const h = 1 - (2 * i + 1) / 220,
        a = i * 2.39996,
        r = Math.sqrt(1 - h * h),
        x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      let b = null,
        m = -1e9;
      for (const p of P) {
        const k = p[0] * x + p[1] * y + p[2] * h;
        if (k > m) {
          m = k;
          b = p;
        }
      }
      if (b) S.add(b);
    }
    return (this.pts = [...S]); // only the outermost ones matter
  }
  // Where to stand so that all of them fit inside a part of the screen, and sit in the middle of it. safe: left, top, right, bottom, as shares of the screen
  fit(az, el, [l, t, r, b], aim) {
    const P = this.cloud(aim);
    if (!P.length) return null;
    const asp = this.stage.W / this.stage.H,
      tv = Math.tan((this.cam.fov * Math.PI) / 360),
      th = tv * asp,
      ca = Math.cos(az),
      sa = Math.sin(az),
      ce = Math.cos(el),
      se = Math.sin(el);
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const p of P) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      z0 = Math.min(z0, p[2]);
      z1 = Math.max(z1, p[2]);
    }
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      Q = P.map((p) => {
        const X = p[0] - x,
          Z = p[2] - z;
        return [X * ca + p[1] * sa, (-X * sa + p[1] * ca) * se + Z * ce, (-X * sa + p[1] * ca) * ce - Z * se];
      });
    let d = 44,
      cx = 0,
      cy = 0;
    for (let k = 0; k < 9; k++) {
      let a = 1e9,
        c = -1e9,
        e = 1e9,
        g = -1e9;
      for (const q of Q) {
        const D = Math.max(3, d + q[2]),
          X = q[0] / (D * th),
          Y = q[1] / (D * tv);
        a = Math.min(a, X);
        c = Math.max(c, X);
        e = Math.min(e, Y);
        g = Math.max(g, Y);
      }
      cx = (a + c) / 2;
      cy = (e + g) / 2;
      if (k < 8) d = clamp(d * Math.max((c - a) / 2 / (r - l), (g - e) / 2 / (b - t)), 16, 260);
    }
    return { x, z, d, tx: (cx + 1) / 2 - (l + r) / 2, ty: (1 - cy) / 2 - (t + b) / 2 };
  }
  camera(dt, f, o) {
    const st = this.stage,
      c = this.cam,
      asp = st.W / st.H,
      k = 1 - Math.exp(-dt * 7);
    let x = 0,
      z = 6.6,
      d = 44,
      el = 0.1,
      az = 0;
    const fit = Math.max(1, 0.95 / asp),
      big = this.men.some((m) => m.wyrm || m.rig?.big); // stand back for something that tall
    if (f) {
      const [a, b] = f.p;
      x = ((a.x + b.x) / 2) * 0.85;
      d = clamp(29 + Math.abs(a.x - b.x) * 1.1, 35, 58) * fit;
      z = 6.9 + (fit - 1) * 2;
      if (big) {
        d *= 1.16;
        z += 1.5;
      }
      az = 0.05 * Math.sin(this.t * 0.5);
      this.edge += ((b.took - a.took) * 0.22 - this.edge) * k * 0.4;
      this.bg.e.value = this.edge + x * 0.8;
      if (this.zoom && this.zoom.l > 0) {
        this.zoom.l -= dt;
        const q = f.p[this.zoom.i];
        x = q.x + q.dir * 1.2;
        d = 23 * Math.max(1, fit * 0.85);
        z = 7.8;
        az = -q.dir * 0.5;
        el = 0.02;
        if (this.men[this.zoom.i].wyrm) {
          d *= 1.5;
          z = 12.5;
        }
      }
    } else {
      d = (o.d || 34) * Math.max(1, (o.fit ?? 1.1) / asp) * (big ? 1.14 : 1);
      z = (o.z ?? 6.2) + (big ? 2.8 : 0);
      az = o.az ?? Math.sin(this.t * 0.22) * 0.16;
      el = o.el ?? 0.09;
      x = o.cx || 0;
      const wd = this.men.length === 1 && this.men[0].rig?.wide;
      if (wd) {
        d *= wd;
        x -= (wd - 1) * 15 * (asp > 1 ? 1 : 0);
      }
    }
    let cut = 0;
    if (f) this.cine = null;
    const Q = this.cine;
    let [tx, ty] = o.shift || [0, 0];
    const B = !f && o.safe && this.fit(az, el, o.safe, o.aim);
    if (B) {
      const A = this.cine?.t > 0 && this.aim,
        e = 1 - Math.exp(-dt * 5);
      if (A) for (const n in B) B[n] = A[n] + (B[n] - A[n]) * e;
      this.aim = B;
    } else this.aim = null;
    if (B) {
      x = B.x;
      z = B.z;
      d = B.d;
      tx = B.tx;
      ty = B.ty;
    }
    if (Q) {
      const F = Q.from,
        S = Math.max(1, (F?.fit ?? 1) / asp) * (big ? 1.14 : 1) * ((this.men.length === 1 && this.men[0].rig?.wide) || 1);
      if (F?.safe && !Q.t) {
        const q = this.fit(F.az, F.el, F.safe);
        if (q) Q.a = [q.x, q.z, q.d, F.az, F.el, q.tx, q.ty];
      }
      Q.a ||= F
        ? [F.x, F.z + (big ? 2.8 : 0), F.d * S, F.az, F.el, F.sx || 0, F.sy || 0]
        : [this.look.x, this.look.z, this.d, this.az, this.el, ...this.shift];
      if (this.men.every((m) => m.root.visible) || (Q.wait += dt) > 2) {
        if (!Q.t) Q.begin?.();
        Q.t += dt;
      }
      const u = Math.min(1, Q.t / Q.dur),
        e = u * u * u * (u * (u * 6 - 15) + 10),
        L = (i, b) => Q.a[i] + (b - Q.a[i]) * e;
      x = L(0, x);
      z = L(1, z);
      d = L(2, d);
      az = L(3, az);
      el = L(4, el);
      tx = L(5, tx);
      ty = L(6, ty);
      cut = 1;
      if (u > 0.72 && Q.near) {
        const n = Q.near;
        Q.near = null;
        n();
      }
      if (u >= 1) this.cine = null;
    }
    this.punch *= Math.exp(-dt * 7);
    d *= 1 - 0.09 * this.punch;
    const kk = f ? (this.zoom?.l > 0 ? 1 - Math.exp(-dt * 22) : k) : o.snap || cut ? 1 : 1 - Math.exp(-dt * 4);
    this.look.x += (x - this.look.x) * kk;
    this.look.z += (z - this.look.z) * kk;
    this.d += (d - this.d) * kk;
    this.az += (az - this.az) * kk;
    this.el += (el - this.el) * kk;
    this.shake *= Math.exp(-dt * 8);
    const j = this.shake * 0.75 * (this.shakeK ?? 1),
      jx = (Math.random() - 0.5) * j,
      jz = (Math.random() - 0.5) * j;
    c.position.set(
      this.look.x + Math.sin(this.az) * Math.cos(this.el) * this.d + jx,
      -Math.cos(this.az) * Math.cos(this.el) * this.d,
      Math.max(1.2, this.look.z + Math.sin(this.el) * this.d + jz),
    );
    c.lookAt(this.look.x + jx, 0, this.look.z + jz);
    c.aspect = asp;
    for (const [i, g] of [
      [0, tx],
      [1, ty],
    ])
      this.shift[i] += (g - this.shift[i]) * (o.snap || cut ? 1 : 1 - Math.exp(-dt * 6));
    c.setViewOffset(st.W, st.H, this.shift[0] * st.W, this.shift[1] * st.H, st.W, st.H);
    c.updateProjectionMatrix();
  }
}
