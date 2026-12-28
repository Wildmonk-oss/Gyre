"""Redline: a fire-tempered minotaur, a fighting bull from the chest up.
From life: the mass of a bull is its hump and neck. The neck is thicker than the head, and the head hangs forward and low from it, under the line of the
hump, with a dewlap from chin to brisket. Horns leave the skull sideways at the poll, then turn forward and up; the ears sit behind and below them."""
from kit import *
from hands import *
from mathutils.kdtree import KDTree

class Skin:
    """The fused skin, to lay things on: straps, plates and hair all follow it."""
    def __init__(s, g): s.t = BVHTree.FromPolygons(g.v.tolist(), g.f)
    def out(s, o, d, far=3.2, r=None):                                      # from inside, along d, to the surface
        h = s.t.ray_cast(Vector(o), Vector(unit(d)), far); return np.asarray(o, float) + unit(d) * (h[3] if h[0] is not None else (r or 1))
    def near(s, p): h = s.t.find_nearest(Vector(p)); q, n = np.array(h[0]), np.array(h[1]); return q, n
    def drape(s, P, off, n=None):                                           # a line laid on the skin, `off` above it
        P = spline(P, n) if n else np.asarray(P, float); o = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, np.size(off)), np.atleast_1d(off)); r = [s.near(p) for p in P]; return np.array([q + m * k for (q, m), k in zip(r, o)]), np.array([m for _, m in r])
    def strap(s, P, w, off=.07, th=.1, n=17, col='dark', on='body', rim=0, rimcol='acc'):
        """A band of leather, w wide, lying on the skin along P."""
        C, N = s.drape(P, off, n); C = blur1(C, 2); N = blur1(N, 4); T = np.gradient(C, axis=0); B = np.cross(T, N); B /= np.linalg.norm(B, axis=1)[:, None]
        def f(u, v): i = u * (n - 1); a = min(int(i), n - 2); k = i - a; q = C[a] * (1 - k) + C[a + 1] * k + (B[a] * (1 - k) + B[a + 1] * k) * (v - .5) * w; h, m = s.near(q); return h + m * off if np.linalg.norm(h - q) < .5 else q
        return shell(f, n, 4, th, rim, rimcol, col, on)
def blur1(X, it):
    for _ in range(it): X = np.vstack([X[:1], (X[:-2] + 2 * X[1:-1] + X[2:]) / 4, X[-1:]])
    return X
def lock(C, N, w, th=.13, col='dark', on='body', n=8, shape=(.62, 1, .92, .6, .05)):
    """A clump of hair along C: thick at the root, to a point."""
    m = len(C); W = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(shape)), shape) * w; return loft(C, [(th * (.35 + .65 * x / w), x) for x in W], n, m, N[0], 'lens', cap=0, col=col, on=on)

def build():
    F = Fighter('bull', dict(u=2.5, f=2.6, sh=[-.1, 2.6, 1.0], rest=[1.6, 5.0, -2.3], head=[1.15, 1.75], r0=1.05, r1=.82, r2=.92, tor=dict(w=2.3, d=1.7, h=3),
        hang=[dict(name='jaw', on='head', at=[1.4, 0, .95], jaw=.42), dict(name='flapF', on='chest', at=[1.1, 0, -2.2], y=.07, drag=.5), dict(name='flapB', on='chest', at=[-1.1, 0, -2.2], y=.07, drag=.5, ph=1.2)], gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=1.62)))
    hd = lambda *P: F.headf(P); up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0); big = lambda gs: [g.grow(1.2, F.hd) for g in gs]
    # trunk: a barrel hung from the hump, narrowing to the belt
    body = [loft([(-.45, 0, 2.1), (-.25, 0, 1.1), (.0, 0, .0), (.05, 0, -1.1), (.0, 0, -2.0), (0, 0, -2.7)], [(1.1, 1.4), (1.5, 2.15), (1.45, 2.0), (1.1, 1.5), (.98, 1.28), (.72, .95)], 24, up=X), ball((-.75, 0, 2.05), (1.25, 1.5, 1.15))]
    body += pair([loft([(-.5, .4, 2.75), (-.45, 1.4, 2.35), (-.2, 2.3, 1.6)], [.85, .9, .8]),                                              # trapezius: from the hump down to the point of the shoulder
        loft([(1.0, .25, .75), (.95, 1.05, .75), (.55, 1.9, .95), (.1, 2.5, 1.0)], [(.75, .55), (.85, .62), (.72, .62), (.6, .5)]),                 # breast, running out into the arm
        loft([(-.6, 1.4, 1.2), (-.65, 1.5, .45), (-.5, 1.2, -.6), (-.3, .85, -1.5)], [(.8, .68), (.70, .55), (.48, .4), (.3, .28)]),                  # back, under the arm
        loft([(.75, 1.15, -.3), (.6, 1.15, -1.2), (.4, .9, -2.1)], [.42, .4, .35]), *[ball((1.2 - i * .1, .37, -.42 - i * .62), (.33, .4, .36)) for i in range(3)]])
    neck = [loft([(-.9, 0, 1.9), (-.1, 0, 2.05), (.7, 0, 1.9), (1.45, 0, 1.75)], [(1.35, 1.5), (1.32, 1.4), (1.12, 1.18), (.85, .9)], 24, on='neck'),
        loft([(1.9, 0, .85), (1.75, 0, .35), (1.45, 0, -.1), (1.2, 0, -.7)], [(.35, .22), (.5, .2), (.5, .2), (.3, .14)], 14, up=X, on='neck')]                               # dewlap
    # head: a fighting bull's, short and deep. Brow ridges fall steeply to the nose and hang over the eyes; cheekbone, jaw muscle and jowl make the planes
    skull = [loft(hd((-.35, 0, .28), (.15, 0, .42), (.6, 0, .26), (1.0, 0, -.18), (1.38, 0, -.52), (1.68, 0, -.68)), [(.6, .75), (.72, .86), (.60, .72), (.50, .56), (.50, .68), (.44, .66)], 22, cap=.35, on='head')]
    skull += pair([loft(hd((.0, .92, .84), (.5, .92, .70), (.95, .68, .34), (1.22, .34, -.04)), [.22, .27, .24, .17], on='head'),                                          # brow
        loft(hd((.1, .82, .0), (.65, .84, -.14), (1.08, .60, -.40)), [.22, .23, .14], on='head'), ball(hd((.30, .66, -.50))[0], (.52, .32, .46), rot(0, 25, 0), on='head'),        # cheekbone, jaw muscle
        loft(hd((.62, .56, -.62), (1.0, .56, -.98), (1.22, .52, -1.12), (1.5, .44, -.98)), [.26, .27, .22, .2], on='head'),                                                  # the lip, dragged down at the corner
        ball(hd((1.70, .38, -.58))[0], (.27, .30, .25), rot(0, 20, 0), on='head'), loft(hd((-.1, .4, .55), (-.12, .8, .55), (-.12, 1.1, .56)), [.42, .42, .4], on='head')]); big(skull)
    arm = pair([loft([F.sh + A(-.1, -.5, .2), F.sh + A(-.02, .1, .1), up((0, 0, .75))[0], up((0, 0, 1.6))[0], F.el], [1.0, 1.16, .98, .78, .7], on='armL'),
        loft(up([(-.42, .0, .6), (-.46, 0, 1.3), (-.28, 0, 2.1)]), [.5, .62, .38], on='armL'), loft(up([(.32, .15, .6), (.42, .1, 1.2), (.3, 0, 2.1)]), [.55, .6, .4], on='armL'),       # biceps in front, triceps behind
        loft([F.el, *fo([(0, 0, .7), (0, 0, 1.5), (0, 0, 2.2)]), F.ha], [.72, .92, .8, .62, .6], on='armL'), loft(fo([(-.15, .4, -.35), (-.2, .5, .5), (-.05, .3, 1.5)]), [.4, .55, .35], on='armL')])
    clench, knuck = fist(F, 1.72, wrist=(.33, .35)); clench = pair(clench)
    soft = body + neck + arm; S = Skin(F.flesh(soft + skull + clench, vox=.085, smooth=5, keep='geo')); face = Skin(F.flesh(skull, vox=.06, smooth=3, keep='geo')); H = lambda *P: (hd(*P) - F.hd) * 1.2 + F.hd                  # H: on the enlarged head
    cr = lambda L, w=.13, d=.09: both(crease(L, w, d * 1.4))
    marks = [crease([(1.75, 0, .5), (1.6, 0, -.6), (1.4, 0, -1.8)], .12, .1), crease([(-2.0, 0, 1.6), (-1.6, 0, 0), (-1.0, 0, -2.2)], .2, .16),              # breastbone, spine
        cr([(1.75, .15, -.12), (1.7, .9, -.1), (1.35, 1.7, .2), (1.1, 2.1, .6)], .12, .12), cr([(1.3, 1.75, 1.9), (1.45, 1.75, 1.2), (1.2, 2.0, .5)], .13, .12),                          # under the breast, breast from shoulder
        cr(up([(.9, .7, .5), (.75, .9, 1.0), (.2, 1.0, 1.55), (-.4, .9, 1.3), (-.95, .5, .8)]), .12, .11), cr([(-1.5, 1.9, 1.7), (-1.6, 1.3, .9), (-1.7, .5, .5)], .14, .1),                        # edge of the deltoid, shoulder blade
        *[cr([(1.7, .1, z), (1.45, .7, z + .05)], .1, .08) for z in (-.75, -1.35)]]
    # the eye sits on the face under the ridge, slanting down to the nose
    en = unit([.74, .66, .12]); E = face.out(H((.80, .30, .12))[0], en); et = A(.72, -.42, -.52); et = unit(et - en * et.dot(en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb
    def socket(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - E; return np.sqrt(((Q @ et) / 1.55) ** 2 + (Q @ eb) ** 2 + ((Q @ en) * .15) ** 2 + 9 * (np.abs(Q @ en) > .38))
    on = lambda *P: np.array([face.near(p)[0] for p in H(*P)])
    lines = [cr(on((1.86, .44, -.40), (1.62, .50, -.24), (1.34, .52, -.16), (1.12, .60, -.12)), .07, .08), cr(on((1.92, .50, -.56), (1.78, .68, -.52), (1.6, .72, -.62)), .06, .07), crease(H((2.05, 0, -.5), (2.05, 0, -1.1)), .05, .06),      # up from the nostril, round its wing, the split lip
        *[crease(on((x - .10, -.36, z), (x, 0, z + .16), (x - .10, .36, z)), .05, .085) for x, z in ((.98, .18), (1.14, .02), (1.30, -.14))], cr(on((.72, .20, .92), (.95, .13, .62), (1.05, .10, .45)), .06, .08),                  # wrinkles over the bridge, frown
        cr(on((1.42, .62, -.30), (1.18, .74, -.52), (.98, .84, -.86), (.84, .80, -1.20)), .075, .10), cr(on((.35, 1.0, -.32), (.70, .98, -.40), (.95, .86, -.50)), .08, .07), lambda P: -.13 * np.exp(-(socket(P) / .20) ** 2)]
    def paint(P, N):
        return [('dark', step(.0, .15, P[:, 2] - 2.1) * step(2.75, 2.5, np.abs(P[:, 1])) * step(1.45, 1.25, P[:, 0])), ('dark', step(-2.35, -2.42, P[:, 2]) * (np.abs(P[:, 1]) < 2.2))]
    def mask(P, N):
        q = (P - F.hd) / 1.2; y, z = np.abs(q[:, 1]), q[:, 2]; nose = step(1.06, .94, np.sqrt(((q[:, 0] - 1.95) / .48) ** 2 + (y / .66) ** 2 + ((z + .58) / .36) ** 2)); _ = np.maximum(step(.42, .36, np.hypot(y * .85, (z + .66) * 1.25)), step(.25, .19, np.hypot(y - .44, (z + .56) * 1.25))) * step(1.15, 1.45, q[:, 0])
        return [('dark', nose), ('dark', step(.235, .19, socket(P))), ('dark', step(2.45, 2.6, P[:, 2]) * step(1.35, 1.15, P[:, 0]))]
    F.flesh(soft, vox=.07, smooth=5, tris=6700, marks=marks, paint=paint, soft=.2, wblur=2); F.flesh(skull, vox=.05, smooth=4, tris=4000, marks=lines, paint=mask, long=.5); F.flesh(clench, vox=.055, smooth=2, tris=5600, marks=knuck)
    # lower jaw: thrust out, two tusks up over the lip and a row of small teeth between
    F.flesh(big([loft(hd((.25, 0, -.88), (.75, 0, -1.16), (1.2, 0, -1.34), (1.66, 0, -1.30)), [(.32, .52), (.28, .50), (.24, .46), (.20, .42)], 18, on='jaw')]), vox=.06, smooth=4, tris=900, paint=lambda P, N: [('dark', step(.3, .6, N[:, 2]))])
    F.add(pair(big([horn(hd((1.46, .38, -1.28), (1.64, .58, -1.10), (1.74, .66, -.80), (1.70, .60, -.50)), .14, 9, 9, col='acc', on='jaw')] + [horn(hd((1.70, y, -1.24), (1.80, y, -1.06), (1.79, y, -.88)), .08, 6, 4, col='acc', on='jaw') for y in (.10, .27)])))
    # horns with a banded root, ears behind and under them, small hot eyes set deep, ring through the nose
    HP = ((-.12, .7, .56), (-.2, 1.5, .5), (.0, 2.2, .72), (.5, 2.55, 1.35), (.8, 2.42, 2.1)); F.add(pair(big([horn(hd(*HP), .47, 14, 20, sharp=2.4)])))
    hp = spline(H(*HP), 26); hr = lambda i: .47 * 1.2 * (1 - (i / 25) ** 2.4); F.add(pair([loft(hp[6:9], [hr(6) + .07, hr(7) + .08, hr(8) + .07], 18, 5, cap=.15, col='acc', on='head'), loft(hp[20:], [hr(i) + .02 for i in range(20, 25)] + [.02], 10, 9, cap=.2, col='glow', on='head')]))
    F.add(pair(big([loft(hd((.0, .75, .12), (.02, 1.25, .06), (-.08, 1.75, -.2), (-.2, 2.1, -.6)), [(.16, .22), (.15, .40), (.12, .34), (.03, .05)], 12, 12, up=X, sec='lens', on='head'), loft(hd((.12, .95, .06), (.13, 1.35, -.02), (.04, 1.75, -.25), (-.08, 1.98, -.5)), [(.07, .10), (.08, .24), (.07, .18), (.02, .03)], 10, 9, up=X, sec='lens', col='dark', on='head')])))
    F.add(pair(ball(E - en * .05, (.28, .125, .17), np.array([et, eb, en]).T, 'glow', 'head', 14)))
    F.add(pair(loft([E - et * .52 + eb * .25 - en * .08, E - et * .18 + eb * .235 + en * .0, E + et * .16 + eb * .19 + en * .02, E + et * .46 + eb * .11 - en * .08], [(.10, .14), (.12, .19), (.12, .19), (.08, .10)], 10, 9, up=eb, on='head')))      # the lid: a hard straight edge across the eye
    a = np.linspace(.0, 2 * math.pi, 21)[:-1]; F.add(big([ring(hd(*[(1.98 - .08 * math.cos(t), .17 * math.sin(t), -.86 + .18 * math.cos(t)) for t in a]), .055, 'acc', 'head', 7)]))
    kd = KDTree(len(F.out[0]['v'])); [kd.insert(p, i) for i, p in enumerate(F.out[0]['v'])]; kd.balance()
    def worn(*gs):                                                          # what is strapped on moves exactly as the skin under it
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    # mane: rows of locks rooted along the crest, each draped over the next one down
    rng = np.random.default_rng(4); ax = spline([(1.0, 0, 2.0), (.2, 0, 2.0), (-.5, 0, 1.7), (-.9, 0, 1.0)], 7)
    for k in range(6, -1, -1):
        c = ax[k]; n = [4, 7, 9, 10, 9, 8, 6][k]; wide = [.62, 1.05, 1.45, 1.4, 1.2, 1.0, .85][k]; back = [.12, -.25, -.6, -.95, -1.3, -1.7, -2.2][k]
        for i in range(n):
            f = ((i + .5 * (k % 2) + .25) / (n - .5) - .5) * 2; t = f * wide; o = A(back, math.sin(t) * 1.0, math.cos(t)); p = S.out(c, o, 5); q, N = S.near(p); L = (2.2 - .5 * abs(f)) * rng.uniform(.75, 1.2); g = A(-.62 - .3 * (k > 1), .55 * np.sign(f) * abs(f) + rng.uniform(-.3, .3), -.35 - .6 * abs(f) - .16 * k); C, NN = [q - N * .05], [N]
            for j in range(1, 8): d = unit(g - N * (g @ N) * .9); q, N = S.near(q + d * L / 7); C.append(q + N * (.05 + .30 * math.sin(math.pi * j / 7 * .62) * (.7 + .05 * (6 - k)))); NN.append(N)
            F.add(lock(np.array(C), NN, .46 * rng.uniform(.85, 1.15), .24, on='neck' if k < 2 else 'body', n=6))
    for y, x, L, e in ((.62, -.1, .95, .25), (-.6, -.1, .9, -.2), (.36, -.1, 1.2, -.06), (-.38, -.1, 1.3, .08), (.12, -.15, 1.55, .16), (-.14, -.15, 1.4, -.12), (0, -.3, 1.2, .02)):                              # forelock, falling on the brow
        C, NN = face.drape(np.array([H((x + L * j / 7, y * (1 - .1 * j / 7) + e * (j / 7) ** 2, 1.2 - .1 * j))[0] for j in range(8)]), [.08, .24, .32, .32, .28, .2, .14, .1]); F.add(lock(C, NN, .34, .24, on='head'))
    # pauldron: three lames that follow the deltoid, the upper lip over the lower
    ap = lambda t: F.sh + A(-.05, -.35, .12) * (1 - t) + (up((0, 0, 1.5))[0] - F.sh) * t; ad = unit(ap(1) - ap(0)); top = A(0, .25, 1); top = unit(top - ad * top.dot(ad)); side = np.cross(ad, top)
    def lame(t0, t1, o0, o1, w, col, on):
        def f(u, v): b = (u - .5) * 2 * w * (1 - .10 * (1 - v)); t = t0 + (t1 - t0) * v * (1 - .22 * (abs(u - .5) * 2) ** 2); d = top * math.cos(b) + side * math.sin(b); return S.out(ap(t), d, 2.2, 1.1) + d * (o0 + (o1 - o0) * v ** 1.5)
        return pair(shell(f, 14, 5, .14, .062, 'acc', col, on))
    worn(lame(.42, 1.02, .10, .26, 1.5, 'dark', 'armL'), lame(-.30, .56, .14, .38, 1.7, 'dark', 'armL'))
    for b in (-.62, 0, .62): d = top * math.cos(b) + side * math.sin(b); p = S.out(ap(.2), d, 2.2, 1.1) + d * .2; worn(pair(horn([p, p + d * .42 + ad * .1, p + d * .85 - ad * .12], .24, 9, 7, on='armL')))
    # harness, bracers and belt
    worn(pair(S.strap([(.55, 2.05, 2.0), (1.3, 1.5, 1.2), (1.75, .8, .1), (1.7, .25, -.55), (1.7, .0, -.75)], .42)), pair(S.strap([(-.9, 2.0, 1.9), (-1.7, 1.2, .9), (-1.6, .5, .0), (-1.45, -.1, -.5)], .42)))
    q = S.out((0, 0, -.7), X, 4); F.add(lathe([(.1, -.12), (.52, -.10), (.58, .04), (.5, .14), (.38, .16), (.34, .1), (.05, .1)], q, (1, 0, -.25), 22, col='acc'), lathe([(.33, .06), (.3, .16), (.16, .25), (.02, .28)], q, (1, 0, -.25), 14, col='glow'))
    def sleeve(fr, z0, z1, o0, o1, col, on, rim=.07, n=20):
        def f(u, v): z = z0 + (z1 - z0) * v; q = fr((0, 0, z))[0]; b = u * 2 * math.pi; d = fr((math.cos(b), math.sin(b), z))[0] - q; return S.out(q, d, 1.6, .8) + d * (o0 + (o1 - o0) * v)
        return shell(f, n, 4, .12, rim, 'acc', col, on, closed=True)
    F.add(pair(sleeve(fo, 1.34, 2.24, .10, .12, 'dark', 'foL')))
    def belt(u, v): b = u * 2 * math.pi; z = -2.42 + .56 * v + .12 * math.cos(b); return S.out((0, 0, z), (math.cos(b), math.sin(b), 0), 2.4, 1.2) + A(math.cos(b), math.sin(b), 0) * .13
    F.add(shell(belt, 26, 4, .16, .065, 'acc', 'dark', 'body', closed=True), lathe([(.1, -.1), (.42, -.08), (.46, .06), (.36, .15), (.05, .2)], S.out((0, 0, -2.0), X, 4) + A(.16, 0, 0), X, 6, (1.05, 1), 'steel'))
    # what finishes the waist: a hide in front and behind, and leather tassets at the hips, all swinging from the belt
    def flap(b0, w, l, on, col, k=.18, dy=0):
        def f(u, v): b = b0 + (u - .5) * 2 * w * (1 - .25 * v); e = l * (1 - .55 * (abs(u - .5) * 2) ** 1.6 * v); c, s_ = math.cos(b), math.sin(b); r = 1.22 + k * v - .25 * v * v + .05 * math.sin(u * 14) * v; return A(c * r * .92, s_ * r * 1.12, -2.25 - e * v)
        return shell(f, 9, 5, .1, .055, 'acc', col, on)
    F.add(flap(0, .42, 1.75, 'flapF', 'dark'), flap(math.pi, .5, 1.75, 'flapB', 'dark'), pair(flap(.98, .42, 1.15, 'body', 'steel', .42)), pair(flap(1.98, .42, 1.15, 'body', 'steel', .42)))
    return F
