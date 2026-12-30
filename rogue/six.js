// The match-up: three panels down each side, from the edge of the screen to the third, one fighter in each, alive and staring across at the other side.
// Two of the six are drawn again every frame, turn about, onto one sheet; the sheet is then cut into the panels in a single pass. Where the panels are comes from the page itself.
import * as THREE from 'three';
import { Avatar, SCULPT } from './avatar.js';
import { AVATARS } from './data.js';
import { dress } from './gear.js';
const V3 = THREE.Vector3,
  C = (c) => new THREE.Color(c),
  REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const deep = (c) => {
  const q = C(c),
    h = {};
  q.getHSL(h);
  return q.setHSL(h.h, Math.min(0.9, h.s * 1.2 + 0.1), Math.min(0.34, Math.max(0.16, h.l * 0.62)));
};
// how far a fighter may lean out of its panel: past the inner edge, and over the top, as shares of the panel
const OUT = 0.85,
  OVER = 0.3;
const FS = `varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float T; uniform vec2 M; uniform vec4 R[6]; uniform vec3 A[6]; uniform vec3 B[6]; uniform vec4 S[6];
float h1(float n){ return fract(sin(n*91.17)*43758.5); }
vec4 man(int i,vec4 r,vec4 s,float side,vec2 p){ vec2 q=(p-r.xy)/r.zw; float g=1.+.10*s.x; q=(q-vec2(.5,1.))/g+vec2(.5,1.); if(side<0.) q.x=1.-q.x; if(q.x<-.02||q.x>${(1 + OUT).toFixed(2)}||q.y<-${OVER}||q.y>1.) return vec4(0.); q=vec2(q.x/${(1 + OUT).toFixed(2)},(q.y+${OVER})/${(1 + OVER).toFixed(2)}); if(side<0.) q.x=1.-q.x; q.x=clamp(q.x,0.,1.); return texture2D(t,(vec2(mod(float(i),3.),floor(float(i)/3.))+vec2(q.x,1.-q.y)*.992+.004)/vec2(3.,2.)); }
void main(){ vec2 p=vec2(u.x,1.-u.y)*px; vec4 o=vec4(0.);
 for(int i=0;i<6;i++){ vec4 r=R[i], s=S[i]; if(r.z<8.) continue; float side=i<3?1.:-1.; vec2 q=(p-r.xy)/r.zw; float lean=(q.y-.5)*r.w*.16, out_=side>0.?p.x-r.x:r.x+r.z-p.x, in_=side>0.?r.x+r.z-lean-p.x:p.x-r.x+lean, tilt=(q.x-.5)*side*r.z*.06, up=p.y-r.y-tilt-r.w*.035, dn=r.y+r.w-p.y+tilt-r.w*.035;
  float e=min(in_*.988,min(up,dn)), ink=mix(6.,9.,s.x); if(out_<0.) continue;
  // the panel throws a shadow on the picture behind it
  { float f=smoothstep(-r.w*.10,r.w*.02,min(in_+r.w*.02,min(up+r.w*.05,dn+r.w*.06))); o=vec4(o.rgb*(1.-f*.5),max(o.a,f*.5)); }
  if(e<0.) continue; float ro=floor(q.y*20.+q.x*side*1.2), sp=.6+1.8*h1(ro+float(i)*31.), f=fract(q.x*side*-.7*(.5+h1(ro))+T*sp+h1(ro*3.)), line=step(.6,h1(ro*7.+float(i)))*smoothstep(.0,.5,f)*step(f,.93);
  vec3 bg=mix(A[i]*.5,A[i]*1.6,smoothstep(.95,.05,distance(q,vec2(.5,.45)))); bg=mix(bg,B[i],line*.34); if(s.y>.5) bg=vec3(dot(bg,vec3(.3,.6,.1)))*vec3(.42,.36,.56); bg*=s.z*(1.-.4*smoothstep(.55,1.,q.y)); bg+=s.w*.9;
  // and the fighter one on the panel
  float sh=man(i,r,s,side,p-vec2(side*r.w*.055,r.w*.045)).a; bg*=1.-.55*sh;
  bg=mix(vec3(.006,.004,.014),bg,smoothstep(ink-1.5,ink+.5,e)); bg=mix(bg,B[i]*1.35,s.x*smoothstep(1.5,3.,e)*(1.-smoothstep(ink-2.5,ink-1.,e))); o=vec4(bg,1.); }
 for(int i=0;i<6;i++){ vec4 r=R[i], s=S[i]; if(r.z<8.) continue; float side=i<3?1.:-1.; vec2 q=(p-r.xy)/r.zw; float tilt=(q.x-.5)*side*r.z*.06, dn=r.y+r.w-p.y+tilt-r.w*.035-8.; if(dn<0.) continue;
  vec4 a=man(i,r,s,side,p-M*r.w*(.02+.02*s.x)); if(a.a<.004) continue; vec3 k=a.rgb; if(s.y>.5) k=vec3(dot(k,vec3(.3,.6,.1)))*vec3(.42,.36,.56); k*=s.z; k=mix(k,k*.35,smoothstep(r.w*.30,0.,dn)*.7); k+=s.w*.7*a.a; o=vec4(o.rgb*(1.-a.a)+k,max(o.a,a.a)); }
 gl_FragColor=o; }`;
export class Six {
  constructor(stage) {
    this.stage = stage;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(26, 1, 1, 200);
    this.cam.up.set(0, 0, 1);
    this.cam.layers.enableAll();
    this.scene.add(new THREE.HemisphereLight('#cfd4ff', '#2a1838', 1.2));
    const k = new THREE.DirectionalLight('#ffffff', 2.2);
    k.position.set(-3.5, -6, 7.4);
    this.scene.add(k);
    this.mx = this.my = 0;
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') {
          this.mx = (e.clientX / innerWidth) * 2 - 1;
          this.my = (e.clientY / innerHeight) * 2 - 1;
        }
      },
      { passive: true },
    );
    this.m = [];
    this.t = 0;
    this.turn = 0;
    this.key = '';
    const v = (n) => Array.from({ length: 6 }, n);
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        t: { value: null },
        px: { value: new THREE.Vector2(1, 1) },
        T: { value: 0 },
        M: { value: new THREE.Vector2() },
        R: { value: v(() => new THREE.Vector4()) },
        A: { value: v(() => C('#000')) },
        B: { value: v(() => C('#fff')) },
        S: { value: v(() => new THREE.Vector4(0, 0, 1, 0)) },
      },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: FS,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  }
  // L: six of { avatar, spec }, the left three first
  set(L) {
    const key = JSON.stringify(L.map((q) => [q.avatar, q.spec.colors, q.spec.look?.up]));
    this.L = L;
    if (key === this.key) return;
    this.key = key;
    this.drop();
  }
  drop() {
    for (const q of this.m)
      if (q) {
        this.scene.remove(q.a.root);
        q.a.dispose?.(this.stage.r);
      }
    this.m = [];
  }
  get ready() {
    return !!this.L && this.L.every((q) => SCULPT[AVATARS[q.avatar].look]) && this.m.filter((q) => q?.seen).length === this.L.length;
  }
  make(i) {
    const q = this.L[i],
      A = AVATARS[q.avatar];
    if (!SCULPT[A.look]) return null;
    const a = new Avatar(A.look, q.spec.colors, '#c8ccd8', A.size);
    if (!A.boss) dress(a, q.spec);
    a.t = i * 1.7;
    a.root.visible = false;
    this.scene.add(a.root);
    const u = this.mat.uniforms,
      S = q.spec.colors;
    u.A.value[i].copy(deep(A.sky || S[0]));
    u.B.value[i].copy(C(S[2]));
    return (this.m[i] = { a, at: null, big: a.wyrm ? 1.5 : a.rig?.panel || (a.rig?.big ? 1.22 : 1) });
  }
  // el: the six panels as they stand on the page. on: which of them is picked, spent: who has already been in
  step(dt, el, o) {
    if (!this.L) return;
    const st = this.stage,
      r = st.r,
      u = this.mat.uniforms,
      W = innerWidth,
      H = innerHeight,
      k = st.W / W;
    this.t += dt;
    u.T.value = REDUCE ? 0.3 : this.t * 0.55;
    u.px.value.set(st.W, st.H);
    if (!REDUCE) {
      const M = u.M.value,
        k = Math.min(1, dt * 6);
      M.x += (this.mx * 1.6 + Math.sin(this.t * 0.8) * 0.8 - M.x) * k;
      M.y += (this.my + Math.sin(this.t * 1.1 + 1) * 0.4 - M.y) * k;
    }
    let box = null;
    for (let i = 0; i < 6; i++) {
      const b = el[i]?.getBoundingClientRect(),
        R = u.R.value[i],
        S = u.S.value[i];
      if (!b || !b.width) {
        R.z = 0;
        continue;
      }
      R.set(b.left * k, b.top * k, b.width * k, b.height * k);
      box ||= b;
      const on = o.on.includes(i),
        sp = o.spent.includes(i),
        lit = i < 3 || o.two ? (on ? 1.06 : 0.6) : 1;
      S.x += ((on ? 1 : 0) - S.x) * Math.min(1, dt * 11);
      S.y = sp ? 1 : 0;
      S.z += ((sp ? 0.8 : lit) - S.z) * Math.min(1, dt * 12);
      S.w *= Math.exp(-dt * 9);
      if (on && !this.was?.includes(i) && this.was) S.w = 0.5;
    }
    this.was = [...o.on];
    if (!box) return;
    const asp = (box.width * (1 + OUT)) / (box.height * (1 + OVER)),
      h = Math.max(180, Math.min(600, Math.round(box.height * (1 + OVER) * k))),
      w = Math.min(960, Math.round(h * asp));
    if (!this.rt || Math.abs(this.rt.width - w * 3) > 6 || Math.abs(this.rt.height - h * 2) > 4) {
      this.rt?.dispose();
      this.rt = new THREE.WebGLRenderTarget(w * 3, h * 2, { type: THREE.HalfFloatType, samples: 4 });
      u.t.value = this.rt.texture;
      for (const q of this.m) if (q) q.seen = false;
    }
    this.scene.environment = st.scene.environment;
    this.scene.environmentIntensity = 0.8;
    const cw = this.rt.width / 3,
      ch = this.rt.height / 2,
      c = this.cam,
      was = r.getRenderTarget(),
      ac = r.autoClear;
    r.autoClear = false;
    const todo = [];
    for (let j = 0; j < 6 && todo.length < 2; j++) {
      const i = (this.turn + j) % 6;
      if (!this.m[i]?.seen) todo.push(i);
    }
    while (todo.length < 2) {
      todo.push(this.turn);
      this.turn = (this.turn + 1) % 6;
    }
    let built = 0;
    for (const i of todo) {
      let q = this.m[i];
      if (!q) {
        if (built++) continue;
        q = this.make(i);
        if (!q) continue;
      }
      const a = q.a,
        s = i < 3 ? 1 : -1,
        d = Math.min(0.1, this.t - (q.last ?? this.t - 0.05));
      q.last = this.t;
      a.root.visible = true;
      a.root.position.set(0, 0, 0);
      a.root.rotation.set(0, 0, s > 0 ? -0.52 : Math.PI + 0.52);
      const eye = (this.eye ||= new V3());
      if (!q.at) {
        eye.set(0, -30, 6);
        for (let j = 0; j < 50; j++) a.update(1 / 30, null, eye);
        a.root.updateMatrixWorld(true);
        q.at = a.head.getWorldPosition(new V3());
      } else {
        a.update(REDUCE ? 0 : d, null, c.position);
      }
      a.root.updateMatrixWorld(true);
      const wide = box.width / box.height,
        vh = 8.4 * Math.min(1.25, Math.max(1, 0.96 / wide)) * q.big * (AVATARS[this.L[i].avatar].size || 1),
        D = vh / 2 / Math.tan((c.fov * Math.PI) / 360);
      c.aspect = asp;
      c.position.set(q.at.x + s * vh * asp * (0.5 - 0.52 / (1 + OUT)), q.at.y - D, q.at.z - vh * 0.07);
      c.lookAt(c.position.x, q.at.y, c.position.z);
      c.updateProjectionMatrix();
      c.updateMatrixWorld();
      this.rt.viewport.set((i % 3) * cw, Math.floor(i / 3) * ch, cw, ch);
      this.rt.scissor.copy(this.rt.viewport);
      this.rt.scissorTest = true;
      r.setRenderTarget(this.rt);
      r.setClearColor(0, 0);
      r.clear();
      r.render(this.scene, c);
      a.root.visible = false;
      q.seen = true;
    }
    r.autoClear = ac;
    r.setRenderTarget(was);
  }
  draw(E) {
    if (this.rt) this.stage.pass(this.mat, E);
  }
}
