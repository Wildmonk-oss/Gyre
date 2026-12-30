// The calling: whoever answers steps up out of a magic circle and stands on it, alive, behind the names you pick from.
// Where they stand comes from the page: each one's feet are put on the circle just above their own name, so the same scene fits a computer and a phone.
import * as THREE from 'three';
import { Avatar, SCULPT } from './avatar.js';
import { AVATARS } from './data.js';
import { dress } from './gear.js';

const V3 = THREE.Vector3;
const C = (c) => new THREE.Color(c);
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ease = (dt, k) => 1 - Math.exp(-dt * k);
const N = 5;
const LATE = 9; // seconds to wait for a sculpted body before the plain one stands in

const BACK = `varying vec2 u; uniform vec2 o; uniform float asp;
void main(){ vec2 p=(u-o)*vec2(asp,1.); float d=length(p*vec2(.75,1.5)); vec3 c=mix(vec3(.080,.030,.200),vec3(.018,.007,.050),smoothstep(0.,.55,d)); c=mix(c,vec3(.004,.002,.012),smoothstep(.45,1.15,d)); gl_FragColor=vec4(c,1.); }`;
// the circle, turning one way, with a smaller one turning the other. S: where somebody stands, how far they have arrived, how brightly their place burns
const FLOOR = `varying vec2 q; uniform sampler2D t; uniform float T,on; uniform vec4 S[${N}]; uniform vec3 H[${N}];
vec4 sig(vec2 p,float a,float r){ float c=cos(a),s=sin(a); p=mat2(c,-s,s,c)*p/r; if(max(abs(p.x),abs(p.y))>1.) return vec4(0.); return texture2D(t,p*.5+.5); }
void main(){ float r=length(q); vec4 a=sig(q,T*.10,1.), b=sig(q,-T*.19,.60); float wake=smoothstep(on*1.25,on*1.25-.25,r);
 vec3 c=a.rgb*a.a*1.15+b.rgb*b.a*1.0; c+=vec3(.16,.07,.42)*(1.-smoothstep(.1,1.05,r))*.55; c*=wake; c+=vec3(.5,.9,1.)*smoothstep(.06,0.,abs(r-on*1.25))*(1.-smoothstep(.8,1.2,on))*.8;
 float k=0.;
 for(int i=0;i<${N};i++){ vec4 s=S[i]; float d=length(q-s.xy); c*=1.-.82*s.z*smoothstep(.150,.02,d); c+=H[i]*s.w*(smoothstep(.016,.0,abs(d-.150-.006*sin(T*3.+float(i))))*1.6+smoothstep(.17,.0,d)*.35); k=max(k,s.z*smoothstep(.15,.0,d)*.8); }
 float m=max(max(c.r,c.g),c.b); gl_FragColor=vec4(c,clamp(m+k,0.,1.)*(1.-smoothstep(.97,1.04,r))); }`;
const BEAM = `varying vec2 u; uniform vec3 c; uniform float k,T; void main(){ float x=abs(u.x-.5)*2., e=pow(max(1.-x,0.),1.6), s=.75+.25*sin(u.x*38.+T*2.)*sin(u.x*17.-T*1.3); gl_FragColor=vec4(c*e*s*pow(max(1.-u.y,0.),1.5)*k,1.); }`;

// the same drawing the rest of the game uses, off the style sheet
function sigil() {
  const url = getComputedStyle(document.documentElement).getPropertyValue('--sigil');
  const svg = decodeURIComponent(url.slice(url.indexOf(',') + 1, url.lastIndexOf('"'))).replace(
    '<svg ',
    '<svg width="1024" height="1024" ',
  );
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const tex = new THREE.CanvasTexture(cv);
  tex.anisotropy = 8;
  const im = new Image();
  im.onload = () => {
    cv.getContext('2d').drawImage(im, 0, 0, 1024, 1024);
    tex.needsUpdate = true;
  };
  im.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  return tex;
}

export class Pact {
  constructor(stage) {
    this.stage = stage;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(24, 1, 1, 400);
    this.cam.up.set(0, 0, 1);
    this.cam.layers.enableAll();
    const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
    this.back = new THREE.ShaderMaterial({
      uniforms: { o: { value: new THREE.Vector2(0.5, 0.4) }, asp: { value: 1 } },
      vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: BACK,
      depthTest: false,
      depthWrite: false,
    });
    this.fl = {
      t: { value: sigil() },
      T: { value: 0 },
      on: { value: 0 },
      S: { value: Array.from({ length: N }, () => new THREE.Vector4()) },
      H: { value: Array.from({ length: N }, () => C('#fff')) },
    };
    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.fl,
        vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: FLOOR,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.scene.add(this.floor);
    this.beams = Array.from({ length: N }, () => {
      const m = new THREE.ShaderMaterial({
        uniforms: { c: { value: C('#fff') }, k: { value: 0 }, T: this.fl.T },
        vertexShader: vs,
        fragmentShader: BEAM,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2).translate(0, 0, 0.5), m);
      this.scene.add(o);
      return o;
    });
    this.men = [];
  }
  // L: who answers, each { id, spec, hue }. at: when each of them comes, in seconds
  call(L, at) {
    this.drop();
    this.L = L;
    this.at = at;
    this.t = 0;
    this.fl.on.value = REDUCE ? 1 : 0;
    this.end = null;
    L.forEach((q, i) => {
      this.fl.H.value[i].set(q.hue);
      this.beams[i].material.uniforms.c.value.set(q.hue);
    });
  }
  drop() {
    for (const q of this.men)
      if (q) {
        this.scene.remove(q.g);
        q.a.dispose(this.stage.r);
      }
    this.men = [];
    this.L = null;
    for (const s of this.fl.S.value) s.set(0, 0, 0, 0);
  }
  // hurry: everybody at once
  now() {
    if (this.L) this.at = this.at.map((t) => Math.min(t, this.t));
  }
  make(i) {
    const { id, spec } = this.L[i];
    const A = AVATARS[id];
    const a = new Avatar(A.look, spec.colors, '#c8ccd8', A.size);
    dress(a, spec);
    a.t = i * 1.7;
    const g = new THREE.Group();
    g.add(a.root);
    a.root.position.z = a.rig?.feet ? -a.rig.feet * a.size : a.lift || 0;
    a.root.rotation.z = -1.5;
    this.scene.add(g);
    for (let j = 0; j < 40; j++) a.update(1 / 30, null, this.cam.position);
    // how much room they take, in the pose they stand in
    g.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new V3();
    a.root.traverse((o) => {
      if (!o.isMesh || o.visible === false || !o.geometry.attributes.position) return;
      const n = o.geometry.attributes.position.count;
      const step = Math.max(1, Math.floor(n / 4000));
      for (let k = 0; k < n; k += step) box.expandByPoint(o.getVertexPosition(k, v).applyMatrix4(o.matrixWorld));
    });
    const cols = ['main', 'dark', 'acc', 'steel'].map((n) => a.k[n].uniforms.base.value);
    return {
      a,
      g,
      h: box.max.z,
      w: Math.max(-box.min.x, box.max.x) * 2,
      seen: 0,
      lit: 1,
      on: 0,
      big: 1,
      cols,
      base: cols.map((c) => c.clone()),
    };
  }
  // spots: for each, the box on the screen they should fill, in page pixels, feet at the bottom of it. o.told: who is speaking; o.bound: who is chosen; o.full: three are
  step(dt, spots, o) {
    const st = this.stage;
    const W = innerWidth;
    const H = innerHeight;
    this.t += dt;
    const t = this.t;
    this.fl.T.value = REDUCE ? 0 : t;
    this.fl.on.value += (1 - this.fl.on.value) * ease(dt, 2.6);
    // ---- the camera: straight at the middle of the circle, far enough back that a fighter is as tall as its box
    const c = this.cam;
    const tall = spots.reduce((n, b) => n + b.height, 0) / spots.length;
    const low = Math.max(...spots.map((b) => b.bottom));
    const high = Math.min(...spots.map((b) => b.bottom));
    const rows = low - high > 20;
    const el = rows ? 0.5 : 0.2;
    const tan = Math.tan((c.fov * Math.PI) / 360);
    const unit = tall / (13 * Math.cos(el)); // pixels to one of the fighters' own units
    const D = H / 2 / tan / unit;
    c.aspect = W / H;
    c.position.set(0, -Math.cos(el) * D, Math.sin(el) * D);
    c.lookAt(0, 0, 0);
    c.near = D * 0.3;
    c.far = D * 3;
    c.updateProjectionMatrix();
    // the middle of the circle does not sit in the middle of the picture: slide the picture, so nothing leans
    const cy = rows ? (low + high) / 2 : low - tall * 0.02;
    const cx = (Math.min(...spots.map((b) => b.left)) + Math.max(...spots.map((b) => b.right))) / 2;
    c.projectionMatrix.elements[8] = -((cx / W) * 2 - 1);
    c.projectionMatrix.elements[9] = -(1 - (cy / H) * 2);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
    this.back.uniforms.o.value.set(cx / W, 1 - cy / H);
    this.back.uniforms.asp.value = W / H;
    const wide = (Math.max(...spots.map((b) => b.right)) - Math.min(...spots.map((b) => b.left))) / unit;
    const R = wide * (rows ? 0.62 : 0.56);
    this.floor.scale.set(R, R, 1);

    // ---- everyone on it
    let built = false;
    spots.forEach((b, i) => {
      const beam = this.beams[i];
      const S = this.fl.S.value[i];
      let q = this.men[i];
      if (!q) {
        beam.visible = false;
        const look = AVATARS[this.L[i].id].look;
        // one a frame: making a body takes a moment
        if (built || t < this.at[i] - 0.3 || !(SCULPT[look] || t > LATE)) return;
        built = true;
        q = this.men[i] = this.make(i);
        q.from = Math.max(this.at[i], t);
      }
      const bound = o.bound.includes(i);
      const told = o.told === i;
      const out = o.full && !bound;
      // where the line of sight through their feet meets the floor. Whoever speaks takes a step towards you
      const p = this.spot((b.left + b.right) / 2, b.bottom);
      q.on += ((told ? 1 : 0) - q.on) * ease(dt, 7);
      const size = c.position.distanceTo(p) / D;
      const fit = Math.min((b.height / unit / Math.cos(el) / q.h) * size, ((b.width * 1.16) / unit / q.w) * size);
      q.big += (1 + 0.05 * q.on - (out ? 0.07 : 0) - q.big) * ease(dt, 8);
      const come = REDUCE ? 1 : Math.max(0, Math.min(1, (t - q.from) / 0.55));
      let rise = 1 - (1 - come) ** 3;
      let up = 0;
      let gone = 1 - come;
      if (this.end) {
        const e = this.end.t;
        if (bound) up = Math.max(0, e - 0.12 * o.bound.indexOf(i)) ** 2.2 * 150;
        else gone = Math.min(1, e * 4);
      }
      q.g.scale.setScalar(fit * q.big);
      q.g.position.set(p.x, p.y, (rise - 1) * q.h * fit * 0.55 + up);
      q.g.visible = t >= q.from && gone < 0.99;
      q.a.root.rotation.z = -1.5 - (p.x / Math.max(1, R)) * 0.55 * (1 - 0.7 * q.on);
      q.a.k.ghost.value = gone;
      if (come > 0 && !q.seen) {
        q.seen = 1;
        q.a.fl = 1.4;
      }
      if (this.end && bound) q.a.fl = 1;
      q.lit += ((out ? 0.3 : 1) - q.lit) * ease(dt, 8);
      q.cols.forEach((k, n) => k.copy(q.base[n]).multiplyScalar(q.lit));
      q.a.update(REDUCE ? 0 : dt, null, c.position);
      const glow = (bound ? 1 : told ? 0.55 : 0.12) * (out ? 0.3 : 1);
      q.glow = (q.glow || 0) + (glow - (q.glow || 0)) * ease(dt, 9);
      S.set(p.x / R, p.y / R, this.end ? 0 : come, q.glow * come);
      beam.visible = true;
      beam.position.set(p.x, p.y + 4, 0);
      const first = Math.max(0, 1 - (t - q.from) / 0.9);
      beam.scale.set((q.w * fit * 0.5 + 2) * (0.7 + 0.5 * first), 1, (tall / unit) * 2.2);
      beam.material.uniforms.k.value = 0.1 + first * 1.5 + q.glow * 0.35 + (this.end && bound ? 1.4 : 0);
    });
    if (this.end) this.end.t += dt;
  }
  spot(x, y) {
    const c = this.cam;
    const a = (this.ray ||= new V3())
      .set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
      .applyMatrix4(c.projectionMatrixInverse)
      .applyMatrix4(c.matrixWorld);
    a.sub(c.position);
    return a.multiplyScalar(-c.position.z / Math.min(-1e-4, a.z)).add(c.position);
  }
  leave() {
    this.end ||= { t: 0 };
  }
  draw() {
    const st = this.stage;
    const { r } = st;
    if (!st.A) return;
    const E = st.eye();
    r.setRenderTarget(E);
    r.setClearColor('#05030b', 1);
    r.clear();
    st.pass(this.back, E);
    r.setRenderTarget(E);
    r.render(this.scene, this.cam);
    const ao = E.ao;
    const ex = st.exposure;
    E.ao = null;
    st.exposure = 1.24;
    st.finish(E);
    st.exposure = ex;
    E.ao = ao;
  }
}
