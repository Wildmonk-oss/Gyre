"""Horn Breaker: kabutomushi, the Japanese rhinoceros beetle, stood up on its top as an armoured heavyweight.
From life: a long horn sweeps up from the head and forks twice, like a pitchfork; a short one, forked once, points forward from the pronotum over the
head. The pronotum is a single smooth dome that hoods the small head, and the legs come out from under its edge. Behind it two wing cases meet in a straight
seam under a small triangular scutellum. Shins widen toward the foot, carry teeth on the outer edge, and end in hooked claws."""
from kit import *
from hands import *
from parts import band, pin

class Skin:
    """The fused skin, to lay plates on."""
    def __init__(s, g): s.t = BVHTree.FromPolygons(g.v.tolist(), g.f)
    def out(s, o, d, far=3.2, r=1):                                         # from inside, along d, to the surface
        h = s.t.ray_cast(Vector(o), Vector(unit(d)), far); return np.asarray(o, float) + unit(d) * (h[3] if h[0] is not None else r)

def build():
    F = Fighter('beetle', dict(feet=.2, aside=7.4, wide=1.25, whirl=.62, panel=.92, u=2.35, f=2.45, sh=[.15, 2.75, .35], rest=[2.3, 4.7, -3.0], head=[1.75, 1.25], r0=.85, r1=.6, r2=.9, tor=dict(w=2.7, d=2.2, h=3),
        hang=[dict(name='caseL', on='chest', at=[-1.2, .3, 2.9], jaw=.40, ax=[.80, .60, 0]), dict(name='legL', on='chest', at=[.1, 1.3, -2.2], x=.03, y=.04, drag=.25, rate=2.0), dict(name='beads', on='chest', at=[1.3, 0, 1.6], y=.05, z=.03, drag=.45, rate=2.2), dict(name='antL', on='head', at=[2.6, .62, 1.0], x=.10, y=.14, rate=3.4)],
        gear=dict(head=dict(t=[-.05, .85, .2], b=[.75, .4], c=.9, r=.85), sh=1.3)))
    hd = lambda *P: F.headf(P); H = lambda *P: (hd(*P) - F.hd) * 1.36 + F.hd; big = lambda gs: [g.grow(1.36, F.hd) for g in gs]; up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0)
    # trunk, neck and arms: dark membrane and muscle, with the limbs' own shell painted on by part
    body = [loft([(-.1, 0, 2.0), (-.05, 0, 1.0), (.1, 0, -.2), (.12, 0, -1.4), (.05, 0, -2.6), (-.05, 0, -3.5)], [(1.2, 1.9), (1.8, 2.5), (2.0, 2.4), (1.9, 2.3), (1.4, 1.7), (.45, .7)], 24, up=X, col='dark')]
    neck = [loft([(.0, 0, 1.2), (1.0, 0, 1.3), (1.95, 0, 1.25)], [(1.2, 1.6), (1.0, 1.25), (.7, .85)], 18, col='dark', on='neck')]
    arm = pair([loft([F.sh + A(-.05, -.7, .05), F.sh, up((0, 0, .5))[0]], [.72, .68, .6], col='dark', on='armL'),
        loft(up([(0, 0, .15), (.06, 0, .9), (.04, 0, 1.7), (.05, 0, 2.4)]), [(.70, .68), (.90, .82), (.74, .68), (.5, .5)], up=up((1, 0, 0))[0] - F.sh, on='armL'),          # femur: a spindle
        loft(fo([(-.12, 0, -.15), (-.16, 0, .3), (-.1, 0, .6)]), [.46, .46, .42], 12, col='dark', on='armL'),
        loft(fo([(.16, 0, -.12), (.14, 0, .25), (.08, 0, .9), (.10, 0, 1.7), (.06, 0, 2.3)]), [(.42, .44), (.48, .5), (.64, .58), (.86, .74), (.80, .72)], up=fo((1, 0, 0))[0] - F.el, on='armL')])           # tibia: widest at the foot
    hand, claws = open_hand(F, 1.55, 2, w=.40, L=.84, r=.200, wrist=(.29, .32), spread=15, pitch=(18, -14, -42), claw=dict(L=.74, r=.82), thick=.29, col='dark', thumb=dict(L=.86, at=(.26, -.40, -.12)))
    def knee(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); a = np.abs((Q - F.el) @ unit(F.dU + F.dF) + .02) + 9 * (np.linalg.norm(Q - F.el, axis=1) > 1.1); return np.minimum(a, np.abs((Q - F.sh) @ F.dU - .30) + 9 * (np.linalg.norm(Q - F.sh, axis=1) > 1.3))     # the soft ring where one shell slides in the next
    joints = lambda P, N: [('dark', step(.20, .15, knee(P)))]; joints_in = lambda P: -.12 * np.exp(-(knee(P) / .15) ** 2)
    leg = [loft([(.05, 1.25, -1.9), (.65, 1.95, -2.35), (.75, 2.2, -2.75)], [.95, .85, .70], 16, col='dark', on='legL'), loft([(.62, 1.95, -2.05), (.98, 2.25, -2.45), (.86, 2.30, -2.95)], [(.62, .80), (.86, .98), (.66, .80)], 16, on='legL'),
        loft([(.68, 2.25, -2.9), (.62, 2.28, -3.4), (.72, 2.30, -4.0)], [.62, .64, .60], 14, col='dark', on='legL'), loft([(.72, 2.28, -3.05), (.74, 2.30, -3.4), (.78, 2.32, -3.95), (.80, 2.33, -4.20)], [(.66, .72), (.74, .82), (.90, .98), (.86, .94)], 18, on='legL'), loft([(.45, 2.3, -4.15), (1.1, 2.36, -4.32), (1.55, 2.40, -4.42)], [(.42, .80), (.40, .86), (.22, .66)], 16, up=(0, 0, 1), col='dark', on='legL')]
    toes = [horn([(1.40, y, -4.36), (1.92, y + (y - 2.4) * .25, -4.30), (2.32, y + (y - 2.4) * .35, -4.62)], .27, 9, 10, col='acc', on='legL') for y in (2.02, 2.76)]
    soft = body + neck + arm + pair(hand) + pair(leg); S = Skin(F.flesh(body, vox=.08, smooth=5, keep='geo')); F.flesh(soft, vox=.065, smooth=4, tris=11500, paint=joints, marks=[joints_in], soft=.2, wblur=2); F.add(pair(claws + toes))
    # pronotum: a hood over the head, out to the shoulders, with a horn of its own that forks once
    def rim(a): c, q = math.cos(a), math.sin(a); return A(.25 + (1.75 if c > 0 else 1.35) * abs(c) ** .9 * np.sign(c), 2.35 * np.sign(q) * abs(q) ** .85, 1.55 + .55 * max(0, c) ** 1.5 - .55 * abs(q) ** 3 + .7 * max(0, -c))
    def dome(u, v): a = u * 2 * math.pi; q = rim(a); k = 1 - v; e = (1 - k ** 2.4) ** .6; return A(.25 + (q[0] - .25) * k, q[1] * k, q[2] + (3.35 - q[2]) * e)
    th = [loft([(.35, 0, 2.9), (.75, 0, 3.6), (1.0, 0, 4.25)], [(.80, .95), (.42, .48), (.32, .40)], 16)] + pair([loft([(.95, .05, 4.15), (1.08, .45, 4.55), (1.0, .72, 5.15)], [.30, .24, .03], 10)])
    F.flesh(shell(dome, 48, 14, .3, closed=True, col='main') + th, vox=.07, smooth=5, tris=4800, paint=lambda P, N: [('dark', step(.1, -.3, N[:, 2]) * (P[:, 2] < 2.6)), ('acc', step(3.75, 3.85, P[:, 2]))])
    F.add(ring([rim(a) for a in np.linspace(0, 2 * math.pi, 49)[:-1]], .11, 'acc', 'body', 8))
    # wing cases: a hill, cut down the middle. They start behind the hood, come round over the shoulders and end in a gold hem
    Tl = rot(0, 17, 0)
    def case_(u, v): b = .012 + u * (1.92 - .10 * v); back = math.exp(-(b / 1.15) ** 2); e = math.radians(86 - (128 + 18 * back) * v); r = 1 + .035 * step(.86, 1, v); return A(-1.05, 0, .10) + Tl @ (A(-3.15 * math.cos(e) * math.cos(b), 3.55 * math.cos(e) ** .92 * math.sin(b), 3.2 * math.sin(e) * (1 if e > 0 else 1.05 + .32 * back)) * r)
    F.add(pair(shell(case_, 22, 20, .22, .07, 'acc', 'main', 'caseL')))
    hem = [case_(u, 1) for u in np.linspace(0, 1, 26)] + [case_(1, v) for v in np.linspace(.96, .12, 18)]; F.add(pair(loft(hem, [.12] * 44, 7, 70, cap=.6, col='acc', on='caseL')))
    seam = [case_(0, v) for v in np.linspace(.03, 1, 20)]; F.add(pair(loft([p + A(-.02, .03, .02) for p in seam], [.055] * 20, 6, 30, col='acc', on='caseL')))
    # underside: overlapping belly plates
    for i in range(5):
        z0 = -.75 - i * .56; w = 1.18 - .03 * i
        def ster(u, v): b = (u - .5) * 2 * w; z = z0 + .12 - .72 * v - .14 * math.cos(b); d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.02 + .16 * v)
        F.add(shell(ster, 12, 4, .12, .045, 'acc', 'dark'))
    def breast(u, v): b = .03 + u * (1.3 - .3 * v); z = 1.0 - (1.5 - .55 * u ** 1.5) * v; d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.06 + .20 * v ** 2 + .10 * math.sin(math.pi * u))
    F.add(pair(shell(breast, 13, 7, .16, .055, 'acc', 'main')))
    # head: a small flat wedge with a squared lip; the horn grows out of all of its top
    skull = [loft(hd((-.5, 0, .0), (.1, 0, .05), (.65, 0, -.02), (1.1, 0, -.14)), [(.45, .7), (.55, .8), (.36, .62), (.14, .46)], 20, col='dark', on='head')] + pair([loft(hd((-.25, .66, .38), (.35, .80, .40), (.80, .62, .24), (1.12, .34, .06)), [.2, .2, .18, .12], on='head'), loft(hd((-.1, .5, -.25), (.5, .5, -.3), (.95, .3, -.32)), [.3, .28, .16], col='dark', on='head')])
    hn = [loft(hd((-.1, 0, .15), (.70, 0, .42), (1.30, 0, 1.0), (1.55, 0, 1.75), (1.50, 0, 2.5), (1.32, 0, 3.15)), [(.55, .68), (.56, .62), (.46, .48), (.36, .38), (.32, .36), (.30, .46)], 18, up=(0, 0, 1), on='head')]
    hn += pair([loft(hd((1.34, .05, 2.95), (1.26, .55, 3.45), (1.14, 1.02, 3.85), (1.04, 1.08, 4.4), (.94, .88, 4.95)), [.34, .31, .27, .20, .02], 12, on='head'), loft(hd((1.16, .92, 3.7), (1.08, 1.42, 3.88), (.98, 1.78, 4.3)), [.25, .18, .02], 10, on='head'), loft(hd((1.12, .95, 4.0), (1.04, .72, 4.2), (1.0, .62, 4.38)), [.18, .12, .02], 8, on='head')])
    F.flesh(big(skull + hn), vox=.06, smooth=4, tris=7600, paint=lambda P, N: [('acc', step(4.55, 4.8, P[:, 2] - .25 * np.abs(P[:, 1]) - .15 * np.sin(P[:, 1] * 9)))])
    F.add(pair(big([ball(hd((.58, .66, .08))[0], (.34, .22, .23), rot(0, 18, -28), 'glow', 'head', 14)])))
    F.add(pair([loft(H((.95, .42, -.34), (1.35, .78, -.50), (1.62, 1.12, -.52)), [.07, .06, .06], 8, 8, on='antL')] + [feather(H((1.60, 1.08, -.52), (1.76 + .10 * i, 1.26 - .08 * i, -.52), (1.92 + .18 * i, 1.42 - .14 * i, -.46)), .12, .05, (0, 0, 1), 'acc', 'antL', 8, 7) for i in (-1, 0, 1)]))
    F.add([lock for i, y in enumerate(np.linspace(-.42, .42, 13)) for lock in [loft(H((.85 - abs(y) * .3, y * .8, -.22), (1.06 - abs(y) * .4, y, -.33), (1.12 - abs(y) * .5, y * 1.12, -.44 - .08 * (i % 2))), [.042, .045, .012], 5, 5, col='acc', on='head')]])
    # teeth down the shin
    F.add(pair([horn(fo([(.35 + .16 * i, 0, z), (.95 + .16 * i, 0, z + .12), (1.35 + .16 * i, 0, z + .55)]), .26, 10, 9, col='acc', on='foL') for i, z in enumerate((.95, 1.65))]))
    # prayer beads: round the back of the hood, down over the shoulders, and the seal on his chest
    bd = spline([(-1.05, 0, 3.72), (-.75, 1.35, 3.45), (.05, 2.35, 2.55), (1.05, 2.60, 1.45), (1.95, 2.15, .40), (2.55, 1.15, -.35), (2.75, .42, -.62)], 60); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bd, axis=0), axis=1))]; at = lambda q: np.array([np.interp(q, L, bd[:, i]) for i in range(3)]); n = 15
    F.add([g for i in range(n + 1) for g in ([ball(at(L[-1] * i / n), .235, None, 'acc' if i == 9 else 'steel', 'beads', 12)] if i == 0 else pair([ball(at(L[-1] * i / n), .235, None, 'acc' if i == 9 else 'steel', 'beads', 12)]))])
    F.add(lathe([(.02, .16), (.26, .13), (.46, .08), (.50, .15), (.62, .13), (.68, .02), (.62, -.10), (.05, -.12)], (2.92, 0, -1.10), (1, 0, -.22), 26, col='acc', on='beads'))
    return F
