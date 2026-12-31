// How far does every blow really get? Draws each fighter throwing it and measures the furthest any part of them reaches while it can hit.
//   node tools/reach.mjs > rogue/reach.js        after changing a fighter's model, size or moves
import { browser, draw, models, open, serve } from '../tests/lib.mjs';

const site = await serve();
const b = await browser();
const page = await open(b, site.url);
await draw(page, false);
await models(page);
const table = await page.evaluate(async () => {
  const { Avatar, SCULPT } = await import('./rogue/avatar.js');
  const { AVATARS, STARTERS } = await import('./rogue/data.js');
  const { Run, fighter } = await import('./rogue/run.js');
  const { Fight, NONE } = await import('./rogue/fight.js');
  const THREE = await import('three');
  const eye = new THREE.Vector3(0, -40, 8);
  const v = new THREE.Vector3();
  const out = {};
  for (const id in AVATARS) {
    const A = AVATARS[id];
    if (!SCULPT[A.look]) throw new Error('no model for ' + id);
    const run = Run.start(STARTERS[0].id, 4);
    const F = { ...fighter({ ...run.d.build, avatar: id }, run.spec), avatar: id };
    out[id] = {};
    for (const st of ['l1', 'l2', 'l3', 'h']) {
      const f = new Fight(F, structuredClone(F), { live: 1, rnd: () => 0.3 });
      const q = f.p[0];
      // an ordinary blow of that shape: what is drawn goes by the pose
      const M = (q.M[st] = { s: st === 'h' ? 15 : 7, a: 4, r: st === 'h' ? 22 : 13, reach: 0, dmg: 0, pose: st });
      const a = new Avatar(A.look, ['#888', '#444', '#fff'], '#ccc', A.size);
      f.P = [
        [0, 0],
        [60, 0],
      ];
      for (let i = 0; i < 30; i++) a.update(1 / 60, { ...q, D: 60 }, eye);
      const far = [];
      f.go(q, st);
      while (q.st === st && q.f <= M.s + M.a) {
        f.roam({ ...NONE }, { ...NONE });
        a.update(1 / 60, { ...q, D: 60 }, eye);
        if (q.f <= M.s) continue;
        a.root.updateMatrixWorld(true);
        let x = 0;
        a.root.traverse((o) => {
          if (!o.isSkinnedMesh || !o.visible || o.material === a.k.ink || o.material === a.k.line) return;
          const n = o.geometry.attributes.position.count;
          for (let k = 0; k < n; k += Math.max(1, Math.floor(n / 3000))) {
            o.getVertexPosition(k, v).applyMatrix4(o.matrixWorld);
            if (Math.abs(v.y) < 5) x = Math.max(x, v.x);
          }
        });
        far.push(x);
      }
      out[id][st] = +Math.max(...far).toFixed(1);
    }
  }
  return out;
});
await b.close();
site.close();
console.log(`// Made by tools/reach.mjs: how far each blow gets, from the middle of whoever throws it to the end of the fist, in the fight's units.\nexport const FIST = ${JSON.stringify(table, null, 1)};`);
process.exit();
