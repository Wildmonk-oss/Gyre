"""Horn Breaker: kabutomushi, the Japanese rhinoceros beetle, stood up on its top as an armoured heavyweight.
From life: a long horn sweeps up from the head and forks twice, like a pitchfork; a short one, forked once, points forward from the pronotum over the
head. The pronotum is a single smooth dome that hoods the small head, and the legs come out from under its edge. Behind it two wing cases meet in a straight
seam under a small triangular scutellum. Shins widen toward the foot, carry teeth on the outer edge, and end in hooked claws."""
from kit import *
from hands import *

class Skin:
    """The fused skin, to lay plates on."""
    def __init__(s, g): s.t = BVHTree.FromPolygons(g.v.tolist(), g.f)
    def out(s, o, d, far=3.2, r=1):                                         # from inside, along d, to the surface
        h = s.t.ray_cast(Vector(o), Vector(unit(d)), far); return np.asarray(o, float) + unit(d) * (h[3] if h[0] is not None else r)

def build():
    F = Fighter('beetle', dict(u=2.6, f=2.6, sh=[0, 2.3, .55], rest=[1.7, 4.4, -2.9], head=[1.05, 1.35], r0=.85, r1=.6, r2=.9, tor=dict(w=2.35, d=1.85, h=3),
        hang=[dict(name='caseL', on='chest', at=[-1.3, .4, 1.3], jaw=.55, ax=[.75, .66, 0]), dict(name='legL', on='chest', at=[.5, 1.3, -1.0], x=.05, y=.05, rate=2.8), dict(name='antL', on='head', at=[2.1, .62, 1.2], x=.10, y=.14, rate=3.4)],
        gear=dict(head=dict(t=[-.05, .85, .2], b=[.75, .4], c=.9, r=.85), sh=1.3)))
    hd = lambda *P: F.headf(P); H = lambda *P: (hd(*P) - F.hd) * 1.25 + F.hd; big = lambda gs: [g.grow(1.25, F.hd) for g in gs]; up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0)
    # trunk, neck and arms: dark membrane and muscle, with the limbs' own shell painted on by part
    body = [loft([(-.1, 0, 2.0), (-.05, 0, 1.0), (.1, 0, -.2), (.12, 0, -1.4), (.05, 0, -2.6), (-.05, 0, -3.5)], [(1.0, 1.6), (1.4, 2.0), (1.4, 1.7), (1.35, 1.6), (1.05, 1.25), (.35, .5)], 24, up=X, col='dark')]
    neck = [loft([(-.2, 0, 1.4), (.6, 0, 1.45), (1.3, 0, 1.35)], [(.9, 1.2), (.8, 1.0), (.6, .75)], 18, col='dark', on='neck')]
    arm = pair([loft([F.sh + A(-.05, -.7, .05), F.sh, up((0, 0, .5))[0]], [.72, .68, .6], col='dark', on='armL'),
        loft(up([(0, 0, .15), (.06, 0, .9), (.04, 0, 1.7), (.05, 0, 2.4)]), [(.70, .68), (.90, .82), (.74, .68), (.5, .5)], up=up((1, 0, 0))[0] - F.sh, on='armL'),          # femur: a spindle
        loft(fo([(-.12, 0, -.15), (-.16, 0, .3), (-.1, 0, .6)]), [.46, .46, .42], 12, col='dark', on='armL'),
        loft(fo([(.16, 0, -.12), (.14, 0, .25), (.08, 0, .9), (.10, 0, 1.7), (.06, 0, 2.3)]), [(.42, .44), (.48, .5), (.64, .58), (.86, .74), (.80, .72)], up=fo((1, 0, 0))[0] - F.el, on='armL')])           # tibia: widest at the foot
    hand, claws = open_hand(F, 1.55, 2, w=.40, L=.84, r=.200, wrist=(.29, .32), spread=15, pitch=(18, -14, -42), claw=dict(L=.74, r=.82), thick=.29, col='dark', thumb=dict(L=.86, at=(.26, -.40, -.12)))
    def knee(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); a = np.abs((Q - F.el) @ unit(F.dU + F.dF) + .02) + 9 * (np.linalg.norm(Q - F.el, axis=1) > 1.1); return np.minimum(a, np.abs((Q - F.sh) @ F.dU - .30) + 9 * (np.linalg.norm(Q - F.sh, axis=1) > 1.3))     # the soft ring where one shell slides in the next
    joints = lambda P, N: [('dark', step(.20, .15, knee(P)))]; joints_in = lambda P: -.12 * np.exp(-(knee(P) / .15) ** 2)
    soft = body + neck + arm + pair(hand); S = Skin(F.flesh(soft, vox=.08, smooth=5, keep='geo')); F.flesh(soft, vox=.065, smooth=4, tris=9000, paint=joints, marks=[joints_in], soft=.2, wblur=2); F.add(pair(claws))
    # pronotum: one dome, hooding the head in front, coming down over the shoulders, with its own horn
    def rim(a): c, s = math.cos(a), math.sin(a); return A(-.25 + (1.75 if c > 0 else 1.5) * abs(c) ** .9 * np.sign(c), 3.12 * np.sign(s) * abs(s) ** .85, 1.12 + .85 * max(0, c) ** 1.5 - .22 * abs(s) ** 3 + .1 * max(0, -c))
    def dome(u, v): a = u * 2 * math.pi; q = rim(a); k = 1 - v; e = (1 - k ** 2.3) ** .62; return A(-.25 + (q[0] + .25) * k, q[1] * k, q[2] + (2.95 - q[2]) * e)
    th = [loft([(.0, 0, 2.6), (.8, 0, 2.95), (1.55, 0, 3.2), (2.15, 0, 3.75)], [(.55, .75), (.38, .46), (.27, .32), (.22, .28)], 16)] + pair([loft([(2.05, 0, 3.6), (2.35, .28, 3.95), (2.45, .62, 4.35)], [.24, .17, .03], 10)])
    F.flesh(shell(dome, 48, 14, .3, closed=True, col='main') + th, vox=.07, smooth=5, tris=4300, paint=lambda P, N: [('dark', step(.1, -.3, N[:, 2]) * (P[:, 2] < 2.6)), ('acc', step(2.12, 2.2, P[:, 0]) * (P[:, 2] > 3))])
    F.add(ring([rim(a) for a in np.linspace(0, 2 * math.pi, 49)[:-1]], .10, 'acc', 'body', 8))
    # wing cases: an egg cut down the middle, tucked under the dome
    def case(u, v):
        z = 1.55 - 5.35 * v; w = np.interp(v, [0, .2, .45, .7, .88, 1], [1.95, 2.3, 2.35, 1.95, 1.3, .45]); d = np.interp(v, [0, .2, .45, .7, .88, 1], [1.5, 1.95, 2.1, 1.75, 1.2, .55]); b = .03 / w + u * (1.62 - .35 * v ** 3); return A(-d * math.cos(b), w * math.sin(b), z)
    case_ = lambda u, v: A(*spline_at(case, u, v))
    def spline_at(f, u, v): return np.mean([f(u, min(1, max(0, v + e))) for e in (-.08, -.04, 0, .04, .08)], 0)
    F.add(pair(shell(case_, 14, 16, .2, .07, 'acc', 'main', 'caseL')))
    def edge(u, v): p = case_(.68 - .5 * step(.68, 1, v) + (.32 + .5 * step(.68, 1, v)) * u, .02 + .97 * v); return p + unit(p * A(1, 1, 0)) * .11
    F.add(pair(shell(edge, 6, 16, .11, 0, 'acc', 'dark', 'caseL')))
    F.add(pair([feather([(-1.0, .5, -1.5), (-.95, .5, -2.6), (-.7, .55, -3.6), (-.55, .62, -4.35)], .5, .07, X, 'acc', 'body', 10, 9)]))
    F.add(shell(lambda u, v: A(-1.72 - .28 * v + .25 * (u - .5) ** 2, (u - .5) * 1.7 * (1 - v) ** .8, 1.25 - .85 * v), 9, 6, .24, .05, 'dark', 'acc'))
    # underside: overlapping belly plates
    for i in range(5):
        z0 = -.35 - i * .58; w = 1.15 - .03 * i
        def ster(u, v): b = (u - .5) * 2 * w; z = z0 + .12 - .72 * v - .14 * math.cos(b); d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3, .5) + d * (.02 + .14 * v)
        F.add(shell(ster, 12, 4, .12, .045, 'acc', 'dark' if i % 2 else 'steel'))
    def breast(u, v): b = .03 + u * (1.3 - .3 * v); z = 1.0 - (1.5 - .55 * u ** 1.5) * v; d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3, .5) + d * (.06 + .20 * v ** 2 + .10 * math.sin(math.pi * u))
    F.add(pair(shell(breast, 13, 7, .16, .055, 'acc', 'main')))
    # head: a small flat wedge with a squared lip; the horn grows out of all of its top
    skull = [loft(hd((-.5, 0, .0), (.1, 0, .05), (.65, 0, -.02), (1.1, 0, -.14)), [(.45, .7), (.55, .8), (.36, .62), (.14, .46)], 20, col='dark', on='head')] + pair([loft(hd((-.25, .66, .38), (.35, .80, .40), (.80, .62, .24), (1.12, .34, .06)), [.2, .2, .18, .12], on='head'), loft(hd((-.1, .5, -.25), (.5, .5, -.3), (.95, .3, -.32)), [.3, .28, .16], col='dark', on='head')])
    hn = [loft(hd((.0, 0, .2), (.75, 0, .35), (1.45, 0, .72), (1.88, 0, 1.4), (1.92, 0, 2.1), (1.72, 0, 2.75)), [(.45, .55), (.46, .52), (.38, .41), (.31, .33), (.26, .30), (.22, .34)], 16, up=(0, 0, 1), on='head')]
    hn += pair([loft(hd((1.74, 0, 2.6), (1.64, .42, 3.0), (1.54, .88, 3.2)), [.25, .23, .2], 10, on='head'), loft(hd((1.57, .72, 3.12), (1.46, .88, 3.45), (1.32, .82, 3.8)), [.2, .15, .02], 10, on='head'), loft(hd((1.55, .78, 3.16), (1.45, 1.28, 3.26), (1.3, 1.62, 3.52)), [.2, .15, .02], 10, on='head')])
    F.flesh(big(skull + hn), vox=.06, smooth=4, tris=6500, paint=lambda P, N: [('acc', step(4.1, 4.25, P[:, 2] - .25 * np.abs(P[:, 1])))])
    F.add(pair(big([ball(hd((.58, .66, .08))[0], (.34, .22, .23), rot(0, 18, -28), 'glow', 'head', 14)])))
    F.add(pair([loft(H((.95, .42, -.34), (1.35, .78, -.50), (1.62, 1.12, -.52)), [.07, .06, .06], 8, 8, on='antL')] + [feather(H((1.60, 1.08, -.52), (1.76 + .10 * i, 1.26 - .08 * i, -.52), (1.92 + .18 * i, 1.42 - .14 * i, -.46)), .12, .05, (0, 0, 1), 'acc', 'antL', 8, 7) for i in (-1, 0, 1)]))
    F.add([lock for i, y in enumerate(np.linspace(-.42, .42, 13)) for lock in [loft(H((.85 - abs(y) * .3, y * .8, -.22), (1.06 - abs(y) * .4, y, -.33), (1.12 - abs(y) * .5, y * 1.12, -.44 - .08 * (i % 2))), [.042, .045, .012], 5, 5, col='acc', on='head')]])
    # teeth down the shin, a flared cuff over the claw, and a small middle pair of legs folded on the belly
    F.add(pair([horn(fo([(.35 + .16 * i, 0, z), (.95 + .16 * i, 0, z + .12), (1.35 + .16 * i, 0, z + .55)]), .26, 10, 9, col='acc', on='foL') for i, z in enumerate((.75, 1.3, 1.85))]))
    leg = [loft([(.5, 1.2, -.95), (1.0, 1.95, -1.15), (1.35, 2.05, -1.5)], [.32, .33, .22], 12, on='legL'), loft([(1.3, 2.1, -1.4), (1.65, 1.5, -1.95), (1.85, .95, -2.3)], [.2, .24, .27], 12, on='legL')]
    F.add(pair(leg + [horn([(1.8, 1.0, -2.25), (2.0, .65, -2.5), (1.9, .45, -2.85)], .17, 8, 8, on='legL'), horn([(1.8, 1.05, -2.2), (2.15, .85, -2.4), (2.15, .7, -2.8)], .15, 8, 8, on='legL')]))
    return F
