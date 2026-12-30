// The shot: your top tearing down a tunnel of light toward the ring, and what lives in it flying after. One for you, one for the rival, then white.
import * as THREE from 'three';
import { EL } from './fx.js';
import { KITS } from './kits.js';
const T = (v) => ({ value: v }),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  NO =
    'float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
const VS =
    'varying vec2 u; varying vec3 q; void main(){ u=uv; q=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  mat = (uniforms, fs, o = {}) =>
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VS,
      fragmentShader: `precision highp float; varying vec2 u; varying vec3 q; uniform float t,k; uniform vec3 a,b; ${NO} ${fs}`,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      ...o,
    });
// CUT: when the rival's half ends and yours begins. OUT: from here your fighter goes back into the metal, the camera comes round behind, and the end of the tunnel opens. drop.js takes it from there
export const TUNNEL = 3.0,
  CUT = 0.4,
  OUT = 0.85;
export class Tunnel {
  constructor(scene) {
    const U = (this.u = { t: T(0), k: T(0), a: T(new THREE.Color()), b: T(new THREE.Color()) });
    this.g = new THREE.Group();
    this.g.visible = false;
    scene.add(this.g);
    const add = (g, m, o) => {
      const x = new THREE.Mesh(g, m);
      x.frustumCulled = false;
      x.renderOrder = o;
      this.g.add(x);
      return x;
    };
    const tube = new THREE.CylinderGeometry(16, 16, 340, 48, 1, true);
    tube.rotateZ(-Math.PI / 2);
    // hard-edged streaks in three layers, rings that rush past, and a floor of dark between them
    this.tube = add(
      tube,
      mat(
        U,
        'void main(){ float x=-q.x, A=u.x; vec3 c=a*mix(.012,.05,smoothstep(-170.,170.,-x)); for(int i=0;i<3;i++){ float f=float(i), N=26.+f*22., id=floor(A*N+f*3.), r=h2(vec2(id,f)); float y=fract(x*(.006+.004*f)*(.7+r)-t*(1.5+f*.8)*(.7+r)+r*7.); float w=abs(fract(A*N+f*3.)-.5); float e=step(y,.26+.3*r)*step(w,.07+.15*r*(1.-y*1.6)); c=mix(c,mix(a,b,step(.72,r))*(.42+.34*f),e*(.7+.15*f)); c+=vec3(.9)*step(y,.04)*step(w,.12)*step(.8,r); } float ring=fract(x*.018-t*2.1); c+=a*smoothstep(.07,.0,abs(ring-.5))*.35; float sw=n2(vec2(A*9.+x*.02,x*.03-t*5.)); c*=.65+.7*step(.45,sw); gl_FragColor=vec4(c,1.); }',
        { transparent: false, depthWrite: true },
      ),
      0,
    );
    this.end = add(
      new THREE.CircleGeometry(1, 48).rotateY(-Math.PI / 2),
      mat(
        U,
        'void main(){ vec2 p=q.yz; float r=length(p), an=atan(p.y,p.x); float ray=.75+.25*step(.5,fract(an*3.8197+t*.6)); gl_FragColor=vec4(mix(vec3(3.2),a*2.4,smoothstep(.3,1.,r))*ray,smoothstep(1.,.86,r)); }',
      ),
      1,
    );
    // the floor it stands on: rings of light with a machine's marks between them, sliding out from under the top
    const disc = new THREE.CircleGeometry(30, 96);
    this.floor = add(
      disc,
      mat(
        U,
        `void main(){ float r=length(q.xy), A=atan(q.y,q.x)/6.2832+.5; vec3 c=vec3(0.); float g=0.; for(int i=0;i<4;i++){ float f=float(i), R=1.7+f*f*.55+f*2.1+.12*sin(t*3.+f), w=.05+.035*f; g+=smoothstep(w*2.4,w*.5,abs(r-R))*(1.1-.18*f); }
      float z=r*.9-t*3.2, ro=floor(z), n=floor(12.+abs(ro)*0.+18.*step(6.,r)), ce=floor(A*n+t*(h2(vec2(ro,3.))-.5)*1.5), h=h2(vec2(ce,ro)), in_=step(.16,fract(z))*step(.10,fract(A*n+t*(h2(vec2(ro,3.))-.5)*1.5)); float bl=in_*step(.70,h)*smoothstep(4.2,6.,r);
      c=mix(a,b,.35)*g*1.5+vec3(1.)*pow(g,3.)*.5+mix(a,b,step(.9,h))*bl*.85; float glow=exp(-r*.42)*1.3; c+=mix(a,vec3(1.),.35)*glow; float fade=smoothstep(30.,9.,r); gl_FragColor=vec4(c*fade,1.); }`,
        { blending: THREE.AdditiveBlending },
      ),
      2,
    );
    // the storm that comes off it: long bands wound round the shot and up behind the fighter, brushed in hard strokes
    this.bands = [];
    for (let i = 0; i < 7; i++) {
      const N = 120,
        P = [],
        UV = [],
        I = [],
        a0 = i * 2.4 + 0.4,
        turns = 1.0 + (i % 3) * 0.3,
        wide = 1.5 + (i % 3) * 0.75,
        at = (s) => {
          const a = a0 + s * turns * Math.PI * 2;
          if (i > 4) {
            const R = 3.4 + 4.6 * s;
            return [Math.sin(a) * R * 1.05, Math.cos(a) * R * 1.1, 0.25 + 1.0 * s];
          }
          const R = 5.5 + 14 * Math.pow(s, 0.85);
          return [-20 - 15 * s - (i % 2) * 3, Math.cos(a) * R * 1.18, 6.5 + Math.sin(a) * R * 0.86 + 3 * s];
        };
      for (let k = 0; k <= N; k++) {
        const s = k / N,
          p = at(s),
          q = at(Math.min(1, s + 0.01)),
          w = at(Math.max(0, s - 0.01)),
          tx = q[1] - w[1],
          tz = q[2] - w[2],
          l = Math.hypot(tx, tz) || 1,
          low = i > 4,
          h = (low ? 0.42 : wide) * Math.sin(Math.PI * Math.min(1, s * 1.05 + 0.02)) ** 0.7;
        for (const e of [-1, 1]) {
          low
            ? P.push(p[0] * (1 + e * h * 0.1), p[1] * (1 + e * h * 0.1), p[2] + e * h)
            : P.push(p[0] + e * 0.7, p[1] - (tz / l) * h * e, p[2] + (tx / l) * h * e);
          UV.push(s, e * 0.5 + 0.5);
        }
        if (k < N) {
          const o = k * 2;
          I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
      g.setIndex(I);
      const u = { ...U, id: T(i) };
      this.bands.push(
        add(
          g,
          mat(
            u,
            `uniform float id; void main(){ float x=u.x*7.-t*(2.6+.35*id)+id*3.7, v=u.y, e=1.-abs(v*2.-1.); float s=n2(vec2(x*.9,v*7.+id*5.)), m=n2(vec2(x*2.6,v*17.+id*9.)); float f=s*.62+m*.38+e*.42-.62; if(f<.0) discard; float ends=smoothstep(0.,.10,u.x)*smoothstep(1.,.72,u.x); if(ends<.02||f<.10*(1.-ends)) discard; vec3 c=mix(a*.55,a*1.25,step(.09,f)); c=mix(c,mix(a,b,.75)*1.25,step(.20,f)); c=mix(c,vec3(1.9),step(.33,f)); gl_FragColor=vec4(c,ends); }`,
          ),
          i < 5 ? 4 : 8,
        ),
      );
    }
    this.halo = add(
      new THREE.PlaneGeometry(2, 2),
      mat(
        U,
        'void main(){ vec2 p=u*2.-1.; float r=length(p), an=atan(p.y,p.x); float s=pow(n2(vec2(an*4.5,t*4.)),2.); float e=smoothstep(1.,.1,r)*.55+smoothstep(.35+.65*s,.1,r)*.8; gl_FragColor=vec4(mix(a,b,s*.5)*e*.95,1.); }',
        { blending: THREE.AdditiveBlending },
      ),
      3,
    );
  }
  // V: the fight view. t: seconds in. Seen from in front and low: the top on its ring of light, and what lives in it risen huge behind.
  // First the rival's, which is the first anyone sees of who they sent, then yours, and yours is the one you follow out. The top is at the origin and the tunnel does the moving.
  frame(V, dt, t) {
    const st = V.stage,
      { r } = st,
      c = V.cam,
      asp = st.W / st.H,
      tall = asp < 1,
      U = this.u,
      k = clamp(t / TUNNEL, 0, 1),
      cut = CUT,
      n = k < cut && V.men[1] ? 1 : 0,
      x = n ? 0 : clamp((k - OUT) / (1 - OUT), 0, 1),
      xs = x * x * (3 - 2 * x),
      m = V.men[n],
      top = V.tops[n],
      spec = V.L[n].spec,
      el = KITS[V.L[n].avatar]?.el || 'force',
      E = EL[el],
      sd = n ? -1 : 1;
    if (!m || !top) return;
    const q = n ? k / cut : Math.min(1, (k - cut) / (OUT - cut)),
      e = 1 - (1 - Math.min(1, q * 1.5)) ** 3,
      big = m.wyrm ? 1.3 : m.rig?.big ? 1.5 : 1.9;
    U.t.value += dt;
    U.k.value = k;
    U.a.value.set(el === 'dread' ? '#ff1f2e' : E.c[0]);
    U.b.value.set(el === 'dread' ? '#ffffff' : E.c[2] || spec.colors[2]);
    {
      const h = (this.hsl ||= {}),
        z = U.a.value;
      if (Math.max(z.r, z.g, z.b) - Math.min(z.r, z.g, z.b) < 0.28) {
        U.a.value.set(spec.colors[0]).getHSL(h);
        U.a.value.setHSL(h.h, Math.max(0.6, h.s), clamp(h.l, 0.34, 0.6));
      }
    }
    // the top: heeled over a little and wandering round its tip
    const h = top.userData.def.zc * 122,
      prec = t * 7;
    top.position.set(Math.cos(prec) * 0.12, Math.sin(prec) * 0.12, h * 1.18 + 0.05);
    top.rotation.order = 'XYZ';
    top.scale.setScalar(1.22 * 1.18);
    top.rotation.set(0.13 * Math.sin(prec), 0.16 + 0.13 * Math.cos(prec), (top.userData.a = (top.userData.a || 0) + dt * 40));
    // the fighter: sweeps up from behind, then hangs over it, leaning at you
    const lunge = Math.sin(t * 5.2),
      hy = sd * ((tall ? 1.2 : 5.4) + (1 - e) * 9 + 0.5 * Math.sin(t * 2.6)),
      hz = (tall ? 15.6 : 12.6) - (1 - e) * 9 + lunge * 0.35,
      hx = -15 - (1 - e) * 22 + lunge * 1.5 + 2.6 * q,
      lean = () => {
        m.root.rotation.set(0, 0, 0);
        m.root.rotateZ(-sd * (tall ? 0.12 : 0.3) + (1 - e) * sd * 1.6);
        m.root.rotateY(0.42 + 0.07 * lunge);
        m.root.rotateX(sd * 0.16 * Math.sin(t * 2.4));
      };
    m.root.scale.setScalar(big * (tall ? 0.92 : 1));
    m.root.visible = true;
    const hang = () => {
      lean();
      m.root.position.set(0, 0, 0);
      m.root.updateMatrixWorld(true);
      const p = m.head.getWorldPosition((this.hp ||= new THREE.Vector3()));
      this.off = this.off && this.who === m ? this.off.lerp(p, 0.2) : p.clone();
      this.who = m;
      m.root.position.set(hx - this.off.x, hy - this.off.y, hz - this.off.z);
    };
    hang();
    this.halo.position.set(hx - 9, hy, hz - 4);
    const hs = 24 + 1.2 * Math.sin(t * 24);
    this.halo.scale.set(hs, hs, 1);
    {
      this.end.visible = x > 0;
      this.end.position.set(150 - 95 * xs, 0, 6);
      this.end.scale.setScalar(3 + 14 * x * x);
    }
    this.floor.position.set(0, 0, 0);
    this.tube.position.z = 6;
    for (const [i, b] of this.bands.entries()) {
      b.scale.set(1, sd * (0.55 + 0.45 * e), 0.55 + 0.45 * e);
      if (i > 4) {
        b.scale.set(1, sd, 1);
        b.rotation.set(0, 0, sd * t * (3.2 + i * 0.3));
      } else b.rotation.x = sd * (t * (0.5 + 0.07 * i));
      b.position.z = 0;
      if (x) b.scale.multiplyScalar(Math.max(0.01, 1 - xs * 0.85));
      b.visible = x < 0.8 && (i > 4 || i < (st.eyeLv >= 3 ? 2 : tall ? 4 : 5));
    }
    if (!st.eyeLv || st.eyeLv < 3 || Math.random() < 0.5)
      V.fx.puff(el, 1, 0.5, Math.ceil(dt * 46), { y: 0, v: 20, dir: -1, s: 0.9, l: 0.7, w: 2.2 });
    V.fx.step(dt);
    c.clearViewOffset();
    c.aspect = asp;
    c.up.set(0, 0, 1);
    const shake = V.shakeK === 0 ? 0 : 0.1;
    c.fov = tall ? 62 : 48;
    c.position.set((tall ? 15.5 : 16.5) - 2.2 * q - 3 * q ** 6, sd * (-3.4 + 4.2 * q), 2.5 - 0.5 * q);
    c.lookAt(-4, sd * (tall ? 0.2 : 1.2), tall ? 6.0 : 4.6);
    c.rotateZ(sd * (0.1 - 0.09 * q));
    // the way out: round the side of the top to a place just behind it, looking where it is going
    if (x) {
      const w = xs,
        a = w * Math.PI * 0.985,
        d = 11.4 + 2.6 * w,
        L = (this.at_ ||= new THREE.Vector3());
      c.position.set(Math.cos(a) * d, -sd * -0.8 * (1 - w) - Math.sin(a) * d * 0.95, 2 + 2.9 * w + 1.6 * Math.sin(a));
      L.set(-4 + 10 * w, sd * (tall ? 0.2 : 1.2) * (1 - w), (tall ? 6 : 4.6) * (1 - w) ** 2 + 1.5 * w);
      c.up.set(0, 0, 1);
      c.lookAt(L);
    }
    c.position.y += (Math.random() - 0.5) * shake;
    c.position.z += (Math.random() - 0.5) * shake;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.halo.quaternion.copy(c.quaternion);
    m.update(dt, null, c.position);
    hang();
    if (x) {
      const g = Math.max(0.001, (1 - Math.min(1, x * 1.5)) ** 1.6);
      m.root.scale.multiplyScalar(g);
      m.root.position.multiplyScalar(g).add((this.in_ ||= new THREE.Vector3(0, 0, 1.6)));
      m.root.visible = x < 0.66;
      this.halo.visible = x < 0.3;
    } else this.halo.visible = true;
    const hid = V.scene.children.filter((o) => o.visible && !o.isLight && o !== this.g && o !== m.root && o !== top && o !== V.fx.o);
    for (const o of hid) o.visible = false;
    this.g.visible = true;
    const tv = top.visible;
    top.visible = true;
    const E_ = st.eye();
    r.setRenderTarget(E_);
    r.setClearColor('#05030c', 1);
    r.clear();
    r.render(V.scene, c);
    this.g.visible = false;
    for (const o of hid) o.visible = true;
    top.visible = tv;
    top.scale.setScalar(1.22);
    top.position.set(0, 0, h);
    m.root.scale.setScalar(1);
    const ao = E_.ao,
      ex = st.exposure;
    E_.ao = null;
    st.exposure = 1.12 + 2.2 * clamp((k - 0.955) / 0.045, 0, 1) + 2.6 * Math.max(0, 1 - Math.abs(k - cut) / 0.035);
    st.finish(E_);
    st.exposure = ex;
    E_.ao = ao;
    c.fov = 30;
    c.updateProjectionMatrix();
  }
}
