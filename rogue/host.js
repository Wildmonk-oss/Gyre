// The bound: everyone the Gyre ever took, standing in the dark behind whoever is on screen, eyes lit.
// Each spirit is posed and filmed once, from the front and from the side, and stands in the scene as a flat picture that turns to the camera. Forty of them cost less than one more fighter.
import * as THREE from 'three';
import { Avatar, SCULPT } from './avatar.js';
const W = 24,
  H = 21,
  Z0 = -1.5,
  PX = 512,
  PY = 448,
  C = (c) => new THREE.Color(c);
const VERT = `#include <common>
#include <skinning_pars_vertex>
attribute vec4 color,_det; varying vec3 vN,vP,vL; varying vec4 vC,vD; void main(){ vL=position; vC=color; vD=_det; vec3 P=position,N=normal;
 mat4 sm=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w); sm=bindMatrixInverse*sm*bindMatrix; P=(sm*vec4(P,1.)).xyz; N=mat3(sm)*N;
 vec4 w=modelMatrix*vec4(P,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*N); gl_Position=projectionMatrix*viewMatrix*w; }`;
// what glows on the head is eyes; anything else that glows is only trim here
const FRAG = `precision highp float; varying vec3 vN,vP,vL; varying vec4 vC,vD; uniform vec3 cM,cD,cA,cS; uniform float eyes,head; void main(){ vec3 n=normalize(vN); float dk=clamp(1.-dot(vC,vec4(1.)),0.,1.); bool gl=vC.w>.5; if(eyes>.5){ gl_FragColor=vec4(gl&&vL.z>head&&abs(vL.y)<1.15?1.:0.,0.,0.,1.); return; }
 vec3 b=cM*vC.x+cA*(vC.y+vC.w*.7)+cS*vC.z+cD*dk; float l=.30+.75*max(0.,dot(n,normalize(vec3(-.45,-.5,.75)))), r=pow(1.-clamp(-n.y,0.,1.),3.); gl_FragColor=vec4(b*l*mix(.5,1.,vD.x)+(b*.6+.05)*r*.6,1.); }`;
const QUAD = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  BLUR = `precision highp float; varying vec2 u; uniform sampler2D m; void main(){ float c=texture2D(m,u).r, s=0., t=0.; for(int i=0;i<48;i++){ float a=float(i)*2.39996, r=sqrt(float(i)+.5)/6.93; vec2 o=vec2(cos(a),sin(a)*1.14)*r*.075; float w=exp(-r*r*3.); s+=texture2D(m,u+o,2.5).r*w; t+=w; } gl_FragColor=vec4(c,s/t,0.,1.); }`;
// A layout made by hand in arrange mode wins over the one worked out below. Each entry: look, x, distance back, height, size, blur (0 to 1, or null to follow the distance), mirrored.
export const LAYOUTS = { wedge: null, line: null };
const unpack = (L) => L.map(([look, x, y, z = 0, s = 1, b = null, flip = 0]) => ({ look, x, y, z, s, b, flip })),
  num = (v) => +v.toFixed(2);
export const pack = (L) => L.map((q) => [q.look, num(q.x), num(q.y), num(q.z), num(q.s), q.b == null ? null : num(q.b), q.flip ? 1 : 0]);
export class Host {
  constructor(scene, r) {
    this.r = r;
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.visible = false;
    scene.add(this.root);
    this.film = {};
    this.all = [];
    this.t = 0;
    this.fog = { value: C('#0a1020') };
    this.geo = new THREE.PlaneGeometry(W, H);
    this.geo.rotateX(Math.PI / 2);
    this.geo.translate(0, 0, Z0 + H / 2);
  }
  // film one spirit, front and side. cost: two small pictures each
  shootOne({ look, colors, size }) {
    const r = this.r,
      a = new Avatar(look, colors, '#b8bfca', size),
      cam = new THREE.OrthographicCamera(-W / 2, W / 2, Z0 + H, Z0, 1, 80),
      s = new THREE.Scene(),
      rig = SCULPT[look].rig,
      u = {
        cM: { value: C(colors[0]) },
        cD: { value: C(colors[1]) },
        cA: { value: C(colors[2]) },
        cS: { value: C('#b8bfca') },
        eyes: { value: 0 },
        head: { value: rig.head[1] - 0.5 },
      },
      mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG });
    cam.up.set(0, 0, 1);
    cam.position.set(0, -40, 0);
    cam.lookAt(0, 0, 0);
    s.add(a.root);
    for (let i = 0; i < 4; i++) a.update(0.2, null, cam.position);
    const skins = [];
    a.root.traverse((o) => {
      if (o.isSkinnedMesh) {
        skins.push(o);
        o.frustumCulled = false;
      } else if (o.isMesh) o.visible = false;
    });
    const ink = skins.find((o) => o.material === a.k.line);
    for (const o of skins) if (o !== ink) o.material = mat;
    const old = r.getRenderTarget(),
      col = r.getClearColor(new THREE.Color()).clone(),
      al = r.getClearAlpha(),
      T = (o = {}) =>
        new THREE.WebGLRenderTarget(PX, PY, {
          type: THREE.HalfFloatType,
          generateMipmaps: true,
          minFilter: THREE.LinearMipmapLinearFilter,
          ...o,
        }),
      out = {};
    r.setClearColor('#000', 0);
    const q = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ uniforms: { m: { value: null } }, vertexShader: QUAD, fragmentShader: BLUR, depthTest: false }),
    );
    q.frustumCulled = false;
    const qs = new THREE.Scene();
    qs.add(q);
    for (const [k, yaw] of [
      ['front', -Math.PI / 2],
      ['side', -0.62],
    ]) {
      a.root.rotation.z = yaw;
      const A = T({ samples: 4 }),
        M = T({ samples: 4 }),
        E = T();
      if (ink) ink.visible = true;
      u.eyes.value = 0;
      r.setRenderTarget(A);
      r.clear();
      r.render(s, cam);
      if (ink) ink.visible = false;
      u.eyes.value = 1;
      r.setRenderTarget(M);
      r.clear();
      r.render(s, cam);
      q.material.uniforms.m.value = M.texture;
      r.setRenderTarget(E);
      r.clear();
      r.render(qs, cam);
      M.dispose();
      out[k] = [A.texture, E.texture];
    }
    r.setRenderTarget(old);
    r.setClearColor(col, al);
    q.geometry.dispose();
    q.material.dispose();
    s.remove(a.root);
    for (const o of skins) if (o !== ink) o.material = a.k.clay;
    mat.dispose();
    a.dispose(r);
    return out;
  }
  // kind: 'wedge' fans out behind the one in front; 'line' runs away into the distance beside them
  stand(kind, cast, skip, own) {
    this.clear();
    this.kind = kind;
    this.t = 0;
    this.cast = cast;
    own ||= LAYOUTS[kind];
    const by = Object.fromEntries(cast.map((c) => [c.look, c]));
    let S;
    if (own) {
      const used = new Set(own.map((q) => q[0])),
        spare = cast.filter((c) => c.look !== skip && !used.has(c.look)).map((c) => c.look);
      let n = 0;
      S = unpack(own)
        .filter((q) => by[q.look])
        .map((q) => (q.look === skip ? { ...q, look: spare[n++ % spare.length] || cast.find((c) => c.look !== skip).look } : q));
    } // whoever is out front is not also in the crowd
    else S = this.plan(kind, cast, skip);
    this.slots = S.map((q) => ({ ...q, c: by[q.look], o: null }));
    this.root.visible = true;
    this.fill();
  }
  plan(kind, cast, skip) {
    const P = [];
    if (kind === 'line') for (let i = 0; i < 20; i++) P.push([-6 - i * 6, 1.5 + i * 5.4, 0]);
    else
      for (let row = 1; row < 7; row++) {
        const n = row < 2 ? 2 : row + 2 - (row % 2 ? 0 : 1) + (row > 3 ? 1 : 0),
          gap = 13.5 + row * 1.5;
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * gap;
          P.push([
            row === 1 ? Math.sign(x) * 11.5 : x + Math.sin(row * 7 + i * 3) * 2.4,
            row * 13 - 3 + Math.abs(x) * 0.16 + Math.sin(i * 5 + row) * 2,
            row,
          ]);
        }
      }
    const L = cast.filter((c) => c.look !== skip),
      SLIM = [
        'knight',
        'mantis',
        'king',
        'moth',
        'warlord',
        'raptor',
        'salamander',
        'hellbender',
        'dragon',
        'beetle',
        'serpent',
        'scorpion',
        'bull',
        'wyrm',
      ];
    if (kind === 'line') L.sort((a, b) => SLIM.indexOf(a.look) - SLIM.indexOf(b.look));
    const step = kind === 'line' ? 1 : 5; // a stride of five through the cast keeps the same face from standing beside itself
    return P.map(([x, y], i) => ({ look: L[(i * step + (kind === 'line' ? 0 : 3)) % L.length].look, x, y, z: 0, s: 1, b: null, flip: 0 }));
  }
  // pictures are taken as the models arrive, one a frame at most, so nothing stalls
  fill() {
    const s = this.slots?.find((q) => !q.o && SCULPT[q.c.look]?.rig);
    if (!s) return;
    const f = (this.film[s.c.look] ||= ((this.took = true), this.shootOne(s.c))),
      view = f[this.kind === 'line' ? 'side' : 'front'];
    for (const q of this.slots)
      if (!q.o && q.c.look === s.c.look) {
        const m = new THREE.ShaderMaterial({
          side: THREE.DoubleSide,
          uniforms: {
            a: { value: view[0] },
            e: { value: view[1] },
            k: { value: 0 },
            lit: { value: 0 },
            far: { value: Math.min(1, q.y / 90) },
            fog: this.fog,
          },
          transparent: true,
          depthWrite: false,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D a,e; uniform float k,lit,far; uniform vec3 fog; void main(){
        // out of focus with distance: a disc of samples that opens up the further back they stand
        float f=smoothstep(.02,.85,far), R=.034*f, L=3.2*f; vec4 c=texture2D(a,u,L); vec2 g=texture2D(e,u,L*.6).rg; if(f>.01){ float t=1.; for(int i=0;i<18;i++){ float n=float(i)*2.39996, r=sqrt((float(i)+.5)/18.); vec2 o=vec2(cos(n),sin(n)*1.14)*r*R; c+=texture2D(a,u+o,L*.7); g+=texture2D(e,u+o*.7,L*.5).rg; t+=1.; } c/=t; g/=t; }
        float al=c.a*smoothstep(.10,.38,u.y), away=1.-smoothstep(.45,1.,far)*.8; vec3 b=c.rgb/max(c.a,.01); b=mix(b,vec3(dot(b,vec3(.3,.6,.1))),.30+.5*f)*.52; b=mix(b,fog,.12+.80*f); vec3 E=vec3(.72,.92,1.); al*=away*k; gl_FragColor=vec4(b*al+E*(g.r*3.6*c.a+g.g*g.g*4.5+g.g*1.5)*lit*k*(1.-.45*f),al); }`,
        });
        const o = (q.o = new THREE.Mesh(this.geo, m));
        o.userData.q = q;
        o.frustumCulled = false;
        this.root.add(o);
        this.all.push(q);
      }
  }
  drop(q) {
    this.slots = this.slots.filter((o) => o !== q);
    this.all = this.all.filter((o) => o !== q);
    if (q.o) {
      this.root.remove(q.o);
      q.o.material.dispose();
      q.o = null;
    }
  }
  put(q) {
    q.c = this.cast.find((c) => c.look === q.look);
    q.o = null;
    this.slots.push(q);
    return q;
  }
  // who is under the pointer: the nearest one whose body, not just its empty frame, is there
  pick(ray) {
    const H = ray
      .intersectObjects(
        this.all.map((q) => q.o),
        false,
      )
      .filter((h) => Math.abs(h.uv.x - 0.5) < 0.27 && h.uv.y > 0.1 && h.uv.y < 0.82);
    return H[0]?.object.userData.q || null;
  }
  clear() {
    this.root.visible = false;
    for (const q of this.all) {
      this.root.remove(q.o);
      q.o.material.dispose();
    }
    this.all = [];
    this.slots = null;
  }
  update(dt, cam) {
    if (!this.root.visible) return;
    this.t += dt;
    this.fill();
    const a = Math.atan2(cam.position.x, -cam.position.y) * 0.6;
    for (const q of this.all) {
      const u = q.o.material.uniforms,
        on = this.t > 0.2 + q.y * 0.012;
      u.k.value += ((on ? 1 : 0) - u.k.value) * (1 - Math.exp(-dt * 3));
      const go = Math.min(1, Math.max(0, (this.t - 1.7 - q.y * 0.035) * 2.4));
      u.lit.value = go * (0.9 + 0.1 * Math.sin(this.t * 2.1 + q.x));
      u.far.value = q.b ?? Math.min(1, Math.max(0, q.y) / 90);
      q.o.rotation.z = a;
      q.o.position.set(q.x, q.y, q.z + Math.sin(this.t * 0.7 + q.x * 0.8 + q.y) * 0.22);
      q.o.scale.set(q.flip ? -q.s : q.s, 1, q.s);
      q.o.renderOrder = -50 - q.y;
    }
  }
}
