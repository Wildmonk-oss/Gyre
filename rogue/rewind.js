// Saves the whole state of a running simulation, and puts it back in place: the same objects, so everything that points at them still does.
// Functions, the arena, the settings and the material tables never change during a battle and are left out.
const FIXED = new Set(['ar', 'arena', 'cfg', 'spec', 'met', 'mat']);
// the shapes the tops were built to: long tables that are read and never written (a body carries its own copy of what can be dented)
const STILL = new WeakMap(),
  still = (root) => {
    let S = STILL.get(root);
    if (S) return S;
    S = new Set();
    const seen = new Set(),
      walk = (o) => {
        if (!o || typeof o !== 'object' || seen.has(o)) return;
        seen.add(o);
        if (ArrayBuffer.isView(o)) {
          if (o.length > 100) S.add(o);
          return;
        }
        for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v);
      };
    walk(root.defs);
    STILL.set(root, S);
    return S;
  };
export function save(root) {
  const seen = new Set(root.defs ? still(root) : null),
    Q = [root],
    L = [];
  seen.add(root);
  const add = (v) => {
    if (v && typeof v === 'object' && !seen.has(v)) {
      seen.add(v);
      Q.push(v);
    }
  };
  while (Q.length) {
    const o = Q.pop();
    if (ArrayBuffer.isView(o)) L.push([0, o, o.slice()]);
    else if (Array.isArray(o)) {
      L.push([1, o, o.slice()]);
      if (typeof o[0] !== 'number') for (const v of o) add(v);
    } else if (o instanceof Map) {
      L.push([2, o, new Map(o)]);
      for (const v of o.values()) add(v);
    } else if (o instanceof Set) L.push([3, o, new Set(o)]);
    else {
      const c = {};
      for (const k of Object.keys(o)) {
        const v = (c[k] = o[k]);
        if (!FIXED.has(k)) add(v);
      }
      L.push([4, o, c]);
    }
  }
  return L;
}
export function load(L) {
  for (const [k, o, c] of L) {
    if (k === 0) o.set(c);
    else if (k === 1) {
      o.length = c.length;
      for (let i = 0; i < c.length; i++) o[i] = c[i];
    } else if (k === 2) {
      o.clear();
      for (const [a, v] of c) o.set(a, v);
    } else if (k === 3) {
      o.clear();
      for (const v of c) o.add(v);
    } else {
      for (const a of Object.keys(o)) if (!(a in c)) delete o[a];
      Object.assign(o, c);
    }
  }
}
