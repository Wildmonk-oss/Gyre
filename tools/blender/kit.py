"""Sculpting kit for the fighters, run inside Blender (see build.py).

A fighter is modelled standing at rest in one space: x forward, y to its left, z up, the chest's own origin at 0. Soft parts are drawn as overlapping
masses and then fused by Blender's voxel remesher into ONE skin, so a limb grows out of the body instead of being stuck to it. Hard parts (horn, plate,
feather, claw) are laid over it as clean separate surfaces. Everything is bound to the joints rogue/avatar.js drives and written as one mesh, `skin`.

The model has no colours of its own, only which of the fighter's five goes where, so it follows the paint of the top it stands on:
  COLOR_0 = main, acc, steel, glow (what is left is dark)     _DET = open to the light, how far along a horn, how sharp the edge (on hair: how far round the lock), 1 for a smooth claw
"""
import gzip, contextlib, json, math, struct
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

PARTS = ['body', 'head', 'shoulders', 'arms', 'legs', 'bare:head', 'bare:shoulders', 'bare:arms', 'bare:legs']      # the order they are written in
COL = ['main', 'dark', 'acc', 'steel', 'glow']
# What a surface is made of, so that hair is drawn as hair and iron as iron (rogue/avatar.js gives each its own texture and its own way of taking light).
# Set F.kind before adding pieces: one name for everything that follows, or one per colour, F.kind = dict(main='hair', dark='skin'); a piece's own g.mat goes first.
KIND = dict(none=0, skin=1, hair=2, fur=2, metal=3, bone=4, horn=4, tusk=4, tooth=4, claw=4, cloth=5, leather=6, scale=7, shell=8, feather=9, wood=10, rope=11, gem=12, wet=13, stone=14, flesh=15)
A = lambda *p: np.array(p, float)
unit = lambda v: np.asarray(v, float) / max(1e-9, np.linalg.norm(v))
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rot(x=0, y=0, z=0):
    """Rotation matrix from degrees about x, then y, then z."""
    a, b, c = map(math.radians, (x, y, z)); X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]]); return Z @ Y @ X
def spline(P, n):
    """n points on a smooth curve through the rows of P (any width), evenly spaced in parameter."""
    P = np.asarray(P, float); P = P[:, None] if P.ndim == 1 else P; k = len(P) - 1; o = []
    for s in np.linspace(0, k, n):
        i = min(int(s), k - 1); t = s - i; g = lambda j: P[j] if 0 <= j <= k else (2 * P[0] - P[1] if j < 0 else 2 * P[k] - P[k - 1]); a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)

class Geo:
    """A piece: points, faces, u (0 to 1 along it, for horn ridges), a colour name and the joint or region it belongs to."""
    def __init__(s, v, f, u=None, col='main', on='body'): s.v = np.asarray(v, float); s.f = f; s.u = np.zeros(len(s.v)) if u is None else np.asarray(u, float); s.col = col; s.on = on; s.horn = s.claw = s.hair = s.iron = False; s.hard = 0; s.seg = 2; s.k = None
    def set(s, col=None, on=None): s.col = col or s.col; s.on = on or s.on; return s
    def ridged(s): s.horn = True; return s                                  # steel + ridged = real horn: rings and a darker root
    def tress(s, n=6): s.hair = True; s.k = np.abs((np.arange(len(s.v)) % n) / n * 2 - 1); return s                                   # dark + tress = a lock of hair: strands from root (u 0) to tip
    def copy(s): g = Geo(s.v.copy(), [tuple(q) for q in s.f], s.u.copy(), s.col, s.on); g.horn, g.claw, g.hair, g.iron, g.hard, g.seg, g.k = s.horn, s.claw, s.hair, s.iron, s.hard, s.seg, s.k; g.mat = getattr(s, "mat", None); return g
    def move(s, d=(0, 0, 0), R=None, k=1): s.v = (s.v * k) @ (np.eye(3) if R is None else R).T + np.asarray(d, float); return s
    def to(s, frame): s.v = frame(s.v); return s                            # from a limb's own space into the body's
    def grow(s, k, about): s.v = (s.v - about) * k + about; return s         # bigger or smaller about a point
    def flip(s): g = s.copy(); g.v[:, 1] *= -1; g.f = [q[::-1] for q in g.f]; g.on = SWAP(g.on); return g
def forged(gs):
    """Dark parts that are blackened steel, not leather."""
    for g in gs if isinstance(gs, list) else [gs]: g.iron = g.col == 'dark'
    return gs
def crisp(gs, w=.03, seg=2):
    """Pieces with true flat faces: every sharp edge is planed off w wide and worn bright, instead of being shaded round. seg=1 costs half as much, for small or many."""
    for g in gs if isinstance(gs, list) else [gs]: g.hard, g.seg = w, seg
    return gs
def SWAP(n): return '+'.join(q.split(':')[0][:-1] + 'R' + q[len(q.split(':')[0]):] if q.split(':')[0].endswith('L') else q for q in n.split('+'))
def pair(gs):
    """Those made for the left, and their mirror images."""
    gs = gs if isinstance(gs, list) else [gs]; return gs + [g.flip() for g in gs]

# ---- shapes ----
def loft(P, r, n=16, m=None, up=(0, 0, 1), sec='round', twist=0, cap=.6, col='main', on='body'):
    """A limb through the points P. r: a radius per point, or (toward `up`, sideways). sec: round | lens (two sharp edges, sideways) | box | keel (sharp along up).
    cap: how far the ends round off, in radii (0 = flat). Taper to a small radius for a point."""
    P = np.asarray(P, float); R = np.array([(q, q) if np.isscalar(q) else q for q in r], float); m = m or max(6, 5 * (len(P) - 1) + 1); C, Q = spline(P, m), np.maximum(spline(R, m), .004); t = np.linspace(0, 1, m)
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    if cap:
        def end(c, d, q, sg): k = [(.0, 1.), (.38, .92), (.71, .71), (.92, .38), (1., .04)][1:]; e = cap * q.mean(); return [(c + d * sg * e * a, q * b) for a, b in k]
        hd, tl = end(C[0], T[0], Q[0], -1)[::-1], end(C[-1], T[-1], Q[-1], 1); C = np.vstack([[x[0] for x in hd], C, [x[0] for x in tl]]); Q = np.vstack([[x[1] for x in hd], Q, [x[1] for x in tl]]); T = np.vstack([np.repeat(T[:1], 4, 0), T, np.repeat(T[-1:], 4, 0)]); t = np.concatenate([np.zeros(4), t, np.ones(4)])
    a = np.arange(n) / n * 2 * math.pi; c, s = np.cos(a), np.sin(a)
    if sec == 'lens': c = np.sign(c) * np.abs(c) ** 1.0 * (1 - np.abs(s) ** 3) ** .5 * .9 + 0 * c
    if sec == 'keel': s = np.sign(s) * np.abs(s) * (1 - np.abs(c) ** 3) ** .5 * .9
    if sec == 'box': c, s = np.sign(c) * np.abs(c) ** .45, np.sign(s) * np.abs(s) ** .45
    N = np.asarray(up, float); V = []
    for i in range(len(C)):
        N = N - T[i] * N.dot(T[i])
        if np.linalg.norm(N) < 1e-3: N = np.cross(T[i], [0, 1, 0]) if abs(T[i][1]) < .9 else np.cross(T[i], [1, 0, 0])
        N = unit(N); B = np.cross(T[i], N); w = math.radians(twist) * t[i]; n1, b1 = N * math.cos(w) + B * math.sin(w), B * math.cos(w) - N * math.sin(w); V.append(C[i] + np.outer(c * Q[i, 0], n1) + np.outer(s * Q[i, 1], b1))
    V = np.vstack(V); L = len(C); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(L - 1) for j in range(n)]; f += [tuple(range(n))[::-1], tuple((L - 1) * n + j for j in range(n))]
    return Geo(V, f, np.repeat(t, n), col, on)
def ball(c, r, R=None, col='main', on='body', n=20):
    r = np.array([r] * 3 if np.isscalar(r) else r, float); m = n // 2 + 1; th = np.linspace(.02, math.pi - .02, m); a = np.arange(n) / n * 2 * math.pi
    v = np.array([(math.sin(t) * math.cos(b), math.sin(t) * math.sin(b), math.cos(t)) for t in th for b in a]) * r; v = v @ (np.eye(3) if R is None else R).T + np.asarray(c, float)
    f = [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(m - 1) for j in range(n)] + [tuple(range(n)), tuple((m - 1) * n + j for j in range(n))[::-1]]; return Geo(v, f, None, col, on)
def bar(S, side=(0, 1, 0), ch=.38, under=.25, col='dark', on='body'):
    """An eight-sided bar, the building block of anything with angles: S = [(point, half-width, height above, height below)...]. ch and under: how much of the
    corners is cut away above and below. `side` runs across it; above is where the way along crossed with `side` points."""
    P = np.array([q[0] for q in S], float); T = np.gradient(P, axis=0); V = []
    for p, t, (_, w, h, d) in zip(P, T, S):
        t = unit(t); b = np.asarray(side, float); b = unit(b - t * b.dot(t)); n = np.cross(t, b)
        V += [p + b * x + n * z for x, z in ((-w, -d * (1 - under)), (-w * (1 - under), -d), (w * (1 - under), -d), (w, -d * (1 - under)), (w, h * (1 - ch)), (w * (1 - ch), h), (-w * (1 - ch), h), (-w, h * (1 - ch)))]
    L = len(S); return Geo(V, [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(L - 1) for j in range(8)] + [tuple(range(8))[::-1], tuple((L - 1) * 8 + j for j in range(8))], None, col, on)
def rivet(p, d, r=.07, col='acc', on='body'): return lathe([(r, -r * .8), (r, r * .25), (r * .55, r * .7)], p, d, 8, col=col, on=on)
def lathe(prof, c=(0, 0, 0), axis=(0, 0, 1), n=28, squash=(1, 1), col='main', on='body', x=(1, 0, 0)):
    """Turned shape: prof = [(radius, height along axis)...] from bottom to top; closed at both ends."""
    z = unit(axis); x = np.asarray(x, float); x = x - z * x.dot(z); x = unit(x if np.linalg.norm(x) > 1e-3 else np.cross(z, [0, 1, 0])); y = np.cross(z, x); a = np.arange(n) / n * 2 * math.pi
    v = np.vstack([np.asarray(c, float) + z * h + r * (np.outer(np.cos(a) * squash[0], x) + np.outer(np.sin(a) * squash[1], y)) for r, h in prof]); L = len(prof)
    return Geo(v, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(L - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple((L - 1) * n + j for j in range(n))], None, col, on)
def shell(fn, nu=18, nv=10, thick=.12, rim=0, rimcol='acc', col='steel', on='body', closed=False, crown=.0):
    """A bent plate: fn(u, v) -> point, u and v from 0 to 1, given thickness inward, edges rounded. rim > 0 adds a rolled edge of that radius. Returns a list of pieces."""
    U = np.linspace(0, 1, nu + 1)[:-1] if closed else np.linspace(0, 1, nu); G = np.array([[fn(u, v) for v in np.linspace(0, 1, nv)] for u in U]); nu = len(U); d = lambda X, ax: np.gradient(X, axis=ax)
    du = (np.roll(G, -1, 0) - np.roll(G, 1, 0)) if closed else d(G, 0); N = np.cross(du, d(G, 1)); L = np.linalg.norm(N, axis=2)
    bad = L < 1e-6; N[bad] = 0; N /= np.maximum(L, 1e-6)[..., None]
    if bad.any(): N[bad] = unit(N[~bad].mean(0))
    if (N * (G - G.mean((0, 1)))).sum() < 0: N = -N
    e = np.ones((nu, nv)); e[:, 0] = e[:, -1] = .35
    if not closed: e[0] = e[-1] = .35
    O, I = G + N * (thick * .5 * e)[..., None], G - N * (thick * .5 * e)[..., None]; V = np.vstack([O.reshape(-1, 3), I.reshape(-1, 3)]); k = nu * nv; ix = lambda i, j, s=0: s * k + (i % nu) * nv + j; f = []; W = nu if closed else nu - 1
    for i in range(W):
        for j in range(nv - 1): f += [(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)), (ix(i, j, 1), ix(i, j + 1, 1), ix(i + 1, j + 1, 1), ix(i + 1, j, 1))]
        f += [(ix(i, 0, 1), ix(i + 1, 0, 1), ix(i + 1, 0), ix(i, 0)), (ix(i, nv - 1), ix(i + 1, nv - 1), ix(i + 1, nv - 1, 1), ix(i, nv - 1, 1))]
    if not closed:
        for j in range(nv - 1): f += [(ix(0, j), ix(0, j + 1), ix(0, j + 1, 1), ix(0, j, 1)), (ix(nu - 1, j, 1), ix(nu - 1, j + 1, 1), ix(nu - 1, j + 1), ix(nu - 1, j))]
    if closed and np.ptp(G[:, 0], 0).max() < 1e-5:                                       # it closes to a point: one point there, not a ring of them
        top = {ix(i, 0, s): ix(0, 0, s) for i in range(nu) for s in (0, 1)}; f = [q for q in (tuple(dict.fromkeys(top.get(i, i) for i in q)) for q in f) if len(q) > 2]
    out = [Geo(V, f, None, col, on)]
    if rim:
        E = [G[:, 0], G[:, -1]] if closed else [np.vstack([G[:, 0], G[-1, 1:], G[::-1, -1][1:], G[0, ::-1][1:-1]])]
        for q in E:
            if np.linalg.norm(q - q.mean(0), axis=1).max() > .08: out.append(ring(q, rim, rimcol, on))
    return out
def ring(P, r, col='acc', on='body', n=8):
    """A closed bead along the points P."""
    P = np.asarray(P, float); P = P[np.linalg.norm(P - np.roll(P, 1, 0), axis=1) > 1e-4]; m = len(P); T = np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; O = P - P.mean(0); O -= T * (O * T).sum(1)[:, None]; O /= np.linalg.norm(O, axis=1)[:, None] + 1e-9; B = np.cross(T, O); a = np.arange(n) / n * 2 * math.pi
    V = (P[:, None] + r * (np.cos(a)[None, :, None] * O[:, None] + np.sin(a)[None, :, None] * B[:, None])).reshape(-1, 3); return Geo(V, [(i * n + j, i * n + (j + 1) % n, ((i + 1) % m) * n + (j + 1) % n, ((i + 1) % m) * n + j) for i in range(m) for j in range(n)], None, col, on)
def horn(P, r, n=14, m=None, col='steel', on='head', sharp=1.5):
    """A tapering, ridged horn through P, thickest at the root. Small ones (teeth, hooks) come out smooth."""
    m = m or 6 * (len(P) - 1) + 2; C = spline(P, m); t = np.linspace(0, 1, m); g = loft(C, [max(.012, r * (1 - q ** sharp)) for q in t], n, m, cap=.4, col=col, on=on); g.claw = col == 'steel' and r < .18; return g.ridged() if col == 'steel' else g
def feather(P, w, thick=.07, up=(0, 0, 1), col='main', on='body', n=12, m=14, tip=.35):
    """A flat vane along P, w wide at its widest, rounded at the end, with a lens-shaped cross-section. Also good for petals, fins, leaves and cloth."""
    t = np.linspace(0, 1, m); W = np.array([w * min(1, .35 + 2.2 * q) * (1 if q < 1 - tip else math.sqrt(max(0, 1 - ((q - 1 + tip) / tip) ** 2)) * .97 + .03) for q in t]); return loft(spline(P, m), [(thick * (1 - .5 * q), max(.02, x)) for q, x in zip(t, W)], n, m, up, 'lens', cap=0, col=col, on=on)

# ---- marks pressed into or raised from the skin: each takes points and gives a height ----
def crease(L, w=.12, d=.06):
    """A groove (d > 0) or ridge (d < 0) along the line through L. Use pair=True shapes by calling twice with y mirrored."""
    C = spline(L, 24)
    def f(P): D = np.full(len(P), 1e9); [np.minimum(D, seg(P, C[i], C[i + 1]), out=D) for i in range(len(C) - 1)]; return -d * np.exp(-(D / w) ** 2)
    return f
def seg(P, a, b): d = b - a; t = np.clip(((P - a) @ d) / max(1e-9, d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1)
def both(f):
    """A mark and its mirror image."""
    def g(P): a, b = f(P), f(P * A(1, -1, 1)); return np.where(np.abs(a) > np.abs(b), a, b)
    return g

# ---- to and from Blender ----
def to_mesh(gs, name='m'):
    v = np.vstack([g.v for g in gs]); f = []; b = 0
    for g in gs: f += [tuple(i + b for i in q) for q in g.f]; b += len(g.v)
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f); me.validate(); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def bake(ob, *mods):
    """Apply modifiers, one after another."""
    for kind, o in mods: q = ob.modifiers.new(kind, kind); [setattr(q, k, x) for k, x in o.items()]
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); old = ob.data; ob.data = me; bpy.data.meshes.remove(old); return ob
def arrays(me):
    n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); N = np.empty(n * 3); me.vertices.foreach_get('normal', N); me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); return v.reshape(-1, 3), N.reshape(-1, 3), t.reshape(-1, 3)
def tree(gs): v = np.vstack([g.v for g in gs]); f = []; b = 0; [(f.extend(tuple(i + b2 for i in q) for q in g.f)) for g, b2 in zip(gs, np.cumsum([0] + [len(g.v) for g in gs[:-1]]).tolist())]; return BVHTree.FromPolygons(v.tolist(), f)
def dist(T, P): return np.array([T.find_nearest(Vector(p))[3] for p in P.tolist()])
def blur(X, E, n, it, k=.5):
    for _ in range(it): S = np.zeros_like(X); c = np.zeros(n); np.add.at(S, E[:, 0], X[E[:, 1]]); np.add.at(S, E[:, 1], X[E[:, 0]]); np.add.at(c, E.ravel(), 1); X = X * (1 - k) + k * S / np.maximum(c, 1)[:, None]
    return X
def edges(t): e = np.sort(np.vstack([t[:, :2], t[:, 1:], t[:, ::2]]), axis=1); return np.unique(e, axis=0)

class Fighter:
    """rig: see README in this folder. Gives joint positions (.sh .el .ha .hd) and the frames .up .fo .hand (left side; mirror with pair())."""
    def __init__(s, name, rig):
        s.name, s.rig, s.out = name, rig, []; S, H = A(*rig['sh']), A(*rig['rest']); u, f = rig['u'], rig['f']; d = H - S; L = np.linalg.norm(d); assert L < (u + f) * .995, f'rest hand is out of reach: {L:.2f} of {u + f}'; d /= L; c = np.clip((u * u + L * L - f * f) / (2 * u * L), -1, 1); h = math.sqrt(1 - c * c) * u; p = A(-.55, .75, -.65); p = unit(p - d * p.dot(d)); s.sh, s.ha, s.el, s.hd = S, H, S + d * u * c + p * h, A(rig['head'][0], 0, rig['head'][1])
        def aim(a, b): z = unit(b - a); x = unit(p - z * p.dot(z)); return np.array([x, np.cross(z, x), z]).T
        s.dU, s.dF = unit(s.el - S), unit(H - s.el); Mu, Mf = aim(S, s.el), aim(s.el, H); k = A(0, 0, 1) - s.dF * s.dF[2]; k = unit(k if k @ k >= .02 else A(-1, 0, 0)); Mh = np.array([s.dF, np.cross(k, s.dF), k]).T
        fr = lambda M, o: lambda P: np.atleast_2d(np.asarray(P, float)) @ M.T + o; s.up, s.fo, s.hand = fr(Mu, S), fr(Mf, s.el), fr(Mh, H); s.headf = lambda P: np.atleast_2d(np.asarray(P, float)) + s.hd
        s.bones = ['chest', 'neck', 'head'] + ([] if 'armless' in rig else [b + q for q in 'RL' for b in ('half', 'up', 'fo', 'hand')]); s.two = None      # armless: a snake. sh and rest are then only where run gear for the shoulders goes
        if 'arms2' in rig: s.two = Fighter(name, dict(rig['arms2'], head=rig['head'])); s.bones += [b + q for q in 'RL' for b in ('half2', 'up2', 'fo2', 'hand2')]      # a second pair of arms: F.two.sh, F.two.up...; regions arm2L, joints hand2L
        if 'spine' in rig:                                                  # a waist that gives, and legs that walk (rogue/legs.js)
            L = rig.get('legs', []); L = L if isinstance(L, list) else [L]; s.lg = [{k: A(*v) for k, v in l.items() if k != 'heel'} for l in L]; s.sp = [A(*p) if np.ndim(p) else A(0, 0, p) for p in rig['spine']]
            s.bones += ['belly', 'hips'] + [b + (str(i) if i else '') + q for i in range(len(L)) for q in 'RL' for b in ('th', 'sh', 'ft', 'toe')]
        if 'neck' in rig: s.nk = [A(*p) for p in rig['neck']] + [s.hd]; s.bones += [f'nk{i}' for i in range(len(rig['neck']))]
        if 'chain' in rig:
            K = rig['chain']; n = K['n']; t = unit(K['dir']); x = A(*K['up']); x = unit(x - t * x.dot(t)); y = np.cross(t, x); K['m'] = []
            for i in range(n): o = A(*K['at']) + t * K['len'] * i / (n - 1); K['m'].append([round(float(q), 5) for q in (*x, 0, *y, 0, *t, 0, *o, 1)])
            s.bones += [f'chain{i}' for i in range(n)]; s.c0, s.cd, s.cx, s.cy = A(*K['at']), t, x, y; s.tail = lambda P: s.c0 + np.atleast_2d(np.asarray(P, float)) @ np.array([x, y, t])     # x to the back of it, y to the side, z along
        if 'wing' in rig: s.bones += ['wingR', 'tipR', 'wingL', 'tipL']; s.wh, s.wt = A(*rig['wing']['hinge']), A(*rig['wing']['tip'])
        if 'sword' in rig: s.bones.append('sword')                          # where the right hand grips it
        hg = []
        for h in rig.get('hang', []):                                       # an entry whose name ends in L gets a mirror image
            if 'spine' in rig and h['on'] == 'chest' and s.along(A(*h['at'])[None])[0] < .5: h['on'] = 'hips'
            hg.append(h)
            if h['name'].endswith('L'): m = dict(h); m['name'] = SWAP(h['name']); m['on'] = SWAP(h['on']); m['at'] = [h['at'][0], -h['at'][1], h['at'][2]]; m['x'] = -h.get('x', 0); m['z'] = -h.get('z', 0); m.update({'ax': [-h['ax'][0], h['ax'][1], -h['ax'][2]]} if 'ax' in h else {}); hg.append(m)
        for h in hg: s.bones.append(h['name']); h['on'] = s.bones.index(h['on'])
        rig['hang'] = hg; s.ix = {b: i for i, b in enumerate(s.bones)}
    def along(s, P): h, b = s.sp; d = b - h; return (P - h) @ d / (d @ d)       # up the trunk: 0 at the hips, 1 at the waist
    # which joints move a point, for the soft regions: body neck head arm[L|R] tail wing[L|R]; any joint's name for a hard part
    def legs(s): return [f"leg{i or ''}{q}" for i in range(len(s.lg)) for q in 'LR'] if 'spine' in s.rig else []
    def bind(s, P, region, hard=False):
        """hard: a stiff piece. It moves as one, with whatever its middle moves with."""
        if hard and ('spine' in s.rig and region in ('body', 'chest') or region in s.legs() or 'neck' in s.rig and region == 'neck'): return np.repeat(s.bind(((P.min(0) + P.max(0)) / 2)[None], region), len(P), 0)
        W = np.zeros((len(P), len(s.bones))); I = s.ix; reg = region
        if ':' in reg:                                                      # shared between joints: 'chest:.4+halfL:.6'
            for q in reg.split('+'): b, k = q.split(':'); W[:, I['th' + b[3:] if b in s.legs() else b]] += float(k)
        elif reg in ('body', 'chest') and 'spine' in s.rig:                    # the trunk: ribs, waist, hips, one into the next
            z = s.along(P); h = step(.45, -.35, z); c = step(.65, 2.1, z); W[:, 0] = c; W[:, I['hips']] = h; W[:, I['belly']] = 1 - c - h
        elif reg == 'neck' and 'neck' in s.rig:                                # up a long neck, joint by joint
            n = len(s.nk) - 1; T = np.zeros(len(P)); D = np.full(len(P), 1e9)
            for i in range(n): a, b = s.nk[i], s.nk[i + 1]; d = b - a; k = np.clip((P - a) @ d / (d @ d), -.6 if i == 0 else 0, 1.4 if i == n - 1 else 1); e = np.linalg.norm(P - a - k[:, None] * d, axis=1); m = e < D; D[m] = e[m]; T[m] = (i + k)[m]
            J = [0] + [I[f'nk{i}'] for i in range(n)] + [I['head']]; T = np.clip(T + .5, 0, n + 1 - 1e-6); i = T.astype(int); k = T - i; r = np.arange(len(P)); J = np.array(J); np.add.at(W, (r, J[i]), 1 - k); np.add.at(W, (r, J[np.minimum(i + 1, n + 1)]), k)
        elif reg in s.legs():
            q = reg[3:]; Q = P * A(1, 1 if q[-1] == 'L' else -1, 1); G = s.lg[int(q[:-1] or 0)]; j = [G['hip'], G['knee'], G['ankle'], G['ball']]
            def past(i, w): return step(-w, w, (Q - j[i]) @ unit(unit(j[i] - j[i - 1]) + unit((j[i + 1] - j[i]) if i < 3 else A(1, 0, -.2))))
            g = min(1, np.linalg.norm(j[1] - j[0]) / 1.4); k = past(1, .42 * g); a = past(2, .22 * g) * k; o = past(3, .12 * g) * a; h = step(.45 * g, -.35 * g, (Q - j[0]) @ unit(j[1] - j[0])); W[:, I['hips']] = h * (1 - k); W[:, I['th' + q]] = (1 - h) * (1 - k); W[:, I['sh' + q]] = k * (1 - a); W[:, I['ft' + q]] = a * (1 - o); W[:, I['toe' + q]] = o
        elif reg == 'body': W[:, 0] = 1
        elif reg in ('arm2L', 'arm2R'): V = s.two.bind(P, 'arm' + reg[-1]); W[:, 0] = V[:, 0]; W[:, I['half2R']:I['half2R'] + 8] = V[:, 3:11]
        elif reg in ('armL', 'armR', 'foreL', 'foreR'):
            q = reg[-1]; Q = P * A(1, 1 if q == 'L' else -1, 1); r0 = s.rig['r0']; e = step(-.45 * s.rig['r1'], .45 * s.rig['r1'], (Q - s.el) @ unit(s.dU + s.dF)); w = step(-.3, .3, (Q - s.ha) @ s.dF) * (e > .5); a = step(0, 1.1 * r0, (Q - s.sh) @ s.dU); W[:, I['half' + q]] = (1 - a) * (1 - e); W[:, I['up' + q]] = a * (1 - e); W[:, I['fo' + q]] = e * (1 - w); W[:, I['hand' + q]] = e * w
        elif reg == 'tail': n = s.rig['chain']['n']; t = np.clip((P - s.c0) @ s.cd / s.rig['chain']['len'] * (n - 1), 0, n - 1 - 1e-6); i = t.astype(int); k = t - i; b = I['chain0']; r = np.arange(len(P)); W[r, b + i] += 1 - k; W[r, b + i + 1] += k
        elif reg in ('wingL', 'wingR') and 'wing' in s.rig: q = reg[-1]; Q = P * A(1, 1 if q == 'L' else -1, 1); d = s.wt - s.wh; t = step(.45, 1.35, ((Q - s.wh) @ d) / (d @ d)); W[:, I[reg]] = 1 - t; W[:, I['tip' + q]] = t
        else: W[:, I[reg]] = 1
        return W
    def kinds(s, g=None):
        """The two bytes that say what each colour of a piece is made of: main + 16 * acc, steel + 16 * dark."""
        k = getattr(g, 'mat', None) or getattr(s, 'kind', None); f = lambda c: KIND[(k.get(c) or k.get('*') or 'none') if isinstance(k, dict) else (k or 'none')]; return [f('main') + 16 * f('acc'), f('steel') + 16 * f('dark')]
    def flow_(s, u, k):
        """Along (root to tip) and across a lock, a feather or a horn, for the grain to follow: 1 to 255, and 0 where there is none."""
        return np.stack([1 + np.round(np.clip(u, 0, 1) * 254), 1 + np.round(np.clip(k, 0, 1) * 254)], 1)
    @contextlib.contextmanager
    def part(s, name):
        """Whatever is made inside belongs to a piece of armour that can come off: head, shoulders, arms or legs. 'bare:arms' is what shows only once that piece is off."""
        n = len(s.out); yield
        for q in s.out[n:]: q['part'] = name
    def flesh(s, gs, vox=.07, smooth=6, tris=12000, marks=(), paint=None, soft=.35, wblur=4, keep=None, long=.6):
        """Fuse overlapping pieces into one skin. vox: cell size; smooth: how far neighbouring masses melt together; marks: functions of points -> height;
        paint: function (points, normals) -> list of (colour, strength 0 to 1) laid over the pieces' own colours. long: the longest edge allowed, so that
        what bends has points to bend at. keep='geo' returns the fused piece instead, to build on."""
        ob = bake(to_mesh(gs), ('REMESH', dict(mode='VOXEL', voxel_size=vox, adaptivity=0)), ('SMOOTH', dict(factor=.5, iterations=smooth)))
        if marks: v, N, _ = arrays(ob.data); h = sum(f(v) for f in marks); ob.data.vertices.foreach_set('co', (v + N * h[:, None]).ravel()); ob.data.update(); bake(ob, ('SMOOTH', dict(factor=.5, iterations=1)))
        hv, hn, ht = arrays(ob.data); E = edges(ht); L = blur(hv, E, len(hv), 1, 1) - hv; cu = blur(((L * hn).sum(1) / vox)[:, None], E, len(hv), 2)[:, 0]; T = BVHTree.FromPolygons(hv.tolist(), ht.tolist())
        if keep == 'geo': g = Geo(hv, [tuple(q) for q in ht.tolist()], None, gs[0].col, gs[0].on); bpy.data.objects.remove(ob); return g
        bake(ob, ('DECIMATE', dict(ratio=min(1, tris / len(ht)), use_collapse_triangulate=True))); bm = bmesh.new(); bm.from_mesh(ob.data); at = lambda e: (e.verts[0].co - e.verts[1].co).length
        def hue(P, N):                                                                  # which colour each point is, soft at the borders
            C = np.zeros((len(P), 5)); names = sorted({g.col for g in gs}); D = np.array([dist(TC[c], P) for c in names])
            for i, c in enumerate(names): o = np.delete(D, i, 0).min(0) if len(names) > 1 else np.full(len(P), 9.); C[:, COL.index(c)] = np.clip(.5 + (o - D[i]) * 4, 0, 1)
            if paint:
                for c, k in paint(P, N): k = np.clip(k, 0, 1)[:, None]; C = C * (1 - k); C[:, COL.index(c)] += k[:, 0]
            return C
        TC = {c: tree([g for g in gs if g.col == c]) for c in {g.col for g in gs}}; settle = lambda vs: [setattr(q, 'co', T.find_nearest(q.co)[0]) for q in vs]
        for far, border in ((long, 0), (long, 0), (long, 0), (long, .2), (long, .11)):          # split what is too long, and whatever crosses a border between colours
            es = {e for e in bm.edges if at(e) > far}
            if border and (paint or len(TC) > 1):
                bm.verts.index_update(); P = np.array([q.co for q in bm.verts]); near = [T.find_nearest(q.co)[2] for q in bm.verts]; top = hue(P, hn[ht[near]].mean(1)).argmax(1); es |= {e for e in bm.edges if top[e.verts[0].index] != top[e.verts[1].index] and at(e) > border}
            if es: r = bmesh.ops.subdivide_edges(bm, edges=list(es), cuts=1); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); settle([q for q in r['geom_inner'] if isinstance(q, bmesh.types.BMVert)])
        bm.to_mesh(ob.data); bm.free(); v, N, t = arrays(ob.data); bpy.data.objects.remove(ob)
        near = [T.find_nearest(Vector(p)) for p in v.tolist()]; fi = np.array([q[2] for q in near]); N = hn[ht[fi]].mean(1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; cv = cu[ht[fi]].mean(1); E = edges(t)
        C = blur(hue(v, N), E, len(v), 3)                                             # so a border between colours runs smoothly, not from point to point
        regs = sorted({g.on for g in gs}); W = np.zeros((len(v), len(s.bones)))
        for r in regs: d = dist(tree([g for g in gs if g.on == r]), v) if len(regs) > 1 else np.zeros(len(v)); W += s.bind(v, r) * (np.exp(-(d / soft) ** 2) + 1e-9)[:, None]
        W = blur(W / W.sum(1)[:, None], E, len(v), wblur); s.out.append(dict(v=v, n=N, t=t, c=C, u=np.zeros(len(v)), k=np.clip(.5 - cv * .9, 0, 1), z=np.zeros(len(v)), w=W, soft=True, m=s.kinds())); return s
    def add(s, *gs, sub=0, thin=1):
        """Lay hard pieces over the skin as they are. sub: rounds of subdivision to smooth them. thin: share of the triangles to keep where the shape allows (not for horns)."""
        for g in [q for x in gs for q in (x if isinstance(x, list) else [x])]:
            ob = to_mesh([g]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free()
            if sub: bake(ob, ('SUBSURF', dict(levels=sub, render_levels=sub)))
            if thin < 1 and not g.horn and len(g.f) > 150: bake(ob, ('DECIMATE', dict(ratio=thin, use_collapse_triangulate=True)))
            wear = None
            if g.hard:                                                          # plane the edges, then let the big faces keep their own direction
                ob.data.materials.append(None); ob.data.materials.append(None); bake(ob, ('BEVEL', dict(width=g.hard, segments=g.seg, limit_method='ANGLE', angle_limit=math.radians(24), material=1, use_clamp_overlap=True))); me = ob.data; n_ = np.zeros((len(me.vertices), 3)); big = np.zeros(len(n_), bool)
                for f in me.polygons:
                    if f.material_index != 1 or f.area > g.hard ** 2 * 30: big[list(f.vertices)] = True
                    n_[list(f.vertices)] += np.array(f.normal) * (f.area ** 1.5 + 1e-9) * (1 if f.material_index == 1 else 40)
                wear = np.where(big, .5, .08); hardN = n_ / (np.linalg.norm(n_, axis=1)[:, None] + 1e-12)
            v, N, t = arrays(ob.data); N = N if wear is None else hardN; bpy.data.objects.remove(ob); u = g.u if len(g.u) == len(v) else np.interp(np.arange(len(v)), [0, len(v)], [0, 1]) * 0; C = np.zeros((len(v), 5)); C[:, COL.index(g.col)] = 1; s.out.append(dict(v=v, n=N, t=t, c=C, u=np.maximum(u, .012) if g.horn or g.hair else u * 0 + float(g.iron), k=wear if wear is not None else g.k if g.k is not None and len(g.k) == len(v) else np.full(len(v), .5), z=np.full(len(v), float(g.claw or g.hair)), w=s.bind(v, g.on, True), soft=False, m=s.kinds(g), **({'fl': s.flow_(u, g.k if g.k is not None and len(g.k) == len(v) else np.full(len(v), .5))} if (g.horn or g.hair) and len(g.u) == len(v) else {})))
        return s
    def write(s, path):
        o = s.out = sorted(s.out, key=lambda q: PARTS.index(q.get('part', 'body'))); b = np.cumsum([0] + [len(q['v']) for q in o]); cat = lambda k: np.concatenate([q[k] if len(q.get(k, ())) == len(q['v']) else np.zeros(len(q['v'])) for q in o]); v, n, c, u, k, z, W = map(cat, 'vncukzw'); MT = np.vstack([np.hstack([np.tile(q.get('m', [0, 0]), (len(q['v']), 1)), q['fl'] if len(q.get('fl', ())) == len(q['v']) else np.zeros((len(q['v']), 2))]) for q in o]).astype(np.uint8); t = np.vstack([q['t'] + i for q, i in zip(o, b)]); T = BVHTree.FromPolygons(v.tolist(), t.tolist())
        if 'stance' in s.rig and s.rig.get('legs'):                          # how far under its own middle its soles are
            q = s.rig['stance']; lean, cz = q[0], q[3] + s.rig.get('lift', 0); s.rig['feet'] = round(float(np.sort(cz - math.sin(lean) * v[:, 0] + math.cos(lean) * v[:, 2])[20]), 3)
        g = np.arange(28) + .5; ph = np.arccos(1 - g / 28); th = math.pi * (1 + 5 ** .5) * g; H = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); ao = np.empty(len(v)); far = 1.5      # how open each point is: rays over the half-dome above it
        at_ = np.repeat([PARTS.index(q.get('part', 'body')) for q in o], [len(q['v']) for q in o]); tp = np.repeat([PARTS.index(q.get('part', 'body')) for q in o], [len(q['t']) for q in o]); two = tp.max() > 0
        if two: s.rig['parts'] = {PARTS[k]: [int(np.argmax(tp == k)) * 3, int((tp == k).sum()) * 3] for k in np.unique(tp)}; full = BVHTree.FromPolygons(v.tolist(), t[tp < 5].tolist()); T = BVHTree.FromPolygons(v.tolist(), t[(tp == 0) | (tp > 4)].tolist())
        def open_(T, p, D): r = [T.ray_cast(p, Vector(d), far)[3] for d in D.tolist()]; w = H[:, 2]; return 1 - (w * [0 if q is None else 1 - (q / far) ** .7 for q in r]).sum() / w.sum()
        for i in range(len(v)): N = n[i]; x = unit(np.cross(N, [0, 0, 1] if abs(N[2]) < .9 else [1, 0, 0])); D = H @ np.array([x, np.cross(N, x), N]); p = Vector(v[i] + N * .035); pt = at_[i]; ao[i] = open_(T, p, D) if not two or pt > 4 else open_(full, p, D) if pt else .7 * open_(T, p, D) + .3 * open_(full, p, D)      # what may be bared is not left black where the plate sat
        I = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, I, 1); w /= w.sum(1)[:, None]; w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); I[w8 == 0] = 0; q8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype(np.uint8)
        c = c / np.maximum(1, c.sum(1))[:, None]; P = (np.round(v * 512) / 512).astype('<f4'); B, V, Ac = b'', [], []
        def put(a, typ, ct, target=34962, stride=None, **o): nonlocal B; V.append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes, target=target, **({'byteStride': stride} if stride else {}))); B += a.tobytes() + b'\0' * (-a.nbytes % 4); Ac.append(dict(bufferView=len(V) - 1, componentType=ct, count=len(a) if target == 34962 else a.size, type=typ, **o)); return len(Ac) - 1
        nb = np.zeros((len(v), 4), np.int8); nb[:, :3] = np.round(n * 127); at = dict(POSITION=put(P, 'VEC3', 5126, min=P.min(0).tolist(), max=P.max(0).tolist()), NORMAL=put(nb, 'VEC3', 5120, stride=4, normalized=True), COLOR_0=put(q8(c[:, [0, 2, 3, 4]]), 'VEC4', 5121, normalized=True), _DET=put(q8(np.stack([ao, u, k, z], 1)), 'VEC4', 5121, normalized=True), _MAT=put(MT, 'VEC4', 5121), JOINTS_0=put(I.astype(np.uint8), 'VEC4', 5121), WEIGHTS_0=put(w8.astype(np.uint8), 'VEC4', 5121, normalized=True))
        big = len(v) > 65535; idx = put(t.ravel().astype('<u4' if big else '<u2'), 'SCALAR', 5125 if big else 5123, 34963); J = dict(asset=dict(version='2.0', generator='gyre tools/blender'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(name='skin', mesh=0, rotation=[-math.sqrt(.5), 0, 0, math.sqrt(.5)])], meshes=[dict(name='skin', extras=dict(rig=s.rig), primitives=[dict(attributes=at, indices=idx)])], accessors=Ac, bufferViews=V, buffers=[dict(byteLength=len(B))])
        js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); open(path, 'wb').write(gzip.compress(b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(B)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(B)) + b'BIN\0' + B, 9, mtime=0)); print('  '.join(f'{k} {q[1] // 3}' for k, q in s.rig.get('parts', {}).items())); print(f'{path}: {len(t)} triangles, {len(v)} points, {len(s.bones)} joints, {(len(js) + len(B)) // 1024} KB')
