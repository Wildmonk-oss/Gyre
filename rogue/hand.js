// The player's own hand on the launcher they picked, with their real top clipped in underneath. It rides in front of the camera during the launch.
// Local frame: x across the picture, y away from the viewer, z up. The grip is at x = 0, the top hangs under the housing at x = HX.
import * as THREE from 'three';
import { Kit, limb, ball, lathe, plate, horn, put } from './avatar.js';
const BODY = ['', ['#efe7d3', '#3b332c', '#e8402a'], ['#2f6fd0', '#141c30', '#efe7d3'], ['#ffc21a', '#2c1c00', '#e8402a']], HX = -5.6, ease = u => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;
export class Hand {
  constructor(launcher, colors, metal, top) {
    const g = this.kit = new Kit(colors, metal, 0), k = this.kl = new Kit(BODY[launcher.rarity], '#c3cad4', 0); this.style = launcher.style; this.t = 0; this.clicks = 0; this.turn = 0; this.out = null; this.root = new THREE.Group(); const R = this.rig = new THREE.Group(); this.root.add(R);
    const add = (p, geo, m, kit, ...x) => { const o = put(new THREE.Mesh(geo, m), ...x), e = new THREE.Mesh(geo, kit.ink); o.add(e); p.add(o); return o; }, L = (geo, m, ...x) => add(R, geo, k[m], k, ...x), H = (geo, m, ...x) => add(R, geo, g[m], g, ...x), up = Math.PI / 2;
    // the launcher: a long body, a round housing over the top, three prongs, a raked grip
    L(plate([[-7.2, -.55], [-6.6, -.95], [.6, -.95], [1.7, -.3], [1.7, .75], [.9, 1.15], [-6.4, 1.15], [-7.2, .7]], 1.9, .22), 'main', 0, 0, 0, up, 0, 0);
    L(plate([[-3.6, -.35], [.7, -.35], [1.1, .1], [.7, .5], [-3.6, .5]], 2.2, .1), 'dark', 0, 0, .05, up, 0, 0); L(plate([[-3.3, -.08], [.4, -.08], [.4, .2], [-3.3, .2]], 2.4, .05), 'acc', 0, 0, .05, up, 0, 0);
    L(lathe([[0, -1.25], [1.5, -1.25], [2.05, -.95], [2.15, .6], [1.85, 1.35], [1.2, 1.6], [0, 1.62]], 30), 'main', HX, 0, 0); L(lathe([[2.0, -.3], [2.3, -.25], [2.3, .15], [2.0, .2]], 30), 'acc', HX, 0, 0); L(lathe([[0, -2.0], [.75, -2.0], [1.0, -1.7], [1.0, -1.1], [0, -1.1]], 20), 'steel', HX, 0, 0);
    this.prongs = []; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 - .5, p = new THREE.Group(); p.position.set(HX, 0, -1.2); p.rotation.z = a; R.add(p); add(p, horn([[0, 0, 0], [.25, 0, -.6], [-.15, 0, -1.25]], .24), k.dark, k, 1.25, 0, 0); this.prongs.push(p); }
    L(plate([[-1.0, 0], [1.1, 0], [1.35, -2.4], [1.75, -5.4], [-.1, -5.6], [-.6, -2.6]], 1.5, .25), 'dark', 0, 0, -.7, up, 0, 0); L(lathe([[0, -.3], [.95, -.25], [.95, .25], [0, .3]], 18), 'acc', .85, 0, -6.35, 0, -.1, 0);
    this.move = new THREE.Group(); R.add(this.move);
    const M = (geo, m, ...x) => add(this.move, geo, k[m], k, ...x);
    if (this.style === 'timing') {       // a toothed ripcord right through the housing, with a pull ring
      M(plate([[-6.2, -.16], [5.4, -.16], [5.4, .16], [-6.2, .16]], .22, .04), 'steel', HX, -1.15, .55, up, 0, 0); for (let i = 0; i < 19; i++) M(plate([[-.17, 0], [.17, 0], [0, .3]], .2, .02), 'steel', HX - 5.9 + i * .58, -1.15, .7, up, 0, 0);
      M(new THREE.TorusGeometry(.95, .27, 10, 26), 'acc', HX - 7.0, -1.15, .55, up, 0, 0);
    } else if (this.style === 'mash') {  // a crank on the lid
      this.move.position.set(HX, 0, 1.6); M(lathe([[0, 0], [.55, 0], [.5, .5], [0, .55]], 16), 'steel'); M(plate([[-.35, -.35], [2.9, -.24], [2.9, .24], [-.35, .35]], .3, .08), 'dark', 0, 0, .55); M(lathe([[0, 0], [.5, .1], [.62, .8], [.45, 1.5], [0, 1.6]], 18), 'acc', 2.55, 0, .65);
    } else {                             // a ratchet wheel on the near side, and the pawl that clicks over it
      this.move.position.set(-2.1, -1.35, .15); M(lathe([[0, -.22], [1.25, -.22], [1.25, .22], [0, .22]], 26), 'steel', 0, 0, 0, up, 0, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; M(plate([[-.3, 0], [.3, 0], [.28, .5]], .34, .04), 'acc', Math.cos(a) * 1.16, 0, Math.sin(a) * 1.16, up, 0, 0).rotation.set(up, 0, a - up, 'YXZ'); } M(ball(.42), 'main', 0, -.2, 0); this.pawl = L(horn([[0, 0, 0], [.7, 0, .35], [1.35, 0, -.1]], .26), 'dark', -2.1, -1.35, 1.75);
    }
    // the hand: palm behind the grip, four fingers round the front of it, thumb along the body, wrist and cuff running out of the picture
    H(ball(1.0), 'dark', 1.35, .35, -2.9, 0, 0, 0, [1.15, 1.25, 2.1]); H(ball(.9), 'dark', 1.0, 1.0, -2.7, 0, 0, 0, [1.2, .8, 1.9]);
    const bone = (a, b, r0, r1, m) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), l = d.length(), o = H(limb(r0, r1, l * .96), m, ...a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.divideScalar(l)); return o; };
    for (let i = 0; i < 4; i++) { const z = -1.75 - i * .99, x = .16 + i * .1, r = i === 3 ? .45 : .53, J = [[1.95, -.3, .1], [1.05, -1.2, .06], [-.35, -1.42, 0], [-1.2, -.55, -.04]].map(p => [p[0] + x, p[1], p[2] + z]); bone(J[0], J[1], r * 1.05, r, 'dark'); bone(J[1], J[2], r, r * .95, 'main'); bone(J[2], J[3], r * .95, r * .8, 'dark'); H(plate([[-.42, -.3], [.42, -.3], [.36, .3], [-.36, .3]], .22, .1), 'steel', J[1][0] + .32, J[1][1] - .3, J[1][2] + .02, up, 0, 0).rotation.set(up, .75, 0, 'YXZ'); }
    H(limb(.66, .52, 1.7), 'dark', 1.75, -.55, -1.6, 0, -.75, 0); H(limb(.52, .4, 1.35), 'main', .62, -1.05, -.42, 0, -1.35, 0); H(ball(.4), 'dark', -.72, -1.05, -.1);
    H(limb(1.05, 1.35, 2.2), 'dark', 2.1, .2, -3.5, 0, 2.2, 0); H(lathe([[1.15, 0], [1.6, .1], [1.75, .9], [1.5, 1.2], [1.2, 1.2]], 26), 'acc', 3.4, .2, -4.4, 0, 2.2, 0); H(limb(1.4, 1.95, 9, .1), 'main', 4.2, .2, -5.0, 0, 2.2, 0); for (let i = 0; i < 3; i++) H(lathe([[1.4 + i * .12, 0], [1.72 + i * .13, .1], [1.72 + i * .13, .5], [1.4 + i * .12, .6]], 26), i % 2 ? 'steel' : 'dark', 5.4 + i * 1.7, .2, -5.9 - i * 1.23, 0, 2.2, 0);
    // the top itself: the same meshes, hung from the prongs
    const keep = []; top.traverse(o => { keep.push([o, o.userData]); o.userData = {}; }); this.top = new THREE.Group(); const c = top.clone(true); for (const [o, u] of keep) o.userData = u; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true; c.traverse(o => { o.visible = true; o.frustumCulled = false; }); this.top.add(c); const box = new THREE.Box3().setFromObject(c); this.lift = -1.75 - box.max.z; this.top.position.set(HX, 0, this.lift); R.add(this.top);
    R.traverse(o => { o.frustumCulled = false; });
  }
  nose() { const p = new THREE.Vector3(HX, 0, -2); this.rig.updateWorldMatrix(true, false); return p.applyMatrix4(this.rig.matrixWorld); }
  hit() { this.clicks++; this.kick = 1; }
  fire() { this.out = 0; }
  // cam: the fight view's camera. where: the spot in the picture (-1 to 1) and the size, as a share of its height
  update(dt, cam, [nx, ny, size]) {
    this.t += dt; const D = 13, s = 2 * D * Math.tan(cam.fov * Math.PI / 360) * size / 7.2, e = ease(this.t / .9), v = this.v ||= new THREE.Vector3(), r = this.root; v.set(nx - (1 - e) * .9, ny - (1 - e) * 1.1, .5).unproject(cam).sub(cam.position).normalize(); const f = this.f ||= new THREE.Vector3(); cam.getWorldDirection(f);
    r.position.copy(cam.position).addScaledVector(v, D / Math.max(.3, v.dot(f))); r.quaternion.copy(cam.quaternion).multiply(this.q ||= new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)); r.scale.set(-s, s, s); /* turned about, so the launcher points across the picture at the rival */
    this.kick = (this.kick || 0) * Math.exp(-dt * 16); const g = this.rig; g.rotation.set(.24 + Math.sin(this.t * 1.3) * .012, Math.sin(this.t * 1.7) * .014, -.5); g.position.set(3, 0, 1.6 + Math.sin(this.t * 1.9) * .05);
    if (this.style === 'mash') { this.turn += (this.clicks * 1.25 - this.turn) * (1 - Math.exp(-dt * 18)); this.move.rotation.z = -this.turn - .6; } if (this.style === 'rhythm') { this.turn += (this.clicks * Math.PI / 6 - this.turn) * (1 - Math.exp(-dt * 30)); this.move.rotation.y = this.turn; this.pawl.rotation.y = -this.kick * .5; } if (this.style === 'timing' && this.out == null) this.move.position.x = -this.kick * .5;
    if (this.out != null) { const u = this.out += dt, a = ease(u / .16); if (this.style === 'timing') this.move.position.x = -26 * ease(u / .3); g.position.x += a * 1.5 * Math.exp(-u * 5); g.position.z += a * 1.4 * Math.exp(-u * 4); g.rotation.y += a * .22 * Math.exp(-u * 4); for (const p of this.prongs) p.scale.setScalar(1 + .25 * a); }
    this.kit.eye.value.copy(cam.position); this.kl.eye.value.copy(cam.position);
  }
}
