// How the orbs of a brawl look (bullets.js decides where they are): balls of light at chest height, standing in the ring with the fighters. One in front of you hides you,
// one behind you is hidden. Each throws a soft pool of its colour on the floor, so you can see where it is.
import * as THREE from 'three';
import { KIND } from './bullets.js';
const N = 48,
  C = (c) => new THREE.Color(c),
  V = new THREE.Vector3(),
  Q = new THREE.Quaternion(),
  S = new THREE.Vector3(),
  M = new THREE.Matrix4();
const VS = `attribute vec3 hue; attribute vec2 k; varying vec3 c, n, e, p; varying vec2 q; void main(){ c=hue; q=k; p=position; mat4 m=modelMatrix*instanceMatrix; vec4 w=m*vec4(position,1.); n=normalize(mat3(m)*normal); e=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;
const ORB = `varying vec3 c, n, e, p; varying vec2 q; void main(){ float f=clamp(dot(normalize(n),normalize(e)),0.,1.), t=q.x; vec3 s=p*2.6; float w=sin(s.x+t*2.1+sin(s.z*1.7-t*1.3)*1.4)*sin(s.y*1.3-t*1.7)*.5+.5;
 vec3 d=c*c*1.6; vec3 k=d*(.5+.9*w); k=mix(k,d*2.6,pow(1.-f,2.)); k+=vec3(1.5)*smoothstep(.93,1.,f)*(.5+.5*w); k=mix(k,vec3(.03,.01,.06),smoothstep(.24,.12,f)); gl_FragColor=vec4(k,q.y); }`;
const POOL = `varying vec3 c, n, e, p; varying vec2 q; void main(){ float r=length(p.xy); if(q.x>.001){ float d=1.-abs(r-(.3+.65*q.x))/.12; gl_FragColor=vec4(c*1.6,q.y*(1.-q.x)*clamp(d,0.,1.)); return; } gl_FragColor=vec4(c*.8,q.y*.5*(1.-smoothstep(.15,1.,r))); }`;
export class Shells {
  constructor(scene) {
    this.t = 0;
    this.pops = [];
    const make = (geo, fs, o) => {
      const m = new THREE.InstancedMesh(
        geo,
        new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, transparent: true, ...o }),
        N,
      );
      m.frustumCulled = false;
      m.count = 0;
      geo.setAttribute('hue', new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3));
      geo.setAttribute('k', new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2));
      scene.add(m);
      return m;
    };
    this.orbs = make(new THREE.SphereGeometry(1, 24, 16), ORB, {});
    this.pool = make(new THREE.CircleGeometry(1, 28), POOL, { depthWrite: false, blending: THREE.AdditiveBlending });
    this.pool.renderOrder = 2;
  }
  add(m, x, y, z, r, c, a, b) {
    const n = m.count;
    if (n >= N) return;
    m.count++;
    m.setMatrixAt(n, M.compose(V.set(x, y, z), Q, S.set(r, r, r)));
    m.geometry.attributes.hue.setXYZ(n, c.r, c.g, c.b);
    m.geometry.attributes.k.setXY(n, a, b);
  }
  pop(p, r, c) {
    this.pops.push({ p, r, c: C(c), t: 0 });
    if (this.pops.length > 16) this.pops.shift();
  }
  // scale: from the fight's units to the scene's. z: the floor. hue(i): the colour of a fighter's orbs
  update(dt, f, scale, z, hue) {
    const A = this.orbs,
      F = this.pool;
    A.count = F.count = 0;
    this.t += dt;
    const up = 5.6;
    for (const s of f?.P ? f.shells || [] : []) {
      const K = KIND[s.kind],
        x = s.p[0] * scale,
        y = s.p[1] * scale,
        a = Math.min(1, s.life / 14, 0.3 + s.t * 0.12),
        r = s.r * scale * a,
        c = hue(s.i),
        bob = Math.sin(this.t * 3 + s.p[0] * 0.2 + s.i) * 0.35;
      if (K.soft) {
        this.add(F, x, y, z + 0.15, r * 1.5, c, 0, 1);
        continue;
      }
      this.add(F, x, y, z + 0.15, r * 1.9, c, 0, a);
      this.add(A, x, y, z + up + bob, r, c, this.t + s.i * 3, 1);
    }
    this.pops = this.pops.filter((q) => (q.t += dt / 0.3) < 1);
    for (const q of this.pops) this.add(F, q.p[0] * scale, q.p[1] * scale, z + 0.2, q.r * scale, q.c, q.t, 1);
    for (const m of [A, F]) {
      m.visible = m.count > 0;
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        m.geometry.attributes.hue.needsUpdate = m.geometry.attributes.k.needsUpdate = true;
      }
    }
  }
}
