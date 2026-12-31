"""Horn Breaker: kabutomushi, the Japanese rhinoceros beetle, stood up as an armoured heavyweight.
From life: a long horn sweeps up from the head and forks twice, like a pitchfork; a short one, forked once, points forward from the pronotum over the
head. The pronotum is a single smooth dome that hoods the small head, and the legs come out from under its edge. Behind it two wing cases meet in a straight
seam. Shins widen toward the foot, carry teeth on the outer edge, and end in hooked claws.
He is built like a crab: dark soft skin all the way through, and over it one smooth shell to every bone, none of them crossing a joint. The big shell is in two
storeys, the wing cases on the ribs and the tail plates on the hips, sliding one under the other when he bends."""
from kit import *
from hands import *
from bull import Skin

LEAN = .24                                                                  # how far he leans at ease. The legs are drawn upright, as they stand on the floor, and tipped back by that much into the chest's space
tip = lambda P: np.atleast_2d(np.asarray(P, float)) @ rot(0, -math.degrees(LEAN), 0).T
UPR = [A(-.40, 1.30, -1.95), A(.66, 2.02, -3.22), A(-.02, 2.25, -4.80), A(.70, 2.36, -5.27)]     # hip, knee, ankle, ball of the foot
LEG = [tip(p)[0] for p in UPR]
K = 1.36                                                                    # how much bigger than drawn the head is

def paw(F):
    """A digger's hand: a slab of a palm and three short thick fingers that are mostly claw, with a thumb like them. The fingers shut together, the thumb against them."""
    h = lambda *P: F.hand(np.array(P, float)); up = h((0, 0, 1))[0] - h((0, 0, 0))[0]
    o = [loft(h((-.55, 0, 0), (-.05, 0, 0), (.45, .02, .04), (.95, .02, .02)), [(.42, .46), (.44, .52), (.46, .74), (.36, .78)], 20, 20, on='handL', up=up, col='dark'), loft(h((.0, -.20, -.10), (.28, -.66, -.22)), [.40, .34], 14, on='handL', col='dark')]; c = []
    for y, l, w in ((-.63, .94, -.14), (.02, 1.06, 0), (.66, .90, .16)):
        o += [ball(h((.98, y, .12))[0], .33, None, 'dark', 'handL', 14), loft(h((.95, y, .08), (1.28, y + w * .5, .04), (1.62, y + w, -.16)), [.32, .28, .31], 14, on='fingL', col='dark')]
        c.append(talon(h((1.42, y + w * .8, -.04), (1.86, y + w * 1.4, -.16), (2.32 * l, y + w * 1.8, -.58), (2.50 * l, y + w * 2.0, -1.22 * l)), .31, 'steel', 'fingL', up=up, n=14, m=16, slim=.86, sharp=2.1))
    o.append(loft(h((.22, -.62, -.22), (.42, -.98, -.36), (.66, -1.20, -.58)), [.33, .30, .30], 14, on='thumL', col='dark'))
    c.append(talon(h((.52, -1.08, -.46), (.86, -1.34, -.74), (1.20, -1.30, -1.18), (1.32, -1.02, -1.66)), .28, 'steel', 'thumL', up=up, n=14, m=16, slim=.86, sharp=2.1))
    return o, c

def build():
    F = Fighter('beetle', dict(feet=.2, aside=7.4, wide=1.25, whirl=.62, panel=.92, hr=1.05, u=2.35, f=2.45, sh=[.15, 2.75, .35], rest=[2.5, 4.7, -1.7], head=[1.85, 1.0], r0=.85, r1=.62, r2=.9, tor=dict(w=2.7, d=2.2, h=3),
        spine=[-1.75, -.55], legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in LEG])), tall=.5, stance=[LEAN, .2, -.2, 6.0, [2.2, -4.3, 3.15], [3.2, 4.3, 3.3], -.10],
        hang=[dict(name='jaw', on='head', at=[2.0, 0, .30], jaw=.34), dict(name='caseL', on='chest', at=[-1.2, .3, 2.9], jaw=.40, ax=[.80, .60, 0]), dict(name='tailL', on='hips', at=[-1.6, .5, -.4], x=.03, y=.03, drag=.22, rate=1.8), dict(name='beads', on='chest', at=[1.2, 0, 1.5], y=.04, x=.05, drag=-.30, rate=2.2), dict(name='seal', on='beads', at=[2.75, 0, -.62], y=.05, x=.10, drag=-.35, rate=2.6),
            dict(name='antL', on='head', at=[2.9, .79, .54], x=.10, y=.14, rate=3.4), dict(name='fingL', on='handL', at=[0, 0, 0], grip=.85, ax=[0, 1, 0]), dict(name='thumL', on='handL', at=[0, 0, 0], grip=.6, ax=[0, 0, 1])],
        gear=dict(head=dict(t=[-.05, .85, .2], b=[.75, .4], c=.9, r=.85), sh=1.3)))
    hd = lambda *P: F.headf(P); big = lambda gs: [g.grow(K, F.hd) for g in gs]; H = lambda *P: (hd(*P) - F.hd) * K + F.hd; up, fo = F.up, F.fo; X = A(1, 0, 0); hat = lambda *P: F.hand(np.array(P, float)); hw = lambda v: hat(v)[0] - hat((0, 0, 0))[0]
    for h in F.rig['hang']:                                                  # the hinges of the hand, where the knuckles came out
        if h['name'][:4] in ('fing', 'thum'):
            s = 1 if h['name'][-1] == 'L' else -1; p = hat((.98, 0, .02) if h['name'][0] == 'f' else (.24, -.62, -.22))[0]; a = hw((0, 1, 0) if h['name'][0] == 'f' else (.55, .10, .83)); h['at'] = [float(p[0]), float(s * p[1]), float(p[2])]; h['ax'] = [float(s * a[0]), float(a[1]), float(s * a[2])]
    # ---- the soft body: dark skin from neck to toe, with folds where it gives
    body = [loft([(-.1, 0, 2.1), (-.05, 0, 1.0), (.10, 0, -.2), (.14, 0, -1.3), (.05, 0, -2.2), (-.05, 0, -2.85)], [(1.2, 1.9), (1.8, 2.45), (1.95, 2.3), (1.80, 2.1), (1.25, 1.6), (.5, .8)], 28, up=X, col='dark'), ball((-1.25, 0, -.9), (1.45, 1.9, 1.75), rot(0, 25, 0), 'dark', n=26)]
    neck = [loft([(.0, 0, 1.2), (1.0, 0, 1.15), (2.0, 0, 1.0)], [(1.2, 1.6), (1.0, 1.25), (.75, .9)], 20, col='dark', on='neck')]
    arm = pair([loft([F.sh + A(-.05, -.7, .05), F.sh, up((0, 0, .7))[0], up((0, 0, 1.6))[0], F.el, *fo([(0, 0, .7), (0, 0, 1.6), (0, 0, 2.1), (0, 0, 2.45)])], [.80, .78, .72, .62, .58, .60, .60, .52, .46], 18, 40, col='dark', on='armL')])
    a, b, c, d = UPR; leg = [loft([a + A(-.1, -.2, .2), a, (a + b) / 2, b, (b + c) / 2, c, (c + d) / 2 + A(0, 0, .12), d + A(0, 0, .10)], [.80, .80, .62, .50, .46, .42, (.24, .50), (.18, .55)], 18, 44, col='dark', on='legL').to(tip)]
    S = Skin(F.flesh(body, vox=.08, smooth=5, keep='geo')); folds = [crease(spline([(math.cos(a) * -3.0, math.sin(a) * 2.6, z) for a in np.linspace(-1.3, 1.3, 9)], 20), .11, .09) for z in (-.2, -.7, -1.2, -1.7)]
    F.flesh(body + neck + arm, vox=.07, smooth=5, tris=12000, soft=.2, wblur=3, long=.34, marks=folds); fist_, claws = paw(F)
    for g in (1, -1): F.flesh([q if g > 0 else q.flip() for q in leg], vox=.06, smooth=4, tris=4200, long=.30); F.flesh([q if g > 0 else q.flip() for q in fist_], vox=.05, smooth=4, tris=4200, soft=.10, wblur=2, long=.30)
    F.add(pair(claws))
    # ---- one shell to a bone. Every one is an egg with its ends tucked in, so they roll past one another
    egg = lambda P, r, on, up_=X, n=22, m=26: loft(P, r, n, m, up=up_, cap=.55, on=on)
    xu, xf = up((1, 0, 0))[0] - F.sh, fo((1, 0, 0))[0] - F.el
    F.add(pair([egg(up([(0, 0, .42), (.05, 0, .85), (.04, 0, 1.40), (.02, 0, 1.78)]), [(.78, .80), (1.02, .98), (.98, .92), (.72, .70)], 'upL', xu),
        egg(fo([(.02, 0, .42), (.02, 0, .85), (.04, 0, 1.50), (.05, 0, 2.02)]), [(.72, .74), (.98, .98), (1.16, 1.12), (1.10, 1.04)], 'foL', xf)]))
    F.add(pair([lathe([(.96, -.12), (1.10, -.08), (1.15, .0), (1.08, .08), (.90, .10)], fo((.05, 0, 2.18))[0], F.dF, 30, (1, .95), 'main', 'foL', xf), ball(F.el - xf * .0, (.60, .60, .60), None, 'dark', 'armL', 18)]))
    F.add(pair([horn(fo([(.62 + .20 * i, .30, z), (1.22 + .20 * i, .42, z + .02), (1.62 + .20 * i, .46, z - .48)]), .30, 12, 10, col='acc', on='foL') for i, z in enumerate((.90, 1.65))]))
    hip, kn, an, ba = UPR; th, sn = kn - hip, an - kn; stand_ = lambda gs: pair([g.to(tip) for g in gs])
    F.add(stand_([egg([hip + th * .22 + A(.04, .10, .04), hip + th * .52 + A(.0, .12, .04), hip + th * .84 + A(.03, .04, .02)], [(.68, .76), (.92, .94), (.66, .70)], 'thL'), ball(kn + A(.12, .03, 0), (.54, .58, .54), None, 'main', 'thL:.5+shL:.5', 20),
        egg([kn + sn * .30 + A(.02, 0, 0), kn + sn * .55 + A(.02, 0, 0), kn + sn * .84 + A(.05, .02, 0), kn + sn * .96 + A(.08, .02, 0)], [(.58, .60), (.72, .76), (.86, .92), (.82, .90)], 'shL')]))
    F.add(stand_([loft([an + A(-.10, .02, -.20), (an + ba) / 2 + A(.10, 0, -.02), ba + A(.16, 0, -.04)], [(.40, .66), (.44, .82), (.30, .74)], 20, 14, up=(0, 0, 1), on='ftL')] + [horn([(ba[0] + .16, ba[1] + y, ba[2] + .02), (ba[0] + .72, ba[1] + y * 1.25, ba[2] + .10), (ba[0] + 1.10, ba[1] + y * 1.4, ba[2] - .24)], .28, 12, 10, col='acc', on='toeL') for y in (-.46, .02, .50)]))
    # ---- pronotum: a hood over the head, out to the shoulders, with a horn of its own that forks once
    def rim(a): c, q = math.cos(a), math.sin(a); return A(.25 + (1.75 if c > 0 else 1.35) * abs(c) ** .9 * np.sign(c), 2.45 * np.sign(q) * abs(q) ** .85, 1.55 + .55 * max(0, c) ** 1.5 - .55 * abs(q) ** 3 + .7 * max(0, -c))
    def dome(u, v): a = u * 2 * math.pi; q = rim(a); k = 1 - v; e = (1 - k ** 2.4) ** .6; return A(.25 + (q[0] - .25) * k, q[1] * k, q[2] + (3.45 - q[2]) * e)
    th_ = [loft([(.35, 0, 3.0), (.75, 0, 3.7), (1.0, 0, 4.35)], [(.80, .95), (.42, .48), (.32, .40)], 16)] + pair([loft([(.95, .05, 4.25), (1.08, .45, 4.65), (1.0, .72, 5.25)], [.30, .24, .03], 10)])
    F.flesh(shell(dome, 48, 14, .3, closed=True, col='main') + th_, vox=.07, smooth=5, tris=6500, paint=lambda P, N: [('dark', step(.1, -.3, N[:, 2]) * (P[:, 2] < 2.6)), ('acc', step(3.85, 3.95, P[:, 2]))])
    F.add(ring([rim(a) for a in np.linspace(0, 2 * math.pi, 57)[:-1]], .11, 'acc', 'body', 8))
    # ---- the shell: wing cases on the ribs, cut down the middle, and under their hem the tail plates, which go with the hips
    Tl = rot(0, 14, 0)
    def hill(b, e, r): return A(-.95, 0, .10) + Tl @ (A(-3.20 * math.cos(e) * math.cos(b), 3.68 * max(0, math.cos(e)) ** .92 * math.sin(b), 3.35 * math.sin(e) * (1 if e > 0 else 1.10)) * r)
    def case_(u, v): b = .012 + u * (1.94 - .16 * v); back = math.exp(-(b / 1.0) ** 2); return hill(b, math.radians(86 - (104 + 14 * back) * v), 1 + .035 * step(.86, 1, v))
    def tail_(u, v): b = .012 + u * (1.36 - .30 * v); back = math.exp(-(b / .8) ** 2); return hill(b, math.radians(12 - (70 + 12 * back) * v), .925 + .02 * step(.8, 1, v))
    def lid(f, on, u0=0): return shell(f, 24, 18, .22, 0, 'acc', 'main', on) + [loft([f(u, 1) for u in np.linspace(0, 1, 26)] + [f(1, v) for v in np.linspace(.96, .10, 18)], [.12] * 44, 8, 70, cap=.6, col='acc', on=on), loft([f(0, v) + A(-.02, .03, .02) for v in np.linspace(.03, 1, 20)], [.055] * 20, 6, 30, col='acc', on=on)]
    F.add(pair(lid(case_, 'caseL') + lid(tail_, 'tailL')))
    # ---- underside: overlapping belly plates, each going with its own stretch of the trunk
    for i in range(4):
        z0 = -.95 - i * .48; w = 1.55 - .08 * i
        def ster(u, v): b = (u - .5) * 2 * w; z = z0 + .12 - .66 * v - .16 * math.cos(b); d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.03 + .13 * v)
        F.add(shell(ster, 16, 4, .12, 0, 'acc', 'dark'), loft([ster(u, 1) for u in np.linspace(.02, .98, 18)], [.04] * 18, 6, 26, col='acc'))
    def breast(u, v): b = .03 + u * (1.35 - .35 * v); z = 1.0 - (1.95 - .75 * u ** 1.5) * v; d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.08 + .20 * v ** 2 + .16 * math.sin(math.pi * u) * math.sin(math.pi * min(1, .2 + v)))
    F.add(pair(shell(breast, 16, 9, .16, .055, 'acc', 'main')))
    # ---- head: a small flat wedge with a squared lip; the horn grows out of all of its top
    skull = [loft(hd((-.5, 0, .0), (.1, 0, .05), (.65, 0, -.02), (1.02, 0, -.10)), [(.45, .7), (.52, .80), (.34, .60), (.13, .40)], 20, col='dark', on='head')]
    skull += pair([loft(hd((-.25, .66, .38), (.35, .82, .42), (.80, .64, .27), (1.12, .34, .10)), [.21, .22, .19, .12], on='head'), loft(hd((-.40, .66, -.10), (.10, .82, -.32), (.58, .70, -.44), (.95, .44, -.42)), [(.26, .16), (.24, .16), (.18, .14), (.09, .08)], 12, on='head')]) + [loft(hd((.55, 0, .36), (.98, 0, .14), (1.26, 0, -.12)), [(.22, .50), (.18, .36), (.09, .16)], 14, on='head')]      # brow, cheek plate and nose
    hn = [loft(hd((-.1, 0, .15), (.70, 0, .42), (1.30, 0, 1.0), (1.55, 0, 1.75), (1.50, 0, 2.5), (1.32, 0, 3.15)), [(.62, .76), (.66, .72), (.55, .58), (.46, .48), (.41, .44), (.37, .52)], 20, up=(0, 0, 1), on='head')]
    hn += pair([loft(hd((1.34, .05, 2.90), (1.27, .56, 3.40), (1.15, 1.06, 3.82), (1.02, 1.16, 4.45), (.86, .90, 5.15)), [.38, .33, .29, .20, .015], 14, on='head'), loft(hd((1.17, .96, 3.68), (1.08, 1.50, 3.86), (.96, 1.98, 4.36)), [.26, .19, .015], 12, on='head'), loft(hd((1.12, 1.0, 4.02), (1.03, .72, 4.28), (.98, .58, 4.55)), [.20, .13, .015], 10, on='head')])
    F.flesh(big(skull + hn), vox=.055, smooth=3, tris=9500, paint=lambda P, N: [('acc', step(4.0, 4.25, P[:, 2] - .30 * P[:, 0] + .60 + .06 * np.sin(np.arctan2(P[:, 1], P[:, 0] - 3.8) * 5)))])
    F.add(pair(big([ball(hd((.58, .66, .08))[0], (.34, .22, .23), rot(0, 18, -28), 'glow', 'head', 14)])))
    F.add(pair([loft(H((.78, .58, -.34), (1.08, 1.02, -.62), (1.28, 1.46, -.66)), [.075, .06, .06], 8, 8, on='antL')] + [feather(H((1.26, 1.42, -.66), (1.38 + .10 * i, 1.64 - .08 * i, -.64), (1.50 + .20 * i, 1.86 - .16 * i, -.56)), .13, .05, (0, 0, 1), 'acc', 'antL', 8, 7) for i in (-1, 0, 1)]))
    F.flesh(big([loft(hd((.0, 0, -.50), (.45, 0, -.66), (.80, 0, -.68), (1.02, 0, -.62)), [(.20, .52), (.15, .48), (.12, .36), (.09, .22)], 18, 12, col='dark', on='jaw')]), vox=.05, smooth=2, tris=700)
    F.add(pair(big([talon(hd((1.06 - 1.1 * y * y, y, -.16), (1.10 - 1.1 * y * y, y, -.30), (1.05 - 1.1 * y * y, y, -.38)), .062, 'acc', 'head', n=7, m=6) for y in (.09, .26, .41)] + [talon(hd((.98 - 1.1 * y * y, y, -.60), (1.05 - 1.1 * y * y, y, -.50), (1.03 - 1.1 * y * y, y, -.42)), .058, 'acc', 'jaw', n=7, m=6) for y in (.17, .33)] + [talon(hd((.82, .52, -.46), (1.14, .60, -.56), (1.32, .36, -.62)), .10, 'acc', 'jaw', n=8, m=9)])))
    # ---- prayer beads: round the back of the hood on the shell, and from the shoulders down they hang free, with the seal at the bottom
    bd = spline([(-1.05, 0, 3.85), (-.75, 1.35, 3.55), (.05, 2.40, 2.65), (1.05, 2.70, 1.45), (1.95, 2.20, .40), (2.60, 1.15, -.35), (2.80, .42, -.62)], 60); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bd, axis=0), axis=1))]; at = lambda q: np.array([np.interp(q, L, bd[:, i]) for i in range(3)]); n = 15
    for i in range(n + 1):
        p = at(L[-1] * i / n); k = float(step(2.2, 1.0, p[2])); g = ball(p, .245, None, 'acc' if i == 9 else 'steel', f'chest:{1 - k:.3f}+beads:{k:.3f}', 14); F.add(g if i == 0 else pair(g))
    F.add(lathe([(.02, .16), (.26, .13), (.46, .08), (.50, .15), (.62, .13), (.68, .02), (.62, -.10), (.05, -.12)], (2.98, 0, -1.12), (1, 0, -.22), 28, col='acc', on='seal'))
    return F
