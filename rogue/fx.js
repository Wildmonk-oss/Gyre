// Fire, water, petals and the rest: one pool of camera-facing particles drawn in a single call, and the look of each avatar's element.
import * as THREE from 'three';
export const KIND = { flame: 0, smoke: 1, drop: 2, petal: 3, feather: 4, bolt: 5, glow: 6, shard: 7 };
const VS = `attribute vec3 iP,iC; attribute vec4 iA; attribute vec2 iB; varying vec2 u; varying vec3 c; varying vec4 a; varying float s;
void main(){ u=uv-.5; c=iC; a=iA; s=iB.y; float r=iB.x, C=cos(r), S=sin(r); vec2 q=position.xy; if(iA.w<.5) q*=vec2(.8,1.25); else if(iA.w>4.5&&iA.w<5.5) q*=vec2(.35,2.4); else if(iA.w>3.5&&iA.w<4.5) q*=vec2(.42,1.4); q=mat2(C,S,-S,C)*q; vec4 v=modelViewMatrix*vec4(iP,1.); v.xy+=q*iA.x; gl_Position=projectionMatrix*v; }`;
// a: size, life left 1 to 0, strength, kind. Colours are premultiplied: a low alpha adds light, a high one covers.
const FS = `precision highp float; varying vec2 u; varying vec3 c; varying vec4 a; varying float s; uniform float t;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float k=a.w, L=a.y, r=length(u)*2.; vec4 o=vec4(0.);
 if(k<.5){ vec2 q=u; q.y+=.12; float w=n(vec2(q.x*5.+s*31.,q.y*4.-t*5.-s*17.)); q.x+=(w-.5)*.34*(q.y+.5); float wd=.40*smoothstep(-.42,-.12,q.y)*(1.-smoothstep(-.1,.55,q.y)); float d=wd-abs(q.x)-(1.-L)*.22-(w-.5)*.10; float e=smoothstep(.0,.035,d), m=smoothstep(.09,.13,d), i=smoothstep(.17,.21,d); vec3 g=mix(c*1.15,mix(c,vec3(1.,.62,.08),.55)*1.7,m); g=mix(g,mix(c,vec3(1.,.86,.36),.8)*2.3,i); o=vec4(g*e,e*.82)*smoothstep(0.,.25,L); }
 else if(k<1.5){ float w=n(u*5.+s*20.+t*.4); float e=smoothstep(1.,.35,r+(w-.5)*.7); o=vec4(c*e,e)*.55*L; }
 else if(k<2.5){ vec2 q=u; q.x*=1.5+q.y; float d=length(q)*2.; float e=1.-smoothstep(.62,.7,d); float g=smoothstep(.35,.62,d); vec3 z=mix(c*.75,c*1.9+.2,g); z=mix(z,vec3(2.6),1.-smoothstep(.10,.16,length(u-vec2(-.1,.12)))); o=vec4(z*e,e*.8)*smoothstep(0.,.2,L); }
 else if(k<3.5){ vec2 q=u*2.; float b=abs(q.x)/(.62*(1.-q.y*.35)); float e=1.-smoothstep(.92,1.,sqrt(b*b+q.y*q.y)); e*=1.-step(q.y,-.75+.0)*0.; float v=.82+.3*smoothstep(.0,.12,abs(q.x)); o=vec4(c*v*(1.15+.3*q.y)*e,e)*smoothstep(0.,.25,L); }
 else if(k<4.5){ vec2 q=u*2.; float e=1.-smoothstep(.9,1.,abs(q.x)/(1.-q.y*q.y+.001)); float b=step(.5,fract(q.y*7.+abs(q.x)*3.)); float sp=1.-smoothstep(.05,.1,abs(q.x)); o=vec4(mix(c*(.8+.35*b),vec3(1.9),sp)*e,e)*smoothstep(0.,.2,L); }
 else if(k<5.5){ float y=u.y*9.+s*40., j=floor(y), f=fract(y), x=mix(h(vec2(j,s+floor(t*20.))),h(vec2(j+1.,s+floor(t*20.))),f)-.5; float d=abs(u.x-x*.7); float e=1.-smoothstep(.05,.10,d), g=1.-smoothstep(.0,.42,d); g*=1.-smoothstep(.35,.5,abs(u.x)); o=vec4(vec3(3.4)*e+c*2.*g*g,e*.6)*L; }
 else if(k<6.5){ float g=pow(max(0.,1.-r),2.); o=vec4(c*2.6*g+vec3(2.)*pow(max(0.,1.-r*2.2),2.),g*.15)*L; }
 else { vec2 q=u*2.; float d=abs(q.x)*1.9+abs(q.y); float e=1.-smoothstep(.92,.98,d); vec3 z=q.x>0.?c*1.7:c*.75; z=mix(z,vec3(2.8),smoothstep(.06,.0,abs(q.x))*.7); o=vec4(z*e,e)*smoothstep(0.,.2,L); }
 o*=a.z; if(o.a<.004&&max(o.r,max(o.g,o.b))<.004) discard; gl_FragColor=o; }`;
const R = Math.random,
  rr = (a, b) => a + (b - a) * R(),
  pick = (l) => l[Math.floor(R() * l.length)];
// what each element throws: kind, colours, how it flies. Colours are the element's own, so a flame is a flame whatever the top is painted.
export const EL = {
  fire: { k: 'flame', c: ['#ff3a08', '#ff6a10', '#ff8a1a'], s: [2, 3.6], up: 9, g: 10, dr: 3, ground: '#ff5a10' },
  ember: { k: 'flame', c: ['#ff5a1f', '#ff8c1a', '#ffb52a'], s: [1.5, 3], up: 7, g: 8, dr: 3, ground: '#ff8a1a' },
  wind: { k: 'feather', c: ['#e9fbff', '#8fe6f2', '#2fc3d6'], s: [1.1, 1.9], up: 2, g: -10, dr: 2.2, spin: 5, ground: '#bff6ff' },
  force: { k: 'shard', c: ['#7fb4ff', '#ffd94a', '#dcebff'], s: [0.7, 1.5], up: 4, g: -34, dr: 1.4, spin: 9, ground: '#7fb4ff' },
  tide: { k: 'drop', c: ['#57e0c8', '#7a5cff', '#a8fff0'], s: [0.7, 1.6], up: 6, g: -30, dr: 1, ground: '#57e0c8' },
  water: { k: 'drop', c: ['#2f9bff', '#6ff2ff', '#c9fbff'], s: [0.8, 2], up: 11, g: -42, dr: 0.8, ground: '#6ff2ff' },
  venom: { k: 'drop', c: ['#9dff3a', '#5fd21a', '#ff8d3a'], s: [0.6, 1.3], up: 5, g: -26, dr: 1.2, ground: '#9dff3a' },
  dust: { k: 'glow', c: ['#fff3d2', '#ffc8dc', '#c9a0ff'], s: [0.8, 1.9], up: 2, g: -2, dr: 2.8, ground: '#ffe3c4' },
  jade: { k: 'flame', c: ['#17c97a', '#3df0a0', '#ffcf2e'], s: [1.6, 3], up: 8, g: 8, dr: 3, ground: '#3df0a0' },
  petal: { k: 'petal', c: ['#ff77b0', '#ffc2dc', '#ffffff'], s: [0.7, 1.4], up: 3, g: -9, dr: 2, spin: 6, ground: '#ff9cc8' },
  horn: { k: 'shard', c: ['#ffb02e', '#5a6cff', '#ffe09a'], s: [0.7, 1.7], up: 9, g: -40, dr: 1, spin: 10, ground: '#ffb02e' },
  gold: { k: 'shard', c: ['#ffd76a', '#c81e5a', '#fff2c4'], s: [0.6, 1.5], up: 5, g: -14, dr: 1.8, spin: 7, ground: '#ffd76a' },
  dread: { k: 'smoke', c: ['#3a0610', '#ff1f2e', '#14060a'], s: [2, 4], up: 4, g: 4, dr: 2.4, ground: '#ff1f2e' },
  storm: { k: 'bolt', c: ['#8fb4ff', '#ffe27a', '#c9dcff'], s: [2, 4.2], up: 2, g: 0, dr: 5, ground: '#b9ceff' },
};
export class Fx {
  constructor(scene, N = 380) {
    this.N = N;
    this.p = Array.from({ length: N }, () => ({ l: 0 }));
    this.i = 0;
    const g = (this.g = new THREE.InstancedBufferGeometry()),
      q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index;
    g.attributes.position = q.attributes.position;
    g.attributes.uv = q.attributes.uv;
    const at = (n, k) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(n, a);
      return a;
    };
    this.P = at('iP', 3);
    this.C = at('iC', 3);
    this.A = at('iA', 4);
    this.B = at('iB', 2);
    g.instanceCount = 1;
    this.m = new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquation: THREE.AddEquation,
    });
    this.o = new THREE.Mesh(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 4;
    scene.add(this.o);
    this.col = new Map();
  }
  c(v) {
    let q = this.col.get(v);
    if (!q) this.col.set(v, (q = new THREE.Color(v)));
    return q;
  }
  clear() {
    for (const d of this.p) d.l = 0;
  }
  add(kind, x, z, o = {}) {
    const d = this.p[(this.i = (this.i + 1) % this.N)];
    d.k = KIND[kind];
    d.x = x;
    d.y = o.y ?? -1.8;
    d.z = z;
    d.vx = o.vx || 0;
    d.vy = o.vy || 0;
    d.vz = o.vz || 0;
    d.s = o.s || 1;
    d.grow = o.grow || 0;
    d.l = d.m = o.l || 0.5;
    d.g = o.g || 0;
    d.dr = o.dr ?? 2;
    d.r = o.r ?? 0;
    d.vr = o.vr || 0;
    d.a = o.a ?? 1;
    if (this.map) {
      const M = this.map,
        vx = d.vx;
      d.y += M.y + x * M.v;
      d.x = M.x + x * M.u;
      d.z += M.z;
      d.vx = vx * M.u;
      d.vy += vx * M.v;
    }
    d.seed = R();
    d.c = this.c(o.c || '#fff');
    d.floor = o.floor ?? true;
    return d;
  }
  // n bits of an element, thrown from a point. dir 0 is all round; o.v speed, o.w spread
  puff(el, x, z, n, o = {}) {
    const E = EL[el] || EL.force,
      v = o.v ?? 16,
      w = o.w ?? 1,
      dir = o.dir || 0;
    for (let j = 0; j < n; j++) {
      const a = R() * Math.PI * 2,
        m = v * rr(0.35, 1);
      this.add(o.k || E.k, x + rr(-0.6, 0.6), z + rr(-0.6, 0.6), {
        y: (o.y ?? -1.8) + rr(-0.8, 0.8),
        vx: dir ? dir * m + rr(-5, 5) * w : Math.cos(a) * m,
        vz: (dir ? rr(-6, 6) * w : Math.sin(a) * m) + E.up * (o.up ?? 1),
        vy: rr(-3, 3),
        s: rr(...E.s) * (o.s || 1),
        l: rr(0.3, 0.65) * (o.l || 1),
        g: E.g,
        dr: E.dr,
        r: E.k === 'flame' ? rr(-0.35, 0.35) : R() * 6.3,
        vr: E.spin ? rr(-E.spin, E.spin) : 0,
        c: o.c || pick(E.c),
        grow: E.k === 'smoke' ? 3 : 0,
      });
    }
  }
  // fire standing on the floor
  burn(el, x, n, o = {}) {
    const E = EL[el];
    for (let j = 0; j < n; j++)
      this.add('flame', x + rr(-1, 1) * (o.w || 1), 1 + rr(0, 0.5), {
        y: rr(-2.4, 0.8),
        vz: rr(1, 4),
        s: rr(1.6, 3.2) * (o.s || 1),
        l: rr(0.35, 0.8) * (o.l || 1),
        dr: 1,
        c: pick(E.c),
        r: rr(-0.2, 0.2),
      });
  }
  step(dt) {
    this.m.uniforms.t.value = (this.m.uniforms.t.value + dt) % 600;
    let n = 0;
    const P = this.P.array,
      C = this.C.array,
      A = this.A.array,
      B = this.B.array;
    for (const d of this.p) {
      if (d.l <= 0) continue;
      d.l -= dt;
      if (d.l <= 0) continue;
      const e = Math.exp(-dt * d.dr);
      d.vz += d.g * dt;
      d.vx *= e;
      d.vy *= e;
      d.vz *= e;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      d.r += d.vr * dt;
      d.s += d.grow * dt;
      if (d.floor && d.z < 0.25) {
        d.z = 0.25;
        d.vz = 0;
        d.vr = 0;
      }
      P.set([d.x, d.y, d.z], n * 3);
      C.set([d.c.r, d.c.g, d.c.b], n * 3);
      A.set([d.s, d.l / d.m, d.a, d.k], n * 4);
      B.set([d.r, d.seed], n * 2);
      n++;
    }
    this.g.instanceCount = n;
    this.o.visible = n > 0;
    for (const a of [this.P, this.C, this.A, this.B]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
  }
}
