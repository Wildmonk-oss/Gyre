// The launch, before you make it: where round the ring you let go, and the path your top would take from there with nobody in the way.
// The path is not a drawing of an idea. worker.js runs the first two seconds of the real physics for it, with your own top.
import * as THREE from 'three';
const N = 96,
  TAU = Math.PI * 2,
  W = 1.0;
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const mat = (uniforms, fs) =>
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VS,
    fragmentShader: `precision highp float; varying vec2 u; uniform vec3 c; uniform float t,k; ${fs}`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
export class Aim {
  constructor(scene) {
    this.g = new THREE.Group();
    this.g.visible = false;
    scene.add(this.g);
    this.a = Math.PI;
    this.U = { c: { value: new THREE.Color('#fff') }, t: { value: 0 }, k: { value: 0 } };
    this.ray = new THREE.Raycaster();
    this.inv = new THREE.Matrix4();
    this.world = new THREE.Matrix4();
    const G = (this.geo = new THREE.BufferGeometry()),
      I = [];
    for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    G.setIndex(I);
    G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 4), 2));
    this.line = new THREE.Mesh(
      G,
      mat(
        this.U,
        'void main(){ float e=1.-abs(u.x*2.-1.), d=smoothstep(0.,.10,fract(u.y*20.-t*1.5)-.34), f=1.-smoothstep(.45,1.,u.y); float in_=smoothstep(.34,.46,e); vec3 q=mix(vec3(.04,.03,.08),mix(c*.55,mix(c,vec3(1.),.45),d),in_); gl_FragColor=vec4(q*1.25,smoothstep(0.,.18,e)*f*k*mix(.75,1.,d)); }',
      ),
    );
    this.line.frustumCulled = false;
    this.line.renderOrder = 6;
    // the place you let go: a ring to take hold of, with a chevron on each side to say it slides
    this.mark = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 13),
      mat(
        this.U,
        'void main(){ vec2 p=(u-.5)*2.; float r=length(p), w=.5+.5*sin(t*4.), g=abs(r-.42); vec2 q=vec2(p.x,abs(p.y)); float h=abs(abs(q.x)+q.y-.78-.05*w), on=step(abs(q.x),.2)*step(.45,q.y); float ink=max(smoothstep(.11,.09,g),smoothstep(.11,.085,h)*on), lit=max(smoothstep(.065,.045,g),smoothstep(.06,.035,h)*on); float a=max(ink,.30*smoothstep(.42,.2,r)*(.6+.4*w)); vec3 col=mix(vec3(.04,.03,.08),mix(c,vec3(1.),.3)*1.3,max(lit,smoothstep(.40,.3,r))); gl_FragColor=vec4(col,a); }',
      ),
    );
    this.mark.renderOrder = 7;
    this.g.add(this.line, this.mark);
  }
  show(on) {
    this.g.visible = on;
  }
  tint(hex) {
    this.U.c.value.set(hex);
  }
  // lay the marker on the floor of this ring at the angle in hand
  place(ar, r) {
    this.ar = ar;
    const R = ar.polar(this.a, ar.R) * r,
      o = [0, 0, 0, 0],
      x = Math.cos(this.a) * R,
      y = Math.sin(this.a) * R;
    ar.floor(x, y, o);
    this.mark.position.set(x * 100, y * 100, o[0] * 100 + 0.35);
    this.mark.rotation.z = this.a;
  }
  // P: x, y, x, y in metres. null: being worked out, so the old line steps back
  path(P) {
    if (!P || !this.ar) {
      this.fresh = false;
      return;
    }
    this.fresh = true;
    const pos = this.geo.attributes.position.array,
      uv = this.geo.attributes.uv.array,
      n = P.length / 2,
      o = [0, 0, 0, 0];
    let at = 0;
    const L = [0];
    for (let i = 1; i < n; i++) L.push((at += Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1])));
    const all = at || 1;
    for (let i = 0, j = 0; i < N; i++) {
      const s = (i / (N - 1)) * all;
      while (j < n - 2 && L[j + 1] < s) j++;
      const f = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]),
        dx = P[j * 2 + 2] - P[j * 2],
        dy = P[j * 2 + 3] - P[j * 2 + 1],
        l = Math.hypot(dx, dy) || 1,
        x = P[j * 2] + dx * f,
        y = P[j * 2 + 1] + dy * f,
        w = (W / 100) * (1 - (0.5 * i) / N);
      this.ar.floor(x, y, o);
      for (const k of [0, 1]) {
        const q = i * 6 + k * 3,
          s2 = k ? w : -w;
        pos[q] = (x - (dy / l) * s2) * 100;
        pos[q + 1] = (y + (dx / l) * s2) * 100;
        pos[q + 2] = o[0] * 100 + 0.28;
        uv[i * 4 + k * 2] = k;
        uv[i * 4 + k * 2 + 1] = (i / (N - 1)) * Math.min(1, all / 0.55);
      }
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.uv.needsUpdate = true;
  }
  // the camera moves while you look, so keep the one the last picture was taken with
  seen(cam) {
    this.inv.copy(cam.projectionMatrixInverse);
    this.world.copy(cam.matrixWorld);
  }
  step(dt) {
    this.U.t.value += dt;
    const to = this.fresh ? 1 : 0.25;
    this.U.k.value += (to - this.U.k.value) * Math.min(1, dt * 9);
  }
  // where round the ring a point on the screen is, or null if it is nowhere near it
  at(px, py) {
    if (!this.ar) return null;
    const v = new THREE.Vector3((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2, 0.5).applyMatrix4(this.inv).applyMatrix4(this.world),
      o = new THREE.Vector3().setFromMatrixPosition(this.world),
      d = v.sub(o),
      k = -o.z / d.z;
    if (!(k > 0)) return null;
    const x = o.x + d.x * k,
      y = o.y + d.y * k,
      r = Math.hypot(x, y) / 100;
    return r > this.ar.R * 1.35 || r < this.ar.R * 0.08 ? null : (Math.atan2(y, x) + TAU) % TAU;
  }
}
