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
    m = len(C); W = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(shape)), shape) * w; return loft(C, [(th * (.35 + .65 * x / w), x) for x in W], n, m, N[0], 'lens', cap=0, col=col, on=on).tress()

def build():
    F = Fighter('bull', dict(hr=.92, face=[[.3, 0, .1, 1.0], [1.6, 0, -.75, .85]], u=2.5, f=2.6, sh=[-.1, 2.6, 1.0], rest=[1.6, 5.0, -2.3], head=[1.15, 1.75], r0=1.05, r1=.82, r2=.92, tor=dict(w=2.3, d=1.7, h=3),
        hang=[dict(name='jaw', on='head', at=[1.4, 0, .95], jaw=.42), dict(name='flapF', on='chest', at=[1.1, 0, -2.2], y=.07, drag=.5), dict(name='flapB', on='chest', at=[-1.1, 0, -2.2], y=.07, drag=.5, ph=1.2)], gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=1.80)))
    hd = lambda *P: F.headf(P); up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0); big = lambda gs: [g.grow(1.2, F.hd) for g in gs]
    # trunk: a barrel hung from the hump, narrowing to the belt
    body = [loft([(-.45, 0, 2.1), (-.25, 0, 1.1), (.0, 0, .0), (.05, 0, -1.1), (.0, 0, -2.0), (0, 0, -2.7)], [(1.1, 1.4), (1.5, 2.15), (1.45, 2.0), (1.1, 1.5), (.98, 1.28), (.72, .95)], 24, up=X), ball((-.75, 0, 2.05), (1.25, 1.5, 1.15))]
    body += pair([loft([(-.5, .4, 2.75), (-.45, 1.35, 2.25), (-.2, 2.2, 1.45)], [.85, .82, .62]),                                              # trapezius: from the hump down to the point of the shoulder
        loft([(1.0, .25, .75), (.95, 1.05, .75), (.55, 1.9, .95), (.1, 2.5, 1.0)], [(.75, .55), (.85, .62), (.72, .62), (.6, .5)]),                 # breast, running out into the arm
        loft([(-.6, 1.4, 1.2), (-.65, 1.5, .45), (-.5, 1.2, -.6), (-.3, .85, -1.5)], [(.8, .68), (.70, .55), (.48, .4), (.3, .28)]),                  # back, under the arm
        loft([(.75, 1.15, -.3), (.6, 1.15, -1.2), (.4, .9, -2.1)], [.42, .4, .35]), *[ball((1.2 - i * .1, .37, -.42 - i * .62), (.33, .4, .36)) for i in range(3)]])
    neck = [loft([(-.9, 0, 1.9), (-.1, 0, 2.05), (.7, 0, 1.9), (1.45, 0, 1.75)], [(1.35, 1.5), (1.32, 1.4), (1.12, 1.18), (.85, .9)], 24, on='neck'),
        loft([(1.9, 0, .85), (1.75, 0, .35), (1.45, 0, -.1), (1.2, 0, -.7)], [(.35, .22), (.5, .2), (.5, .2), (.3, .14)], 14, up=X, on='neck')]                               # dewlap
    # head: a wedge of flat planes, broad between the horns and straight down the nose. The muzzle, the brow and the plate on the forehead are laid over it as pieces of their own
    skull = [loft(hd((-.30, 0, .24), (.22, 0, .30), (.72, 0, .02), (1.20, 0, -.36), (1.62, 0, -.66)), [(.62, .78), (.74, .82), (.62, .66), (.50, .52), (.44, .50)], 24, cap=.3, sec='box', on='head')]
    skull += pair([loft(hd((.0, .60, -.10), (.34, .62, -.52), (.80, .50, -.82)), [(.42, .34), (.48, .34), (.30, .26)], 16, on='head'), loft(hd((-.1, .4, .55), (-.12, .8, .55), (-.12, 1.1, .56)), [.42, .42, .4], on='head')]); big(skull)      # jaw muscle, root of the horn
    arm = pair([loft([F.sh + A(-.1, -.5, .2), F.sh + A(-.02, .1, .1), up((0, 0, .75))[0], up((0, 0, 1.6))[0], F.el], [1.0, 1.16, .98, .78, .7], on='armL'),
        loft(up([(-.42, .0, .6), (-.46, 0, 1.3), (-.28, 0, 2.1)]), [.5, .62, .38], on='armL'), loft(up([(.32, .15, .6), (.42, .1, 1.2), (.3, 0, 2.1)]), [.55, .6, .4], on='armL'),       # biceps in front, triceps behind
        loft([F.el, *fo([(0, 0, .7), (0, 0, 1.5), (0, 0, 2.1), (0, 0, 2.42)])], [.72, .92, .78, .58, .48], on='armL'), loft(fo([(-.15, .4, -.35), (-.2, .5, .5), (-.05, .3, 1.5)]), [.4, .55, .35], on='armL')])
    soft = body + neck + arm; S = Skin(F.flesh(soft + skull, vox=.085, smooth=5, keep='geo')); face = Skin(F.flesh(skull, vox=.06, smooth=3, keep='geo')); H = lambda *P: (hd(*P) - F.hd) * 1.2 + F.hd                  # H: on the enlarged head
    cr = lambda L, w=.13, d=.09: both(crease(L, w, d * 1.4))
    marks = [crease([(1.75, 0, .5), (1.6, 0, -.6), (1.4, 0, -1.8)], .16, .10), cr([(1.75, .15, -.12), (1.7, .9, -.1), (1.35, 1.7, .2), (1.1, 2.1, .6)], .15, .13),              # breastbone, under the breast
        cr(up([(.9, .7, .5), (.75, .9, 1.0), (.2, 1.0, 1.55), (-.4, .9, 1.3), (-.95, .5, .8)]), .15, .12)]                                                                  # edge of the deltoid
    # the eye sits on the flat of the cheek under the brow, slanting down to the nose
    en = unit([.62, .76, .16]); E = face.out(H((.74, .30, .02))[0], en); et = A(.74, -.36, -.50); et = unit(et - en * et.dot(en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb
    def socket(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - E; return np.sqrt(((Q @ et) / 1.7) ** 2 + (Q @ eb) ** 2 + ((Q @ en) * .15) ** 2 + 9 * (np.abs(Q @ en) > .38))
    lines = [lambda P: -.10 * np.exp(-(socket(P) / .24) ** 2)]
    burn = lambda k: ('dark', .44 * np.clip(k, 0, 1))                       # under half: the red hide darkens like singed fur, without an edge
    def paint(P, N):
        Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); z = (Q - F.el) @ F.dF
        return [burn(step(.5, 1.9, z) * (Q[:, 1] > 1.6)), burn(step(.4, 1.7, P[:, 2] - .55 * P[:, 0]) * step(2.6, 1.7, np.abs(P[:, 1]))), burn(step(-1.2, -2.2, P[:, 2]) * (Q[:, 1] < 2.2)), ('dark', step(-2.35, -2.42, P[:, 2]) * (np.abs(P[:, 1]) < 2.2))]
    def mask(P, N):
        q = (P - F.hd) / 1.2; return [burn(step(.75, 1.45, q[:, 0] - .25 * q[:, 2])), burn(step(.50, .26, socket(P))), burn(step(.15, -.45, q[:, 0]))]
    F.flesh(soft, vox=.07, smooth=7, tris=6700, marks=marks, paint=paint, soft=.2, wblur=2); F.flesh(skull, vox=.05, smooth=3, tris=3600, marks=lines, paint=mask, long=.5); F.add(pair(gauntlet(F, 1.62, cuff=(.82, .70))))
    # muzzle: bare black hide, square and heavy, with embers in the nostrils
    F.add(big([loft(hd((1.34, 0, -.50), (1.56, 0, -.62), (1.82, 0, -.78), (1.98, 0, -.88)), [(.42, .46), (.46, .56), (.42, .58), (.32, .48)], 28, 14, cap=.35, sec='box', col='dark', on='head')]))
    nos = lambda P: hd(*[(2.10 + x, .30 + y, -.70 + z) for x, y, z in P]); F.add(pair(big([ring(nos([(-.11 * math.sin(t) - .05 * math.cos(t), .17 * math.cos(t), .12 * math.sin(t) + .05 * math.cos(t)) for t in np.linspace(0, 2 * math.pi, 15)[:-1]]), .06, 'dark', 'head', 7), ball(nos([(-.03, 0, 0)])[0], (.07, .13, .09), rot(0, -40, -16), 'glow', 'head', 12)])))
    # lower jaw: thrust out, two tusks up over the lip and a row of small teeth between
    F.add(big([loft(hd((.20, 0, -.92), (.75, 0, -1.20), (1.25, 0, -1.38), (1.80, 0, -1.38)), [(.30, .54), (.27, .50), (.22, .48), (.17, .42)], 20, 14, cap=.4, sec='box', col='dark', on='jaw')]))
    F.add(pair(big([horn(hd((1.52, .46, -1.32), (1.72, .72, -1.18), (1.84, .82, -.86), (1.82, .76, -.52)), .15, 10, 10, col='steel', on='jaw')] + [horn(hd((1.86, y, -1.30), (1.96, y, -1.14), (1.96, y, -.98)), .08, 6, 4, col='steel', on='jaw') for y in (.10, .28)])))
    # horns with a banded root, ears behind and under them, small hot eyes set deep, ring through the nose
    HP = ((-.12, .7, .56), (-.22, 1.34, .66), (-.10, 1.84, 1.12), (.30, 2.02, 1.80), (.86, 1.82, 2.42)); F.add(pair(big([horn(hd(*HP), .47, 14, 20, sharp=2.4)])))
    hp = spline(H(*HP), 26); hr = lambda i: .47 * 1.2 * (1 - (i / 25) ** 2.4); F.add(pair([lathe([(hr(3) + .02, -.13), (hr(3) + .10, -.11), (hr(3) + .13, .0), (hr(4) + .08, .12), (hr(4) - .02, .15)], hp[4], hp[5] - hp[3], 18, col='acc', on='head'), loft(hp[20:], [hr(i) + .02 for i in range(20, 25)] + [.02], 10, 9, cap=.2, col='glow', on='head')]))
    F.add(pair(big([loft(hd((.0, .75, .12), (.02, 1.25, .06), (-.08, 1.75, -.2), (-.2, 2.1, -.6)), [(.16, .22), (.15, .40), (.12, .34), (.03, .05)], 12, 12, up=X, sec='lens', on='head'), loft(hd((.12, .95, .06), (.13, 1.35, -.02), (.04, 1.75, -.25), (-.08, 1.98, -.5)), [(.07, .10), (.08, .24), (.07, .18), (.02, .03)], 10, 9, up=X, sec='lens', col='dark', on='head')])))
    F.add(pair(ball(E - en * .06, (.30, .13, .17), np.array([et, eb, en]).T, 'glow', 'head', 14)))
    F.add(pair(loft([E - et * .66 + eb * .30 - en * .16, E - et * .28 + eb * .27 + en * .06, E + et * .14 + eb * .19 + en * .10, E + et * .54 + eb * .05 - en * .04], [(.12, .20), (.15, .26), (.14, .24), (.05, .08)], 12, 10, up=eb, sec='lens', col='dark', on='head')))      # the brow: a hard dark bar over the eye
    # a plate from poll to nose, bent over the forehead, with a ridge down the middle
    def chamfron(u, v): x = -.10 + 1.42 * v; w = .46 * (1 - .52 * v) * (1 - .45 * max(0, v - .72) / .28); p = face.out(H((x - .35, 0, .10 - .42 * v))[0], unit(A(.62, (u - .5) * 2 * w * 1.15, .80)), 4); return p + unit(A(.55, 0, .83)) * (.10 + .10 * (1 - abs(u - .5) * 2))
    F.add(forged(shell(chamfron, 9, 9, .13, .055, 'acc', 'dark', 'head')), big([ball(hd((.42, 0, .98))[0], (.15, .11, .06), rot(0, 38, 0), 'glow', 'head', 12)]))
    a = np.linspace(.0, 2 * math.pi, 21)[:-1]; F.add(big([ring(hd(*[(2.16 - .05 * math.cos(t), .19 * math.sin(t), -1.06 + .19 * math.cos(t)) for t in a]), .055, 'acc', 'head', 7)]))
    kd = KDTree(len(F.out[0]['v'])); [kd.insert(p, i) for i, p in enumerate(F.out[0]['v'])]; kd.balance()
    def worn(*gs):                                                          # what is strapped on moves exactly as the skin under it
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    CAP = 1.62                                                              # the shoulder plates turn inside this radius
    # mane: rows of locks rooted along the crest, each draped over the next one down
    rng = np.random.default_rng(4); ax = spline([(1.0, 0, 2.0), (.2, 0, 2.0), (-.5, 0, 1.7), (-.9, 0, 1.0)], 7)
    for k in range(6, -1, -1):
        c = ax[k]; n = [4, 7, 9, 10, 9, 8, 6][k]; wide = [.62, 1.05, 1.45, 1.4, 1.2, 1.0, .85][k]; back = [.12, -.25, -.6, -.95, -1.3, -1.7, -2.2][k]
        for i in range(n):
            f = ((i + .5 * (k % 2) + .25) / (n - .5) - .5) * 2; t = f * wide; o = A(back, math.sin(t) * 1.0, math.cos(t)); p = S.out(c, o, 5); q, N = S.near(p); L = (2.2 - .5 * abs(f)) * rng.uniform(.75, 1.2); g = A(-.62 - .3 * (k > 1), .55 * np.sign(f) * abs(f) + rng.uniform(-.3, .3), -.35 - .6 * abs(f) - .16 * k); C, NN = [q - N * .05], [N]
            for j in range(1, 8): d = unit(g - N * (g @ N) * .9); q, N = S.near(q + d * L / 7); C.append(q + N * (.05 + .30 * math.sin(math.pi * j / 7 * .62) * (.7 + .05 * (6 - k)))); NN.append(N)
            C = np.array(C); free = [min(np.linalg.norm(p * A(1, 1, 1) - F.sh * A(1, q, 1)) for q in (1, -1)) > CAP + .34 for p in C]; m = free.index(False) if False in free else 8
            if m < 5: continue
            if m < 8: C, NN = spline(C[:m], 8), [NN[int(round(x))] for x in np.linspace(0, m - 1, 8)]
            F.add(lock(C, NN, .46 * rng.uniform(.85, 1.15), .24, on='neck' if k < 2 else 'body', n=6))
    # pauldron: every plate is cut from a ball about the shoulder joint, each a size smaller than the one it slides under, so however the arm turns they pass
    # over one another and never through. e: degrees out and down from straight up; p: front to back
    def lame(R, e0, e1, wide, on, point=0, nu=15, nv=6, seat=False):
        def f(u, v):
            q = (u - .5) * 2; p = math.radians(wide * q * (1 - .10 * abs(2 * v - 1) ** 3)); e = math.radians(e0 + (e1 - e0) * v + point * v * (1 - abs(q)) ** 1.0 - 9 * (1 - v) * q * q * (e0 < 0)); d = A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)); r = R + .055 * (1 - abs(q)) * v
            if seat and v < .5: k = 1 - v / .5; o = np.linalg.norm(S.out(F.sh, d, 3, R) - F.sh) + .13; r = r + (max(r, min(o, R + .4)) - r) * k * k * (3 - 2 * k)
            return F.sh + d * r
        return pair(forged(shell(f, nu, nv, .11, .05, 'acc', 'dark', on)))
    ball_at = lambda p, e, R: (lambda d: (F.sh + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e)), math.cos(math.radians(p)) * math.cos(math.radians(e))))
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.45+upL:.55'
    F.add(lame(CAP - .26, 74, 104, 56, j3, 14), lame(CAP - .13, 46, 80, 63, j2, 13), lame(CAP, -16, 52, 68, j1, 12, nv=8, seat=True))
    for p, e, l in ((-50, 26, .50), (-16, 22, .68), (18, 26, .55)):           # spikes, each in a socket bolted to the cap
        q, d = ball_at(p, e, CAP + .02); F.add(pair([lathe([(.30, -.05), (.30, .05), (.23, .13), (.18, .14)], q, d, 10, col='acc', on=j1), horn([q, q + d * l * .55, q + unit(d + A(0, .3, .25)) * l * 1.1], .20, 9, 7, on=j1)]))
    for R, e, w, j in ((CAP - .13, 73, 48, j2), (CAP - .26, 98, 42, j3)):    # rivets where the plates hang from their straps
        for p in (-w, w): q, d = ball_at(p, e, R + .07); F.add(pair(rivet(q, d, .075, on=j)))
    q, d = ball_at(0, -5, CAP + .19); F.add(pair(rivet(q, d, .075, on='chest:.7+halfL:.3')))
    # harness: a ring on the breast and one on the back; every strap runs from ring to ring or to the buckle that carries the shoulder plate
    ring_f, ring_b = S.out((0, 0, -.45), X, 4), S.out((0, 0, .35), (-1, 0, 0), 4); buckle = S.out((-.12, 1.35, 1.4), (0, .30, 1), 3); bn = S.near(buckle)[1]
    worn(pair(S.strap([ring_f + A(0, .12, .1), (1.72, .75, .35), (1.25, 1.18, 1.35), (.55, 1.28, 2.2), buckle], .38, off=.06)), pair(S.strap([ring_b + A(0, .12, .1), (-1.7, .8, 1.3), (-1.15, 1.22, 2.35), buckle], .38, off=.06)),
        pair(S.strap([ring_f + A(0, .1, -.1), (1.35, 1.0, -.72), (.35, 1.75, -.62), (-.75, 1.5, -.35), ring_b + A(0, .1, -.15)], .34, off=.06, n=21)))
    t = unit(A(0, 1, -.35) - bn * bn.dot(A(0, 1, -.35))); sd = unit(np.cross(bn, t)); worn(pair(crisp(forged([bar([(buckle - t * .34 + bn * .10, .24, .06, .06), (buckle + bn * .13, .30, .08, .06), (ball_at(0, -13, CAP + .20)[0], .27, .08, .06), (ball_at(0, -3, CAP + .10)[0], .18, .05, .06)], (-1, 0, 0), on='chest:.7+halfL:.3')]), .025)), pair([rivet(buckle + t * x + sd * y + bn * .19, bn, .065) for x in (-.14, .10) for y in (-.15, .15)]))
    worn(lathe([(.1, -.12), (.52, -.10), (.58, .04), (.5, .14), (.38, .16), (.34, .1), (.05, .1)], ring_f, (1, 0, -.15), 22, col='acc'), lathe([(.33, .06), (.3, .16), (.16, .25), (.02, .28)], ring_f, (1, 0, -.15), 14, col='glow'), lathe([(.1, -.12), (.46, -.10), (.50, .04), (.42, .12), (.1, .13)], ring_b, (-1, 0, .1), 18, col='acc'))
    # bracer: a turned sleeve of flat panels, wide enough at the hand for the cuff of the gauntlet to turn in
    fo0 = lambda z: fo((0, 0, z))[0]; R0 = max(np.linalg.norm(S.out(fo0(1.22), fo((math.cos(q), math.sin(q), 1.22))[0] - fo0(1.22), 1.8, .9) - fo0(1.22)) for q in np.linspace(0, 6.28, 24)) + .05
    def sleeve(z0, z1, r0, r1, n=10): return crisp(forged([lathe([(r0 - .13, z0), (r0, z0), (r1, z1), (r1 - .11, z1), (r1 - .15, z1 - .25), (r0 - .16, z0 + .25)], F.el, F.dF, n, col='dark', on='foL')]), .035)
    rim = lambda z, r: lathe([(r - .10, -.075), (r + .03, -.07), (r + .06, 0), (r + .03, .07), (r - .10, .075)], fo0(z), F.dF, 28, col='acc', on='foL')
    F.add(pair(sleeve(1.20, 2.20, R0, .97) + [rim(1.20, R0), rim(2.20, .96)]))
    tz = unit(F.ha - F.el); up_ = unit(A(0, 0, 1) - tz * tz[2]); sd = np.cross(tz, up_); F.add(pair(crisp(forged([bar([(fo0(z) + up_ * (R0 + (.98 - R0) * (z - 1.2)) * .97, w, h_, .05) for z, w, h_ in ((1.30, .20, .10), (1.62, .34, .20), (2.10, .16, .10))], sd, .45, on='foL')]), .03)), pair([rivet(fo0(1.70) + (up_ * math.cos(a) + sd * math.sin(a)) * (R0 + .98) / 2 * .985, up_ * math.cos(a) + sd * math.sin(a), .07, on='foL') for a in (-1.25, 1.25, 2.5, -2.5)]))
    up0 = lambda z: up((0, 0, z))[0]; F.rig['gear']['arm'] = [1.42, 2.12, round(float(max(np.linalg.norm(S.out(up0(z), up((math.cos(q), math.sin(q), z))[0] - up0(z), 1.7, .9) - up0(z)) for z in (1.42, 1.65, 1.9, 2.12) for q in np.linspace(0, 6.28, 20))) + .05, 3)]      # the bare stretch of the arm, for the spring a run winds round it
    # belt: one smooth hoop that clears every muscle under it. All that hangs at the waist is tucked behind its lower edge
    BA = np.linspace(0, 2 * math.pi, 73)[:-1]; br = np.array([max(np.linalg.norm((S.out((0, 0, z), (math.cos(q), math.sin(q), 0), 2.6, 1.1) - A(0, 0, z))[:2]) for z in (-2.45, -2.2, -1.95)) for q in BA]); br = np.max([np.roll(br, i) for i in range(-4, 5)], 0)
    for _ in range(14): br = (np.roll(br, 1) + 2 * br + np.roll(br, -1)) / 4
    waist = lambda q: np.interp(q % (2 * math.pi), np.append(BA, 2 * math.pi), np.append(br, br[0])) + .10
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * waist(u * 2 * math.pi), math.sin(u * 2 * math.pi) * waist(u * 2 * math.pi), -2.44 + .52 * v), 36, 4, .16, .06, 'acc', 'dark', 'body', closed=True))
    at = lambda q, z, o=0: A(math.cos(q) * (waist(q) + o), math.sin(q) * (waist(q) + o), z)
    F.add(crisp([bar([(at(0, -2.56, .10), .30, .10, .08), (at(0, -2.18, .10), .44, .17, .08), (at(0, -1.80, .10), .30, .10, .08)], (0, -1, 0), .4, col='acc')], .03), lathe([(.20, .0), (.20, .08), (.10, .15), (.02, .16)], at(0, -2.18, .26), X, 6, col='glow'))
    # what finishes the waist: a hide in front and behind, and leather tassets at the hips, all swinging from the belt
    def flap(b0, w, l, on, col, k=.18, iron=False):
        def f(u, v): q = (u - .5) * 2; b = b0 + q * w * (1 - .22 * v); e = l * (1 - .5 * abs(q) ** 1.5 * v); r = waist(b) - .15 + (k + .10) * v - .16 * v * v; return A(math.cos(b) * r, math.sin(b) * r, -2.32 - e * v)
        g = shell(f, 9, 6, .1, .045, 'acc', col, on); return forged(g) if iron else g
    F.add(flap(0, .36, 1.7, 'flapF', 'main'), flap(math.pi, .46, 1.7, 'flapB', 'main'))
    for b, l in ((.80, 1.10), (1.52, 1.20), (2.24, 1.10)):                  # three tassets a side, each on two straps riveted to the belt
        F.add(pair(flap(b, .33, l, 'body', 'dark', .42, True)), pair([g for q in (b - .17, b + .17) for g in (crisp(forged([bar([(at(q, -2.12, .09), .075, .03, .03), (at(q, -2.40, .10), .075, .03, .03), (at(q, -2.62, .08), .075, .03, .03)], (-math.sin(q), math.cos(q), 0), on='body')]), .012) + [rivet(at(q, -2.18, .12), (math.cos(q), math.sin(q), 0), .055)])]))
    return F
