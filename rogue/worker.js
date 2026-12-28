// Works out a whole stretch of the battle in one go, from a launch or a clash to the next clash or the end, while the loading screen is up. Playing it back
// then costs no physics at all. An ability fired during playback rewinds to that moment and works out the rest of the stretch again.
import { RogueBaker } from './bake.js';
import { save, load } from './rewind.js';
// Live: the fighters stand on the tops, so the stretch ahead is kept to a sliver, and a blow that lands goes back to the moment it hit.
const AHEAD = .075; let live = false, now = 0;
let b = null, id = 0, back = [], queued = false, skip = 0; const ch = new MessageChannel(), more = () => { if (!queued) { queued = true; ch.port2.postMessage(0); } };
const trip = x => { b = null; postMessage({ id, err: String(x && x.stack || x) }); };
ch.port1.onmessage = () => {
  queued = false; if (!b || b.done || b.hold || (live && !b.sim.over && b.sim.t > now + AHEAD)) return;
  try { if (live) { while (back.length > 1 && back[1][0] < now - .05) back.shift(); back.push([b.sim.t, save(b)]); } else if (back.length < 100 || ++skip % 4 === 0) back.push([b.sim.t, save(b)]); const c = b.chunk(live ? .015 : .1); postMessage({ id, chunk: c }, [c.F.buffer, c.S.buffer, ...c.A.filter(Boolean).map(a => a.buffer)]); if (!c.done && !b.hold) more(); } catch (x) { trip(x); }
};
// t: where the picture is. lead: how much later the ability may land, which is the head start the new version gets.
function use(m) {
  const cur = [b.sim.t, save(b)], going = !b.done && !b.hold; let k = back.findIndex(q => q[0] >= m.t + m.lead); if (k < 0 && !going) k = back.findLastIndex(q => q[0] > m.t + 0.02);
  if (k < 0 && !going) return postMessage({ id, used: m.ab, ok: false });
  if (k >= 0) load(back[k][1]); const at = b.sim.t, ok = b.hook.use(0, m.ab); if (!ok) load(cur[1]); else if (k >= 0) back.length = k;
  postMessage({ id, used: m.ab, ok, cut: ok ? at : null }); if (ok) more();
}
function shove(m) {
  const drive = b.hook.drive; let k = back.findIndex(q => q[0] >= m.t + .006); if (k >= 0) { load(back[k][1]); back.length = k; } const at = b.sim.t; b.hook.drive = drive; for (const q of m.list) b.hook.shove(q); postMessage({ id, cut: at }); more();
}
onmessage = e => {
  const m = e.data; try {
    if (m.fn === 'bake') { id = m.id; back = []; b = null; live = !!m.cfg.live; now = 0; b = new RogueBaker(m.cfg); more(); } else if (!b || m.id !== id) return;
    else if (m.fn === 'resolve') { back = []; postMessage({ id, resolved: b.resolve(m.r) }); more(); } else if (m.fn === 'use') use(m); else if (m.fn === 'drive') { now = m.t; b.hook.drive = m.d; if (b.sim.t <= now + AHEAD) more(); } else if (m.fn === 'shove') { now = m.t; shove(m); } else if (m.fn === 'stop') { b = null; back = []; }
  } catch (x) { trip(x); }
};
