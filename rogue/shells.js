// How the shots of a brawl look (bullets.js decides where they are). Two draws in all: things lying on the floor, and things flying over it. They are drawn over everything
// else, because a shot you cannot see is a shot you cannot dodge.
import * as THREE from 'three';
import { KIND, SPOT } from './bullets.js';
const N = 420, C = c => new THREE.Color(c), LAND = { gold: '#ffd76a', storm: '#b9ceff', fire: '#ff6a1f' }, LONG = { dart: 1.9, big: 1.6, feather: 2.5, wave: 1.25 };
const VS = `attribute vec3 at; attribute vec4 k; attribute vec4 col; attribute vec2 way; varying vec2 u; varying vec4 c; varying vec4 q; uniform float flat_;
void main(){ u=uv*2.-1.; c=col; q=k; vec2 p=u*k.y; if(flat_>.5){ gl_Position=projectionMatrix*viewMatrix*vec4(at+vec3(p,0.),1.); return; }
 vec4 e=viewMatrix*vec4(at,1.); vec2 d=(viewMatrix*vec4(way,0.,0.)).xy; float l=length(d); d=l>.001?d/l:vec2(1.,0.); vec2 s=vec2(p.x*k.z,p.y); e.xy+=d*s.x+vec2(-d.y,d.x)*s.y; gl_Position=projectionMatrix*e; }`;
// q.x says what it is. In the air: 0 a shot, 1 the spot that can be hit. On the floor: 0 a shadow, 1 a warning (q.w how near), 2 a ring that has gone off, 3 a pool
const AIR = `varying vec2 u; varying vec4 c; varying vec4 q; void main(){ vec2 p=vec2(u.x*q.z,u.y)/vec2(q.z,1.); float r=length(p);
 if(q.x>.5){ float a=abs(u.x)+abs(u.y); float w=fwidth(a)+.02; float o=1.-smoothstep(1.-w,1.,a), i=1.-smoothstep(.56-w,.56,a); gl_FragColor=vec4(mix(c.rgb*1.6,vec3(3.4),i),o*c.a); return; }
 float w=fwidth(r)+.01, edge=1.-smoothstep(1.-w,1.,r), rim=1.-smoothstep(.84-w,.84,r), core=1.-smoothstep(.24,.46,r); vec3 k=mix(vec3(.02,.0,.05),c.rgb*c.rgb*2.6+c.rgb*.5,rim); k=mix(k,vec3(3.2),core); gl_FragColor=vec4(k,edge*c.a); }`;
const FLOOR = `varying vec2 u; varying vec4 c; varying vec4 q; void main(){ float r=length(u), w=fwidth(r)+.008; if(r>1.) discard;
 if(q.x<.5){ gl_FragColor=vec4(c.rgb*.35,.5*c.a*(1.-smoothstep(.5,1.,r))); return; }
 if(q.x<1.5){ float ring=smoothstep(.84-w,.84,r)*(1.-smoothstep(.97,1.,r)), fill=1.-smoothstep(q.w-w,q.w,r), n=step(.5,fract((u.x+u.y)*3.)); gl_FragColor=vec4(c.rgb*c.rgb*2.4+vec3(1.4)*fill*smoothstep(.85,1.,q.w),c.a*max(ring,max(fill*.62,.20+.18*n))); return; }
 if(q.x<2.5){ float d=1.-abs(r-(.35+.6*q.w))/.12; gl_FragColor=vec4(c.rgb*2.2,c.a*(1.-q.w)*max(clamp(d,0.,1.),(1.-r)*.5*(1.-q.w))); return; }
 float a=atan(u.y,u.x); gl_FragColor=vec4(c.rgb,c.a*(.24+.18*sin(a*5.+q.w*9.)*r)*(1.-smoothstep(.86,1.,r))+.5*c.a*smoothstep(.90,.93,r)*(1.-smoothstep(.96,1.,r))); }`;
export class Shells {
  constructor(scene) {
    this.t = 0; this.pops = []; const make = (fs, flat, order) => { const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(1, 1); g.index = P.index; g.setAttribute('position', P.attributes.position); g.setAttribute('uv', P.attributes.uv); const A = { at: new Float32Array(N * 3), k: new Float32Array(N * 4), col: new Float32Array(N * 4), way: new Float32Array(N * 2) }; for (const n in A) { const b = new THREE.InstancedBufferAttribute(A[n], A[n].length / N); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); } g.instanceCount = 0;
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { flat_: { value: flat } }, vertexShader: VS, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.renderOrder = order; m.layers.enableAll?.(); m.layers.set(0); scene.add(m); return { m, g, A, n: 0 }; };
    this.floor = make(FLOOR, 1, 6); this.air = make(AIR, 0, 60);
  }
  add(L, x, y, z, kind, r, s, w, c, a, vx = 1, vy = 0) { const n = L.n; if (n >= N) return; L.n++; const { at, k, col, way } = L.A; at.set([x, y, z], n * 3); k.set([kind, r, s, w], n * 4); col.set([c.r, c.g, c.b, a], n * 4); way.set([vx, vy], n * 2); }
  pop(p, r, c) { this.pops.push({ p, r, c: C(c), t: 0 }); if (this.pops.length > 60) this.pops.shift(); }
  // scale: from the fight's units to the scene's. z: the floor. hue(i): the colour of a fighter's shots. who: the fighters a person plays, whose spots are shown
  update(dt, f, scale, z, hue, who = [0]) {
    const F = this.floor, A = this.air, on = !!f?.P; F.n = A.n = 0; if (on || this.pops.length) { this.t += dt; const L = on ? f.shells || [] : [], up = 3.4; let near = false;
      for (const s of L) { const K = KIND[s.kind], c = K.drop && LAND[s.el] ? (this[s.el] ||= C(LAND[s.el])) : hue(s.i), x = s.p[0] * scale, y = s.p[1] * scale, r = s.r * scale; if (!who.includes(s.i)) near = true;
        if (K.drop) { if (s.wait > 0) this.add(F, x, y, z + .12, 1, r, 1, 1 - s.wait / s.wait0, c, .95); continue; } if (K.soft) { this.add(F, x, y, z + .1, 3, r, 1, this.t, c, Math.min(1, s.life / 30)); continue; }
        const a = s.wait > 0 ? .5 : Math.min(1, s.life / 10), g = Math.min(1, .4 + s.t * .15), l = Math.hypot(...s.v) || 1; this.add(F, x, y, z + .1, 0, r * 1.7, 1, 0, c, a); this.add(A, x, y, z + up, 0, r * 1.55 * g * (1 + .08 * Math.sin(this.t * 22 + s.p[0])), s.kind === 'orb' || s.kind === 'pearl' ? 1 : LONG[s.kind] || 1, 0, c, a, s.v[0] / l, s.v[1] / l); }
      this.pops = this.pops.filter(q => (q.t += dt / .28) < 1); for (const q of this.pops) this.add(F, q.p[0] * scale, q.p[1] * scale, z + .16, 2, q.r * scale, 1, q.t, q.c, 1);
      if (on) for (const i of who) if (near) { const q = f.p[i]; this.add(A, f.P[i][0] * scale, f.P[i][1] * scale, z + up, 1, SPOT * 1.4 * scale, 1, 0, this.spot ||= C('#ff2b4a'), q.st === 'ko' ? 0 : q.inv > 0 ? .35 : 1); }
    }
    for (const q of [F, A]) { q.g.instanceCount = q.n; q.m.visible = q.n > 0; if (q.n) for (const n in q.A) { const b = q.g.attributes[n]; b.clearUpdateRanges?.(); b.addUpdateRange?.(0, q.n * b.itemSize); b.needsUpdate = true; } }
  }
}
