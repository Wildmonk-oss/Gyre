// The stadium's own glass top, as the fighters see it: drawn again after them, so they are truly under it. It ripples where it is struck,
// keeps every crack for the whole match, and an Xtreme Finish goes straight through it. Places on it are flat: x and y as shares of the ring.
import * as THREE from 'three';
import { wornTile } from '../ringskin.js';
const T = (v) => ({ value: v }),
  V4 = THREE.Vector4,
  TAU = Math.PI * 2,
  RIP = 6,
  CRK = 9,
  SH = 150;
const NO = `float h1(float x){ return fract(sin(x*127.1)*43758.5453); } float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`;
export class Dome {
  constructor() {
    this.scene = new THREE.Scene();
    this.u = {
      t: T(0),
      tint: T(new THREE.Color('#dff1ff')),
      rim: T(new THREE.Color('#9fd8ff')),
      sun: T(new THREE.Vector3(-0.45, -0.55, 0.7).normalize()),
      rp: T(Array.from({ length: RIP }, () => new V4(0, 0, 1, 9))),
      rk: T(new Float32Array(RIP)),
      cr: T(Array.from({ length: CRK }, () => new V4(0, 0, 1, 0))),
      hole: T(new V4(0, 0, 1, 0)),
      fl: T(0),
      vis: T(1),
      ro: T(0.6),
      gate: T(0.6),
      body: T(1),
      wt: T(wornTile()),
    };
    this.m = new THREE.ShaderMaterial({
      uniforms: this.u,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader:
        'attribute vec3 dir; varying vec3 d,w,n; void main(){ d=dir; w=(modelMatrix*vec4(position,1.)).xyz; n=normalize(normal); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: `precision highp float; varying vec3 d,w,n; uniform sampler2D wt; uniform float t,fl,vis,ro,gate,body; uniform vec3 tint,rim,sun; uniform vec4 rp[${RIP}],cr[${CRK}],hole; uniform float rk[${RIP}]; ${NO}
      // a star of cracks round a point: spokes that wander, joined by broken rings
      float crack(vec2 q,float R,float s){ float r=length(q); if(r>R) return 0.; float a=atan(q.y,q.x)/6.28318+.5, N=9.+floor(h1(s)*4.), c=floor(a*N), j=h1(c+s*7.), x=fract(a*N)-.5+(j-.5)*.5+sin(r*38.+j*20.)*.05; float len=R*(.45+.55*h1(c+s*3.)), px=.0035+.0025*(1.-r/R); float sp=smoothstep(px,px*.35,abs(x)*r*6.28318/N)*step(r,len); float k=floor(r/R*5.+h1(c+s)*.7), rr=(k+.5-h1(c+s)*.7+.35*(h1(k*9.+c)-.5))*R/5.; float cg=smoothstep(px,px*.35,abs(r-rr))*step(.45,h1(k*3.+c*5.+s))*step(r,len); return max(sp,cg)*smoothstep(R,R*.7,r)+smoothstep(.02,0.,r)*.6; }
      vec2 tangent(vec3 c,vec3 p){ return p.xy-c.xy; }
      void main(){ if(length(d.xy)<gate) discard; vec3 p=vec3(d.xy,0.), v=normalize(cameraPosition-w), N=normalize(n)*(dot(n,v)<0.?-1.:1.); vec2 hq=tangent(hole.xyz,p); if(hole.w>0.){ float a=atan(hq.y,hq.x), e=hole.w*(.72+.5*h1(floor((a+3.2)*3.4)+3.)); if(length(hq)<e) discard; }
        float wave=0.; for(int i=0;i<${RIP};i++){ float a=rp[i].w; if(a>1.2) continue; float D=distance(p.xy,rp[i].xy), g=(D-a*2.2)*8.; wave+=rk[i]*exp(-g*g)*exp(-a*2.8); }
        // drawn the way a cartoon draws glass: almost nothing in the middle, thick and pale where it curves down to the wall, and a few hard-edged panes of light.
        // The light keeps its place on the screen, whichever way the ring is seen from
        float q=length(p.xy), k0=clamp((q-ro)/(1.-ro),0.,1.), an=atan(p.y,p.x)-atan(cameraPosition.y,cameraPosition.x); an=atan(sin(an),cos(an)); float pw=fwidth(q)*1.3, aw=fwidth(sin(an)*.5)+.004;
        #define BAND(a0,a1,r0,r1) (smoothstep(r0-pw,r0+pw,q)*(1.-smoothstep(r1-pw,r1+pw,q))*smoothstep(a0-aw*3.,a0+aw*3.,an+(q-r0)*.5)*(1.-smoothstep(a1-aw*3.,a1+aw*3.,an+(q-r0)*.5)))
        float w1=mix(ro,1.,.40), w2=mix(ro,1.,.80), w3=mix(ro,1.,.24), w4=mix(ro,1.,.32); float pane=BAND(-2.55,-1.62,w1,w2)+BAND(-1.52,-1.40,w1,w2)+BAND(-2.45,-1.75,w3,w4)*.8+BAND(1.15,1.62,w1,mix(ro,1.,.62))*.8+BAND(1.70,1.80,w1,mix(ro,1.,.62))*.8;
        vec3 wm=texture2D(wt,p.xy*2.1).rgb; float wear=wm.r*.6+wm.g*.35, sho=smoothstep(.55,1.,k0), lip=smoothstep(ro-.03,ro-.005,q)*(1.-smoothstep(ro+.005,ro+.03,q))+(1.-smoothstep(0.,.03,q-gate))*step(.01,gate);
        vec3 G=mix(tint,rim,.30); float al=body*(.085+.30*sho*sho+.16*lip)+pane*.23*body+wear*.05*body; vec3 c=G*(body*(.075+.27*sho*sho+.15*lip))+vec3(1.)*pane*.25*body+vec3(.9,.97,1.)*wear*.05*body+rim*wave*.55;
        float k=0.; for(int i=0;i<${CRK};i++) if(cr[i].w>0.) k=max(k,crack(tangent(cr[i].xyz,p),cr[i].w,float(i)*3.7+1.)); if(hole.w>0.) k=max(k,crack(hq,hole.w*2.1,31.)); c+=vec3(.95,1.,1.)*k*(.8+fl); al+=k*.35; gl_FragColor=vec4(c,al)*vis; }`,
    });
    this.o = new THREE.Mesh(new THREE.BufferGeometry(), this.m);
    this.o.frustumCulled = false;
    this.scene.add(this.o);
    this.age = Array(RIP).fill(9);
    this.ri = 0;
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.6, -0.4, 0, 0.7, -0.3, 0, 0.1, 0.75, 0], 3));
    tri.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    this.sm = new THREE.ShaderMaterial({
      uniforms: { rim: this.u.rim, k: T(1) },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader:
        'varying float g; void main(){ vec4 q=instanceMatrix*vec4(position,1.); vec3 n=normalize((instanceMatrix*vec4(normal,0.)).xyz); g=abs(dot(n,normalize(cameraPosition-q.xyz))); gl_Position=projectionMatrix*viewMatrix*q; }',
      fragmentShader:
        'varying float g; uniform vec3 rim; uniform float k; void main(){ gl_FragColor=vec4(mix(rim,vec3(1.6),pow(g,5.)),(.28+.6*pow(g,4.))*k); }',
    });
    this.s = new THREE.InstancedMesh(tri, this.sm, SH);
    this.s.frustumCulled = false;
    this.s.visible = false;
    this.scene.add(this.s);
    this.P = Array.from({ length: SH }, () => ({
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      r: new THREE.Euler(),
      w: new THREE.Vector3(),
      s: 1,
    }));
    this.sl = 0;
  }
  // over a ring: from the top of the wall, following its outline, high enough for whoever stands at the edge
  fit(ar, pal, cracks) {
    const L = ar.lid;
    this.ar = ar;
    this.on = !!L;
    this.cracks = cracks;
    this.R = ar.R * 100;
    this.u.rim.value.set(pal.line).lerp(new THREE.Color('#ffffff'), 0.35);
    this.u.hole.value.w = 0;
    this.s.visible = false;
    this.sl = 0;
    this.age.fill(9);
    this.u.fl.value = 0;
    if (!L) return;
    this.u.ro.value = this.u.gate.value = L.ro / ar.R;
    this.shut = false;
    const a0 = 96,
      r0 = 18,
      P = [],
      D = [],
      I = [];
    this.z = (r) => L.z(Math.min(ar.R, r)) * 100;
    for (let j = 0; j <= r0; j++) {
      const q = ar.R * Math.max(0.001, j / r0);
      for (let i = 0; i <= a0; i++) {
        const a = (i / a0) * TAU,
          R = ar.polar(a, q) * 100;
        P.push(Math.cos(a) * R, Math.sin(a) * R, L.z(q) * 100 + 0.05);
        D.push((Math.cos(a) * R) / this.R, (Math.sin(a) * R) / this.R, 0);
        if (i < a0 && j < r0) {
          const k = j * (a0 + 1) + i;
          I.push(k, k + a0 + 1, k + 1, k + 1, k + a0 + 1, k + a0 + 2);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('dir', new THREE.Float32BufferAttribute(D, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    this.o.geometry.dispose();
    this.o.geometry = g;
    this.show();
  }
  show() {
    this.u.cr.value.forEach((v, i) => {
      const c = this.cracks?.[i];
      c ? v.set(c[0], c[1], c[2], c[3]) : v.set(0, 0, 1, 0);
    });
  }
  // strike it at a place in metres; k 0 to 1
  at(x, y) {
    x = (x * 100) / this.R;
    y = (y * 100) / this.R;
    const l = Math.hypot(x, y) || 1,
      m = Math.min(0.96, Math.max(0.5, l)) / l;
    return [x * m, y * m, 0];
  }
  hit(x, y, k) {
    const p = this.at(x, y),
      i = (this.ri = (this.ri + 1) % RIP);
    this.u.rp.value[i].set(p[0], p[1], 0, 0);
    this.age[i] = 0;
    this.u.rk.value[i] = k;
    return p;
  }
  // a crack that stays. A tenth one makes an old one longer instead
  crack(x, y, k) {
    if (!this.cracks || !this.on) return;
    const p = this.hit(x, y, 0.5 + k),
      R = 0.2 + 0.34 * k;
    if (this.cracks.length >= CRK) {
      const q = this.cracks[(Math.random() * CRK) | 0];
      q[3] = Math.min(0.8, q[3] + 0.09);
    } else this.cracks.push([...p, R].map((v) => +v.toFixed(3)));
    this.u.fl.value = 1;
    this.show();
  }
  // the hatch over the launch opening: it closes behind them, like an eye
  close(now) {
    this.shut = true;
    if (now) this.u.gate.value = 0;
  }
  whole() {
    this.u.hole.value.w = 0;
    this.sl = 0;
    this.s.visible = false;
    this.age.fill(9);
  }
  smash(ang) {
    if (!this.on) return;
    const c = Math.cos(ang),
      n = Math.sin(ang);
    this.hit((c * this.R) / 100, (n * this.R) / 100, 1.4);
    this.u.hole.value.set(c * 0.86, n * 0.86, 0, 0.42);
    this.u.fl.value = 1.6;
    const o = new THREE.Vector3(c * this.R * 0.86, n * this.R * 0.86, this.z(this.R * 0.0086));
    for (const q of this.P) {
      const a = Math.random() * TAU,
        r = Math.sqrt(Math.random()) * this.R * 0.36;
      q.p.set(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, o.z);
      const f = 10 + Math.random() * 30;
      q.v.set(c * f + (Math.random() - 0.5) * 18, n * f + (Math.random() - 0.5) * 18, 12 + Math.random() * 26);
      q.r.set(Math.random() * 6, Math.random() * 6, 0);
      q.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 0);
      q.s = 0.25 + Math.random() ** 2 * 1.4;
    }
    this.sl = 2.2;
    this.s.visible = true;
    this.sm.uniforms.k.value = 1;
  }
  step(dt) {
    this.u.t.value += dt;
    this.u.fl.value *= Math.exp(-dt * 5);
    if (this.shut) this.u.gate.value = Math.max(0, this.u.gate.value - dt * 2.2);
    this.age.forEach((a, i) => {
      this.age[i] = a + dt;
      this.u.rp.value[i].w = this.age[i];
    });
    if (this.sl <= 0) return;
    this.sl -= dt;
    if (this.sl <= 0) {
      this.s.visible = false;
      return;
    }
    this.sm.uniforms.k.value = Math.min(1, this.sl * 1.6);
    const M = (this.M_ ||= new THREE.Matrix4()),
      Q = (this.Q_ ||= new THREE.Quaternion()),
      S = (this.S_ ||= new THREE.Vector3());
    this.P.forEach((q, i) => {
      q.v.z -= 42 * dt;
      q.p.addScaledVector(q.v, dt);
      q.r.x += q.w.x * dt;
      q.r.y += q.w.y * dt;
      M.compose(q.p, Q.setFromEuler(q.r), S.setScalar(q.s));
      this.s.setMatrixAt(i, M);
    });
    this.s.instanceMatrix.needsUpdate = true;
  }
  draw(r, target, cam, world) {
    if (!this.on) return;
    const l = cam.layers.mask;
    if (world) {
      cam.layers.set(4);
      r.setRenderTarget(target);
      const bg = world.background;
      r.render(world, cam);
      world.background = bg;
    }
    cam.layers.set(0);
    r.setRenderTarget(target);
    r.render(this.scene, cam);
    cam.layers.mask = l;
  }
}
