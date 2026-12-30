// Two players, two screens. Finds a friend by a short code, keeps the line between the two browsers open, and turns everything that crosses it round,
// so that each of you is always number 0, on the left.
//
// How a match is shared: one browser (the host) runs the fight exactly as it runs two players on one screen. The other sends what is being pressed, and gets back
// the recorded physics, the state of the fight and everything that happened in it. Nothing is worked out twice, so the two can never disagree.
//
// The introduction goes through PeerJS's free public server (peerjs.com), which only ever sees the two codes. After that the browsers talk to each other directly.
import { HD, BF, SF } from '../baker.js';
export const NETV = 3; // both sides must have the same number here. Raise it whenever what is sent changes
// ---- friend codes: eight letters and numbers, none that can be mistaken for another ----
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ',
  ID = (c) => 'gyromancer-' + c;
export const newCode = () => Array.from(crypto.getRandomValues(new Uint32Array(8)), (v) => ABC[v % ABC.length]).join('');
export const readCode = (s) =>
    String(s)
      .toUpperCase()
      .replace(/[^0-9A-Z]/g, '')
      .replace(/[IL]/g, '1')
      .replace(/O/g, '0')
      .slice(0, 8),
  goodCode = (c) => c.length === 8 && [...c].every((k) => ABC.includes(k)),
  showCode = (c) => (c.length > 4 ? c.slice(0, 4) + '-' + c.slice(4) : c);
// a name is shown on somebody else's screen, so only plain letters, numbers and a few marks get through
export const cleanName = (s) =>
  String(s ?? '')
    .replace(/[^\p{L}\p{N} _.-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);

// ---- messages: small ones are JSON; ones with arrays of numbers are a JSON head with the arrays behind it ----
const KIND = { Float32Array, Int16Array, Int8Array, Float64Array, Uint8Array },
  pad4 = (n) => (n + 3) & ~3;
export function pack(o) {
  const L = [],
    head = new TextEncoder().encode(
      JSON.stringify(o, (k, v) => (ArrayBuffer.isView(v) ? (L.push(v), { $: L.length - 1, T: v.constructor.name, n: v.length }) : v)),
    ),
    out = new Uint8Array(4 + pad4(head.length) + L.reduce((a, v) => a + pad4(v.byteLength), 0));
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 4);
  let at = 4 + pad4(head.length);
  for (const v of L) {
    out.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), at);
    at += pad4(v.byteLength);
  }
  return out.buffer;
}
export function unpack(b) {
  const n = new DataView(b).getUint32(0, true);
  let at = 4 + pad4(n);
  const L = [],
    o = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)), (k, v) => {
      if (v && typeof v === 'object' && '$' in v && KIND[v.T]) {
        const h = { v };
        L[v.$] = h;
        return h;
      }
      return v;
    });
  for (const h of L) {
    const C = KIND[h.v.T];
    h.a = new C(b, at, h.v.n);
    at += pad4(h.a.byteLength);
  }
  const fill = (x) => {
    if (x && typeof x === 'object' && !ArrayBuffer.isView(x))
      for (const k of Object.keys(x))
        if (x[k]?.a && x[k].v?.T) x[k] = x[k].a;
        else fill(x[k]);
    return x;
  };
  return fill(o);
}

// ---- turning things round ----
export const other = (i) => (i === 0 ? 1 : i === 1 ? 0 : i),
  turned = (L) => L && [L[1], L[0]];
const CHAN = [1, 0, 2, 3, 5, 4, 7, 6],
  FINE = 0.0055; // sound: each top, the wall, the floor, each core, each blade. FINE: how close together two frames of the recording have to be, in seconds
export const turnEvent = (e) => {
  const o = { ...e };
  if ('a' in o) o.a = other(o.a);
  if ('b' in o) o.b = other(o.b);
  delete o.wave;
  return o;
};
const LINE = ['x', 'tx', 'x0', 'dir', 'v', 'mv', 'dd']; // measured along the line from fighter 0 to fighter 1, so they change sign
export const turnSay = (e) => {
  const o = { ...e };
  if ('i' in o) o.i = other(o.i);
  for (const k of ['x', 'dir']) if (typeof o[k] === 'number') o[k] = -o[k];
  return o;
};
// A stretch of recorded physics, turned round and made about a sixth of the size: frames closer together than the eye needs are left out, and the sound goes at half the rate in half the bits
export function slim(c, loud = true) {
  const st = HD + c.nb * BF,
    keep = [];
  let last = -9;
  for (let i = 0; i < c.n; i++)
    if (!i || i === c.n - 1 || c.F[i * st] - last >= FINE) {
      keep.push(i);
      last = c.F[i * st];
    }
  const F = new Float32Array(keep.length * st),
    two = c.nb > 1;
  keep.forEach((i, n) => {
    const a = i * st,
      o = n * st;
    F.set(c.F.subarray(a, a + st), o);
    if (two) {
      F.set(c.F.subarray(a + HD + BF, a + HD + 2 * BF), o + HD);
      F.set(c.F.subarray(a + HD, a + HD + BF), o + HD + BF);
    }
  });
  const S = new Float32Array(c.S.length);
  for (let i = 0; i + 2 * SF <= S.length; i += 2 * SF) {
    S.set(c.S.subarray(i + SF, i + 2 * SF), i);
    S.set(c.S.subarray(i, i + SF), i + SF);
  }
  const A = loud
    ? CHAN.map((q) => {
        const a = c.A[q];
        if (!a) return null;
        const o = new Int8Array(a.length >> 1);
        for (let i = 0; i < o.length; i++) o[i] = Math.max(-127, Math.min(127, Math.round((a[2 * i] + a[2 * i + 1]) / 516)));
        return o;
      })
    : CHAN.map(() => null);
  const meta = c.meta.map((m) => ({ ...m, owner: other(m.owner) }));
  if (two) [meta[0], meta[1]] = [meta[1], meta[0]];
  return {
    t0: c.t0,
    t1: c.t1,
    nb: c.nb,
    n: keep.length,
    F,
    S,
    A,
    na: c.na,
    ev: c.ev.map(turnEvent),
    done: c.done,
    end: c.end,
    over: c.over ? { ...c.over, winner: other(c.over.winner) } : null,
    hold: null,
    meta,
    ...(c.W ? { W: c.W.map((w) => ({ ...w, i: other(w.i) })) } : null),
  };
}
export function fat(c) {
  c.A = c.A.map((a) => {
    if (!a) return null;
    const n = a.length,
      o = new Int16Array(c.na);
    for (let i = 0; i < o.length; i++) {
      const j = Math.min(n - 1, i >> 1),
        v = a[j] * 258;
      o[i] = i & 1 ? (v + a[Math.min(n - 1, j + 1)] * 258) / 2 : v;
    }
    return o;
  });
  return c;
}

// ---- the state of the fight: only what changed since last time ----
const SKIP = new Set([
    'o',
    'M',
    'T',
    'C',
    'G',
    'i',
    'rules',
    'sp',
    'buf',
    'bufT',
    'denied',
    'deniedT',
    'bufMv',
    'parry',
    'echo',
    'vel',
    'dv',
    'to',
    'was',
    'sprung',
    'aim',
  ]),
  PAIR = ['spin', 'pins', 'slip', 'force', 'wait', 'free', 'rail', 'rip', 'last', 'lost', 'blows', 'from'],
  cut3 = (v) => Math.round(v * 1e3) / 1e3;
export class Mirror {
  constructor() {
    this.fresh();
  }
  fresh() {
    this.p = [{}, {}];
    this.w = {};
    this.sh = 0;
    this.whole = true;
  }
  // the host's side: what the other one has to be told
  take(f, w) {
    const o = { p: [{}, {}] };
    f.p.forEach((q, i) => {
      const was = this.p[i],
        out = o.p[other(i)];
      for (const k in q) {
        if (SKIP.has(k)) continue;
        let v = q[k];
        if (v == null) v = null;
        else if (typeof v === 'number') v = isFinite(v) ? cut3(LINE.includes(k) ? -v : v) : null;
        else if (k === 'fling') v = 1;
        else if (typeof v === 'object') continue;
        if (was[k] !== v) out[k] = was[k] = v;
      }
    });
    for (const k of PAIR) {
      const v = w[k];
      if (!v) continue;
      const s = JSON.stringify([v[1], v[0]], (_, x) => (typeof x === 'number' ? cut3(x) : x));
      if (this.w[k] !== s) {
        this.w[k] = s;
        (o.w ||= {})[k] = JSON.parse(s);
      }
    }
    if (f.P) o.P = [f.P[1], f.P[0]].map((p) => p.map(cut3));
    if (f.stop > 0) o.stop = f.stop;
    const L = f.shells || [];
    if (L.length || this.sh) o.sh = L.map((s) => [other(s.i), cut3(s.p[0]), cut3(s.p[1]), s.kind, s.r, s.life, s.t]);
    this.sh = L.length;
    if (f.q) o.q = { ...f.q, i: other(f.q.i), n_: (f.q.n_ ||= ++Mirror.n) };
    if (this.whole) {
      o.whole = 1;
      this.whole = false;
    }
    return o;
  }
  // the guest's side: put it where the drawing looks for it
  static give(f, w, o) {
    o.p.forEach((d, i) => {
      for (const k in d) if (!SKIP.has(k)) f.p[i][k] = d[k];
    });
    for (const k in o.w || {}) if (PAIR.includes(k)) w[k] = o.w[k];
    if (o.P) f.P = o.P;
    f.stop = o.stop || 0;
    if (o.sh) f.shells = o.sh.map(([i, x, y, kind, r, life, t]) => ({ i, p: [x, y], kind, r, life, t }));
    if (!o.q) f.q = null;
    else if (f.q?.n_ === o.q.n_) Object.assign(f.q, o.q);
    else f.q = o.q;
    f.flip = false;
  }
}
Mirror.n = 0;

// ---- the line itself ----
let lib = null;
const fetchLib = () =>
  (lib ||= new Promise((ok, no) => {
    if (self.Peer) return ok(self.Peer);
    const s = document.createElement('script');
    s.src = new URL('./vendor/peerjs.min.js', import.meta.url).href;
    s.onload = () => (self.Peer ? ok(self.Peer) : no(new Error('peerjs')));
    s.onerror = () => {
      lib = null;
      s.remove();
      no(new Error('peerjs'));
    };
    document.head.append(s);
  }));
const WAIT = 20000,
  QUIET = 12000; // how long to wait for an answer, and how long a line may be silent before it counts as lost
// on: { ready(), ring(them), open(them, host), data(message), gone(why), fail(why) }
export class Link {
  constructor(me, on, broker = null) {
    this.me = me;
    this.on = on;
    this.broker = broker;
    this.peer = null;
    this.conn = null;
    this.them = null;
    this.rtt = 60;
    this.up = false;
    this.tries = 0;
  }
  hello(k) {
    return { k, v: NETV, ...this.me };
  }
  async open() {
    let Peer;
    this.shut = false;
    try {
      Peer = await fetchLib();
    } catch {
      return this.on.fail('lib');
    }
    if (this.shut || this.peer) return;
    if (!self.RTCPeerConnection) return this.on.fail('browser');
    // A fresh pass every time: the server then says at once if the code is still held, by another tab or by the line you just closed, and a moment later it is free
    const token = Math.random().toString(36).slice(2);
    const p = (this.peer = new Peer(ID(this.me.code), { debug: 0, token, ...this.broker }));
    clearTimeout(this.slow);
    this.slow = setTimeout(() => {
      if (!p.open && this.peer === p) this.on.fail('server');
    }, WAIT);
    p.on('open', () => {
      if (this.peer !== p) return;
      clearTimeout(this.slow);
      this.tries = 0;
      this.up = true;
      this.on.ready();
    });
    p.on('connection', (c) => this.take(c, false));
    p.on('disconnected', () => {
      if (this.shut || this.peer !== p) return;
      this.up = false;
      if (this.them) return;
      setTimeout(() => {
        if (!this.shut && this.peer === p && !p.destroyed && p.disconnected)
          try {
            p.reconnect();
          } catch {
            /* the next try is in the error handler */
          }
      }, 1500);
    });
    p.on('error', (e) => {
      if (this.peer !== p) return;
      const t = e?.type;
      if (this.them) return;
      if (t === 'peer-unavailable') {
        if (!this.conn || !String(e.message).includes(ID(this.to))) return;
        this.drop();
        return this.on.fail('nobody');
      } // these come late, and may be about a call that is long over
      if (t === 'unavailable-id') {
        this.kill();
        if (this.tries++ < 5) {
          setTimeout(() => {
            if (!this.shut) this.open();
          }, 1400);
          return;
        }
        return this.on.fail('twice');
      }
      if (t === 'browser-incompatible') return this.on.fail('browser');
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(t)) {
        this.kill();
        return this.on.fail('server');
      }
      if (t === 'webrtc') {
        this.drop();
        this.on.fail('blocked');
      }
    });
  }
  call(code) {
    if (!this.up || this.conn) return;
    this.to = code;
    this.take(this.peer.connect(ID(code), { serialization: 'raw', reliable: true }), true);
    clearTimeout(this.late);
    this.late = setTimeout(() => {
      if (!this.them) {
        const met = this.met;
        this.drop();
        this.on.fail(met ? 'noanswer' : 'blocked');
      }
    }, WAIT);
  }
  take(c, mine) {
    c.on('data', (d) => {
      if (typeof d === 'string' ? d.length > 2e5 : !(d instanceof ArrayBuffer) || d.byteLength > 2e6) return;
      let m;
      try {
        m = typeof d === 'string' ? JSON.parse(d) : unpack(d);
      } catch {
        return;
      }
      if (m && typeof m === 'object') this.heard(c, m, mine);
    });
    c.on('close', () => {
      if (c === this.conn) this.lost('left');
    });
    c.on('error', () => {
      if (c === this.conn && this.them) this.lost('lost');
    });
    if (mine) {
      this.conn = c;
      c.on('open', () => {
        if (c !== this.conn) return;
        this.met = true;
        this.put(c, this.hello('hi'));
        clearTimeout(this.late);
        this.late = setTimeout(() => {
          if (!this.them) {
            this.drop();
            this.on.fail('noanswer');
          }
        }, 45000);
      });
    }
  }
  put(c, o) {
    try {
      const dc = c.dataChannel;
      if (dc?.readyState === 'open') dc.send(typeof o === 'string' || o instanceof ArrayBuffer ? o : JSON.stringify(o));
    } catch {
      /* the line is going down; the close event says so */
    }
  }
  heard(c, m, mine) {
    this.at = performance.now();
    const who = () => {
      const code = readCode(m.code);
      return {
        name: cleanName(m.name) || 'Friend',
        code: goodCode(code) ? code : '',
        touch: !!m.touch,
        cores: Math.min(64, +m.cores || 2),
      };
    };
    if (!this.them || c !== this.conn) {
      if (m.k === 'hi' && !mine) {
        if (m.v !== NETV) {
          this.put(c, { k: 'old', v: NETV });
          if (m.v > NETV) this.on.stale?.(readCode(m.code));
          return;
        }
        if (this.them || this.asked || this.shut) return this.put(c, { k: 'busy' });
        const w = who();
        if (!w.code) return;
        if (this.conn) {
          if (this.to !== w.code) return this.put(c, { k: 'busy' });
          if (this.me.code < w.code) return;
          const old = this.conn;
          this.conn = null;
          old.close();
          this.conn = c;
          return this.yes(w);
        } // you are calling each other: one of the two calls wins, and nobody has to say yes
        this.asked = { c, w };
        this.on.ring(w);
        return;
      }
      if (c === this.conn && mine) {
        if (m.k === 'ok') return this.join(who());
        if (['no', 'busy', 'old'].includes(m.k)) {
          this.drop();
          this.on.fail(m.k, m.v);
        }
      }
      if (m.k === 'bye' && this.asked?.c === c) {
        this.asked = null;
        this.on.fail('left');
      }
      return;
    }
    if (m.k === 'p') return this.put(c, { k: 'q', t: m.t });
    if (m.k === 'q') {
      const r = this.at - m.t;
      if (r >= 0 && r < 5000) this.rtt += (r - this.rtt) * 0.3;
      return;
    }
    if (m.k === 'bye') return this.lost('left');
    this.on.data(m);
  }
  answer(ok) {
    const a = this.asked;
    this.asked = null;
    if (!a) return;
    if (!ok) {
      this.put(a.c, { k: 'no' });
      setTimeout(() => a.c.close(), 400);
      return;
    }
    this.conn = a.c;
    this.yes(a.w);
  }
  yes(w) {
    this.put(this.conn, this.hello('ok'));
    this.join(w);
  }
  // whoever has the stronger machine runs the fight: a computer before a phone, then the one with more cores
  join(w) {
    clearTimeout(this.late);
    this.them = w;
    const a = this.me,
      rank = (q) => (q.touch ? 0 : 100) + q.cores;
    this.host = rank(a) !== rank(w) ? rank(a) > rank(w) : a.code < w.code;
    this.at = performance.now();
    clearInterval(this.beat);
    this.beat = setInterval(() => {
      if (!this.them) return;
      this.put(this.conn, { k: 'p', t: performance.now() });
      if (performance.now() - this.at > QUIET) this.lost('lost');
    }, 1000);
    this.put(this.conn, { k: 'p', t: performance.now() });
    this.on.open(w, this.host);
  }
  send(o) {
    if (this.them) this.put(this.conn, o);
  }
  sendBig(o) {
    if (this.them) this.put(this.conn, pack(o));
  }
  get full() {
    return this.conn?.dataChannel?.bufferedAmount || 0;
  }
  lost(why) {
    const w = this.them;
    this.drop();
    if (w) this.on.gone(why, w);
    else this.on.fail(why);
  }
  drop() {
    clearInterval(this.beat);
    clearTimeout(this.late);
    const c = this.conn;
    this.conn = this.them = this.asked = null;
    this.met = false;
    if (c)
      try {
        c.close();
      } catch {
        /* already gone */
      }
  }
  kill() {
    const p = this.peer;
    this.peer = null;
    this.up = false;
    clearTimeout(this.slow);
    if (p)
      try {
        p.destroy();
      } catch {
        /* already gone */
      }
  }
  close() {
    this.shut = true;
    if (this.conn) this.put(this.conn, { k: 'bye' });
    if (this.asked) this.put(this.asked.c, { k: 'no' });
    const c = this.conn;
    clearInterval(this.beat);
    clearTimeout(this.late);
    this.conn = this.them = this.asked = null;
    setTimeout(() => {
      try {
        c?.close();
      } catch {
        /* already gone */
      }
      this.kill();
    }, 150);
  }
}
