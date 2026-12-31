// The name of the game on the title screen, in the game's own lettering: one picture, used twice. While the curtain is down it is part of the page.
// Once a fighter stands there it hangs in the scene with them, just behind their back and in front of everybody watching.
import * as THREE from 'three';
const FONT = 'italic 800 200px Kanit';
export function draw(c) {
  const g = c.getContext('2d'),
    t = 'GYROMANCER';
  g.font = FONT;
  g.letterSpacing = '-3px';
  const w = Math.ceil(g.measureText(t).width) + 46,
    h = 196;
  c.width = w;
  c.height = h;
  g.font = FONT;
  g.letterSpacing = '-3px';
  g.lineJoin = 'round';
  const x = 16,
    y = 160;
  g.strokeStyle = g.fillStyle = '#0a0410';
  g.lineWidth = 22;
  g.strokeText(t, x + 4, y + 8);
  g.fillStyle = '#7a0308';
  for (let i = 10; i > 0; i--) g.fillText(t, x + i * 0.6, y + i);
  const p = g.createLinearGradient(0, y - 142, 0, y);
  for (const [k, q] of [
    [0, '#fff3a0'],
    [0.22, '#fff3a0'],
    [0.23, '#ffc21a'],
    [0.6, '#ffc21a'],
    [0.61, '#e8620c'],
    [1, '#e8620c'],
  ])
    p.addColorStop(k, q);
  g.fillStyle = p;
  g.fillText(t, x, y);
}
export class Wordmark {
  constructor(scene) {
    this.u = { m: { value: null }, r: { value: new THREE.Vector4() }, z: { value: 20 } };
    const o = (this.o = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'uniform vec4 r; uniform float z; varying vec2 u; void main(){ u=uv; vec4 p=projectionMatrix*vec4(0.,0.,-z,1.); gl_Position=vec4(mix(r.xy,r.zw,uv),p.z/p.w,1.); }',
        fragmentShader: 'uniform sampler2D m; varying vec2 u; void main(){ vec4 c=texture2D(m,u); if(c.a<.01) discard; gl_FragColor=vec4(pow(c.rgb,vec3(2.2))*1.25,c.a); }',
      }),
    ));
    o.frustumCulled = false;
    o.renderOrder = 4;
    scene.add(o);
  }
  // el: the picture on the page. far: how far off it hangs
  place(el, far) {
    this.o.visible = !!el;
    if (!el) return;
    if (this.el !== el || this.w !== el.width) {
      this.el = el;
      this.w = el.width;
      this.u.m.value?.dispose();
      const t = (this.u.m.value = new THREE.CanvasTexture(el));
      t.anisotropy = 4;
    }
    const q = el.getBoundingClientRect(),
      X = (x) => (x / innerWidth) * 2 - 1,
      Y = (y) => 1 - (y / innerHeight) * 2;
    this.u.r.value.set(X(q.left), Y(q.bottom), X(q.right), Y(q.top));
    this.u.z.value = far;
  }
}
