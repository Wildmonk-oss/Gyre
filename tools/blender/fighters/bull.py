"""Cinderhorn: a fire-tempered fighting bull that charges on its knuckles.
From life: the mass of a bull is its hump and neck. The hump stands higher than the head, the neck is thicker than the skull, and the head is slung out in front and
low, with a dewlap from chin to brisket; behind all that the hips are small and the legs short. The arms are a gorilla's: they hang to the floor. An ox yoke of iron
sits round the root of the neck and carries the medallion; the shoulder plates are bolted to it."""
from kit import *
from hands import *
from parts import rope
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

def band_(p, d, r): return lathe([(r - .10, -.07), (r + .02, -.06), (r + .05, 0), (r + .02, .06), (r - .10, .07)], p, d, 18, col='acc', on='legL')

def build():
    F = Fighter('bull', dict(feet=1.15, aside=7.6, wide=1.17, stoop=.72, whirl=.6, panel=1.32, hr=.98, face=[[.3, 0, .1, 1.0], [1.6, 0, -.75, .85]], u=2.9, f=3.0, sh=[.15, 2.7, 1.15], rest=[1.9, 4.7, -3.7], head=[2.35, .95], r0=1.1, r1=.92, r2=1.0, tor=dict(w=2.3, d=1.7, h=3),
        hang=[dict(name='jaw', on='head', at=[2.6, 0, .15], jaw=.42), dict(name='flapF', on='chest', at=[.75, 0, -2.0], y=.07, drag=.5), dict(name='flapB', on='chest', at=[-.75, 0, -2.0], y=.07, drag=.5, ph=1.2),
            dict(name='legL', on='chest', at=[-.05, .8, -2.2], x=.03, y=.05, drag=.3, rate=2.1), dict(name='medal', on='chest', at=[2.15, 0, -1.0], y=.10, x=.05, drag=.6), dict(name='whip', on='chest', at=[-.7, 0, -1.8], z=.22, y=.08, drag=.7, rate=1.7)],
        gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=1.80)))
    hd = lambda *P: F.headf(P); up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0); big = lambda gs: [g.grow(1.2, F.hd) for g in gs]
    # trunk: a barrel hung from the hump, narrowing to the belt
    # trunk: everything is hump and shoulder; it falls away to a narrow waist
    body = [loft([(-.55, 0, 2.6), (-.45, 0, 1.6), (.05, 0, .35), (.12, 0, -.8), (.0, 0, -1.7), (-.05, 0, -2.5)], [(1.25, 1.35), (1.75, 2.15), (1.62, 2.1), (1.12, 1.45), (.86, 1.08), (.80, 1.06)], 24, up=X), ball((-.85, 0, 2.75), (1.5, 1.55, 1.25)), ball((.15, 0, 2.75), (1.2, 1.35, 1.0))]
    body += pair([loft([(-.6, .5, 3.1), (-.4, 1.45, 2.55), (.0, 2.3, 1.7)], [1.0, .95, .72]),                                                 # trapezius: from the hump down to the point of the shoulder
        loft([(1.35, .3, .55), (1.25, 1.1, .6), (.8, 2.0, .95), (.3, 2.6, 1.15)], [(.8, .55), (.92, .64), (.78, .64), (.62, .52)]),                 # breast, running out into the arm
        loft([(-.7, 1.5, 1.4), (-.75, 1.55, .5), (-.55, 1.15, -.6), (-.3, .75, -1.4)], [(.85, .72), (.74, .58), (.48, .4), (.28, .26)]),              # back, under the arm
        loft([(.75, 1.05, -.35), (.55, 1.0, -1.1), (.35, .78, -1.8)], [.42, .38, .32]), *[ball((1.14 - i * .13, .33, -.48 - i * .48), (.27, .36, .29)) for i in range(3)]])
    neck = [loft([(-.7, 0, 2.7), (.3, 0, 2.45), (1.25, 0, 1.75), (2.0, 0, 1.2), (2.6, 0, .95)], [(1.35, 1.35), (1.45, 1.5), (1.3, 1.32), (1.05, 1.08), (.85, .9)], 24, on='neck'),
        loft([(2.95, 0, .05), (2.7, 0, -.35), (2.2, 0, -.62), (1.6, 0, -.8)], [(.35, .22), (.5, .2), (.5, .2), (.3, .14)], 14, up=X, on='neck')]                              # dewlap
    # head: a wedge of flat planes, broad between the horns and straight down the nose. The muzzle, the brow and the plate on the forehead are laid over it as pieces of their own
    skull = [loft(hd((-.30, 0, .24), (.22, 0, .30), (.72, 0, .02), (1.20, 0, -.36), (1.62, 0, -.66)), [(.62, .78), (.74, .82), (.62, .66), (.50, .52), (.44, .50)], 24, cap=.3, sec='box', on='head')]
    skull += pair([loft(hd((.0, .60, -.10), (.34, .62, -.52), (.80, .50, -.82)), [(.42, .34), (.48, .34), (.30, .26)], 16, on='head'), loft(hd((-.1, .4, .55), (-.12, .8, .55), (-.12, 1.1, .56)), [.42, .42, .4], on='head')]); big(skull)      # jaw muscle, root of the horn
    arm = pair([loft([F.sh + A(-.1, -.5, .2), F.sh + A(-.02, .1, .1), up((0, 0, .8))[0], up((0, 0, 1.85))[0], F.el], [1.08, 1.24, 1.05, .86, .80], on='armL'),
        loft(up([(-.42, .0, .7), (-.48, 0, 1.5), (-.28, 0, 2.4)]), [.54, .68, .42], on='armL'), loft(up([(.32, .15, .7), (.44, .1, 1.4), (.3, 0, 2.4)]), [.60, .68, .44], on='armL'),       # biceps in front, triceps behind
        loft([F.el, *fo([(0, 0, .75), (0, 0, 1.7), (0, 0, 2.45), (0, 0, 2.82)])], [.82, 1.08, .92, .66, .52], on='armL'), loft(fo([(-.15, .45, -.35), (-.2, .55, .6), (-.05, .35, 1.7)]), [.44, .62, .40], on='armL')])
    soft = body + neck + arm; S = Skin(F.flesh(soft + skull, vox=.085, smooth=5, keep='geo')); face = Skin(F.flesh(skull, vox=.06, smooth=3, keep='geo')); H = lambda *P: (hd(*P) - F.hd) * 1.2 + F.hd                  # H: on the enlarged head
    on = lambda P: S.drape(P, 0, 9)[0]
    cr = lambda L, w=.13, d=.09: both(crease(L, w, d * 1.4))
    marks = [crease(on([(1.9, 0, -.5), (1.4, 0, -1.0), (1.2, 0, -1.9)]), .15, .10), cr(on([(1.95, .15, -.3), (1.9, .95, -.22), (1.5, 1.8, .1), (1.2, 2.3, .5)]), .15, .13),              # breastbone, under the breast
        cr(up([(1.0, .75, .6), (.85, 1.0, 1.2), (.2, 1.1, 1.8), (-.4, 1.0, 1.55), (-1.05, .55, .95)]), .15, .12)]                                                                  # edge of the deltoid
    # the eye sits on the flat of the cheek under the brow, slanting down to the nose
    en = unit([.62, .76, .16]); E = face.out(H((.74, .30, .02))[0], en); et = A(.74, -.36, -.50); et = unit(et - en * et.dot(en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb
    def socket(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - E; return np.sqrt(((Q @ et) / 1.7) ** 2 + (Q @ eb) ** 2 + ((Q @ en) * .15) ** 2 + 9 * (np.abs(Q @ en) > .38))
    lines = [lambda P: -.10 * np.exp(-(socket(P) / .24) ** 2)]
    burn = lambda k: ('dark', .44 * np.clip(k, 0, 1))                       # under half: the red hide darkens like singed fur, without an edge
    def paint(P, N):
        Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); z = (Q - F.el) @ F.dF
        return [burn(step(.7, 2.2, z) * (Q[:, 1] > 1.8)), burn(step(2.9, 3.7, P[:, 2] + .55 * P[:, 0]) * step(1.7, .8, np.abs(P[:, 1])))]
    def mask(P, N):
        q = (P - F.hd) / 1.2; return [burn(.8 * step(1.15, 1.6, q[:, 0] - .25 * q[:, 2])), burn(step(.42, .24, socket(P)))]
    F.flesh(soft, vox=.075, smooth=7, tris=6400, marks=marks, paint=paint, soft=.2, wblur=2); F.flesh(skull, vox=.05, smooth=3, tris=3000, marks=lines, paint=mask, long=.5)
    glove = gauntlet(F, 1.86, cuff=(.96, .82)); [setattr(g, 'seg', 1) for g in glove]
    with F.part('arms'): F.add(pair(glove))
    hand, cuts = fist(F, 1.62, on='handL', wrist=(.36, .38)); dusk = lambda P, N: [burn(np.full(len(P), .62))]
    with F.part('bare:arms'): F.flesh(hand, vox=.045, smooth=2, tris=2300, marks=cuts, paint=dusk); F.flesh([g.flip() for g in hand], vox=.045, smooth=2, tris=2300, marks=cuts, paint=dusk)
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
    with F.part('head'): F.add(forged(shell(chamfron, 9, 9, .13, .055, 'acc', 'dark', 'head')), big([ball(hd((.42, 0, .98))[0], (.15, .11, .06), rot(0, 38, 0), 'glow', 'head', 12)]))
    a = np.linspace(.0, 2 * math.pi, 21)[:-1]; F.add(big([ring(hd(*[(2.16 - .05 * math.cos(t), .19 * math.sin(t), -1.06 + .19 * math.cos(t)) for t in a]), .055, 'acc', 'head', 7)]))
    kd = KDTree(len(F.out[0]['v'])); [kd.insert(p, i) for i, p in enumerate(F.out[0]['v'])]; kd.balance()
    def worn(*gs):                                                          # what is strapped on moves exactly as the skin under it
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    CAP = 1.62                                                              # the shoulder plates turn inside this radius
    # mane: a crest of stiff locks along the top of the neck and over the hump, standing up off the skin and swept back
    rng = np.random.default_rng(4); crest = spline([(2.55, 0, 2.4), (1.6, 0, 3.1), (.5, 0, 3.9), (-.6, 0, 4.4), (-1.7, 0, 3.9), (-2.4, 0, 2.8), (-2.5, 0, 1.6)], 14)
    for k in range(13, -1, -1):
        n = (3, 4)[k % 2] if 0 < k < 12 else 2; T = unit(crest[min(13, k + 1)] - crest[max(0, k - 1)])
        for i in range(n):
            f = 0 if n < 2 else i / (n - 1) * 2 - 1; f += rng.uniform(-.12, .12); q, N = S.near(S.out(crest[k] - A(0, 0, 0) + unit(A(.0, 0, 1.5) - crest[k]) * 1.9, unit(crest[k] - A(0, 0, 1.5)) + A(0, f * .62, 0), 4)); L = (2.35 - .7 * abs(f)) * rng.uniform(.62, 1.25) * (.72 if k < 1 or k > 11 else 1); d0 = unit(N * (1.0 - .3 * abs(f)) + T * .45 + A(0, f * .35 + rng.uniform(-.15, .15), 0)); d1 = unit(T * 1.0 + N * rng.uniform(.0, .75) + A(0, f * .3 + rng.uniform(-.3, .3), 0))
            C = [q - N * .10]; [C.append(C[-1] + unit(d0 * (1 - j / 6) + d1 * (j / 6)) * L / 7) for j in range(7)]
            F.add(lock(np.array(C), [unit(np.cross(T, np.cross(N, T)) + A(0, f, 0))], (.44 * rng.uniform(.85, 1.2)), .24, shape=(.55, 1, .8, .42, .03), on='neck' if k < 4 else 'body', n=6))
    fr = H((.12, 0, .98))[0]
    for y, l in ((-.42, .8), (.42, .8), (-.2, 1.05), (.2, 1.05), (0, 1.25)): F.add(lock(spline([fr + A(-.35, y, -.15), fr + A(-.25, y * 1.1, .30), fr + A(-.75, y * 1.3, .30 + l * .30), fr + A(-1.35 - l * .25, y * 1.4, .30 + l * .35)], 7), [A(0, 0, 1)], .30, .18, on='head', n=6))      # the forelock, behind the plate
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
    with F.part('shoulders'):
        F.add(lame(CAP - .26, 74, 104, 56, j3, 14), lame(CAP - .13, 46, 80, 63, j2, 13), lame(CAP, -16, 52, 68, j1, 12, nv=8, seat=True))
        for p, e, l in ((-50, 26, .50), (-16, 22, .68), (18, 26, .55)):           # spikes, each in a socket bolted to the cap
            q, d = ball_at(p, e, CAP + .02); F.add(pair([lathe([(.30, -.05), (.30, .05), (.23, .13), (.18, .14)], q, d, 10, col='acc', on=j1), horn([q, q + d * l * .55, q + unit(d + A(0, .3, .25)) * l * 1.1], .20, 9, 7, on=j1)]))
        for R, e, w, j in ((CAP - .13, 73, 48, j2), (CAP - .26, 98, 42, j3)):    # rivets where the plates hang from their straps
            for p in (-w, w): q, d = ball_at(p, e, R + .07); F.add(pair(rivet(q, d, .075, on=j)))
        q, d = ball_at(0, -5, CAP + .19); F.add(pair(rivet(q, d, .075, on='chest:.7+halfL:.3')))
    # the yoke: a heavy iron collar round the root of the neck, in front of the shoulders and over the hump behind the mane; bolted plates join its lengths
    yk = [(2.15, 0, -.75), (1.95, .85, -.35), (1.45, 1.45, .75), (.75, 1.55, 2.0), (-.2, 1.25, 3.3), (-.95, .60, 4.0), (-1.1, 0, 4.1)]; yo = [.10, .10, .09, .09, .10, .16, .18]
    with F.part('shoulders'):
        worn(pair(forged(S.strap(yk, .56, off=yo[0], th=.22, n=26, rim=0))))
        YC, YN = S.drape(yk, .24, 25); YT = np.gradient(YC, axis=0)
        for i in (5, 11, 17): c, m, t = YC[i], YN[i], unit(YT[i]); b = unit(np.cross(t, m)); worn(pair(crisp(forged([bar([(c - t * .30, .36, .07, .10), (c - t * .22, .40, .11, .10), (c + t * .22, .40, .11, .10), (c + t * .30, .36, .07, .10)], b if np.cross(unit(t), b) @ m > 0 else -b, .4)]), .03)), pair([rivet(c + t * x + b * y + m * .11, m, .075) for x in (-.15, .15) for y in (-.25, .25)]))
        # the shoulder plate hangs from the yoke by a bolted tongue
        buckle = YC[14]; bn = YN[14]; t = unit(ball_at(-6, -6, CAP + .2)[0] - buckle); sd = unit(np.cross(bn, t)); worn(pair(crisp(forged([bar([(buckle - t * .1 + bn * .02, .24, .06, .06), (buckle + t * .3 + bn * .05, .30, .08, .06), (ball_at(-6, -13, CAP + .20)[0], .27, .08, .06), (ball_at(-6, -3, CAP + .10)[0], .18, .05, .06)], -sd, on='chest:.7+halfL:.3')]), .025)))
    # the medallion: a plain gold disc on a ring at the lowest point of the yoke
    mp = YC[0] + A(.10, 0, -.34); worn(lathe([(.05, -.10), (.17, -.08), (.17, .10), (.05, .14)], YC[0], (1, 0, -.35), 12, col='acc')); mx = unit(A(1, 0, -.30)); my = A(0, 1, 0); mz = np.cross(mx, my)
    F.add(ring([mp + (mz * math.cos(q) + A(1, 0, 0) * math.sin(q)) * .17 for q in np.linspace(0, 2 * math.pi, 15)[:-1]], .055, 'acc', 'medal', 7)); mc = mp - A(0, 0, .62) + A(.04, 0, 0)
    F.add(lathe([(.36, -.09), (.52, -.07), (.56, .0), (.52, .08), (.45, .09), (.41, .045), (.02, .05)], mc, (1, 0, -.12), 26, col='acc', on='medal'), lathe([(.16, .02), (.15, .09), (.10, .12), (.02, .12)], mc, (1, 0, -.12), 6, col='glow', on='medal'))
    with F.part('bare:shoulders'): C, _ = S.drape(yk, .09, 40); worn(pair(rope(C, .15, 14, 'acc', 'body', 2)))                # without the yoke it hangs on a rope
    # cracks where the furnace shows through the hide
    def crack(P, w=.075): C, N = S.drape(P, .012, 4 * len(P)); return loft(C, [(.035, x) for x in np.interp(np.linspace(0, 1, len(C)), [0, .25, .6, 1], [.01, w, w * .7, .01])], 6, len(C), N[0], 'lens', cap=0, col='glow')
    def cracks(*L): worn([q for P in L for q in [crack(P)]])
    for g in (1, -1): cracks(*[[A(x, y * g, z) for x, y, z in P] for P in ([(1.75, 1.1, .75), (1.8, 1.35, .45), (1.72, 1.62, .42), (1.6, 1.8, .15)], [(1.80, 1.35, .45), (1.85, 1.25, .18), (1.9, 1.3, .0)], [(-1.9, 1.0, 2.2), (-2.1, 1.25, 1.7), (-2.0, 1.2, 1.2), (-2.05, 1.5, .8)], [(-2.1, 1.25, 1.7), (-1.9, 1.65, 1.5)], [(1.0, 1.05, -.8), (1.05, .85, -1.15), (.95, .95, -1.5)])])
    def limb_crack(fr, P): return crack(fr(np.array(P, float)))
    n0 = len(F.out); F.add(pair([limb_crack(up, [(1.2, .5, 1.75), (1.15, .75, 2.05), (1.1, .5, 2.3), (1.0, .7, 2.65)]), limb_crack(up, [(1.15, .75, 2.05), (.9, 1.05, 2.15)]), limb_crack(up, [(.2, 1.3, 1.9), (-.1, 1.25, 2.2), (.1, 1.2, 2.6)])]))
    for o in F.out[n0:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    # bracer: a turned sleeve of flat panels, wide enough at the hand for the cuff of the gauntlet to turn in
    fo0 = lambda z: fo((0, 0, z))[0]; R0 = max(np.linalg.norm(S.out(fo0(1.42), fo((math.cos(q), math.sin(q), 1.42))[0] - fo0(1.42), 1.9, 1.0) - fo0(1.42)) for q in np.linspace(0, 6.28, 24)) + .05
    def sleeve(z0, z1, r0, r1, n=10): return crisp(forged([lathe([(r0 - .13, z0), (r0, z0), (r1, z1), (r1 - .11, z1), (r1 - .15, z1 - .25), (r0 - .16, z0 + .25)], F.el, F.dF, n, col='dark', on='foL')]), .035)
    rim = lambda z, r: lathe([(r - .10, -.075), (r + .03, -.07), (r + .06, 0), (r + .03, .07), (r - .10, .075)], fo0(z), F.dF, 28, col='acc', on='foL')
    with F.part('arms'):
        F.add(pair(sleeve(1.40, 2.60, R0, 1.12) + [rim(1.40, R0), rim(2.60, 1.11), rim(2.30, 1.11 + (R0 - 1.11) * .25)]))
        tz = unit(F.ha - F.el); up_ = unit(A(0, 0, 1) - tz * tz[2]); sd = np.cross(tz, up_); F.add(pair(crisp(forged([bar([(fo0(z) + up_ * (R0 + (1.12 - R0) * (z - 1.4) / 1.2) * .97, w, h_, .05) for z, w, h_ in ((1.52, .22, .10), (1.82, .38, .20), (2.18, .20, .10))], sd, .45, on='foL')]), .03)), pair([rivet(fo0(1.84) + (up_ * math.cos(a) + sd * math.sin(a)) * (R0 * .63 + 1.12 * .37) * .985, up_ * math.cos(a) + sd * math.sin(a), .07, on='foL') for a in (-1.25, 1.25, 2.5, -2.5)]))
    up0 = lambda z: up((0, 0, z))[0]; F.rig['gear']['arm'] = [1.75, 2.50, round(float(max(np.linalg.norm(S.out(up0(z), up((math.cos(q), math.sin(q), z))[0] - up0(z), 1.9, 1.0) - up0(z)) for z in (1.75, 2.0, 2.25, 2.5) for q in np.linspace(0, 6.28, 20))) + .05, 3)]      # the bare stretch of the arm, for the spring a run winds round it
    # belt: one smooth hoop that clears every muscle under it. All that hangs at the waist is tucked behind its lower edge
    BA = np.linspace(0, 2 * math.pi, 73)[:-1]; br = np.array([max(np.linalg.norm((S.out((0, 0, z), (math.cos(q), math.sin(q), 0), 2.6, 1.1) - A(0, 0, z))[:2]) for z in (-2.05, -1.85, -1.65)) for q in BA]); br = np.max([np.roll(br, i) for i in range(-4, 5)], 0)
    for _ in range(14): br = (np.roll(br, 1) + 2 * br + np.roll(br, -1)) / 4
    waist = lambda q: np.interp(q % (2 * math.pi), np.append(BA, 2 * math.pi), np.append(br, br[0])) + .10
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * waist(u * 2 * math.pi), math.sin(u * 2 * math.pi) * waist(u * 2 * math.pi), -2.08 + .50 * v), 36, 4, .16, .06, 'acc', 'dark', 'body', closed=True))
    at = lambda q, z, o=0: A(math.cos(q) * (waist(q) + o), math.sin(q) * (waist(q) + o), z)
    F.add(crisp([bar([(at(0, -2.20, .10), .30, .10, .08), (at(0, -1.83, .10), .44, .17, .08), (at(0, -1.46, .10), .30, .10, .08)], (0, -1, 0), .4, col='acc')], .03), lathe([(.20, .0), (.20, .08), (.10, .15), (.02, .16)], at(0, -1.83, .26), X, 6, col='glow'))
    # what finishes the waist: a hide in front and behind, and leather tassets at the hips, all swinging from the belt
    def flap(b0, w, l, on, col, k=.18, iron=False):
        def f(u, v): q = (u - .5) * 2; b = b0 + q * w * (1 - .22 * v); e = l * (1 - .5 * abs(q) ** 1.5 * v); r = waist(b) - .15 + (k + .10) * v - .16 * v * v; return A(math.cos(b) * r, math.sin(b) * r, -1.98 - e * v)
        g = shell(f, 9, 6, .1, .045, 'acc', col, on); return forged(g) if iron else g
    F.add(flap(0, .40, 1.35, 'flapF', 'dark'), flap(math.pi, .50, 1.35, 'flapB', 'dark')); F.add([rivet(at(q, -1.83, .02), (math.cos(q), math.sin(q), 0), .075) for q in np.linspace(.45, 2 * math.pi - .45, 13)])
    # legs: short, thick at the haunch and nothing much below it; hock behind, cannon bone straight, fetlock tufted, a cloven hoof
    hip, kn, hk, ft, ho = A(.0, .74, -2.15), A(.95, 1.32, -2.85), A(.20, 1.50, -3.95), A(.75, 1.58, -4.90), A(.93, 1.60, -5.10)
    leg = [loft([hip, (hip + kn) / 2 + A(-.05, .05, .02), kn], [(.76, .70), (.80, .74), .52], on='legL'), loft([hip + A(-.35, .05, -.1), A(-.02, 1.12, -2.85), kn + A(-.3, 0, -.15)], [.52, .52, .36], on='legL'), loft([kn, (kn + hk) / 2 + A(-.10, .02, .02), hk], [.50, .47, .30], on='legL'), loft([hk, (hk + ft) / 2, ft], [.31, .27, .33], on='legL')]
    F.flesh(leg, vox=.06, smooth=4, tris=1500, paint=lambda P, N: [burn(step(-3.6, -4.6, P[:, 2]))]); F.flesh([g.flip() for g in leg], vox=.06, smooth=4, tris=1500, paint=lambda P, N: [burn(step(-3.6, -4.6, P[:, 2]))])
    toe = [loft([ft + A(-.02, s * .13, -.02), ho + A(.05, s * .17, -.05), ho + A(.20, s * .19, -.36)], [(.27, .17), (.37, .22), (.50, .27)], 14, 8, up=X, cap=.12, col='dark', on='legL') for s in (1, -1)]
    F.add(pair(forged(toe) + [band_(ft + A(-.02, 0, .10), ho - ft, .30)]))
    for a in np.linspace(0, 2 * math.pi, 10)[:-1]: d = A(math.cos(a), math.sin(a), 0); F.add(pair(lock(spline([ft + d * .22 + A(0, 0, .22), ft + d * .40 + A(0, 0, .0), ft + d * .50 + A(-.04, 0, -.38)], 6), [d], .15, .10, on='legL', n=6)))
    # what he wears: breeches cut off above the knee, and wraps round the forearm
    F.add(pair(shell(lambda u, v: (lambda c, t, rr: c + unit(np.cross(t, A(0, 1, 0))) * math.cos(u * 2 * math.pi) * rr[0] + unit(np.cross(t, np.cross(t, A(0, 1, 0)))) * math.sin(u * 2 * math.pi) * rr[1])(*(lambda w: (hip + (kn - hip) * w + A(-.03, 0, 0), unit(kn - hip), (np.interp(w, [-.2, .5, 1], [.90, 1.0, .92]), np.interp(w, [-.2, .5, 1], [.86, .96, .90]))))(-.12 + .84 * v + (.07 * math.sin(u * 14 * math.pi) if v > .9 else 0))), 28, 6, .10, 0, 'acc', 'dark', 'legL', closed=True)))
    wz = [(.95, 1.0), (1.3, 1.0), (1.65, .98), (2.0, .92), (2.35, .82), (2.68, .70)]; wr = lambda z: max(np.linalg.norm(S.out(fo0(z), fo((math.cos(q), math.sin(q), z))[0] - fo0(z), 1.9, .7) - fo0(z)) for q in np.linspace(0, 6.28, 16))
    with F.part('bare:arms'): F.add(pair([lathe([(wr(z) - .06, -.24), (wr(z) + .05, -.20), (wr(z) + .07, .0), (wr(z) + .04, .20), (wr(z) - .06, .24)], fo0(z), F.dF + A(.10 * (-1) ** i, .08, .06 * (-1) ** i), 20, col='dark', on='foL') for i, (z, _) in enumerate(wz)]))
    # and what he fights in: a plate on the haunch, hung from the belt, and a guard down the shin
    with F.part('legs'):
        def haunch(k, z0, l):
            def f(u, v): q = (u - .5) * 2; b = 1.42 + q * (.62 - .10 * v); d = A(math.cos(b), math.sin(b), 0); return A(0, 0, z0 - l * v * (1 - .30 * abs(q) ** 1.6)) + d * (waist(b) + k + .52 * math.sin(min(1, v * 1.15) * 1.7))
            return shell(f, 11, 6, .10, .045, 'acc', 'dark', 'chest:.35+legL:.65')
        F.add(pair(forged(haunch(-.02, -2.35, .95)) + forged(haunch(.08, -1.95, .75))), pair([rivet(at(b, -1.83, .04), (math.cos(b), math.sin(b), 0), .10) for b in (1.05, 1.8)]))
        sh = unit(hk - kn); fw = unit(A(1, .15, 0) - sh * sh[0]); sw = np.cross(sh, fw); F.add(pair(crisp(forged([bar([(kn + fw * .40 - sh * .28, .20, .10, .06), (kn + fw * .56, .34, .14, .06), (kn + fw * .46 + sh * .32, .30, .10, .06), (kn + fw * .36 + sh * .80, .18, .06, .06)], sw if np.cross(sh, sw) @ fw > 0 else -sw, .45, on='legL')]), .03) + [rivet(kn + fw * .70, fw, .10, on='legL'), lathe([(.42, -.07), (.52, -.06), (.55, 0), (.52, .06), (.42, .07)], kn + sh * .22, sh, 18, col='acc', on='legL')]))
    # tail: a whip with a burning end
    tl = [(-.75, 0, -1.55), (-1.45, 0, -1.75), (-1.95, .10, -2.45), (-2.35, .15, -2.75), (-2.85, .10, -2.45)]; F.add(loft(tl, [.17, .14, .11, .09, .08], 9, 18, col='main', on='whip'))
    for dy, l in ((0, 1.25), (.22, .9), (-.22, .9)): e = A(*tl[-1]); F.add(loft([e + A(.10, 0, 0), e + A(-.28, dy * .8, .28), e + A(-.30, dy * 1.4, .75), e + A(-.55, dy, .55 + l * .6)], [(.09, .10), (.20, .20), (.13, .14), (.01, .01)], 8, 10, col='glow' if dy == 0 else 'acc', on='whip'))
    return F
