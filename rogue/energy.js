// What comes off the metal: every top wears the element of whoever rides it. An aura that stands taller the faster it spins, a ribbon where it has been,
// a shockwave in both colours when two meet, a column when a rider leaves or comes home. Auras and ribbons are drawn before the tops, so the tops stay readable.
import * as THREE from 'three';
import { Fx, EL } from './fx.js';
import { KITS } from './kits.js';
const NOISE = `float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  T = (v) => ({ value: v }),
  TAU = Math.PI * 2,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const glow = (uniforms, fs, o = {}) =>
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VS,
    fragmentShader: `precision highp float; varying vec2 u; ${NOISE} ${fs}`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    ...o,
  });
const LEN = 30;
export class Energy {
  constructor(stage) {
    this.stage = stage;
    this.t = 0;
    const S = (this.root = new THREE.Group());
    stage.scene.add(S);
    this.fx = new Fx(stage.scene, 260);
    this.fx.o.layers.set(3);
    this.fx.o.material.depthTest = false;
    // the skirt of an aura: a cone that opens upward, seen from outside and in
    const cone = new THREE.CylinderGeometry(1.75, 1.02, 1, 40, 1, true);
    cone.rotateX(Math.PI / 2);
    cone.translate(0, 0, 0.5);
    const disc = new THREE.PlaneGeometry(2, 2);
    this.A = [0, 1].map((i) => {
      const u = { c: T(new THREE.Color()), d: T(new THREE.Color()), t: T(i * 7), k: T(0), q: T(0), low: T(0) };
      const skirt = new THREE.Mesh(
        cone,
        glow(
          u,
          'uniform vec3 c,d; uniform float t,k,q,low; void main(){ float x=u.x*8., y=u.y; float a=n2(vec2(x-t*2.2,y*2.6-t*3.4))*.62+n2(vec2(x*2.3-t*3.1,y*5.-t*5.))*.38; float f=a-y*(1.05-.45*q)+.12; float e=smoothstep(.0,.34,f)*smoothstep(0.,.05,y); vec3 z=mix(d,c,smoothstep(.1,.5,f)); z=mix(z,vec3(1.7),smoothstep(.42,.72,f)*.7); float fl=1.-low*step(.55,h2(vec2(floor(t*14.),3.))); gl_FragColor=vec4(z*e*(.62+1.1*q)*k*fl,1.); }',
        ),
      );
      const pool = new THREE.Mesh(
        disc,
        glow(
          u,
          'uniform vec3 c,d; uniform float t,k,q,low; void main(){ vec2 p=u*2.-1.; float r=length(p), a=atan(p.y,p.x); float s=n2(vec2(a*2.6+r*5.-t*5.,r*4.+t)); float e=smoothstep(1.,.25,r)*(.35+.9*pow(s,2.)); e+=exp(-pow((r-.62-.1*sin(t*2.))*11.,2.))*.35*(1.+q*2.); gl_FragColor=vec4(mix(d,c,s)*e*k*(.5+q*.8),1.); }',
        ),
      );
      const g = new THREE.BufferGeometry(),
        P = new Float32Array(LEN * 6),
        U = new Float32Array(LEN * 4),
        I = [];
      for (let n = 0; n < LEN; n++) {
        U.set([n / (LEN - 1), 0, n / (LEN - 1), 1], n * 4);
        if (n < LEN - 1) I.push(n * 2, n * 2 + 1, n * 2 + 2, n * 2 + 1, n * 2 + 3, n * 2 + 2);
      }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      g.setIndex(I);
      const ribbon = new THREE.Mesh(
        g,
        glow(
          { ...u, w: T(0) },
          'uniform vec3 c,d; uniform float t,k,w; void main(){ float y=abs(u.y*2.-1.), s=n2(vec2(u.x*9.+t*4.,u.y*5.)); float e=pow(max(0.,1.-u.x),1.6)*smoothstep(1.,.2,y+s*.5)*(.5+w*1.2); vec3 z=mix(d,c,1.-y); z+=vec3(1.)*smoothstep(.5,0.,y)*(.15+w*.7)*(1.-u.x); gl_FragColor=vec4(z*e*k,1.); }',
        ),
      );
      ribbon.frustumCulled = false;
      for (const m of [skirt, pool, ribbon]) {
        m.visible = false;
        m.renderOrder = 6;
        S.add(m);
      }
      return { u, skirt, pool, ribbon, P, w: ribbon.material.uniforms.w, pts: [], boost: 0, q: 0, el: 'force' };
    });
    // shockwaves: two half rings, each in the colour of the one it runs from; and a hard star where the metal met
    const wv = () => {
      const u = { a: T(new THREE.Color()), b: T(new THREE.Color()), k: T(0) },
        m = new THREE.Mesh(
          disc,
          glow(
            u,
            'uniform vec3 a,b; uniform float k; void main(){ vec2 p=u*2.-1.; float r=length(p), an=atan(p.y,p.x), j=n2(vec2(an*6.,k*3.))*.1; float R=.12+.84*(1.-pow(1.-k,2.6)); float w=mix(.16,.035,k), e=smoothstep(w,0.,abs(r+j*k-R)); e+=smoothstep(R,R-.5,r)*step(r,R)*.0+smoothstep(.22,0.,R-r)*step(r,R)*.35; vec3 z=mix(a,b,smoothstep(-.08,.08,p.x)); gl_FragColor=vec4((z*1.5+vec3(.6)*smoothstep(w*.4,0.,abs(r+j*k-R)))*e*pow(1.-k,1.4),1.); }',
            { depthTest: false },
          ),
        );
      m.visible = false;
      m.renderOrder = 8;
      S.add(m);
      return { m, u, l: 0, d: 1, s: 1 };
    };
    const st = () => {
      const u = { c: T(new THREE.Color()), k: T(0), s: T(0) },
        m = new THREE.Mesh(
          disc,
          glow(
            u,
            'uniform vec3 c; uniform float k,s; void main(){ vec2 p=u*2.-1.; float r=length(p), a=atan(p.y,p.x), n=pow(n2(vec2(a*3.2+s,s)),2.2)*1.3+.1; float e=smoothstep(n*(1.-k*.4),n*.35*(1.-k),r); gl_FragColor=vec4((c*e*1.8+vec3(2.2)*smoothstep(.3*(1.-k),0.,r))*(1.-k),1.); }',
            { depthTest: false },
          ),
        );
      m.layers.set(3);
      m.visible = false;
      m.renderOrder = 9;
      S.add(m);
      return { m, u, l: 0, d: 1 };
    };
    this.W = [wv(), wv(), wv(), wv()];
    this.X = [st(), st(), st()];
    this.wi = this.xi = 0;
    // a column of light, for a rider leaving its top and coming home
    this.C = [0, 1].map((i) => {
      const u = { c: this.A[i].u.c, k: T(0), t: this.A[i].u.t },
        m = new THREE.Mesh(
          new THREE.CylinderGeometry(1, 1.25, 1, 28, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
          glow(
            u,
            'uniform vec3 c; uniform float k,t; void main(){ float s=n2(vec2(u.x*14.,u.y*3.-t*9.)); float e=(1.-u.y)*(.35+s)*sin(3.1416*min(1.,k*1.2)); gl_FragColor=vec4(mix(c,vec3(2.),pow(s,3.))*e*1.3,1.); }',
          ),
        );
      m.visible = false;
      m.renderOrder = 7;
      S.add(m);
      return { m, u, l: 0 };
    });
  }
  get low() {
    return this.calm || this.stage.qn === 'low' ? 0.4 : this.stage.qn === 'phone' ? 0.65 : 1;
  }
  // a fresh battle: whose element each top wears
  begin(avatars) {
    this.live = true;
    this.fx.clear();
    this.A.forEach((a, i) => {
      const el = KITS[avatars[i]]?.el || 'force',
        E = EL[el],
        [x, y] = el === 'dread' ? ['#ff1f2e', '#7a0a14'] : el === 'dust' ? ['#ffc8dc', '#c9a0ff'] : [E.c[1], E.c[0]];
      a.el = el;
      a.u.c.value.set(x);
      a.u.d.value.set(y);
      a.pts.length = 0;
      a.boost = a.q = 0;
      a.u.k.value = 0;
    });
    this.hide();
  }
  hide() {
    for (const a of this.A) a.skirt.visible = a.pool.visible = a.ribbon.visible = false;
    for (const q of [...this.W, ...this.X, ...this.C]) {
      q.l = 0;
      q.m.visible = false;
    }
  }
  end() {
    this.live = false;
    this.hide();
    this.fx.clear();
    this.fx.step(0);
  }
  // B: the tops now; spin: how much each has left, 0 to 1; stored: how much is waiting in it while time is stopped, or null
  step(dt, B, spin, gone, stored) {
    this.t += dt;
    if (!this.live) return;
    this.A.forEach((a, i) => {
      const b = B[i],
        off = !b || !b.active || gone & (1 << i) || !isFinite(b.s[0]),
        s = clamp(spin[i], 0, 1),
        cam = this.stage.cam.position;
      a.skirt.visible = a.pool.visible = !off && a.u.k.value > 0.02;
      a.u.t.value += dt * (stored ? 0.55 : 1 + s * 0.7);
      a.boost *= Math.exp(-dt * 1.8);
      const f = stored ? stored[i] : 0;
      a.q += (clamp(a.boost * 0.8 + f * 1.1, 0, 1) - a.q) * (1 - Math.exp(-dt * 9));
      a.u.q.value = a.q;
      a.u.low.value = s < 0.34 && !stored ? 1 : 0;
      a.u.k.value += ((off ? 0 : 0.28 + 0.62 * s) - a.u.k.value) * (1 - Math.exp(-dt * 6));
      if (off) {
        a.ribbon.visible = false;
        a.pts.length = 0;
        return;
      }
      const x = b.s[0] * 100,
        y = b.s[1] * 100,
        z = (b.s[2] - b.def.zc) * 100,
        r = b.def.Rm * 100,
        h = r * (0.7 + 1.35 * s + a.q * 2.2);
      a.skirt.position.set(x, y, z - 0.2);
      a.skirt.scale.set(r * (1 + a.q * 0.25), r * (1 + a.q * 0.25), h);
      const p = r * (1.9 + a.q * 1.3);
      a.pool.position.set(x, y, z + 0.1);
      a.pool.scale.set(p, p, 1);
      // the ribbon: a flat strip along the last few places it was, turned to face up
      const L = a.pts;
      if (!stored && (!L.length || Math.hypot(L[0][0] - x, L[0][1] - y) > 0.55)) {
        L.unshift([x, y, z + 0.14, this.t]);
        if (L.length > LEN) L.pop();
      }
      while (L.length && this.t - L.at(-1)[3] > 0.62 && !stored) L.pop();
      if (stored) for (const q of L) q[3] += dt;
      a.ribbon.visible = L.length > 2;
      if (a.ribbon.visible) {
        const w = r * (0.55 + a.boost * 0.55);
        for (let n = 0; n < LEN; n++) {
          const q = L[Math.min(n, L.length - 1)],
            o = L[Math.min(n + 1, L.length - 1)],
            v = L[Math.max(0, Math.min(n, L.length - 1) - 1)];
          let dx = v[0] - o[0],
            dy = v[1] - o[1];
          const l = Math.hypot(dx, dy) || 1;
          dx /= l;
          dy /= l;
          const k = w * (1 - (n / LEN) * 0.7);
          a.P.set([q[0] - dy * k, q[1] + dx * k, q[2], q[0] + dy * k, q[1] - dx * k, q[2]], n * 6);
        }
        a.ribbon.geometry.attributes.position.needsUpdate = true;
        a.w.value = clamp(a.boost, 0, 1);
      }
      const n = (2 + 9 * s * s + 34 * a.q) * dt * this.low,
        m = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
      for (let j = 0; j < m; j++) this.puff(i, [b.s[0], b.s[1], b.s[2]], 1, 4 + a.q * 10, 0.34 + a.q * 0.3, 1.2);
    });
    for (const q of this.W)
      if (q.l > 0) {
        q.l -= dt;
        const k = 1 - Math.max(0, q.l) / q.d;
        q.u.k.value = k;
        q.m.visible = q.l > 0;
      }
    for (const q of this.X)
      if (q.l > 0) {
        q.l -= dt;
        q.u.k.value = 1 - Math.max(0, q.l) / q.d;
        q.m.visible = q.l > 0;
        q.m.quaternion.copy(this.stage.cam.quaternion);
      }
    this.C.forEach((q, i) => {
      if (q.l <= 0) return;
      q.l -= dt;
      q.m.visible = q.l > 0;
      q.u.k.value = Math.max(0, q.l) / 0.55;
      const s = B[i]?.s;
      if (s) q.m.position.set(s[0] * 100, s[1] * 100, s[2] * 100 - 1);
      const w = 1.6 + 2.2 * (1 - q.u.k.value);
      q.m.scale.set(w, w, 15);
    });
    this.fx.step(dt);
  }
  // n bits of top i's element thrown from a point in metres, up and outward
  puff(i, p, n, v = 14, s = 0.5, w = 2) {
    const E = EL[this.A[i].el],
      X = this.fx;
    for (let j = 0; j < n; j++) {
      const a = Math.random() * TAU,
        m = v * (0.35 + 0.65 * Math.random());
      X.add(E.k, p[0] * 100 + Math.cos(a) * w, p[2] * 100 + Math.random() * 1.2, {
        y: p[1] * 100 + Math.sin(a) * w,
        vx: Math.cos(a) * m,
        vy: Math.sin(a) * m,
        vz: E.up * 0.7 + Math.random() * v * 0.5,
        s: (E.s[0] + (E.s[1] - E.s[0]) * Math.random()) * s,
        l: 0.25 + Math.random() * 0.4,
        g: E.g * 0.8,
        dr: E.dr,
        vr: (E.spin || 0) * (Math.random() - 0.5) * 2,
        r: Math.random() * TAU * (E.k === 'flame' ? 0 : 1),
        c: E.c[(Math.random() * E.c.length) | 0],
        floor: E.g < -20,
      });
    }
  }
  // two tops meet: k is how hard, 0 to 1
  clash(p, dir, i, j, k) {
    const q = this.W[(this.wi = (this.wi + 1) % 4)],
      x = this.X[(this.xi = (this.xi + 1) % 3)],
      s = 6 + 17 * k;
    q.l = q.d = 0.3 + 0.32 * k;
    q.m.position.set(p[0] * 100, p[1] * 100, p[2] * 100 + 0.2);
    q.m.rotation.z = dir;
    q.m.scale.set(s, s, 1);
    q.u.a.value.copy(this.A[i].u.c.value);
    q.u.b.value.copy(this.A[j].u.c.value);
    q.u.k.value = 0;
    q.m.visible = true;
    x.l = x.d = 0.12 + 0.16 * k;
    x.m.position.set(p[0] * 100, p[1] * 100, p[2] * 100 + 0.8);
    const z = 2.6 + 8 * k;
    x.m.scale.set(z, z, 1);
    x.u.c.value.copy(this.A[k > 0.5 ? i : j].u.c.value).lerp(new THREE.Color('#fff'), 0.25);
    x.u.s.value = Math.random() * 50;
    x.u.k.value = 0;
    const n = Math.round((3 + 20 * k) * this.low);
    this.puff(i, p, n, 10 + 22 * k, 0.45 + 0.4 * k, 1);
    this.puff(j, p, n, 10 + 22 * k, 0.45 + 0.4 * k, 1);
    for (const a of [this.A[i], this.A[j]]) a.boost = Math.max(a.boost, k * 0.7);
  }
  dash(i, p) {
    this.A[i].boost = 1.5;
    this.puff(i, p, Math.round(18 * this.low), 20, 0.6, 1.4);
  }
  column(i, p, out) {
    const q = this.C[i];
    q.l = 0.55;
    q.m.visible = true;
    this.puff(i, p, Math.round((out ? 22 : 12) * this.low), out ? 24 : 14, 0.7, 1.6);
    this.A[i].boost = Math.max(this.A[i].boost, 0.8);
  }
}
