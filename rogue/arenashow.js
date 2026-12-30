// What the arena's one big thing looks like. Everything here only reads the clock in arenafx.js; it decides nothing.
import * as THREE from 'three';
import { SHOW, chargeAt, pressAt, pressSoon, PRESS_TO, turnAt, turnSoon, portalAt, pistonAt, padsOf, PAD_R, popAt } from './arenafx.js';
const T = (v) => ({ value: v }),
  TAU = Math.PI * 2,
  NO =
    'float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
const mat = (uniforms, fs, o = {}) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader:
        'varying vec2 u; varying vec3 q; void main(){ u=uv; q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `precision highp float; varying vec2 u; varying vec3 q; ${NO} ${fs}`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      ...o,
    }),
  ADD = { blending: THREE.AdditiveBlending };
// a sheet lying on the dish between two radii, u round, v out
function skin(ar, r0, r1, lift, na = 120, nr = 12, bend = null) {
  const P = [],
    U = [],
    I = [],
    o = [0, 0, 0];
  for (let j = 0; j <= nr; j++)
    for (let i = 0; i <= na; i++) {
      const a = (i / na) * TAU,
        r = ar.polar(a, r0 + ((r1 - r0) * j) / nr) * (bend ? bend(a) : 1),
        x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      ar.floor(x * 0.999, y * 0.999, o);
      P.push(x * 100, y * 100, o[0] * 100 + lift);
      U.push(i / na, j / nr);
      if (i < na && j < nr) {
        const k = j * (na + 1) + i;
        I.push(k, k + 1, k + na + 2, k, k + na + 2, k + na + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
const at = (ar, x, y) => {
  const o = [0, 0, 0];
  ar.floor(x, y, o);
  return [o[0] * 100, o[1], o[2]];
};
const lay = (m, ar, x, y, lift) => {
  const [z, gx, gy] = at(ar, x, y);
  m.position.set(x * 100, y * 100, z + lift);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-gx, -gy, 1).normalize());
};
export class ArenaShow {
  constructor(stage, ar, pal) {
    const kind = (this.kind = ar.cfg.gim);
    this.ar = ar;
    this.stage = stage;
    this.t = 0;
    this.last = 0;
    this.was = {};
    if (!kind) return;
    const g = (this.g = new THREE.Group());
    stage.arena.add(g);
    const add = (geo, m, order = 3) => {
        const o = new THREE.Mesh(geo, m);
        o.renderOrder = order;
        o.frustumCulled = false;
        g.add(o);
        return o;
      },
      R = ar.R;
    if (kind === 'charge') {
      const rr = ar.rail.R;
      this.u = { t: T(0), k: T(0), f: T(0) };
      add(
        skin(ar, rr - 0.013, rr + 0.013, 0.45, 240, 12, ar.rail.bend),
        mat(
          this.u,
          'uniform float t,k,f; void main(){ float y=abs(u.y*2.-1.), a=u.x*120., on=step(u.x,k)*step(.001,k); float z=n2(vec2(a-t*9.,t*3.))-.5; float arc=smoothstep(.16,0.,abs((u.y*2.-1.)-z*1.2)); vec3 c=mix(vec3(.15,.55,1.),vec3(1.,.85,.25),k); c=mix(c,vec3(1.,.95,.7),step(.999,k)); float full=step(.999,k); float e=(exp(-y*y*9.)*(.35+.65*fract(u.x*24.-t*2.))+arc*(.25+full*1.6))*on*(.6+1.1*full+f*3.); e+=exp(-y*y*40.)*.25; gl_FragColor=vec4(c*e,1.); }',
          ADD,
        ),
      );
    }
    if (kind === 'press') {
      const n = 160,
        P = [],
        U = [],
        I = [],
        hi = 3.1;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU;
        for (const [r, z, v] of [
          [1.035, 0.1, 0],
          [1, 0.1, 0.1],
          [1, hi, 0.8],
          [1.035, hi, 1],
        ]) {
          P.push(Math.cos(a) * r, Math.sin(a) * r, z);
          U.push(i / n, v);
        }
        if (i < n)
          for (let k = 0; k < 3; k++) {
            const q = i * 4 + k;
            I.push(q, q + 4, q + 5, q, q + 5, q + 1);
          }
      }
      const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      ge.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      ge.setIndex(I);
      this.u = { t: T(0), k: T(0), c: T(new THREE.Color(pal.rail)) };
      this.wall = add(
        ge,
        mat(
          this.u,
          'uniform float t,k; uniform vec3 c; void main(){ float seg=fract(u.x*24.), gap=step(.035,seg)*step(seg,.965); vec3 m=mix(vec3(.10,.11,.14),vec3(.34,.37,.44),smoothstep(.1,.8,u.y)); float st=step(.5,fract(u.x*96.+u.y*2.2)); if(u.y>.52&&u.y<.8) m=mix(vec3(.06,.05,.06),vec3(1.,.76,.08),st); float rv=smoothstep(.10,.06,length(vec2((seg-.5)*3.2,(u.y-.32)*4.))); m+=rv*.25; m+=c*(u.y>.8?1.3:0.); if(gap<.5) m=vec3(.02); gl_FragColor=vec4(m,1.); }',
          { transparent: false, depthWrite: true },
        ),
        2,
      );
      this.wu = { t: T(0), k: T(0) };
      add(
        skin(ar, R * PRESS_TO, R * 0.985, 0.3),
        mat(
          this.wu,
          'uniform float t,k; void main(){ float st=step(.5,fract(u.x*60.+u.y*3.-t*1.2)); float bl=.5+.5*sin(t*22.); gl_FragColor=vec4(mix(vec3(1.,.15,.1),vec3(1.,.7,.1),st),(.10+.42*bl)*k+smoothstep(.06,0.,u.y)*k*.6); }',
        ),
      );
    }
    if (kind === 'pop') {
      const p = (this.p = popAt(R)),
        G = (this.btn = new THREE.Group()),
        r = 1.5;
      g.add(G);
      lay(G, ar, p[0], p[1], 0.1);
      const ringM = new THREE.Mesh(
          new THREE.TorusGeometry(r * 1.25, 0.16, 10, 40),
          new THREE.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.4, metalness: 0.6 }),
        ),
        cap = (this.cap = new THREE.Mesh(
          new THREE.CylinderGeometry(r, r * 1.08, 0.5, 36).rotateX(Math.PI / 2),
          (this.capM = new THREE.MeshStandardMaterial({ color: '#ff2b3a', emissive: '#ff2b3a', emissiveIntensity: 0.7, roughness: 0.35 })),
        ));
      cap.position.z = 0.22;
      G.add(ringM, cap);
      this.u = { t: T(0), k: T(0) };
      add(
        skin(ar, ar.rail.R - 0.009, ar.rail.R + 0.009, 0.3),
        mat(
          this.u,
          'uniform float t,k; void main(){ float d=step(.45,fract(u.x*70.)); float y=abs(u.y*2.-1.); gl_FragColor=vec4(mix(vec3(1.,.8,.2),vec3(1.,.95,.7),k),(d*smoothstep(1.,.5,y)*.35*(1.-k)+k*smoothstep(1.,0.,y)*.55)); }',
        ),
      );
    }
    if (kind === 'turn') {
      this.u = { a: T(0), k: T(0), w: T(0), t: T(0) };
      add(
        skin(ar, 0.012, R * 0.8, 0.22, 144, 24),
        mat(
          this.u,
          'uniform float a,k,w,t; void main(){ float r=u.y, th=u.x*6.2832, s=k<0.?-1.:1.; float b=floor(r*3.), f=fract(r*3.); float x=fract((th-a)*(2.+b)/6.2832*3.+0.*b); float y=abs(f-.5)*2.; float d=abs((s>0.?x:1.-x)-.25-(1.-y)*.28); float e=smoothstep(.10,.05,d)*smoothstep(.92,.75,y); vec3 c=k>0.?vec3(.15,.95,1.):vec3(1.,.45,.12); float bl=w>0.?step(.5,fract(t*5.)):1.; e*=.16+.5*abs(k); gl_FragColor=vec4(mix(c,vec3(1.),w*bl*.4)*e*(w>0.?.35+1.5*bl:1.),1.); }',
          ADD,
        ),
      );
    }
    if (kind === 'portal')
      this.doors = [0, 1].map((i) => {
        const u = { t: T(0), k: T(0), s: T(0), c: T(new THREE.Color(i ? '#ff8a1e' : '#2fa8ff')) };
        const m = add(
          new THREE.PlaneGeometry(2, 2),
          mat(
            u,
            'uniform float t,k,s; uniform vec3 c; void main(){ vec2 p=u*2.-1.; float r=length(p), a=atan(p.y,p.x); if(r>1.) discard; float R=.78*k; float sw=n2(vec2(a*1.6+log(r+.05)*4.-t*5.,r*5.-t*2.)); float in_=smoothstep(R,R-.12,r); float rim=smoothstep(.12,0.,abs(r-R))*step(.02,k); vec3 z=mix(vec3(.01,.01,.04),c*1.2,pow(sw,2.)*smoothstep(0.,.5,r)); float hint=s*smoothstep(.05,0.,abs(r-.78*(.4+.6*s)))*step(.4,fract(a*2.+t*2.)); gl_FragColor=vec4(z*in_+(c*1.9+vec3(.5))*rim*(.8+.4*sin(t*14.))+c*2.*hint,max(max(in_*.94,rim),hint)); }',
          ),
          4,
        );
        return { m, u };
      });
    if (kind === 'piston')
      this.pads = padsOf(R).map(([x, y]) => {
        const u = { t: T(0), s: T(0), k: T(0), c: T(new THREE.Color(pal.rail)) },
          G = new THREE.Group();
        g.add(G);
        lay(G, ar, x, y, 0.1);
        const r = PAD_R * 100,
          metal = new THREE.MeshStandardMaterial({ color: '#2a2d36', roughness: 0.45, metalness: 0.55, envMapIntensity: 0.8 }),
          rod = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, 5, 24).rotateX(Math.PI / 2), metal);
        rod.position.z = -2.6;
        G.add(rod);
        const top = new THREE.Mesh(
          new THREE.CircleGeometry(r, 48),
          mat(
            u,
            'uniform float t,s,k; uniform vec3 c; void main(){ vec2 p=u*2.-1.; float r=length(p), a=atan(p.y,p.x); float ring=smoothstep(.05,0.,abs(r-.86)), x=smoothstep(.05,.0,abs(abs(p.x)-abs(p.y)))*step(r,.5); vec3 m=mix(vec3(.12,.13,.17),vec3(.3,.32,.4),n2(p*9.)); float fill=step(r,s*.86); float bl=.6+.4*step(.5,fract(t*(3.+5.*s))); m=mix(m,mix(vec3(1.,.72,.1),vec3(1.,.16,.06),s)*bl*1.6,fill*step(.01,s)*.85); m+=c*ring*(.5+s*1.4)+vec3(.8)*x*(.25+s); m+=vec3(1.,.7,.25)*k*.5; gl_FragColor=vec4(m,1.); }',
            { transparent: false, depthWrite: true },
          ),
        );
        top.position.z = 0.06;
        G.add(top);
        return { G, u, rod, top, z: G.position.z };
      });
  }
  // pl.t: the tops' clock; say(kind) when the player should be told; fx: {ring, spark} for the bursts
  step(dt, t, still, say) {
    const k = this.kind;
    if (!k) return;
    this.t += dt * (still ? 0.3 : 1);
    const R = this.ar.R,
      W = this.was,
      once = (id, on) => {
        const was = W[id];
        W[id] = on;
        return on && !was;
      };
    if (k === 'charge') {
      const c = chargeAt(t, this.last);
      this.u.t.value = this.t;
      this.u.k.value = c;
      this.u.f.value *= Math.exp(-dt * 5);
      if (once('full', c >= 1)) say('warn');
    }
    if (k === 'press') {
      const w = pressAt(t),
        s = pressSoon(t);
      this.u.t.value = this.wu.t.value = this.t;
      this.wall.scale.set(R * 100 * w, R * 100 * w, 1);
      this.wall.position.z = at(this.ar, R * w * 0.99, 0)[0];
      this.wall.visible = w < 0.995;
      this.wu.k.value = s;
      if (once('soon', s > 0)) say('warn');
      if (once('shut', w < PRESS_TO + 0.01)) say('thud');
    }
    if (k === 'pop') {
      const on = t < (this.until || 0) && t > (this.from || 0),
        z = (this.z = (this.z ?? 1) + ((on ? 0 : 1) - (this.z ?? 1)) * (1 - Math.exp(-dt * (on ? 26 : 9))));
      for (const o of this.stage.railing || []) {
        o.position.z = (o.userData.z0 ??= o.position.z) - z * 1.25;
        o.visible = z < 0.96;
      }
      this.u.t.value = this.t;
      this.u.k.value = 1 - z;
      this.cap.position.z = on ? 0.02 : 0.22;
      this.capM.emissiveIntensity = on ? 0.15 : 0.55 + 0.35 * Math.sin(this.t * 6);
      if (on && this.until - t < 1.2) this.u.k.value *= 0.6 + 0.4 * Math.sin(this.t * 30);
    }
    if (k === 'turn') {
      const v = turnAt(t),
        s = turnSoon(t);
      this.u.t.value = this.t;
      this.u.a.value += still ? 0 : v * dt * 0.9;
      this.u.k.value = v / 7;
      this.u.w.value = s;
      if (once('soon', s > 0)) say('warn');
    }
    if (k === 'portal') {
      const P = portalAt(t, R);
      this.doors.forEach((d, i) => {
        const p = P.k > 0 ? P.p[i] : P.next[i];
        lay(d.m, this.ar, p[0], p[1], 0.34);
        const r = P.r * 100 * 1.28;
        d.m.scale.set(r, r, 1);
        d.u.t.value = this.t;
        d.u.k.value = P.k;
        d.u.s.value = P.k > 0 ? 0 : P.soon;
      });
      if (once('open', P.on)) say('warn');
    }
    if (k === 'piston') {
      const P = pistonAt(t);
      this.pads.forEach((q, i) => {
        const up = P.at.includes(i) ? P.up : 0;
        q.u.t.value = this.t;
        q.u.s.value = P.next.includes(i) ? P.soon : 0;
        q.u.k.value = up;
        q.top.position.z = 0.06 + up * 2.6;
        q.rod.position.z = -2.6 + up * 2.6;
      });
      if (once('fire' + P.n, P.fire))
        say(
          'pop',
          P.at.map((i) => padsOf(R)[i]),
        );
    }
  }
  used() {
    this.last = 1e9;
    if (this.u?.f) this.u.f.value = 1;
  }
  pop(from, until) {
    this.from = from;
    this.until = until;
  }
  // after a rewind or a new use: when the rail was last spent
  spent(t) {
    this.last = t;
    if (this.u?.f) this.u.f.value = 1;
  }
}
export { SHOW };
