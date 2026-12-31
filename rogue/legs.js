// How a sculpted fighter stands and walks: hips that give at the waist, and legs with a knee, an ankle and a ball of the foot.
// A foot stays where it was put down while the body moves over it. When it is left too far behind it is picked up and set down ahead, one foot at a time.
// Nothing here is felt by the fight: it only follows where the fighter already is.
import * as THREE from 'three';
const V3 = THREE.Vector3,
  Q4 = THREE.Quaternion,
  M4 = THREE.Matrix4,
  ONE = new V3(1, 1, 1),
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  smooth = (u) => u * u * (3 - 2 * u);
const d4 = new Q4(),
  x = new V3(),
  y = new V3(),
  z = new V3(),
  a = new V3(),
  b = new V3(),
  c = new V3(),
  d = new V3(),
  q = new Q4(),
  m = new M4(),
  inv = new M4(),
  world = new M4();
// the turn that has z along `to` and x as near `pole` as it can be
const frame = (to, pole, out) => {
  z.copy(to).normalize();
  x.copy(pole).addScaledVector(z, -pole.dot(z));
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0).addScaledVector(z, -z.x);
  x.normalize();
  y.crossVectors(z, x);
  return out.setFromRotationMatrix(m.makeBasis(x, y, z));
};

// The joints of the lower body, in the order kit.py lists them. joint() makes one, bone(o, m) binds it where m says it is at rest
export function lower(rig, joint, bone) {
  const at = (p, s = 1) => new V3(p[0], s * p[1], p[2]),
    put = (p) => {
      const o = joint();
      bone(o, new M4().makeTranslation(p.x, p.y, p.z));
      return o;
    },
    [H, B] = rig.spine.map((p) => (p.length ? new V3(...p) : new V3(0, 0, p))),
    o = { H, B, belly: put(B), hips: put(H), legs: [], twist: 0, bob: 0, gait: 0 };
  // one pair of legs, or a list of pairs from the front one back
  (rig.legs ? [rig.legs].flat() : []).forEach((L, i) => {
    for (const s of [-1, 1]) {
      const p = { hip: at(L.hip, s), knee: at(L.knee, s), ank: at(L.ankle, s), ball: at(L.ball, s) };
      o.legs.push({
        s,
        i,
        heel: L.heel ?? 1,
        p,
        th: put(p.hip),
        sh: put(p.knee),
        ft: put(p.ank),
        toe: put(p.ball),
        u: 1,
        d: 0.2,
        z: 0,
        at: null,
        from: new V3(),
        to: new V3(),
      });
    }
  });
  return o;
}

// what is worked out once, from how the fighter stands at rest
function measure(o, rest) {
  o.rq = new Q4().setFromRotationMatrix(rest);
  for (const l of o.legs) {
    const [hip, knee, ank, ball] = ['hip', 'knee', 'ank', 'ball'].map((k) => l.p[k].clone().applyMatrix4(rest));
    l.home = ball;
    l.lt = knee.distanceTo(hip);
    l.ls = ank.distanceTo(knee);
    l.up = ank.clone().sub(ball); // from the ball up to the ankle
    l.thd = knee.clone().sub(hip);
    l.shd = ank.clone().sub(knee);
    // the way the knee points, square to the line from hip to ankle
    const line = ank.clone().sub(hip).normalize();
    l.pole = knee.clone().sub(hip);
    l.pole.addScaledVector(line, -l.pole.dot(line)).normalize();
    l.thq = frame(l.thd, l.pole, new Q4()).clone().invert();
    l.shq = frame(l.shd, l.pole, new Q4()).clone().invert();
    l.span = (l.lt + l.ls) * 0.5;
  }
  o.span = o.legs[0]?.span || 2;
}

// where the body is in the world and how fast it is going. Once a frame, before anything asks where its feet are
export function track(o, body, root, dt) {
  root.updateWorldMatrix(true, false);
  body.updateMatrix();
  world.multiplyMatrices(root.matrixWorld, body.matrix);
  inv.copy(world).invert();
  a.setFromMatrixPosition(world).applyMatrix4(inv);
  o.last ||= new V3().setFromMatrixPosition(world);
  b.copy(o.last).applyMatrix4(inv); // where the body was a moment ago, seen from where it is
  o.v ||= new V3();
  o.jump = b.distanceTo(a) > 6;
  if (dt > 0) {
    c.subVectors(a, b).divideScalar(dt);
    if (!(c.length() <= 160)) c.set(0, 0, 0); // moved there, not walked; or no size yet, so nowhere to measure from
    if (!Number.isFinite(o.v.x + o.v.y + o.v.z)) o.v.set(0, 0, 0);
    o.v.lerp(c, 1 - Math.exp(-dt * 22));
  }
  o.last.setFromMatrixPosition(world);
  o.speed = Math.hypot(o.v.x, o.v.y);
}

// one foot, or a hand that is walked on. home: where it belongs under the body now. free: nothing next to it is in the air. Returns where it is, in body space
function tread(o, l, home, span, free, dt) {
  if (!l.at || o.jump || !Number.isFinite(l.at.x + l.at.y + l.at.z)) l.at = home.clone().applyMatrix4(world);
  c.copy(l.at).applyMatrix4(inv);
  if (!Number.isFinite(c.x + c.y + c.z)) c.copy(home); // a body with no size yet has no floor under it: the foot is simply where it belongs
  const speed = o.speed;
  if (l.u < 1) {
    l.u = Math.min(1, l.u + dt / l.d);
    a.copy(home).addScaledVector(o.v, Math.min(l.d * 0.35 + 0.07, (span * 0.95) / Math.max(speed, 0.1)));
    b.copy(l.from).applyMatrix4(inv);
    c.lerpVectors(b, a, smooth(l.u));
    l.z = Math.sin(l.u * Math.PI) * l.h;
    l.at.copy(c).applyMatrix4(world);
  } else {
    const off = Math.hypot(c.x - home.x, c.y - home.y),
      past = speed < 1 || (c.x - home.x) * o.v.x + (c.y - home.y) * o.v.y < 0, // one just put down ahead stays there
      many = o.legs.length > 2, // several pairs: short quick steps, each a little after its neighbour, so no leg runs into the next
      far = span * (many ? 0.5 - 0.04 * l.i - ((l.i + (l.s > 0 ? 1 : 0)) % 2) * 0.15 : speed > 1 ? 0.8 : 0.4);
    if ((past && (off > far || (l.tight && off > span * 0.25)) && free) || off > span * 1.5) {
      l.u = 0;
      l.from.copy(l.at);
      l.d = clamp(0.32 - speed * 0.011, 0.11, 0.3) * (o.legs.length > 2 ? 0.6 : 1);
      l.h = span * (0.2 + 0.16 * Math.min(1, off / span));
    }
    l.z = 0;
  }
  // it can only be left so far behind
  const off = Math.hypot(c.x - home.x, c.y - home.y),
    lim = span * 1.7;
  if (off > lim) {
    c.x = home.x + ((c.x - home.x) * lim) / off;
    c.y = home.y + ((c.y - home.y) * lim) / off;
    l.at.copy(c).applyMatrix4(world);
  }
  c.z = home.z;
  return c;
}
const clear = (o, l) => {
  const max = o.speed > 16 ? 0.7 : 1;
  return [...o.legs, ...(o.paws || [])].every(
    (m) => m === l || m.u >= max || !((m.i === l.i && m.s !== l.s) || (m.s === l.s && Math.abs(m.i - l.i) === 1)),
  );
};

// Hands that are walked on (rig.paws): down like feet at ease and on the move, and free the moment they are wanted for something else
export function paws(o, arms, f, dt, rest) {
  o.paws ||= arms.map((A) => ({ s: A.side, i: -1, u: 1, d: 0.2, z: 0, h: 0, k: 1, at: null, from: new V3() }));
  const down = !f || ['idle', 'move'].includes(f.st);
  arms.forEach((A, n) => {
    const l = o.paws[n];
    l.k += ((down ? 1 : 0) - l.k) * (1 - Math.exp(-dt * (down ? 9 : 40)));
    // where the stance puts it: the shared walk lifts hands, and at ease they sway, and a hand that is walked on does neither
    d.fromArray(rest, A.side < 0 ? 4 : 7);
    if (!f || l.k < 0.5) {
      l.at = null;
      l.u = 1;
      A.H.lerp(d, l.k);
      return;
    }
    const span = (A.u + A.f) * 0.34,
      home = d.clone(),
      g = tread(o, l, home, span, clear(o, l), dt).clone();
    d.copy(home);
    A.H.x += (g.x - A.H.x) * l.k;
    A.H.y += (g.y - A.H.y) * l.k;
    A.H.z += (d.z + l.z - A.H.z) * l.k;
  });
}

// chest: moved already. rest: the chest's matrix when standing at ease. f: the fighter in the fight, if there is one. p: the pose
export function stand(o, { chest, rest, f, p, dt, ease, t, air }) {
  if (!o.rq) measure(o, rest);
  const st = f?.st,
    down = st === 'ko' || air;
  // ---- the hips hang from the waist and turn less than the chest does, so the trunk bends and twists in between
  const cq = chest.quaternion,
    lean = p[0];
  q.copy(o.rq).slerp(cq, st === 'ko' && o.over ? o.over : down ? 0.75 : 0.34); // over: laid out on its back, the legs go further over than the chest and end in the air
  const none = { u: 1, lx: 0, home: { x: 0 } },
    L = o.legs[1] || none,
    R = o.legs[0] || none;
  // the hip over the foot in the air drops, and the hips reach forward with the leg that steps
  const lift = (L.u < 1 ? Math.sin(L.u * Math.PI) : 0) - (R.u < 1 ? Math.sin(R.u * Math.PI) : 0),
    reach = L.at && R.at ? clamp((L.lx - R.lx - (L.home.x - R.home.x)) / o.span, -1.2, 1.2) : 0,
    g = 1 - Math.exp(-dt * 14);
  if (!Number.isFinite(o.twist + o.gait + o.bob + (o.tilt || 0))) o.twist = o.gait = o.bob = o.tilt = 0;
  o.tilt = (o.tilt || 0) + (lift * 0.1 + Math.sin(t * 1.25) * 0.05 * ease - (o.tilt || 0)) * g;
  o.twist += (reach * -0.16 - o.twist) * g;
  o.gait += (reach - o.gait) * g;
  // up over the standing leg, down as the other lands
  o.bob += (Math.max(Math.sin(L.u * Math.PI), Math.sin(R.u * Math.PI)) * 0.2 - Math.abs(reach) * 0.12 - o.bob) * g;
  q.premultiply(new Q4().setFromEuler(new THREE.Euler(-o.tilt, 0, o.twist)));
  o.belly.quaternion.copy(cq).slerp(q, 0.5);
  o.belly.position.copy(o.B).applyMatrix4(chest.matrix);
  const br = 1 + Math.sin(t * 2.6 - 0.5) * 0.014;
  o.belly.scale.set(br, br, 1);
  if (!Number.isFinite(q.x + q.y + q.z + q.w)) q.copy(o.rq);
  o.hips.quaternion.copy(q);
  o.hips.position.copy(o.H).sub(o.B).applyQuaternion(o.belly.quaternion).add(o.belly.position);
  m.compose(o.hips.position, q, ONE);
  const hipM = o.hm || (o.hm = new M4());
  // measured from the middle of the chest, like every place in a rig, and not from the hips themselves
  hipM.copy(m).multiply(m.makeTranslation(-o.H.x, -o.H.y, -o.H.z));
  // ---- the feet
  const hold = f && !down; // on show, or off the ground, the feet simply go with the body
  const many = o.legs.length > 2,
    push = clamp(p[2], -2.4, 3),
    wide = clamp(-lean * 0.2 + (st === 'guard' || st === 'blocked' ? 0.25 : 0), 0, 0.4);
  for (const l of o.legs) {
    const other = o.legs.find((m) => m.i === l.i && m.s !== l.s),
      front = l.s > 0 === l.home.x >= other.home.x || l.s > 0;
    // where this foot belongs under the body as it is now: a lunge puts the front foot out, a recoil the back one
    d.copy(l.home);
    d.x += many
      ? push * 0.3
      : front
        ? Math.max(0, push) * 0.62 + Math.min(0, push) * 0.2
        : Math.max(0, push) * 0.06 + Math.min(0, push) * 0.62;
    d.y += l.s * wide;
    const home = d.clone();
    if (!l.at || o.jump) l.at = home.clone().applyMatrix4(world);
    if (!hold) {
      // drift back under the body
      c.copy(l.at).applyMatrix4(inv);
      if (!f || !Number.isFinite(c.x + c.y + c.z)) c.copy(home);
      else {
        a.copy(home);
        if (down) {
          // legs trail behind a body in the air or on its back
          a.applyMatrix4(m.copy(rest).invert()).applyMatrix4(hipM);
          a.z = Math.max(a.z, l.home.z);
          if (st === 'ko' && o.tuck) a.lerp(b.copy(l.p.hip).applyMatrix4(hipM), o.tuck); // curled up: the foot drawn in toward its own hip, so the knee folds
        }
        c.lerp(a, 1 - Math.exp(-dt * 13));
      }
      l.at.copy(c).applyMatrix4(world);
      l.u = 1;
      l.z = 0;
    } else tread(o, l, home, l.span, clear(o, l), dt);
    if (!Number.isFinite(c.x + c.y + c.z)) c.copy(home); // a body with no size yet: see tread()
    if (!Number.isFinite(l.at.x + l.at.y + l.at.z)) l.at.copy(c).applyMatrix4(world);
    l.lx = c.x;
    l.now = (l.now || new V3()).copy(c);
    l.goal = home;
  }
  // a planted foot further off than the leg is long, even up on its toes: the hips come down to it, and it is the next to step
  let sink = 0;
  for (const l of o.legs) {
    l.tight = false;
    if (!hold || l.u < 1) continue;
    const mx = (l.lt + l.ls) * 0.985;
    a.copy(l.p.hip).applyMatrix4(hipM);
    b.copy(l.up)
      .applyAxisAngle(y.set(0, 1, 0), l.heel ? 1 : 0)
      .add(l.now);
    const flat = Math.hypot(a.x - b.x, a.y - b.y),
      need = a.z - b.z - Math.sqrt(Math.max(0, mx * mx - flat * flat));
    l.tight = need > -0.12;
    sink = Math.max(sink, need);
  }
  o.sink = Math.min(1.1, Math.max(sink, (o.sink || 0) * Math.exp(-dt * 7)));
  o.hips.position.z -= o.sink;
  o.belly.position.z -= o.sink * 0.5;
  hipM.elements[14] -= o.sink;
  for (const l of o.legs) {
    const home = l.goal;
    c.copy(l.now);
    // ---- hip to ankle, with the knee between
    const hip = a.copy(l.p.hip).applyMatrix4(hipM).clone(),
      ball = c.clone();
    ball.z += l.z;
    // the heel comes up as the foot is left behind and as it swings, the toe as it lands
    const back = clamp((home.x - c.x) / l.span, 0, 1.2),
      roll =
        l.heel *
        (l.u < 1
          ? l.u < 0.55
            ? 0.75 * Math.sin((l.u / 0.55) * Math.PI)
            : -0.28 * Math.sin(((l.u - 0.55) / 0.45) * Math.PI)
          : back * 0.45),
      mx = (l.lt + l.ls) * 0.992;
    l.roll = (l.roll || 0) + (roll - (l.roll || 0)) * (1 - Math.exp(-dt * 26));
    let pitch = l.roll;
    const ank = b
      .copy(l.up)
      .applyAxisAngle(y.set(0, 1, 0), pitch)
      .add(ball)
      .clone();
    // too far to reach: up on the toes first, then off the floor
    for (let i = 0; i < 6 && l.heel && ank.distanceTo(hip) > mx && pitch < 1; i++) {
      pitch = Math.min(1, pitch + 0.2);
      ank
        .copy(l.up)
        .applyAxisAngle(y.set(0, 1, 0), pitch)
        .add(ball);
    }
    const D = ank.clone().sub(hip);
    let n = D.length();
    if (n > mx) {
      ank.copy(hip).addScaledVector(D, mx / n);
      ball.copy(ank).sub(b.copy(l.up).applyAxisAngle(y.set(0, 1, 0), pitch));
      n = mx;
    }
    n = Math.max(n, Math.abs(l.lt - l.ls) * 1.02 + 0.05);
    D.normalize();
    const cos = clamp((l.lt * l.lt + n * n - l.ls * l.ls) / (2 * l.lt * n), -1, 1),
      pole = l.pole.clone().applyQuaternion(q.copy(o.hips.quaternion).multiply(d4.copy(o.rq).invert()));
    pole.addScaledVector(D, -pole.dot(D)).normalize();
    const knee = hip
      .clone()
      .addScaledVector(D, l.lt * cos)
      .addScaledVector(pole, l.lt * Math.sqrt(Math.max(0, 1 - cos * cos)));
    // each piece turns by as much as it has turned since rest; rest itself stands in the chest's own frame, so undo that lean first
    l.th.position.copy(hip);
    frame(a.subVectors(knee, hip), pole, l.th.quaternion).multiply(l.thq).multiply(o.rq);
    l.sh.position.copy(knee);
    frame(a.subVectors(ank, knee), pole, l.sh.quaternion).multiply(l.shq).multiply(o.rq);
    l.ft.position.copy(ank);
    l.pitch = pitch;
    l.ft.quaternion.setFromAxisAngle(y.set(0, 1, 0), pitch).multiply(o.rq);
    l.toe.position.copy(ball);
    l.toe.quaternion.setFromAxisAngle(y.set(0, 1, 0), l.u < 1 ? pitch * 0.55 : Math.min(0, pitch)).multiply(o.rq);
  }
}
