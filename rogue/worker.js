import { RogueBaker } from './bake.js';
let cur = 0, b = null, id = 0; const ch = new MessageChannel(); let next = null; ch.port1.onmessage = () => next && next();
const go = () => { const me = cur; next = () => { if (me !== cur || !b) return; const c = b.chunk(0.1); postMessage({ id, chunk: c }, [c.F.buffer, c.S.buffer, ...c.A.filter(Boolean).map(a => a.buffer)]); if (!c.done && !b.hold) ch.port2.postMessage(0); }; next(); };
onmessage = e => { const m = e.data; try { if (m.fn === 'bake') { cur++; id = m.id; b = new RogueBaker(m.cfg); go(); } else if (m.fn === 'resolve' && b && m.id === id) { const d = b.resolve(m.r); postMessage({ id, resolved: d }); go(); } else if (m.fn === 'stop') { cur++; b = null; } } catch (x) { postMessage({ id, err: String(x && x.stack || x) }); } };
