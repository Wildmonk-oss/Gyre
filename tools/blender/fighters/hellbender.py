"""Riverjaw: an old river frog who fights like a sumo champion and never quite lost his tadpole's tail.
From life: a frog has no neck, the head runs straight into the back; the eyes stand up in turrets on top of it and the mouth is as wide as the skull; behind each
eye is the disc of the eardrum; webbed fingers and toes with a pad at the end of each (three and a thumb, and three toes: fewer and thicker, so they read from across the ring); hind legs folded so the knee stands
beside the belly. A tadpole's tail is a tapering rod of muscle with a fin above and below. After the great toads of Japanese legend: heavy, scowling, dressed.
The hide (`main`) is one skin. All else is a piece of its own: lapping belly plates, lily pads on the shoulders, a champion's rope and apron, plate on the
limbs, sound-drums set in cups along the back, and fins stretched between spines."""
from kit import *
from bull import Skin
from parts import *

def build():
    F = Fighter('hellbender', dict(feet=2.0, aside=7.2, wide=1.05, whirl=.5, u=2.55, f=2.6, sh=[-.1, 1.92, .62], rest=[2.05, 3.7, -2.0], head=[.7, 1.85], r0=.74, r1=.62, r2=.60, tor=dict(w=1.7, d=1.55, h=2.8),
        chain=dict(kind='tail', at=[-.7, 0, -2.1], dir=[-1, 0, -.35], up=[0, 0, 1], len=8.3, n=16), motes='water',
        hang=[dict(name='jaw', on='head', at=[.2, 0, 1.6], jaw=.5), dict(name='legL', on='chest', at=[-.1, 1.0, -2.2], x=.04, y=.04, drag=.25, rate=2.1), dict(name='flapF', on='chest', at=[1.3, 0, -2.0], y=.07, drag=.5), dict(name='tassL', on='chest', at=[1.3, .7, -1.9], y=.09, x=.04, drag=.6, ph=.7)],
        gear=dict(head=dict(t=[-.3, 1.45, .1], b=[1.2, .75], c=1.25, r=1.3), sh=1.12)))
    H = F.headf; hd = lambda *p: one(H, *p); X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); up, fo, ha = F.up, F.fo, F.hand
    # ---- the hide: a barrel that spreads into a belly; no neck
    SP = [(-.25, 0, 1.75), (-.25, 0, 1.0), (.0, 0, .1), (.25, 0, -.9), (.12, 0, -1.8), (-.15, 0, -2.6), (-.3, 0, -3.0)]
    body = [loft(SP, [(.72, 1.05), (1.05, 1.42), (1.32, 1.62), (1.52, 1.80), (1.32, 1.6), (.85, 1.1), (.4, .5)], 28, up=X)]
    body += pair([loft([(-.2, .6, 1.7), (-.32, 1.3, 1.2), (-.15, 1.82, .7)], [.58, .64, .62]), ball((.75, .95, .35), (.6, .85, .62), rot(0, 25, 10)), loft([(-.8, .8, 1.1), (-1.0, .9, 0), (-.75, .7, -1.5)], [(.45, .7), (.5, .65), (.4, .45)])])
    neck = [loft([(-.35, 0, .9), (-.1, 0, 1.6), (.35, 0, 1.9)], [(.9, 1.3), (.75, 1.4), (.6, 1.4)], 22, up=X, on='neck')]
    arm = [loft([F.sh + A(-.1, -.6, .15), F.sh, one(up, 0, 0, .8), one(up, 0, 0, 1.7), F.el], [.66, .74, .68, .58, .54], on='armL'), loft(up([(-.3, 0, .5), (-.34, 0, 1.2), (-.2, 0, 2.0)]), [.45, .5, .34], on='armL'), loft([F.el, one(fo, 0, 0, .6), one(fo, 0, 0, 1.6), F.ha], [.58, .66, .5, .36], on='armL')]
    soft = body + neck + pair(arm); S = Skin(F.flesh(soft, vox=.09, smooth=5, keep='geo'))
    folds = [both(crease([(-.95, .55, 1.6), (-1.35, .8, .6), (-1.3, .85, -.6), (-.9, .7, -1.8)], .13, -.10)), both(crease([(.9, 1.55, -.35), (.3, 1.85, -.45), (-.5, 1.7, -.3)], .1, .07)), both(crease([(.8, 1.6, -1.15), (.2, 1.9, -1.2), (-.5, 1.65, -1.05)], .1, .06))]
    F.flesh(soft, vox=.08, smooth=6, tris=6200, marks=folds)
    # ---- head: a wide half-moon, higher at the back, with a turret for each eye
    ep = A(.62, 1.13, .74); look = unit(A(.88, .47, .05))
    skull = [loft(H([(-1.0, 0, .05), (-.1, 0, .26), (.8, 0, .24), (1.5, 0, .10), (2.05, 0, -.02)]), [(.45, 1.15), (.56, 1.68), (.52, 1.78), (.42, 1.45), (.26, .85)], 30, on='head')] + pair([ball(H([ep - A(.06, .02, .16)])[0], (.60, .52, .50), None, on='head'), loft(H([(1.0, .95, .50), (1.55, .62, .38), (1.95, .30, .20)]), [.20, .15, .10], 12, on='head'), ball(hd(1.98, .28, .20), (.13, .13, .10), on='head')])
    jaw = [loft(H([(-.5, 0, -.44), (.4, 0, -.47), (1.3, 0, -.38), (1.93, 0, -.27)]), [(.30, 1.15), (.38, 1.70), (.34, 1.46), (.22, .86)], 28, on='jaw')]
    grin = lambda y: .15 * (np.abs(y) / 1.7) ** 3
    for g in skull + jaw: g.v[:, 2] += grin(g.v[:, 1]) * step(-.6, .3, g.v[:, 0] - F.hd[0]) * (1 if g.on == 'jaw' else step(.35, -.1, g.v[:, 2] - F.hd[2]))          # the corners of the mouth turn up
    face, chin = [Skin(F.flesh(q, vox=.07, smooth=4, keep='geo')) for q in (skull, jaw)]
    F.flesh(skull, vox=.065, smooth=4, tris=3000, marks=[both(crease([hd(1.95, .12, .30), hd(1.2, .42, .72), hd(.2, .40, .86)], .10, -.06))]); F.flesh(jaw, vox=.07, smooth=4, tris=1300)
    # the mouth is a line, not lips: each jaw's edge turns over in its own skin, and the dark between them draws it
    def lip(sk, z, r, on):
        P = []
        for a in np.linspace(-1.9, 1.9, 41): d = A(math.cos(a), math.sin(a), 0); o = hd(.35, 0, z); p = sk.out(o + Z * grin(1.6 * math.sin(a)) * .8, d, 3); P.append(p - d * r * .62)
        return loft(P, [r * k for k in [.3] + [1] * 39 + [.3]], 6, 44, cap=.5, col='main', on=on)
    F.add(lip(face, -.13, .04, 'head'), lip(chin, -.27, .04, 'jaw'))
    F.add(pair(ball(face.out(hd(1.7, .24, .16), unit(A(1, .35, .45)), 3), (.05, .085, .045), rot(0, 0, 30), 'dark', 'head', 10)))          # nostrils
    F.add(loft(H([(-.3, 0, -.18), (.7, 0, -.24), (1.7, 0, -.24)]), [(.10, 1.15), (.10, 1.5), (.08, .85)], 20, 10, col='dark', on='head'), loft(H([(-.2, 0, -.34), (.6, 0, -.30), (1.6, 0, -.24)]), [(.10, 1.1), (.10, 1.42), (.08, .85)], 20, 10, col='dark', on='jaw'), loft(H([(.0, 0, -.24), (.7, 0, -.17), (1.35, 0, -.15)]), [(.10, .55), (.12, .62), (.07, .40)], 16, 10, col='acc', on='jaw'))
    # throat: three pale plates under the chin, each under the one before
    for i in range(3):
        def th(u, v, i=i): a = (u - .5) * 2; x = 1.55 - .55 * i - .62 * v; return chin.out(hd(x, 0, -.50), A(.10, a * (.80 + .08 * i), -.75), 3) + unit(A(.1, a * .8, -1)) * (.07 - .06 * v)
        F.add(crisp(shell(th, 9, 4, .09, col='acc', on='jaw'), .022, 1))
    # eyes: a dark ball, a round iris domed over it, a frog's wide pupil and one spark of light; the upper lid sits low on the inside, which is what makes him stern
    E = H([ep])[0]; b1 = unit(np.cross(Z, look)); b2 = np.cross(look, b1)
    def lid(ax, R, reach, col):
        ax = unit(ax); u1 = unit(np.cross(ax, X)); u2 = np.cross(ax, u1); return crisp(shell(lambda u, v: E + (ax * math.cos(v * reach) + (u1 * math.cos(u * 2 * math.pi) + u2 * math.sin(u * 2 * math.pi)) * math.sin(v * reach)) * R, 26, 7, .09, .045, 'dark', col, 'head', closed=True), 0)
    def disc(R, a, b, col, lift=(0, 0), n=26): c = unit(look + b1 * lift[0] + b2 * lift[1]); u1 = unit(np.cross(Z, c)); u2 = np.cross(c, u1); return shell(lambda u, v: E + unit(c + (u1 * math.cos(u * 2 * math.pi) * a + u2 * math.sin(u * 2 * math.pi) * b) * v) * R, n, 5, .03, col=col, on='head', closed=True)
    F.add(pair([ball(E, .50, None, 'dark', 'head', 24)] + disc(.512, .80, .80, 'acc') + disc(.528, .52, .33, 'dark') + disc(.545, .11, .11, 'glow', (.26, .30), 12) + lid(A(-.22, -.20, 1), .575, 1.02, 'main') + lid(A(-.30, .0, -1), .565, .86, 'main')))
    # eardrum: a skin in a ring, behind the eye
    ed = unit(A(-.30, 1, .22)); q = face.out(hd(-.15, .2, .22), ed, 3); F.add(pair([crisp(lathe([(.30, -.10), (.38, -.06), (.38, .06), (.30, .10), (.26, .04)], q, ed, 14, col='dark', on='head'), .018, 1), lathe([(.28, -.05), (.27, .03), (.16, .05), (.06, .10), (.01, .11)], q, ed, 20, col='acc', on='head')]))
    # brow plate: from between the eyes down to the nose, with a lotus in bloom on it
    def brow(u, v): a = (u - .5) * 2; w = [.34, .44, .40, .24, .06][0] if v <= 0 else float(np.interp(v, [0, .25, .5, .8, 1], [.30, .44, .42, .26, .05])); return face.out(hd(-.35 + 1.95 * v, 0, .0), A(.05 + .25 * v, a * w * 1.35, 1), 3) + Z * (.09 + .06 * (1 - abs(a)))
    F.add(shell(brow, 9, 11, .12, .045, 'acc', 'dark', 'head')); [setattr(o, 'iron', True) for o in ()]
    lp = brow(.5, .34); ln = unit(A(.22, 0, 1))
    F.add(crisp(lathe([(.26, -.06), (.30, .04), (.20, .12), (.08, .14)], lp, ln, 12, col='dark', on='head'), .015, 1), ball(lp + ln * .22, (.10, .10, .13), None, 'glow', 'head', 10))
    for r, n, t, l in ((.20, 7, 1.0, .44), (.12, 5, .55, .42)):
        for i in range(n): a = i / n * 2 * math.pi + t; d = A(math.cos(a), math.sin(a), 0); F.add(feather([lp + d * r * .6 + ln * .08, lp + d * (r + l * .5 * t) + ln * (.10 + l * .35), lp + d * (r + l * .62 * t) + ln * (.10 + l * .95)], .13, .05, d, 'acc', 'head', 8, 8, .7))

    # ---- belly: five broad plates, each over the next, and a collar of dark plate that they hang from
    axis = lambda z: A(np.interp(-z, [-1.75, -1.0, -.1, .9, 1.8, 2.6], [-.25, -.25, 0, .25, .12, -.15]), 0, z)
    def girdle(a0, a1, z0, z1, l0, l1, col, bow=0, nu=15):
        def f(u, v): a = a0 + (a1 - a0) * u; z = z0 + (z1 - z0) * v - bow * (1 - (2 * u - 1) ** 2) * v; d = A(math.cos(a), math.sin(a), 0); return S.out(axis(z), d, 3.2) + d * (l0 + (l1 - l0) * v)
        return shell(f, nu, 4, .12, col=col)
    for i in range(5): z = .30 - .44 * i; F.add(crisp(girdle(-[.80, .92, .98, .96, .88][i], [.80, .92, .98, .96, .88][i], z, z - .55, .05, .19, 'acc', .06), .028, 1))
    F.add(forged(shell(lambda u, v: (lambda a, z: (lambda d: S.out(axis(z), d, 3.2) + d * (.13 + .10 * v))(A(math.cos(a), math.sin(a), 0)))((2 * u - 1) * (1.0 - .12 * v), .82 - .62 * v - .16 * (1 - abs(2 * u - 1)) * v), 15, 5, .13, .05, 'acc', 'dark')))
    knot = S.out(axis(.45), X, 3.2) + X * .26; F.add(crisp(lathe([(.30, -.08), (.36, 0), (.28, .10), (.14, .13)], knot, X, 8, col='acc'), .02, 1), ball(knot + X * .13, (.09, .15, .15), None, 'glow', n=12))
    # straps: from the collar over the shoulder to a ring on the back, each end under a stud
    back = S.out((-.2, 0, .55), (-1, 0, 0), 4); 
    for P in ([(1.15, .95, .62), (.65, 1.25, 1.35), (-.2, 1.25, 1.95), (-1.1, .8, 1.45), back + A(0, .15, .1)], [back + A(0, .15, -.1), (-1.1, 1.3, .1), (-.2, 1.95, -.05), (.7, 1.6, .15), (1.15, 1.15, .35)]): F.add(pair(S.strap(P, .30, off=.06, n=19)))
    F.add(crisp(lathe([(.18, -.12), (.44, -.10), (.48, .04), (.38, .14), (.18, .14)], back, (-1, 0, .1), 12, col='acc'), .02, 1)); [F.add(pair(rivet(*[(lambda p, m: (p + m * .12, m))(*S.near(q))][0], .075))) for q in (A(1.2, .92, .62), A(1.2, 1.12, .33))]
    # sound-drums down the back, three a side, each skin in its cup
    for y, z, r in ((1.45, .82, .23), (.60, -.22, .31), (1.20, -.72, .24)): d = unit(A(-1, y * .55, .18 * z)); p = S.out(A(-.2, y * .55, z), d, 4); F.add(pair([crisp(lathe([(r * .8, -.10), (r * 1.3, -.06), (r * 1.25, .10), (r, .14)], p, d, 12, col='dark'), .018, 1), ball(p + d * .06, (r * .98, r * .98, r * .62), np.array([unit(np.cross(Y, d)), np.cross(d, unit(np.cross(Y, d))), d]).T, 'acc', n=16)]))

    # ---- lily-pad shoulders: three plates cut from balls about the joint, each a size smaller; the top one is a leaf, ribbed, scalloped and notched
    CAP = 1.04; onb = lambda p, e, R: (lambda d: (F.sh + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e)), math.cos(math.radians(p)) * math.cos(math.radians(e))))
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.45+upL:.55'
    def lame(R, e0, e1, wide, on, point): return pair(forged(shell(lambda u, v: onb(wide * (2 * u - 1) * (1 - .1 * abs(2 * v - 1) ** 3), e0 + (e1 - e0) * v + point * v * (1 - abs(2 * u - 1)), R + .06 * (1 - abs(2 * u - 1)) * v)[0], 13, 5, .11, .045, 'acc', 'dark', on)))
    F.add(lame(CAP - .16, 72, 104, 54, j3, 12), lame(CAP - .07, 44, 82, 62, j2, 12))
    ax = unit(A(.06, .50, 1)); a1 = unit(np.cross(Y, ax)); a2 = np.cross(ax, a1)
    def leaf(u, v, k=0): a = .20 + u * (2 * math.pi - .40) + 1.35; t = v * (1.18 + .05 * math.sin(u * 13 * math.pi * 2 / 2)); return F.sh + (ax * math.cos(t) + (a1 * math.cos(a) + a2 * math.sin(a)) * math.sin(t)) * (CAP + .02 + k + .10 * v ** 5)
    pad = shell(leaf, 40, 8, .11, .05, 'acc', 'dark', j1); F.add(pair(forged(pad)))
    F.add(pair([loft([leaf(u, v, .06) for v in (.12, .4, .7, .94)], [.05, .042, .032, .015], 6, 9, col='acc', on=j1) for u in np.linspace(.07, .93, 8)] + [crisp(lathe([(.24, -.06), (.27, .04), (.16, .13), (.05, .15)], F.sh + ax * (CAP + .07), ax, 10, col='acc', on=j1), .02, 1)]))
    # ---- arms: a ring at the elbow plate, a bracer of flat panels lashed with rope
    fd, fx, fy = F.dF, way(fo)(1, 0, 0), way(fo)(0, 1, 0); f0 = lambda z: one(fo, 0, 0, z); R0 = max(np.linalg.norm(S.out(f0(1.2), fx * math.cos(q) + fy * math.sin(q), 1.8, .7) - f0(1.2)) for q in np.linspace(0, 6.28, 24)) + .06
    F.add(pair(forged([sleeve(F.el, fd, [(R0, 1.12), (R0 + .06, 1.30), (.72, 2.14), (.76, 2.28)], 'foL', 10, x=fx)]) + [band(F.el, fd, 1.14, R0, 'foL'), band(F.el, fd, 2.26, .74, 'foL')]))
    for z in (1.50, 1.74): r = np.interp(z, [1.3, 2.14], [R0 + .06, .72]) + .05; C = [f0(z) + (fx * math.cos(a) + fy * math.sin(a)) * r for a in np.linspace(0, 2 * math.pi, 49)[:-1]]; F.add(pair(rope(C, .10, 9, 'acc', 'foL', 2, closed=True, up=fd)))
    F.add(pair(forged([slab(fo, [((.36, 0, -.56), .16, .12, .10), ((.60, 0, -.26), .32, .17, .12), ((.68, 0, .18), .36, .15, .12), ((.68, 0, .56), .26, .09, .12)], (0, -1, 0), 'dark', 'foL', .6)]) + [rivet(one(fo, .79, 0, .0), fx, .085, on='foL'), band(F.el, fd, .46, .70, 'foL', .13, .05, 24, 'dark')]))
    up0 = lambda z: one(up, 0, 0, z); F.rig['gear']['arm'] = [1.15, 1.95, round(float(max(np.linalg.norm(S.out(up0(z), way(up)(math.cos(q), math.sin(q), 0), 1.7, .8) - up0(z)) for z in (1.2, 1.5, 1.9) for q in np.linspace(0, 6.28, 20))) + .04, 3)]
    # ---- hands: three thick fingers and a thumb, one skin with the palm, set well apart; each ends in a broad soft pad. Plate on the back of the hand only
    k = 1.42; hf = lambda P: ha(np.asarray(P, float) * k); hw = way(ha); hs = lambda s, side=(0, 1, 0), col='main', **q: slab(hf, [(p, a * k, b * k, c * k) for p, a, b, c in s], side, col, 'handL', **q)
    def digit(fr, at, yaw, slopes, bones, r, on, k=1):
        P = [A(*at)]
        for q, l in zip(slopes, bones): a, b = math.radians(yaw), math.radians(q); P.append(P[-1] + A(math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)) * l)
        d = unit(one(fr, *P[-1]) - one(fr, *P[-2])); s = unit(one(fr, -math.sin(math.radians(yaw)), math.cos(math.radians(yaw)), 0) - one(fr, 0, 0, 0)); n = np.cross(d, s); R = np.array([d, s, n]).T; e = one(fr, *P[-1])
        C, W = [P[0]], [1.10]
        for i in range(len(bones)): C += [(P[i] + P[i + 1]) / 2, P[i + 1]]; W += [.86 - .06 * i, 1.04 - .08 * i if i < len(bones) - 1 else .74]
        return P, [loft(fr(C), [r * k * q for q in W], 14, on=on), ball(e + d * r * .5 * k, (r * 1.35 * k, r * 1.50 * k, r * .72 * k), R, on=on)], ball(e + d * r * .62 * k - n * r * .16 * k, (r * 1.36 * k, r * 1.52 * k, r * .62 * k), R, 'acc', on, 16)
    palm = [loft(hf([(-.22, 0, 0), (.10, 0, 0), (.48, 0, .02), (.80, 0, .02)]), [(.24 * k, .26 * k), (.22 * k, .32 * k), (.21 * k, .48 * k), (.17 * k, .50 * k)], 20, on='handL', up=hw(0, 0, 1))]
    D = [digit(hf, (.78 - .05 * abs(i), i * .37, .03), i * 22, (14, -8, -26), [q * [.92, 1.06, .94][i + 1] for q in (.36, .30, .18)], .158, 'handL', k) for i in (-1, 0, 1)] + [digit(hf, (.20, -.36, -.06), -62, (4, -16), (.38, .26), .165, 'handL', k)]
    hand = palm + [g for d in D for g in d[1]]; F.flesh(hand, vox=.05, smooth=2, tris=1700); F.flesh([g.flip() for g in hand], vox=.05, smooth=2, tris=1700)
    G = [d[2] for d in D] + [band(F.ha, hw(1, 0, 0), .02, .44, 'handL', .07, .06)]
    G += forged([hs([((.40, 0, .17), .36, .09, .06), ((.62, 0, .18), .43, .10, .06), ((.80, 0, .15), .42, .05, .06)], col='dark'), hs([((.02, 0, .19), .27, .08, .06), ((.26, 0, .22), .35, .12, .06), ((.48, 0, .25), .37, .07, .05)], col='dark')]) + [rivet(one(hf, .28, s * .20, .34), hw(0, 0, 1), .07, on='handL') for s in (1, -1)]
    def web(fr, a, b, reach, on, dip=.03):                                     # skin let in low between two digits, cut back in a curve
        c1, c2 = spline(a, 25), spline(b, 25)
        def f(u, v): i = int(round(24 * v * reach * (1 - .55 * math.sin(math.pi * u)))); return one(fr, *(c1[i] * (1 - u) + c2[i] * u - A(0, 0, dip)))
        return shell(f, 9, 7, .06, col='acc', on=on)
    for a, b in zip(D[:2], D[1:3]): G += web(hf, a[0], b[0], .72, 'handL')
    F.add(pair(G))

    # ---- the champion's rope, its apron and paper streamers
    BA = np.linspace(0, 2 * math.pi, 81)[:-1]; br = np.array([max(np.linalg.norm((S.out(axis(z), (math.cos(q), math.sin(q), 0), 3, 1.5) - axis(z))[:2]) for z in (-2.05, -1.85, -1.65)) for q in BA])
    for _ in range(14): br = (np.roll(br, 1) + 2 * br + np.roll(br, -1)) / 4
    waist = lambda q: np.interp(q % (2 * math.pi), np.append(BA, 2 * math.pi), np.append(br, br[0])); c0 = axis(-1.85); at = lambda q, z, o=0: A(c0[0] + math.cos(q) * (waist(q) + o), math.sin(q) * (waist(q) + o), z)
    F.add(rope([at(q, -1.88, .17) for q in BA], .27, 15, 'acc', closed=True)); F.add([band(at(q, -1.88, .17), A(-math.sin(q), math.cos(q), 0), 0, .29, 'body', .13, .04, 14, 'dark') for q in (.62, -.62, 1.57, -1.57, 2.6, -2.6)])
    kn = at(0, -1.88, .42); F.add(forged([crisp(lathe([(.36, -.12), (.46, -.06), (.44, .08), (.30, .15)], kn, X, 8, col='dark'), .025, 1)]), lathe([(.28, .10), (.30, .16), (.20, .22), (.04, .24)], kn, X, 16, col='acc'), ball(kn + X * .22, (.08, .12, .12), None, 'glow', n=10))
    def flap(b0, w, l, on, col, out=.12, z0=-1.95):
        def f(u, v): q = (u - .5) * 2; b = b0 + q * w * (1 + .10 * v); r = waist(b) + out + .16 * v - .30 * v * v; return A(c0[0] + math.cos(b) * r, math.sin(b) * r, z0 - l * v * (1 - .10 * abs(q) ** 2))
        return shell(f, 9, 7, .09, .045, 'acc', col, on)
    F.add(forged(flap(0, .30, 1.55, 'flapF', 'dark')))
    F.add([crisp(lathe([(.17, -.03), (.20, .02), (.12, .06)], A(c0[0] + waist(0) + .22, 0, z), X, 10, squash=(1, 1), col='acc', on='flapF'), .012, 1) for z in (-2.75, -3.12)])
    for y in (.50, .92):                                                    # shide: a strip of paper folded into a lightning bolt
        b = y / waist(.5); p = at(b, -2.02, .30); t = A(-math.sin(b), math.cos(b), 0); nn = A(math.cos(b), math.sin(b), 0); F.add(pair([crisp(bar([(p + t * a0 + nn * .035 * j + Z * z0, w, .02, .02), (p + t * a1 + nn * .035 * j + Z * z1, w, .02, .02)], t, .2, .2, 'acc', 'tassL'), .006, 1) for j, (a0, z0, a1, z1, w) in enumerate(((-.10, .0, .10, -.36, .11), (-.08, -.24, .12, -.64, .10), (-.06, -.52, .10, -.96, .07)))]))

    # ---- hind legs, folded: thigh, shin and long foot, with a cap on the knee and a guard down the shin
    hip, kne, ank = A(-.15, 1.15, -2.35), A(1.05, 2.05, -2.45), A(.05, 1.95, -3.35)
    leg = [loft([hip, (hip + kne) / 2 + A(-.05, .08, .08), kne], [.62, .60, .40], on='legL'), loft([kne, (kne + ank) / 2 + A(-.08, 0, -.05), ank], [.38, .36, .22], on='legL'), loft([ank, ank + A(.35, .05, -.20), ank + A(.75, .10, -.27)], [(.22, .25), (.19, .34), (.15, .42)], on='legL', up=Z)]
    ft = ank + A(.70, .10, -.27); T3 = [digit(ID, ft + A(-.06 * abs(i), i * .30, 0), 6 + i * 24, (6, -8), [q * [.92, 1.06, .96][i + 1] for q in (.42, .34)], .155, 'legL') for i in (-1, 0, 1)]; leg += [g for d in T3 for g in d[1]]
    F.flesh(leg, vox=.06, smooth=4, tris=1900); F.flesh([g.flip() for g in leg], vox=.06, smooth=4, tris=1900)
    kd = unit(A(.9, .35, .25)); sh = unit(ank - kne); sn = unit(kd - sh * sh.dot(kd)); sd = np.cross(sh, sn)
    F.add(pair(forged([crisp(lathe([(.30, -.12), (.42, -.04), (.40, .08), (.22, .20), (.08, .22)], kne + kd * .30, kd, 8, col='dark', on='legL'), .025, 1), crisp(bar([(kne + sh * L * 1.35 + sn * o, w, .09, .08) for L, o, w in ((.24, .34, .20), (.45, .38, .30), (.88, .26, .17))], sd, .45, on='legL'), .022, 1)]) + [rivet(kne + kd * .52, kd, .10, on='legL'), band(ank - sh * .10, sh, 0, .27, 'legL', .06, .05, 16)]))
    F.add(pair([d[2] for d in T3] + [g for a, b in zip(T3, T3[1:]) for g in web(ID, a[0], b[0], .75, 'legL')]))

    # ---- the tadpole's tail: a rod of muscle, bands of plate over its root, spines above and below with fin stretched between them
    ht = lambda q: np.interp(q, [-.9, .4, 1.8, 4, 6, 7.6, 8.4], [.86, .82, .68, .50, .34, .18, .06]); wt = lambda q: np.interp(q, [-.9, .4, 1.8, 4, 6, 7.6, 8.4], [.86, .80, .64, .44, .28, .15, .05]); Q = np.array([-.9, 0, 1, 2, 3, 4, 5, 6, 7, 7.8, 8.4])
    F.flesh([loft(F.tail([(0, 0, q) for q in Q]), [(ht(q), wt(q)) for q in Q], 20, 44, up=Z, on='tail')], vox=.08, smooth=2, tris=1700)
    n = F.rig['chain']['n']; jt = lambda z: f"chain{int(round(np.clip(z / F.rig['chain']['len'], 0, 1) * (n - 1)))}"; T = way(F.tail); tx, ty, tz = T(1, 0, 0), T(0, 1, 0), T(0, 0, 1)
    for i, z in enumerate((.95, 1.65, 2.30, 2.90)):
        r = ht(z) + .12; F.add(forged([sleeve(one(F.tail, 0, 0, z), tz, [(r * .78, -.42), (r + .02, -.24), (r + .08, .22), (r + .10, .40)], jt(z), 12, squash=(1, wt(z) / ht(z) + .02), x=tx)]), band(one(F.tail, 0, 0, z), tz, .36, r + .08, jt(z), .05, .045, 20, squash=(1, wt(z) / ht(z) + .02), x=tx))
    def fin(s, q0, q1, m, tall):
        q = np.linspace(q0, q1, m + 1); e = lambda z: tall * math.sin(math.pi * np.clip((z - q0 + .55) / (q1 - q0 + .75), 0, 1)) ** .7; lean = .42
        for i in range(m + 1): b = q[i]; F.add(loft(F.tail([(s * (ht(b) - .10), 0, b), (s * (ht(b) + e(b) * .55), 0, b + lean * e(b) * .5), (s * (ht(b) + e(b) * 1.06), 0, b + lean * e(b) * 1.1)]), [.075, .055, .012], 7, 8, col='steel', on='tail'), lathe([(.13, -.05), (.12, .05), (.07, .10)], one(F.tail, s * ht(b), 0, b), tx * s, 8, col='dark', on='tail'))
        for i in range(m):
            def web(u, v, i=i): b = q[i] + (q[i + 1] - q[i]) * u; h = e(b) * v * (1 - .20 * math.sin(math.pi * u)); return one(F.tail, s * (ht(b) - .06 + h), 0, b + lean * h)
            F.add(shell(web, 6, 6, .05, col='acc', on='tail'))
    fin(1, 3.2, 8.0, 7, .92); fin(-1, 3.4, 7.9, 6, .72)
    return F
